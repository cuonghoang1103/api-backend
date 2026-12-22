/**
 * PHỤ ĐỀ VIDEO BÀI GIẢNG — nguồn cho màn "học tiếng Anh bằng video".
 *
 * Video là link YouTube của người khác; ta chỉ NHÚNG bằng trình phát chính
 * thức, không tải về và không bóc luồng. Đó vừa là điều kiện của YouTube,
 * vừa là điều kiện để qua App Review.
 */
import { coQuyenHocKhoa } from '../course/quyenNoiDung.js';
import { cauHinhQuyen, hieuLuc } from '../course/cheDoQuyen.js';
import { prisma } from '../../config/database.js';
import { NotFoundError, BadRequestError } from '../../middleware/errorHandler.js';
import { transcribeWithGroq } from '../interview/voice/stt.js';
import { NHOM_CHU_DE, NHOM_LON, NHOM_LON_CO_CON, nhomCuaKhoa, nhomLonCuaKhoa, tachTieuDe } from './nhomChuDe.js';
import { chonNguonPhuDe, docPhan, laTrackRieng, type PhanVideo, type TrackVideo } from './phuDeRieng.js';
import { docMucLenh, type MucLenhVideo } from './lenhVideo.js';
import type { NnVideo } from './phuDeDaNgu.js';
import { hinhVideoCuaToi } from './themVideo.service.js';

export type CauPhuDe = { t: number; en: string };

/**
 * Danh mục = khoá học CÓ video kèm phụ đề. Chỉ trả khoá thực sự có, không
 * liệt kê khoá rỗng: một danh mục mở ra không có gì là thứ người dùng chỉ
 * bấm nhầm đúng một lần rồi thôi tin cả màn hình.
 */
export async function danhMuc() {
  // ⚠️ KHÔNG dùng SQL thô ở đây nữa.
  //
  // Bản đầu viết `SELECT ... c.thumbnail ...` — nhưng cột thật tên
  // `thumbnail_url`. `tsc` không soi được tên cột nằm trong chuỗi, nên nó
  // qua sạch mọi phép kiểm, qua cả smoke-test của deploy (route trả 500 vẫn
  // là "không phải 404"), và chỉ lộ ra khi người dùng bấm vào và thấy
  // "Không tải được". Truy vấn có kiểu thì đổi tên cột là `tsc` gãy ngay.
  //
  // Gom nhóm ở JS: 1.030 hàng nhỏ, rẻ hơn hẳn cái giá của một câu SQL mà
  // không công cụ nào kiểm hộ.
  const ds = await prisma.lessonTranscript.findMany({
    select: {
      lessonId: true,
      lesson: {
        select: {
          section: {
            select: {
              course: { select: { id: true, title: true, slug: true, thumbnailUrl: true } },
            },
          },
        },
      },
    },
  });

  const gom = new Map<number, { courseId: number; title: string; slug: string | null;
                                thumbnail: string | null; soVideo: number }>();
  for (const d of ds) {
    const c = d.lesson?.section?.course;
    if (!c) continue;
    const cu = gom.get(c.id);
    if (cu) cu.soVideo += 1;
    else gom.set(c.id, { courseId: c.id, title: c.title, slug: c.slug,
                         thumbnail: c.thumbnailUrl, soVideo: 1 });
  }
  return [...gom.values()].sort((a, b) => b.soVideo - a.soVideo);
}

/**
 * THƯ VIỆN — tất cả những gì màn duyệt video cần, trong MỘT lời gọi.
 *
 * Màn duyệt vẽ các HÀNG NGANG có ảnh bìa (như Netflix/YouTube), nên nó cần
 * video của nhiều khoá cùng lúc. Nếu để app gọi `/khoa/:id` cho từng khoá
 * thì mở màn hình là 48 lời gọi — chậm, và mỗi lần đổi chip lọc lại gọi
 * thêm. Gửi một cục: đo thật ~170 KB thô, nén gzip còn ~40 KB, đổi lấy việc
 * lọc/tìm/“xem tất cả” đều xảy ra tức thì và chạy được cả khi mất mạng.
 *
 * KHÔNG kèm ảnh bìa trong payload: ảnh lấy thẳng từ CDN của YouTube theo
 * `videoId` (`i.ytimg.com/vi/<id>/hqdefault.jpg`) — đo 24 ảnh ngẫu nhiên
 * 19/09/2026 đều là ảnh thật, không có ảnh xám placeholder nào.
 */
