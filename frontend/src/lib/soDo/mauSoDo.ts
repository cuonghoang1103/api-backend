/**
 * Bảng màu và phép tính tương phản cho sơ đồ Mermaid ngoài CT Work (bài học, đề thi, chat, blog). Phần thuần, test ở `mauSoDo.test.ts`.
 *
 * Mermaid nướng màu thẳng vào SVG nên không dùng được biến CSS; đổi sáng/tối là vẽ lại.
 */

export interface BangMau { giay: string; vien: string; muc: string; phu: string; o: string; oVien: string; khung: string; khungVien: string; nhan: string; nhanNen: string; ghi: string; ghiVien: string }
export const MAU: Record<'sang' | 'toi', BangMau> = {
  sang: { giay: '#fcfcfe', vien: '#d5d8e3', muc: '#1a1c27', phu: '#454a5c', o: '#eef0fe', oVien: '#5b5fc7', khung: '#f3f4f9', khungVien: '#b9bdcf', nhan: '#4a4fb8', nhanNen: '#e3e6fd', ghi: '#fff5d3', ghiVien: '#b98a1d' },
  toi: { giay: '#14151c', vien: '#343746', muc: '#eff0f6', phu: '#bcc0d0', o: '#262a45', oVien: '#8b90ee', khung: '#1b1d28', khungVien: '#4a4e63', nhan: '#a3a8f7', nhanNen: '#2c3160', ghi: '#3a321c', ghiVien: '#c9a13f' },
};
/** Màu lát/nhánh cho pie, mindmap, timeline, journey, gitGraph: đủ khác nhau và đều đọc được bằng chữ `muc`. */
export const LAT: Record<'sang' | 'toi', readonly string[]> = {
  sang: ['#dfe3fd', '#d3f0e2', '#fde7c7', '#fbdbe0', '#d5eaf9', '#e9dcfb', '#e6eccb', '#fbdcc9'],
  toi: ['#333a78', '#1f5440', '#65461a', '#6b2c39', '#1f4b69', '#4f3479', '#46501f', '#6b3c22'],
};

/** Đo và hiện cùng một phông, nên chữ không bị cắt. Be Vietnam Pro có trong gói web, đủ dấu tiếng Việt. */
export const PHONG = "'Be Vietnam Pro', 'Inter', 'Segoe UI', 'Noto Sans', Arial, sans-serif";

