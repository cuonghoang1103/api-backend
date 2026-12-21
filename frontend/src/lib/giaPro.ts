/**
 * Hai giá Pro cùng tồn tại (chủ web chốt 22/12/2026, WEB-03): "Giá trên web" (đọc từ GET /pro/plans) và "Giá trong app"
 * (App Store tại Việt Nam, ghi ở đây). ⛔ Đổi giá ở App Store Connect thì sửa hằng số này + `pro.gia` của các trang app.
 */
export const GIA_APP = { thang: '49.000 ₫', nam: '399.000 ₫' } as const;

export const CHU_HAI_GIA = {
  vi: {
    web: 'Giá trên web', app: 'Giá trong app',
    giaApp: `${GIA_APP.thang}/tháng hoặc ${GIA_APP.nam}/năm (App Store tại Việt Nam; giá chính xác hiện trong app)`,
    giaiThich: 'Mua ở đâu thì theo giá ở đó. Quyền Pro là một, dùng chung trên web và các app.',
    thang: (n: number) => `${n} tháng`, xemWeb: 'Xem giá và mua trên web',
  },
  en: {
    web: 'Price on the web', app: 'Price in the app',
    giaApp: `${GIA_APP.thang}/month or ${GIA_APP.nam}/year (App Store in Vietnam; the exact price is shown in the app)`,
    giaiThich: 'You pay the price of the place you buy from. Pro access is one and the same on the web and in the apps.',
    thang: (n: number) => `${n} month${n > 1 ? 's' : ''}`, xemWeb: 'See prices and buy on the web',
  },
};