export async function thuVien(userId: number, nn?: NnVideo) {
  /* CT Language (16/11/2026): `?nn=en|ja|zh` ⇒ chỉ video tự thêm của ngôn ngữ đó; bài giảng Academy (phụ đề tiếng
     Anh) chỉ kèm khi nn = en. Không có `nn` (app CuongThai) ⇒ như cũ — nhưng chỉ video YouTube tiếng Anh, vì video
     Nhật/Trung/TikTok thêm từ CT Language không phát/học được ở màn tiếng Anh của app kia. */
  const coAcademy = !nn || nn === 'en';
  const tatCa = !coAcademy ? [] : await prisma.lessonTranscript.findMany({
    where: { lesson: { isPublished: true, section: { course: { isPublished: true } } } },
    select: {
      lessonId: true, videoId: true, soCau: true, soTu: true,
      lesson: {
        select: {
          title: true,
          section: {
            select: {
              course: {
                select: { id: true, title: true, slug: true, courseCode: true, accessType: true, semesterId: true, isFree: true, price: true },
              },
            },
          },
        },
      },
    },
    orderBy: { lessonId: 'asc' },
  });
  // Khoá trả phí / cần mã: chỉ hiện với người có quyền học (khoá miễn phí thì ai đăng nhập cũng có).
  const cfg = await cauHinhQuyen();
  const khoaCanQuyen = [...new Set(tatCa.map((d) => d.lesson.section.course).filter((c) => hieuLuc(c, cfg).kieu !== 'FREE').map((c) => c.id))];
  const khongQuyen = new Set<number>();
  for (const id of khoaCanQuyen) if (!(await coQuyenHocKhoa(userId, id))) khongQuyen.add(id);
  const ds = tatCa.filter((d) => !khongQuyen.has(d.lesson.section.course.id));

  type Video = {
    lessonId: number; videoId: string; tieuDe: string; tieuDeVi: string | null;
    giay: number | null; soCau: number; soTu: number;
  };
  type Khoa = {
    courseId: number; title: string; slug: string | null;
    nhomLon: string; nhom: string | null;
    soVideo: number; video: Video[];
  };

  const giay = await giayTheoPhuDe(ds.map((d) => d.lessonId));
  const gom = new Map<number, Khoa>();
  for (const d of ds) {
    const c = d.lesson?.section?.course;
    if (!c) continue;
    let k = gom.get(c.id);
    if (!k) {
      k = {
        courseId: c.id,
        title: c.title,
        slug: c.slug,
        nhomLon: nhomLonCuaKhoa(c.courseCode, c.title),
        nhom: nhomCuaKhoa(c.courseCode, c.title),
        soVideo: 0,
        video: [],
      };
      gom.set(c.id, k);
    }
    const t = tachTieuDe(d.lesson.title);
    k.video.push({
      lessonId: d.lessonId,
      videoId: d.videoId,
      tieuDe: t.en,
      tieuDeVi: t.vi,
      giay: giay.get(d.lessonId) ?? null,
      soCau: d.soCau,
      soTu: d.soTu,
    });
    k.soVideo += 1;
  }

  const khoa = [...gom.values()].sort((a, b) => b.soVideo - a.soVideo);

  // Chỉ trả nhóm THẬT SỰ có video — một chip lọc mở ra trống rỗng là thứ
  // người dùng bấm nhầm đúng một lần rồi thôi tin cả hàng chip.
  const nhom = NHOM_CHU_DE.map((n) => {
    // Chỉ đếm trong nhóm lớn CÓ danh mục con. Đếm cả EXE (đã chuyển sang
    // "Kinh doanh") thì chip con hiện 34 video mà bấm vào không ra hàng nào.
    const cua = khoa.filter((k) => k.nhomLon === NHOM_LON_CO_CON && k.nhom === n.ma);
    return {
      ...n,
      soKhoa: cua.length,
      soVideo: cua.reduce((t, k) => t + k.soVideo, 0),
    };
  }).filter((n) => n.soVideo > 0);

  // ── Video người dùng tự thêm ──
  // Trả ĐÚNG hình dạng của một video bài giảng để app không phải có hai
  // nhánh vẽ. Khác biệt duy nhất: `lessonId` ÂM (= -id trong bảng riêng) và
  // có `nguon`, nhờ đó app biết gọi endpoint phụ đề nào.
  const tuThem = await prisma.videoNguoiDung.findMany({
    where: nn ? { userId, lang: nn } : { userId, lang: 'en', nguon: 'youtube' },
    select: { id: true, nguon: true, nhomLon: true, videoId: true, tieuDe: true,
              anhBia: true, giay: true, soCau: true, soTu: true, tacGia: true,
              lang: true, trackGoc: true, tuDong: true, soDich: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  });
  const cuaToi = tuThem.map((v: (typeof tuThem)[number]) => hinhVideoCuaToi(v));

  // Video tự thêm cũng thành các HÀNG như khoá học, gom theo nhóm lớn — để
  // màn duyệt chỉ có một cách vẽ, không phải hai nhánh.
  const theoNhomLon = new Map<string, typeof cuaToi>();
  for (const v of cuaToi) {
    const cu = theoNhomLon.get(v.nhomLon);
    if (cu) cu.push(v);
    else theoNhomLon.set(v.nhomLon, [v]);
  }
  for (const [ma, ds] of theoNhomLon) {
    const ten = NHOM_LON.find((n) => n.ma === ma)?.ten ?? 'Khác';
    khoa.push({
      courseId: -1000 - NHOM_LON.findIndex((n) => n.ma === ma),
      title: ten,
      slug: null,
      nhomLon: ma,
      nhom: null,
      soVideo: ds.length,
      video: ds,
    });
  }

  // Chỉ trả nhóm lớn THẬT SỰ có video.
  const nhomLon = NHOM_LON.map((n) => {
    const cua = khoa.filter((k) => k.nhomLon === n.ma);
    return { ...n, soKhoa: cua.length,
             soVideo: cua.reduce((t, k) => t + k.soVideo, 0) };
  }).filter((n) => n.soVideo > 0);

  // Mã video đã thích — app tự tô tim và tự dựng hàng "Yêu thích" từ danh
  // sách này, không cần thêm một lời gọi nữa.
  const yt = await prisma.videoYeuThich.findMany({
    where: { userId },
    select: { lessonId: true, videoTuThemId: true },
    orderBy: { createdAt: 'desc' },
  });
  const yeuThich = yt.map((d: (typeof yt)[number]) =>
    d.lessonId ?? -(d.videoTuThemId as number));

  return { nhomLon, nhom, khoa, cuaToi, yeuThich };
}

/**
 * Độ dài video YouTube của thư viện, lấy từ mốc câu phụ đề CUỐI (sát độ dài thật, không gồm phần đuôi không lời). Không đọc
 * `lessons.video_duration_seconds`: cột đó từ 22/12/2026 chỉ là giờ video MÌNH LÀM, còn đây là video YouTube.
 */
async function giayTheoPhuDe(lessonIds: number[]): Promise<Map<number, number>> {
  if (!lessonIds.length) return new Map();
  const ds = await prisma.$queryRaw<Array<{ id: number; giay: number | null }>>`
    SELECT lesson_id AS id, CASE WHEN jsonb_typeof(cues) = 'array' THEN ((cues->-1)->>'t')::float8 END AS giay
    FROM lesson_transcripts WHERE lesson_id = ANY(${lessonIds}::int[])`;
  return new Map(ds.filter((d) => (d.giay ?? 0) > 0).map((d) => [d.id, Math.round(d.giay!)]));
}

/** Danh sách video trong một khoá. */
export async function videoCuaKhoa(courseId: number) {
  const ds = await prisma.lessonTranscript.findMany({
    where: { lesson: { section: { courseId } } },
    select: {
      lessonId: true, videoId: true, soCau: true, soTu: true,
      lesson: { select: { title: true } },
    },
    orderBy: { lessonId: 'asc' },
  });
  const giay = await giayTheoPhuDe(ds.map((d) => d.lessonId));
  return ds.map((d: (typeof ds)[number]) => {
    const t = tachTieuDe(d.lesson.title);
    return {
      lessonId: d.lessonId,
      videoId: d.videoId,
      tieuDe: t.en,
      tieuDeVi: t.vi,
      giay: giay.get(d.lessonId) ?? null,
      soCau: d.soCau,
      soTu: d.soTu,
    };
  });
}

/**
 * CÓ phụ đề hay không — chỉ đếm, KHÔNG kéo về cả mảng `cues`.
 *
 * Trang học gọi cái này mỗi lần đổi bài để quyết có mời vào "phòng học video
 * cùng AI" hay không. Đo 20/09/2026: 963 bài có phụ đề trên ~11.800 bài đã
 * xuất bản — mời ở bài không có phụ đề là mời vào một phòng mà gia sư không
 * đọc được gì, tức tệ hơn không mời.
 *
 * ⚠️ ĐỪNG dùng `phuDe()` cho việc này: bài dài có hàng nghìn `cues`, mỗi lần
 * đổi bài là kéo về vài trăm KB chỉ để hỏi một câu đúng/sai.
 */
export async function coPhuDe(lessonId: number, track?: TrackVideo) {
  /* Trang học đang mở track VIDEO RIÊNG (R2) ⇒ hỏi về phụ đề RIÊNG của đúng
     track đó. Không truyền track ⇒ hợp đồng cũ y nguyên (app iOS đọc nó). */
  if (laTrackRieng(track)) {
    const b = await baiRieng(lessonId, track);
    return {
      co: !!b.phuDe, videoId: null, soCau: b.phuDe?.soCau ?? 0, coDich: false,
      moDuoc: !!b.urlTrack, videoTrack: track,
    };
  }
  const [d, bai] = await Promise.all([
    prisma.lessonTranscript.findUnique({
      where: { lessonId },
      select: { videoId: true, soCau: true, dichVi: true },
    }),
    prisma.lesson.findUnique({ where: { id: lessonId }, select: { videoUrl: true } }),
  ]);
  return {
    co: !!d,
    videoId: d?.videoId ?? null,
    soCau: d?.soCau ?? 0,
    /* Có bản dịch tiếng Việt chưa — phòng học hiện được cột song ngữ hay
       không phụ thuộc chỗ này, và người học nên biết TRƯỚC khi bước vào. */
    coDich: Array.isArray(d?.dichVi) && (d!.dichVi as string[]).length > 0,
    /* Mở được phòng học không. Phòng phát bằng trình phát YouTube, nên cần
       có phụ đề HOẶC ít nhất một link YouTube — xem `phongHoc()`. Trường mới,
       thêm vào chứ không đổi nghĩa trường cũ: app iOS đang đọc `co`/`videoId`. */
    moDuoc: !!d || !!idYouTube(bai?.videoUrl),
  };
}

/** Mã 11 ký tự của video YouTube trong một link, hoặc `null`. */
function idYouTube(url: string | null | undefined): string | null {
  const s = String(url ?? '').trim();
  if (!s) return null;
  const m = s.match(/(?:youtube\.com\/watch\?[^#]*\bv=|youtu\.be\/|youtube\.com\/(?:embed|shorts|live)\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

/**
 * Dữ liệu để MỞ PHÒNG HỌC VIDEO — có phụ đề thì đủ như `phuDe()`, chưa có
 * thì vẫn mở được với video + gia sư đọc NỘI DUNG BÀI (`coPhuDe: false`).
 *
 * Người dùng 22/09/2026: banner mời chỉ hiện ở bài đầu khoá. Đo production:
 * 2.138 bài có video mà mới 963 bài có phụ đề — phòng đóng cửa với hơn một
 * nửa số video. Phụ đề đang được thu tiếp; trong lúc chờ, phòng vẫn phải vào
 * được.
 *
 * ⚠️ TÁCH RIÊNG khỏi `phuDe()`, đừng sửa nó trả mảng rỗng: app iOS gọi
 * `/phu-de` và coi 404 là "chưa có phụ đề". Đổi hợp đồng đó là làm app hiện
 * một phòng trống mà không ai kiểm.
 *
 * Chỉ nhận video YouTube: phòng phát bằng trình phát YouTube, và link video
 * tự lưu trên R2 không được lộ ra qua đường này.
 */
/** Các URL video của một bài, đủ để chọn track như trang học (`resolveVideoTracks`). */
async function urlCacTrack(lessonId: number) {
  const bai = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: {
      title: true, videoUrl: true,
      section: { select: { courseId: true } },
      details: { select: { videoUrlVi: true, videoUrlEn: true, videoUrlYt: true, defaultVideoTrack: true } },
    },
  });
  if (!bai) return null;
  const legacyYt = idYouTube(bai.videoUrl) ? bai.videoUrl : null;
  return {
    bai,
    vi: bai.details?.videoUrlVi ?? (bai.videoUrl && !legacyYt ? bai.videoUrl : null),
    en: bai.details?.videoUrlEn ?? null,
    yt: bai.details?.videoUrlYt ?? legacyYt,
    macDinh: String(bai.details?.defaultVideoTrack ?? 'YT').toUpperCase(),
  };
}

/** Video riêng của một track + phụ đề riêng HỢP LỆ của nó (URL khớp) — `phuDe: null` nếu chưa có/lệch. */
async function baiRieng(lessonId: number, track: 'VI' | 'EN') {
  const [u, r] = await Promise.all([
    urlCacTrack(lessonId),
    prisma.lessonOwnTranscript.findUnique({
      where: { uk_lesson_own_transcript_track: { lessonId, track } },
      select: { videoUrl: true, lang: true, cues: true, parts: true, soCau: true, soTu: true },
    }),
  ]);
  const urlTrack = u ? (track === 'VI' ? u.vi : u.en) : null;
  const chon = chonNguonPhuDe(track, r, urlTrack, null);
  return { u, urlTrack, phuDe: chon?.loai === 'rieng' ? chon.du : null };
}

/**
 * `?track=auto` ⇒ chọn như trang học: track mặc định của bài nếu nó có video,
 * không thì YouTube (đường cũ), không thì video riêng còn lại.
 */
export async function chonTrackPhong(lessonId: number): Promise<TrackVideo> {
  const u = await urlCacTrack(lessonId);
  if (!u) return 'YT';
  if (u.macDinh === 'VI' && u.vi) return 'VI';
  if (u.macDinh === 'EN' && u.en) return 'EN';
  if (u.yt) return 'YT';
  if (u.vi) return 'VI';
  if (u.en) return 'EN';
  return 'YT';
}

/**
 * Phòng học cho VIDEO RIÊNG (track VI/EN, phát từ R2).
 *
 * ⚠️ KHÔNG trả URL video ở đây. Video riêng có thể là object R2 riêng tư cần
 * ký, và quyền xem bài (đã mua/miễn phí/preview) nằm ở route bài học. Trả
 * `courseId` để trình duyệt gọi đúng route đó (`GET /courses/:cid/lessons/:id`)
 * lấy URL đã ký — cùng một cửa kiểm quyền với trang học, không mở cửa thứ hai.
 */
async function phongHocRieng(lessonId: number, track: 'VI' | 'EN') {
  const { u, urlTrack, phuDe: r } = await baiRieng(lessonId, track);
  if (!u || !urlTrack) throw new NotFoundError('Bài này không có video riêng ở track này');
  const tach = tachTieuDe(u.bai.title);
  const parts: PhanVideo[] = r ? docPhan(r.parts) : [];
  return {
    lessonId,
    courseId: u.bai.section?.courseId ?? null,
    videoId: null,
    nguon: 'r2' as const,
    videoTrack: track,
    tieuDe: track === 'VI' ? (tach.vi ?? tach.en) : tach.en,
    tieuDeVi: track === 'VI' ? null : tach.vi,
    lang: r?.lang ?? (track === 'VI' ? 'vi' : 'en'),
    soCau: r?.soCau ?? 0,
    soTu: r?.soTu ?? 0,
    cues: ((r?.cues as Array<{ t: number; vi?: string; en?: string }> | null) ?? []),
    dichVi: null,
    parts,
    coPhuDe: !!r,
  };
}

/**
 * "Lệnh & code trong video" của video RIÊNG đang phát (track VI/EN) — xem `lenhVideo.ts`.
 *
 * Như phụ đề riêng: chỉ trả khi URL lúc trích KHỚP URL track đang gắn ở bài (video dựng lại ⇒ mốc lệch ⇒ rỗng).
 * YouTube không có (không phải video của mình). Không có dữ liệu ⇒ `coLenh: false` (không 404: trang học hỏi mỗi bài).
 */
export async function lenhVideo(lessonId: number, trackYeuCau?: TrackVideo | 'auto'): Promise<{
  lessonId: number; videoTrack: TrackVideo; coLenh: boolean; items: MucLenhVideo[];
}> {
  const track = !trackYeuCau || trackYeuCau === 'auto' ? await chonTrackPhong(lessonId) : trackYeuCau;
  if (!laTrackRieng(track)) return { lessonId, videoTrack: track, coLenh: false, items: [] };
  const [u, r] = await Promise.all([
    urlCacTrack(lessonId),
    prisma.lessonVideoCommand.findUnique({
      where: { uk_lesson_video_command_track: { lessonId, track } },
      select: { videoUrl: true, items: true },
    }),
  ]);
  const urlTrack = u ? (track === 'VI' ? u.vi : u.en) : null;
  const items = r && urlTrack && r.videoUrl === urlTrack ? docMucLenh(r.items) : [];
  return { lessonId, videoTrack: track, coLenh: items.length > 0, items };
}

export async function phongHoc(lessonId: number, trackYeuCau?: TrackVideo | 'auto') {
  /* Không truyền track ⇒ đường CŨ y nguyên (YouTube). Trình duyệt luôn gửi
     `track`; app iOS không gửi nên không thấy gì đổi. */
  const track = trackYeuCau === 'auto' ? await chonTrackPhong(lessonId) : trackYeuCau;
  if (laTrackRieng(track)) return phongHocRieng(lessonId, track);
  if (track === 'YT') {
    const ra = await phongHocYouTube(lessonId);
    return { ...ra, nguon: 'youtube' as const, videoTrack: 'YT' as const };
  }
  return phongHocYouTube(lessonId);
}

async function phongHocYouTube(lessonId: number) {
  const d = await prisma.lessonTranscript.findUnique({ where: { lessonId }, select: { lessonId: true } });
  if (d) return { ...(await phuDe(lessonId)), coPhuDe: true };

  const bai = await prisma.lesson.findUnique({ where: { id: lessonId }, select: { title: true, videoUrl: true } });
  const videoId = idYouTube(bai?.videoUrl);
  if (!bai || !videoId) throw new NotFoundError('Bài này không có video YouTube để mở phòng học');
  const tach = tachTieuDe(bai.title);
  return {
    lessonId,
    videoId,
    tieuDe: tach.en,
    tieuDeVi: tach.vi,
    lang: 'en',
    soCau: 0,
    soTu: 0,
    cues: [] as CauPhuDe[],
    dichVi: null,
    coPhuDe: false,
  };
}

/** Phụ đề đầy đủ của MỘT video. */
export async function phuDe(lessonId: number) {
  const d = await prisma.lessonTranscript.findUnique({
    where: { lessonId },
    select: {
      videoId: true, lang: true, cues: true, dichVi: true, soCau: true, soTu: true,
      lesson: { select: { title: true } },
    },
  });
  if (!d) throw new NotFoundError('Chưa có phụ đề cho bài này');
  const tach = tachTieuDe(d.lesson.title);
  return {
    lessonId,
    videoId: d.videoId,
    tieuDe: tach.en,
    tieuDeVi: tach.vi,
    lang: d.lang,
    soCau: d.soCau,
    soTu: d.soTu,
    cues: d.cues as CauPhuDe[],
    dichVi: (d.dichVi as string[] | null) ?? null,
  };
}

// ════════════════════════════════════════════════════════════════
// NHẠI THEO (shadowing)
// ════════════════════════════════════════════════════════════════

/**
 * Chỉ PHIÊN ÂM, không chấm bằng LLM.
 *
 * ⚠️ Nhại theo là việc làm hàng chục lần mỗi buổi — mỗi câu một lời gọi
 * LLM thì một buổi học tốn hơn cả ngày dùng chat. Việc cần ở đây không
 * phải "chấm bốn tiêu chí IELTS" mà là một câu hỏi đơn giản: người học có
 * nói ra đúng những từ đó không. Câu hỏi ấy chỉ cần bản phiên âm, và so
 * từ do máy khách làm — vừa rẻ, vừa hiện ngay không phải chờ.
 *
 * ⚠️ AUDIO KHÔNG BAO GIỜ ĐƯỢC LƯU: đi thẳng từ RAM sang Whisper rồi bỏ.
 * Cùng lý lẽ với `chamNoi.service` — giọng nói là dữ liệu sinh trắc học.
 */
export async function nhaiTheo(input: {
  audio: Buffer; filename: string; mimetype: string; cauDich: string;
}) {
  if (!input.audio?.length) throw new BadRequestError('Thiếu audio');

  const tr = await transcribeWithGroq(input.audio, input.filename, input.mimetype, {
    language: 'en',
    // Đưa câu đích làm gợi ý: Whisper bớt phiên âm nhầm tên riêng và thuật
    // ngữ. KHÔNG phải là mớm đáp án — nó vẫn chép đúng cái tai nghe được,
    // gợi ý chỉ thu hẹp không gian từ vựng.
    hints: input.cauDich.slice(0, 400),
    detail: true,
  });

  const chu = (tr.text ?? '').trim();
  const im = (tr as { noSpeechProb?: number }).noSpeechProb;
  const imLang = chu.length < 2 || (typeof im === 'number' && im > 0.6);

  return { chu, imLang };
}
