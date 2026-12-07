/**
 * Đề ĐA NGÔN NGỮ (JS · Java · Python) cho bộ dựng `bai()` — 07/12/2026. Spec: docs/codelab-authoring/DA-NGON-NGU.md.
 * Lõi (kiểu, chuyển đổi, code khởi đầu, harness, so sánh): frontend/src/components/code-lab/cham/daNgon.mjs.
 *
 * dungDaNgon() nhận các kiểm JS ĐÃ tính `mongDoi` và trả:
 *   - `du` cho từng kiểm: `{ args, mong }` (kiểm thường — tham số + kết quả dạng DỮ LIỆU, kết quả = lời giải JS chạy
 *     trên đúng tham số đó) hoặc `{ sinh: 1 }` (kiểm hiệu năng — máy chấm chạy lại `goi` để sinh đầu vào);
 *   - `daNgon` cho tests_json: { phienBan, ham, kieu, ngon, khoiDau: { java, python } }.
 * Mọi kiểm đều được thử VÒNG TRÒN: chạy lại `goi` với hàm trả về kết quả của lời giải (qua JSON, đúng đường máy chấm
 * Java/Python đi) ⇒ phải ra lại `mongDoi`. Kiểm hiệu năng lệch ⇒ ném lỗi (đề không chấm được bằng ngôn ngữ khác);
 * kiểm thường lệch ⇒ ghi cảnh báo (kiểm dữ liệu vẫn đúng: so giá trị trả về trên cùng đầu vào).
 */
import vm from 'node:vm';
import {
  docKieu, tenThamSoJs, maBatThamSo, maTomTat, MA_CHUYEN_JS, bangSau, khoiDauJava, khoiDauPython,
} from '../../../../frontend/src/components/code-lab/cham/daNgon.mjs';

export const PHIEN_BAN_DA_NGON = 1;
export const NGON_KHAC = ['java', 'python'];

const imLang = { log() {}, info() {}, warn() {}, error() {}, debug() {} };

function chayVm(ma, ctx, timeout) {
  return vm.runInContext(ma, ctx || vm.createContext({ console: imLang }), { timeout });
}

/**
 * @param {{ ten: string, ham: string, kieu: string, dau: string, giai: string,
 *           kiem: Array<{ goi: string, mongDoi: unknown, perf?: boolean, saiSo?: number }>, timeoutMs?: number }} o
 * @returns {{ du: object[], daNgon: object, canhBao: string[] }}
 */
export function dungDaNgon(o) {
  const { ten, ham, kieu, dau, giai } = o;
  const timeout = o.timeoutMs || 8000;
  const ten0 = tenThamSoJs(dau, ham) || tenThamSoJs(giai, ham) || [];
  let spec;
  try { spec = docKieu(kieu, ham, ten0); } catch (e) { throw new Error(`${ten}: kieu — ${e.message}`); }
  const kieuVao = JSON.stringify(spec.vao.map((v) => v.kieu));
  const canhBao = [];
  // một realm có sẵn lời giải + bộ đổi dữ liệu, dùng lại cho mọi kiểm (lời giải không giữ trạng thái giữa các lần gọi)
  const ctxGiai = vm.createContext({ console: imLang });
  chayVm(MA_CHUYEN_JS + giai, ctxGiai, timeout);
  const du = o.kiem.map((k, i) => {
    const nhan = `${ten}: kiểm ${i + 1}`;
    let callsJson;
    try { callsJson = chayVm(maBatThamSo(k.goi, spec), null, timeout); } catch (e) {
      throw new Error(`${nhan} — không bắt được tham số theo kieu "${spec.chuoi}": ${e && e.message ? e.message : e}`);
    }
    // lời giải JS trên đúng tham số đã bắt (qua JSON — như Java/Python nhận) ⇒ mảng kết quả dạng dữ liệu
    ctxGiai.__ctCalls = callsJson;
    let raJson;
    try {
      raJson = chayVm(`JSON.stringify(JSON.parse(__ctCalls).map(function (a) { return __ctJs2Dl(${JSON.stringify(spec.ra)}, ${ham}.apply(null, a.map(function (x, j) { return __ctDl2Js(${kieuVao}[j], x); }))); }))`, ctxGiai, timeout);
    } catch (e) {
      throw new Error(`${nhan} — kết quả lời giải không khớp kiểu ra "${spec.ra}": ${e && e.message ? e.message : e}`);
    } finally { delete ctxGiai.__ctCalls; }
    // vòng tròn: chạy lại goi, lời gọi thứ n trả về kết quả n (qua JSON) ⇒ phải ra lại mongDoi
    let tt;
    try { tt = JSON.parse(chayVm(maTomTat(k.goi, spec, raJson), null, timeout)); } catch (e) {
      tt = { $loi: String(e && e.message ? e.message : e) };
    }
    const khop = bangSau(tt, k.mongDoi, k.saiSo);
    const calls = JSON.parse(callsJson);
    if (k.perf || calls.length !== 1) {
      if (!khop) throw new Error(`${nhan}${k.perf ? ' (hiệu năng)' : ''} — chạy lại goi với kết quả qua JSON ra ${JSON.stringify(tt).slice(0, 160)}, mongDoi ${JSON.stringify(k.mongDoi).slice(0, 120)}`);
      return { sinh: 1 };
    }
    if (!khop) canhBao.push(`${nhan}: kiểm JS không chỉ so giá trị trả về — bản dữ liệu so giá trị trả về trên cùng đầu vào`);
    if (callsJson.length > 20000) throw new Error(`${nhan} — tham số ${callsJson.length} ký tự: kiểm lớn phải là kiểm hiệu năng (perf), không chép dữ liệu`);
    return { args: calls[0], mong: JSON.parse(raJson)[0] };
  });
  return {
    du,
    canhBao,
    daNgon: {
      phienBan: PHIEN_BAN_DA_NGON,
      ham,
      kieu: spec.chuoi,
      ngon: NGON_KHAC,
      khoiDau: { java: khoiDauJava(spec), python: khoiDauPython(spec) },
    },
  };
}
