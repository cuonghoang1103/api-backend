/**
 * TÊN TIẾNG VIỆT CỦA MÔN ACADEMY (24/12/2026). Tên môn trên web phần lớn là tiếng Anh, còn người học gõ "môn thị giác máy tính", "kinh tế vi mô", "triết Mác" ⇒
 * bộ tìm theo chữ không nối được. Mỗi dòng: các cách gọi, dấu "=", rồi mã môn (môn hợp nhất đứng trước). Gõ không dấu vẫn khớp, gõ có dấu thì phải đúng dấu. Thêm môn mới thì thêm vào đây;
 * mã không còn trên web thì tự bỏ qua lúc trả lời.
 */
import { boDauThuong } from '../services/search/bm25.js';

const BANG = `
thị giác máy tính, xử lý ảnh = CPV301 CVI301
học máy, máy học = AIL303m MCL201 AIL304m
học sâu, mạng nơ ron = DPL302m DPL303m
học tăng cường = REL301m
xử lý ngôn ngữ tự nhiên = NLP301c NLP401
ai tạo sinh, trí tuệ nhân tạo tạo sinh = GAI401
vận hành mô hình học máy = MLO401
tối ưu hoá, tối ưu lồi = MAO303 CVO201
khoa học dữ liệu = DSI201 DSP391m
phân tích dữ liệu = DTA301 EDA301 AMA401
khai phá dữ liệu, khai thác dữ liệu = DBM302m DBM301 DAM311
dữ liệu lớn = BDI302c ABA201c
trực quan hoá dữ liệu = IDV301 DID301
kinh doanh thông minh = ITB302c TBI301c
phân tích kinh doanh = IBA201 BDA201 PBA301
xác suất thống kê, thống kê xác suất, xác suất và thống kê = MAS291 IPY111 PSI221
thống kê ứng dụng, thống kê kinh doanh = MAS202
toán rời rạc = MAD101 MAD102
đại số tuyến tính = MAA102 MLT201
giải tích = MAC103 CAL111 CAL121
toán kỹ thuật, toán cho kỹ thuật = MAE101
cấu trúc dữ liệu, cấu trúc dữ liệu và giải thuật, giải thuật = CSD201 CSD203 CSD202
hệ điều hành, nguyên lý hệ điều hành = OSG202 OSG203
mạng máy tính = NWC204 NWC203c NWC303
kiến trúc máy tính, tổ chức máy tính = CEA201 CEA103
nhập môn khoa học máy tính, khoa học máy tính = CSI106 CSI104 ICS101
nhập môn kỹ thuật phần mềm = SWE202c SWE201c
yêu cầu phần mềm, phân tích yêu cầu phần mềm = SWR302
kiểm thử phần mềm = SWT301
kiến trúc phần mềm, thiết kế phần mềm = SWD392
đồ án phần mềm, dự án phần mềm = SWP391 SEP490
quản lý dự án, quản trị dự án = PMG201c GPM201c PIM201c
cơ sở dữ liệu, hệ quản trị cơ sở dữ liệu = DBI202 IDB201 DBD301
lập trình hướng đối tượng = PRO192 LAB211
nhập môn lập trình, lập trình cơ bản, cơ sở lập trình = PRF192 PFP191 PRF193
lập trình web java = PRJ301 PRJ302
lập trình di động, lập trình mobile = PRM393 PRM392 MMA301
lập trình game, phát triển game, làm game = PRU213 FGU301 AGU301
thiết kế game = GDC301
lập trình hệ thống = SPF291
điện toán đám mây = CLC301c PRC392c
internet vạn vật, vạn vật kết nối = IOT102
hệ thống nhúng, lập trình nhúng = EBS211 EBS311 PEB301
vi điều khiển = MCP201 MIP201
mạch điện tử = ELC201 ECI101
mạch số, thiết kế mạch số, điện tử số = DIC201 DCD301
vi mạch, thiết kế vi mạch, thiết kế ic = ICI211 DIC301 AIC301
linh kiện bán dẫn, bán dẫn = SDI101m
xử lý tín hiệu số = DGT302
điều khiển số, đo lường điều khiển = DCO301 MCE201
cảm biến = SEA301
robot, nhập môn robot = RAI101 RRC301
máy tính lượng tử, tính toán lượng tử = QTC211 QTM321
ô tô, hệ thống ô tô, điện ô tô = ASI101 AEE301 ACS201
an toàn thông tin, nhập môn an toàn thông tin = IAO202 IAO201c
an ninh mạng, vận hành an ninh mạng = CSO301 AIS201
mật mã, mật mã học, mã hoá ứng dụng = CRY303c CAC301
điều tra số, pháp y số, pháp chứng số = FRS301 FRS302
phân tích mã độc, mã độc = IAM302 IAM303
kiểm thử xâm nhập, hacker mũ trắng, tấn công kiểm thử = HOD402
bảo mật web, bảo mật ứng dụng web = MAW301
quản lý rủi ro hệ thống thông tin = IAA202 PRS201
hệ thống thông tin, hệ thống thông tin quản lý = ITA203c ISD201
phân tích thiết kế hệ thống, phân tích và thiết kế hệ thống = ITA301
hoạch định nguồn lực doanh nghiệp = ISM302 SAP312 SAP311
đạo đức nghề nghiệp, đạo đức công nghệ thông tin, đạo đức trong cntt = ITE302c ITE303c EPE301c
chuyển đổi số = BDT202c BDT201c DTF201c
chính phủ điện tử = EGA301
thiết kế giao diện, thiết kế ui ux, trải nghiệm người dùng = WDU203c WDU202c
thiết kế web = WED201c
tư duy thiết kế = DET101c
thương mại điện tử = EEC101 ISC301 DME201c
thanh toán điện tử = EPT301 PSE301
kinh tế vi mô, vi mô = ECO111 CME501
kinh tế vĩ mô, vĩ mô = ECO121 CEM501
kinh tế quốc tế = ECO201
môi trường kinh doanh = ECO102
nguyên lý kế toán, kế toán, kế toán cơ bản = ACC101 FAC201 ACC302
kế toán tài chính = FAC201 ACC101
kế toán quản trị = ACC302
phân tích báo cáo tài chính = ACC305
tài chính doanh nghiệp = FIN202 FIN303
tài chính cá nhân = PSF201
tài chính hành vi = IBF201
tài chính quốc tế = IBF301 IFI301
thị trường tài chính = FIN301
quản trị rủi ro tài chính, rủi ro tài chính = FIN406 RMI301
phái sinh, chứng khoán phái sinh = FIN402
phân tích kỹ thuật, phân tích kỹ thuật chứng khoán = FIN305 ATA301
danh mục đầu tư, đầu tư tài chính, đầu tư chứng khoán = IPM301 AAP301
thẩm định dự án đầu tư = BKG303
tiền số, tiền mã hoá, chuỗi khối, blockchain = FTP301 BDF201
ngân hàng số = BFD301 BFT201
quản trị học, nhập môn quản trị = MGT103
quản trị nhân sự, quản trị nguồn nhân lực, nhân sự = HRM202c
hành vi tổ chức = OBE102c
quản trị chiến lược = STM301 IBS301m
quản trị vận hành, quản lý vận hành = OPM301 IOM201
quản trị chuỗi cung ứng, quản lý chuỗi cung ứng, chuỗi cung ứng, logistics = SCM201 SCM202 SCM303
quản lý kho, quản trị tồn kho, tồn kho = IVM301
xuất nhập khẩu = IEI301
thương mại quốc tế = GLI202
hải quan, hải quan điện tử = GLC301
vận tải biển, vận tải quốc tế, vận tải hàng không = GSF301 GLT301 GLA301
thu mua, quản trị mua hàng = SCM302 PCM301 PSS301
kinh doanh quốc tế = IBI101 IBS301m
quản lý chất lượng = LQM301c
khởi nghiệp = EXE101 EXE201
lãnh đạo, kỹ năng lãnh đạo = LDS301 LCT301c
đàm phán, kỹ năng đàm phán = SSN302 IBC201
luật kinh doanh, luật kinh tế = LAW102 LEI201
sở hữu trí tuệ = IPR102
nguyên lý marketing, marketing căn bản, tiếp thị căn bản = MKT101 MMK101 MKG101
marketing số, tiếp thị số = DMS302m DMA302m DME201c
marketing mạng xã hội, truyền thông mạng xã hội = MKT208c MSM201c
nghiên cứu thị trường = MKT301 MKR301
hành vi người tiêu dùng, hành vi khách hàng = MKT201 TTM203
quản trị marketing = MMG301
quản trị thương hiệu, thương hiệu = BRA301 BRA201
quảng cáo = CAA201 CAD301
quan hệ công chúng = PRE203 PRE301
truyền thông marketing tích hợp = IMC201 MKT304 IMC301c
truyền thông khủng hoảng, xử lý khủng hoảng = CCM301 CRM301
truyền thông liên văn hoá, giao tiếp liên văn hoá, giao thoa văn hoá = ECC302c EIC301 MCO302
kỹ năng bán hàng, quản trị bán hàng = SAL301 SMG301
viết sáng tạo = CMC201c
viết truyền thông, viết báo = WMC201
tổ chức sự kiện, quản lý sự kiện = EVN301 EVP201 EPO201
sản xuất video, làm phim, dựng phim = VDP301 AVP201
môn âm thanh, sản xuất âm thanh, thiết kế âm thanh = SDP201
nhiếp ảnh, chụp ảnh = PFD201
du lịch, nhập môn du lịch, khách sạn, nhà hàng khách sạn = HMO102 TTM201
địa lý du lịch = TTG201
lễ tân = LOD222
buồng phòng = LOD213
pha chế, quầy bar = RES223
hoạt hình, nguyên lý hoạt hình = DTG303 ANT401
mô hình 3d, dựng hình 3d = ANM322 ANM313
thiết kế nhân vật = ANC302
kịch bản phân cảnh = ANS301
hình hoạ, vẽ tĩnh vật, vẽ chân dung = DRS102 DRP101
phối cảnh, luật xa gần = PST202
vẽ kỹ thuật số = DGP201
nghệ thuật chữ, kiểu chữ = TPG203 TPG302
lịch sử mỹ thuật = HOA102
mỹ học = AET102c
thiết kế bao bì = ADP301
triết học, triết học mác, triết học mác lênin, triết mác = MLN111
kinh tế chính trị, kinh tế chính trị mác lênin = MLN122
chủ nghĩa xã hội khoa học, chủ nghĩa xã hội = MLN131
tư tưởng hồ chí minh = HCM202
lịch sử đảng = VNR202
văn hoá việt nam = VNC104
kỹ năng giao tiếp, làm việc nhóm, kỹ năng làm việc nhóm = SSG105 SSG104
thuyết trình, kỹ năng thuyết trình, nói trước công chúng = SSC302c SSC302m DPS201c
kỹ năng học tập, kỹ năng học đại học = SSL101c SSA101
phương pháp nghiên cứu, nghiên cứu khoa học = RMB301 KLR301c RMC301 ENW493c
viết học thuật = ENW492c ENW493c
dẫn luận ngôn ngữ, ngôn ngữ học = LTG202 LTG201
ngữ âm, ngữ âm tiếng anh = ENP102 ENP203
cú pháp tiếng anh = EST301
từ pháp, hình thái học tiếng anh = EMP301
ngữ nghĩa học = SEM301 SEM101
ngôn ngữ học xã hội = ESL301 ESL101
văn học anh mỹ, văn học anh = LIT301 LIT302
biên dịch, biên dịch tiếng anh = ELT302 ELT402
phiên dịch, phiên dịch tiếng anh = ELI302 ELI402
tiếng anh thương mại, tiếng anh kinh doanh = ENM302 ENM402 EBC301c
tiếng anh khách sạn = ENH301 ENH401
tiếng nhật sơ cấp, tiếng nhật cơ bản = JPD113 JPD123 JPD133
tiếng nhật trung cấp = JPD316 JPD326
tiếng nhật công nghệ thông tin, tiếng nhật cntt, tiếng nhật it = JIT401 JIS401
văn hoá nhật bản = JSC301m
tiếng hàn, tiếng hàn sơ cấp, tiếng hàn cơ bản = KRL112 KRL122 IKL001
tiếng hàn trung cấp = KRL312 KRL322
tiếng hàn thương mại = KBL401
tiếng trung sơ cấp, tiếng trung cơ bản = CHN113 CHN123 CHI111
tiếng trung thương mại = CIB301 CIB401
văn hoá trung quốc = CHC401 CCS401
ngữ pháp tiếng trung = CHG401
văn học trung quốc = CCL401
môn thực tập, thực tập ojt = OJT202
`;
/** Chữ CÓ DẤU đưa về một cách viết: "hóa" = "hoá", "kĩ" = "kỹ". */
export const chuanDau = (tu: string): string => { const d = tu.normalize('NFD').toLowerCase(); const thanh = /[\u0300\u0301\u0303\u0309\u0323]/.exec(d)?.[0] ?? ''; return d.replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').replace(/^([^aeiou\u0302\u0306\u031b]+)y$/, '$1i') + thanh; };
const tach = (s: string): Array<{ d: string; k: string }> => (s.normalize('NFC').match(/[\p{L}\p{N}]+/gu) ?? []).map((w) => ({ d: chuanDau(w), k: boDauThuong(w).replace(/^([^aeiou]+)y$/, '$1i') }));
const DS = BANG.trim().split('\n').flatMap((d) => { const [ten, ma] = d.split(' = '); return ten!.split(', ').map((t) => ({ tu: tach(t), dai: t.length, ma: ma!.split(' ') })); }).sort((a, b) => b.tu.length - a.tu.length || b.dai - a.dai);
export const MA_MON_VIET: readonly string[] = [...new Set(DS.flatMap((d) => d.ma))];
/** Từ gõ không dấu khớp mọi dấu; gõ có dấu thì phải đúng dấu ("mà đọc" không phải "mã độc"). */
const hop = (go: { d: string; k: string }, ten: { d: string; k: string }): boolean => go.k === ten.k && (go.d === ten.d || !/[\u0300-\u036fđ]/.test(go.d));
/**
 * Mã môn ứng với tên tiếng Việt có trong câu; tên dài thắng tên ngắn nằm trong nó. So CÓ DẤU trước: "vĩ mô" chỉ ra kinh tế vĩ mô. Gõ không dấu mà trùng nhiều môn
 * ("kinh te vi mo") thì trả cả các môn, xen kẽ, và `trung` = true. Tên từ ba chữ trở lên gõ sai dấu vẫn nhận, khi không tên nào khớp đúng. THUẦN.
 */
export function monTheoTenViet(cau: string, toiDa = 3): { ma: string[]; trung: boolean } {
  const c = tach(cau); const ra: string[] = []; let trung = false;
  for (let i = 0; i < c.length;) {
    const o = (so: (a: { d: string; k: string }, b: { d: string; k: string }) => boolean, it = 1) => { const n = DS.find((d) => d.tu.length >= it && d.tu.length <= c.length - i && d.tu.every((t, j) => so(c[i + j]!, t)))?.tu.length ?? 0; return n ? DS.filter((d) => d.tu.length === n && d.tu.every((t, j) => so(c[i + j]!, t))) : []; };
    let ds = o(hop); if (!ds.length) ds = o((a, b) => a.k === b.k, 3); if (!ds.length) { i++; continue; }
    const dung = ds.filter((d) => d.tu.every((t, j) => c[i + j]!.d === t.d)); if (dung.length) ds = dung; if (ds.length > 1) trung = true;
    for (let j = 0; ds.some((d) => j < d.ma.length); j++) for (const d of ds) if (d.ma[j]) ra.push(d.ma[j]!); i += ds[0]!.tu.length;
  }
  return { ma: [...new Set(ra)].slice(0, toiDa), trung };
}
export const maTheoTenViet = (cau: string, toiDa = 3): string[] => monTheoTenViet(cau, toiDa).ma;
