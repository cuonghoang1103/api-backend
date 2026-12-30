import { modun, app, doan, viet } from './_fa.mjs';

export default modun('fa-0-9-bat-dau-khi-khong-co', '0.9 Checking input', [

  doan({
    ten: ['A bill for the tailor', 'Hóa đơn ở tiệm may'],
    mo: ['Mai sees a strange total on a bill. What does the API send for each number of buttons? Read the JSON value or the status as shown.', 'Mai thấy tổng tiền trên hóa đơn lạ quá. Với từng số nút áo, API trả gì? Đọc giá trị JSON hoặc mã HTTP theo từng dòng.'],
    ma: app + `
@app.post("/bill")
def bill(buttons: int):
    return {"cost": buttons * 3}
`,
    ca: [['post("/bill?buttons=4")', 12, 'json()["cost"]'], ['post("/bill?buttons=four")', 422],
      ['post("/bill", json={"buttons":4})', 422]],
    goiY: ['A simple parameter outside the path comes from the query.', 'Tham số đơn giản nằm ngoài đường dẫn được lấy từ phần truy vấn.'],
    sai: [[['FastAPI converts the text before multiplication.', 'FastAPI đổi chữ thành số trước khi nhân.'], ['444',422,422]],
      [['The JSON body does not fill the query.', 'Phần thân JSON không điền hộ tham số truy vấn.'], [12,422,200]]],
    gt: ['The bad text never reaches the calculation. The third caller sent a body, but the route asked for a query parameter.', 'Chữ sai kiểu bị chặn trước phép tính. Người thứ ba gửi phần thân, trong khi hàm đòi tham số truy vấn.'],
  }),
  viet({
    ten: ['Paint for the stage', 'Sơn cho sân khấu'],
    mo: ['The stage crew orders paint by the can. A typo used to reach the price function and break the order screen.', 'Đội dựng sân khấu đặt sơn theo lon. Hôm trước có người gõ chữ vào ô số lượng, hàm tính giá gặp lỗi làm cả màn hình đặt hàng đứng lại.'],
    yeu: ['Write `price(cans)` for `GET /paint`. Require an integer query `cans` from 1 to 8. Return 200 with `{"total":…}` at 15 per can. Invalid input gets 422.', 'Viết `price(cans)` cho `GET /paint`. Bắt buộc có số nguyên `cans` từ 1 đến 8 trong truy vấn. Trả 200 cùng `{"total":…}`, mỗi lon giá 15. Dữ liệu sai nhận 422.'],
    giai: app + `from fastapi import Query

@app.get("/paint")
def price(cans: int = Query(ge=1, le=8)):
    return {"total": 15 * cans}
`,
    sai: [[['A negative order must fail.', 'Đơn số lượng âm phải bị từ chối.'], ['ge=1, ', '']],
      [['Eight cans still fit.', 'Tám lon vẫn vừa xe.'], ['le=8', 'lt=8']]],
    dung: ['15 * cans', 'sum(15 for _ in range(cans))'],
    ca: [['get("/paint?cans=2")',200,{total:30}], ['get("/paint?cans=8")',200,{total:120}],
      ['get("/paint?cans=-1")',422,['query.cans']], ['get("/paint?cans=9")',422,['query.cans']],
      ['get("/paint?cans=two")',422,['query.cans']], ['get("/paint")',422,['query.cans']]],
    goiY: ['Use Query for both ends of the range.', 'Dùng Query để đặt cả hai đầu khoảng.'],
    gt: ['The framework checks the value before calling price. The function can now work with a number in the allowed range.', 'FastAPI kiểm giá trị trước khi gọi price. Khi vào hàm, số lon đã nằm trong khoảng cho phép.'],
  }),
]);
