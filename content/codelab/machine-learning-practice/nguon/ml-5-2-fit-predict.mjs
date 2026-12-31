import { modun, doc, viet, sk, tron } from './_ml.mjs';

export default modun('ml-5-2-fit-predict',
  doc('A reading at the dock|Số đo ở bến phà',
    'A tide gauge reports centimetres. Its transformer subtracts the training mean, then a model predicts minutes of delay from the centred value z.|Trạm thuỷ triều báo mực nước theo cm. Bộ biến đổi trừ trung bình tập học, sau đó mô hình lấy số đã đổi z để dự đoán số phút phà trễ.',
    `train = [10, 14, 18]
mean = sum(train)/len(train)
z = 20 - mean
delay = 3 + 2*z`,
    ['mean','z','delay'],['14.0','6.0','15.0'],
    [['Keep the training reference.|Bạn giữ mốc tập học.',1,'0.0'],['Use the transformed value.|Bạn dùng số đã đổi.',2,'43.0']],
    'Only the last step estimates time.|Chỉ bước cuối ước lượng thời gian.',
    'The gauge reads 6 cm above the fitted mean and the forecast is 15 minutes. The crew needs errors on later trips before using this estimate. Rough weather may change the relation.|Mực nước cao hơn mốc đã học 6 cm nên máy dự báo trễ 15 phút. Trước khi dùng con số này, đội phà cần đo lỗi trên chuyến sau. Thời tiết xấu có thể làm quan hệ ấy thay đổi.'),
  viet('The next print run|Mẻ in tiếp theo',
    'A print shop estimates ink in grams from sheet counts. The operator wants both the transformed input and the forecast to check a new API.|Xưởng in ước lượng lượng mực theo gam từ số tờ. Khi thử API mới, thợ in cần xem cả đầu vào đã đổi lẫn dự báo.',
    'Train lists (sheets, grams) with at least two distinct counts when nonempty. New lists counts. Build one-column tables, call StandardScaler.fit_transform on training counts and fit LinearRegression with an intercept on those values and grams. Transform new counts with the same scaler and predict. Return a list of float pairs (standard score, grams) in order. Either list empty gives [].|train gồm các cặp số tờ và số gam, có ít nhất 2 mức số tờ nếu có dữ liệu. new là danh sách số tờ. Bạn tạo bảng 1 cột, gọi StandardScaler.fit_transform trên số tờ tập học rồi dùng kết quả và số gam để fit LinearRegression có hệ số chặn. Dùng lại bộ chuẩn hoá để transform số tờ mới rồi predict. Trả danh sách cặp float điểm chuẩn hoá và số gam theo thứ tự. Một bên rỗng trả [].',
    'ink(train, new)', `from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression
if not train or not new:
    return []
scale = StandardScaler()
z = scale.fit_transform([[x] for x,y in train])
model = LinearRegression().fit(z, [y for x,y in train])
fresh = scale.transform([[n] for n in new])
return [(round(float(row[0]),3), round(float(g),3)) for row,g in zip(fresh,model.predict(fresh))]`,
    [['[(2,5),(6,13)], [8,4]','[(2.0, 17.0), (0.0, 9.0)]'],['[(1,4),(3,4)], [1]','[(-1.0, 4.0)]'],['[(2,9),(4,5)], [5]','[(2.0, 3.0)]'],['[], [1]','[]'],['[(2,4),(3,5)], []','[]']],
    [['Reuse the old scale.|Bạn dùng lại thang đo cũ.','scale.transform','scale.fit_transform'],['Predict on transformed inputs.|Bạn dự đoán trên đầu vào đã đổi.','model.predict(fresh)','model.predict([[n] for n in new])']],
    `from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression
if not new or not train:
    return []
x,y = zip(*train)
s = StandardScaler()
m = LinearRegression().fit(s.fit_transform(list(zip(x))),y)
values = s.transform(list(zip(new)))
return list(zip(values.ravel().round(3).tolist(),m.predict(values).round(3).tolist()))`,
    'A single count still needs a row and a column.|Một số tờ duy nhất vẫn cần cả hàng lẫn cột.',
    'Eight sheets sit two standard deviations above the mean and need an estimated 17 g. The shop should test the forecast on fresh runs. A different paper stock may use more ink.|Mẻ 8 tờ cao hơn trung bình 2 độ lệch chuẩn, dự kiến dùng 17 g. Xưởng cần kiểm tra dự báo trên những mẻ mới. Đổi loại giấy có thể làm lượng mực tăng.',{...sk,...tron}),
  viet('A changing quote|Báo giá đổi theo khách đi cùng',
    'A photo lab sends the same order alone and with other orders. The API should give the same quote both times, even when the batch changes.|Tiệm ảnh gửi cùng một đơn lẻ rồi gửi lại cùng nhiều đơn khác. API cần báo cùng mức giá cho đơn ấy dù cả đợt đã thay đổi.',
    'Each row gives an order ID as str and two quotes in thousands of đồng, alone and in a batch. Return the IDs in input order where the absolute difference exceeds tolerance in the same unit. IDs are unique, tolerance is nonnegative and empty rows give [].|Mỗi dòng rows gồm mã đơn kiểu str và 2 giá tính theo nghìn đồng khi gửi riêng và gửi chung. Trả danh sách mã theo thứ tự đầu vào nếu chênh lệch tuyệt đối vượt tolerance cùng đơn vị. Mã duy nhất, tolerance không âm, rows rỗng trả [].',
    'drift(rows, tolerance)', 'return [key for key,a,b in rows if abs(a-b)>tolerance]',
    [["[('b',8,10),('a',10,7),('c',5,5)], 1","['b', 'a']"],["[('m',9,10)], 1","[]"],["[('p',3,3)], 0","[]"],['[], 1','[]']],
    [['Price can fall too.|Giá cũng có thể giảm.','abs(a-b)','b-a'],['Allow the stated tolerance.|Bạn cho phép sai lệch trong mức đã nêu.','>tolerance','>=tolerance']],
    `out = []
for key, single, batch in rows:
    if batch < single-tolerance or batch > single+tolerance:
        out.append(key)
return out`,
    'Compare each order with itself.|Bạn đối chiếu từng đơn với chính nó.',
    'Both b and a change too much. The lab should pause the API rollout and check for fitting on each batch. Even stable quotes need a comparison with actual costs.|Giá của cả b lẫn a đều lệch quá mức cho phép. Tiệm nên hoãn mở API để xem chương trình có học lại trên từng đợt không. Ngay cả giá ổn định cũng cần đối chiếu với chi phí thật.')
);