export function chuDeSoDo(toi: boolean): { themeVariables: Record<string, unknown>; themeCSS: string } {
  const m = MAU[toi ? 'toi' : 'sang']; const lat = LAT[toi ? 'toi' : 'sang'];
  const theoLat = (ten: string, tu = 0, so = 12) => Object.fromEntries(Array.from({ length: so }, (_, i) => [`${ten}${i + tu}`, lat[i % lat.length]]));
  const chuLat = (ten: string, so = 12) => Object.fromEntries(Array.from({ length: so }, (_, i) => [`${ten}${i}`, m.muc]));
  return {
    themeVariables: {
      darkMode: toi, background: m.giay, fontFamily: PHONG, fontSize: '15px',
      primaryColor: m.o, primaryTextColor: m.muc, primaryBorderColor: m.oVien, secondaryColor: m.khung, secondaryTextColor: m.muc, secondaryBorderColor: m.khungVien,
      tertiaryColor: m.khung, tertiaryTextColor: m.muc, tertiaryBorderColor: m.khungVien, lineColor: m.phu, textColor: m.muc, titleColor: m.muc,
      mainBkg: m.o, nodeBorder: m.oVien, nodeTextColor: m.muc, clusterBkg: m.khung, clusterBorder: m.khungVien, edgeLabelBackground: m.giay,
      actorBkg: m.o, actorBorder: m.oVien, actorTextColor: m.muc, actorLineColor: m.khungVien, signalColor: m.phu, signalTextColor: m.muc,
      labelBoxBkgColor: m.nhanNen, labelBoxBorderColor: m.oVien, labelTextColor: m.muc, loopTextColor: m.muc,
      noteBkgColor: m.ghi, noteBorderColor: m.ghiVien, noteTextColor: m.muc, activationBkgColor: m.nhanNen, activationBorderColor: m.oVien, sequenceNumberColor: m.giay,
      attributeBackgroundColorOdd: m.giay, attributeBackgroundColorEven: m.khung, rowOdd: m.giay, rowEven: m.khung, classText: m.muc,
      labelColor: m.muc, altBackground: m.khung, compositeBackground: m.khung, compositeTitleBackground: m.nhanNen, compositeBorder: m.khungVien, stateBkg: m.o, stateBorder: m.oVien,
      stateLabelColor: m.muc, specialStateColor: m.phu, innerEndBackground: m.phu, transitionColor: m.phu, transitionLabelColor: m.muc,
      sectionBkgColor: m.khung, altSectionBkgColor: m.giay, sectionBkgColor2: m.nhanNen, taskBkgColor: m.nhanNen, taskBorderColor: m.oVien, taskTextColor: m.muc,
      taskTextLightColor: m.muc, taskTextDarkColor: m.muc, taskTextOutsideColor: m.muc, taskTextClickableColor: m.nhan, activeTaskBkgColor: lat[2], activeTaskBorderColor: m.ghiVien,
      doneTaskBkgColor: lat[1], doneTaskBorderColor: m.khungVien, critBkgColor: lat[3], critBorderColor: toi ? '#ff8a8a' : '#b3261e', gridColor: m.khungVien, todayLineColor: toi ? '#ff8a8a' : '#b3261e',
      ...theoLat('fillType', 0, 8), ...theoLat('cScale'), ...theoLat('cScaleInv'), ...chuLat('cScaleLabel'), scaleLabelColor: m.muc,
      ...theoLat('pie', 1), pieTitleTextColor: m.muc, pieSectionTextColor: m.muc, pieLegendTextColor: m.muc, pieStrokeColor: m.giay, pieOuterStrokeColor: m.khungVien, pieOpacity: '1',
      ...theoLat('git', 0, 8), ...chuLat('gitBranchLabel', 8), ...theoLat('gitInv', 0, 8), commitLabelColor: m.muc, commitLabelBackground: m.khung, tagLabelColor: m.muc, tagLabelBackground: m.nhanNen, tagLabelBorder: m.oVien,
      quadrant1Fill: lat[1], quadrant2Fill: lat[0], quadrant3Fill: lat[3], quadrant4Fill: lat[2], quadrant1TextFill: m.muc, quadrant2TextFill: m.muc, quadrant3TextFill: m.muc, quadrant4TextFill: m.muc,
      quadrantPointFill: m.nhan, quadrantPointTextFill: m.muc, quadrantXAxisTextFill: m.muc, quadrantYAxisTextFill: m.muc, quadrantTitleFill: m.muc, quadrantInternalBorderStrokeFill: m.khungVien, quadrantExternalBorderStrokeFill: m.khungVien,
      requirementBackground: m.o, requirementBorderColor: m.oVien, requirementTextColor: m.muc, relationColor: m.phu, relationLabelBackground: m.giay, relationLabelColor: m.muc,
      personBkg: m.o, personBorder: m.oVien, archEdgeColor: m.phu, archEdgeArrowColor: m.phu, archGroupBorderColor: m.khungVien,
      xyChart: { backgroundColor: m.giay, titleColor: m.muc, xAxisTitleColor: m.muc, xAxisLabelColor: m.muc, xAxisTickColor: m.phu, xAxisLineColor: m.phu, yAxisTitleColor: m.muc, yAxisLabelColor: m.muc, yAxisTickColor: m.phu, yAxisLineColor: m.phu, plotColorPalette: [m.oVien, m.ghiVien, toi ? '#5ec79b' : '#1f8a5b'].join(',') },
    },
    themeCSS: `
      .node rect, .node polygon, .node circle, .node ellipse, .node path { stroke-width: 1.4px; }
      .edgeLabel, .edgeLabel text, .messageText, .loopText, .labelText, .transitionLabel { font-size: 13.5px; }
      .cluster-label text { font-weight: 600; }
      .edgeLabel rect, .edgeLabel .label rect, .labelBkg { fill: ${m.giay}; background-color: ${m.giay}; opacity: 1; }
    `,
  };
}

// ─── Tương phản ──────────────────────────────────────────────────

type Rgb = readonly [number, number, number];
/** Đọc `#rgb`, `#rrggbb`, `rgb()`, `rgba()`. Trong suốt hoặc không phải màu ⇒ null. */
export function docMau(s: string | null | undefined): Rgb | null {
  const v = String(s ?? '').trim().slice(0, 60);
  const h = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v)?.[1];
  if (h) { const d = h.length === 3 ? [...h].map((c) => c + c).join('') : h; return [0, 2, 4].map((i) => parseInt(d.slice(i, i + 2), 16)) as unknown as Rgb; }
  const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+))?/i.exec(v);
  return m && Number(m[4] ?? 1) >= 0.5 ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}
const sang = ([r, g, b]: Rgb) => { const f = (x: number) => { const c = x / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
export function tuongPhan(a: Rgb, b: Rgb): number { const [x, y] = [sang(a), sang(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
/** Chữ tối hay sáng đọc rõ hơn trên nền này. */
export const chuTrenNen = (nen: Rgb): string => (tuongPhan([18, 19, 26], nen) >= tuongPhan([255, 255, 255], nen) ? '#12131a' : '#ffffff');
export const AA = 4.5;
