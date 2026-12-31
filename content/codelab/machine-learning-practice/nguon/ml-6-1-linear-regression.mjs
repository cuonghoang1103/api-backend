import { modun, doc, viet, sk, tron } from './_ml.mjs';

export default modun('ml-6-1-linear-regression',
  doc('The spare battery|Pin dự phòng',
    'A drone crew estimates flight time in minutes from battery size x in Wh and payload g in kg. The fitted plane has an intercept of 6. Compare one change at a time.|Đội bay dự tính số phút từ dung lượng pin x theo Wh và tải g theo kg. Mặt phẳng hồi quy có hệ số chặn 6. Bạn so từng thay đổi khi giữ yếu tố kia cố định.',
    `def flight(x,g):
    return 6 + 0.5*x - 2*g`,
    ['flight(20,2)','flight(24,2)-flight(20,2)','flight(20,3)-flight(20,2)'],['12.0','2.0','-2.0'],
    [['Include the intercept.|Bạn tính cả hệ số chặn.',0,'6.0'],['Read the sign of the load coefficient.|Bạn xem dấu hệ số tải.',2,'2.0']],
    'An extra kilogram changes only the last term.|Thêm 1 kg chỉ làm đổi số hạng cuối.',
    'At fixed load, 4 Wh adds two fitted minutes. The crew needs flight tests before setting a safe range. The fitted slope alone cannot establish a causal effect.|Khi giữ tải, thêm 4 Wh đi kèm mức tăng dự báo 2 phút. Đội cần bay thử trước khi đặt tầm bay an toàn. Riêng hệ số dốc chưa đủ để kết luận nhân quả.'),
  viet('One step downhill|Một bước giảm sai số',
    'A fish feeder estimates grams from tank volume. The developer wants to check the first update by hand before looping over the same observations.|Máy cho cá ăn ước tính số gam từ thể tích bể. Người viết chương trình muốn kiểm bước cập nhật đầu tiên bằng tay trước khi lặp trên cùng dữ liệu.',
    'Rows lists (x litres, y grams). With intercept b and slope w in grams per litre, set e=b+w·x−y and loss to the mean of e². Use one simultaneous gradient step with positive rate, subtracting rate times the respective gradients 2·mean(e) and 2·mean(e·x). Return the new (b,w) as floats. Empty gives None.|rows gồm các cặp x lít, y gam. Với hệ số chặn b và hệ số dốc w theo gam/lít, đặt e=b+w·x−y và hàm mất mát bằng trung bình e². Bạn cập nhật đồng thời 2 hệ số, mỗi hệ số trừ rate dương nhân với đạo hàm tương ứng 2·mean(e) và 2·mean(e·x), trong đó mean là trung bình. Trả cặp b, w mới kiểu float. Rỗng trả None.',
    'step(rows, b, w, rate)', `if not rows:
    return None
errors = [b+w*x-y for x,y in rows]
db = 2*sum(errors)/len(rows)
dw = 2*sum(e*x for e,(x,y) in zip(errors,rows))/len(rows)
return b-rate*db, w-rate*dw`,
    [['[(1,3),(2,5)], 0, 1, 0.1','(0.5, 1.8)'],['[(2,4)], 2, 1, 0.2','(2.0, 1.0)'],['[(1,0),(3,0)], 1, 1, 0.25','(-0.5, -2.5)'],['[], 1, 2, 0.1','None']],
    [['Average over all tanks.|Bạn tính trung bình trên mọi bể.','2*sum(errors)/len(rows)','2*sum(errors)'],['The slope update includes volume.|Bước cập nhật hệ số dốc có cả thể tích.','e*x for','e for']],
    `from statistics import fmean
if not rows:
    return None
def change(power):
    return 2*rate*fmean((y-b-w*x)*x**power for x,y in rows)
return b+change(0), w+change(1)`,
    'Use the old weights for both gradients.|Bạn dùng cùng bộ hệ số cũ cho cả hai đạo hàm.',
    'Errors of −2 and −3 give gradients −5 and −8. The update alone gives no evidence for deployment. Check that loss falls and measure errors on new tanks.|Sai số −2 và −3 cho đạo hàm −5 và −8. Một bước cập nhật chưa đủ để đưa máy vào dùng. Bạn cần kiểm xem hàm mất mát có giảm và đo lỗi trên bể mới.'),
  viet('A bias on steep paths|Dự báo lệch trên đường dốc',
    'A guide predicts hiking time from distance and elevation gain. The team suspects the model underestimates time on steep paths even when the average residual looks small.|Hướng dẫn viên dự báo thời gian đi bộ từ quãng đường và độ cao tăng thêm. Đội nghi máy dự đoán quá thấp trên đường dốc dù phần dư trung bình nhỏ.',
    'Train and test list triples (km, gain in metres, minutes). Training data have independent distance and gain columns after centring. Fit LinearRegression with intercept on train. Return (minutes per km, minutes per metre, mean residual on test paths gaining at least 100 m) as floats. Residual is actual minus predicted minutes. Use None for a missing steep group and return None if train is empty.|train và test gồm bộ ba quãng đường km, độ cao tăng theo m và số phút. Hai cột đầu của tập học độc lập tuyến tính sau khi trừ trung bình. Bạn fit LinearRegression có hệ số chặn trên train. Trả tuple số phút/km, số phút/m và phần dư trung bình trên đường tăng độ cao từ 100 m trong test, kiểu float. Phần dư là phút thực tế trừ dự báo. Thiếu nhóm dốc thì phần tử cuối là None, train rỗng trả None.',
    'trail(train, test)', `from sklearn.linear_model import LinearRegression
if not train:
    return None
model = LinearRegression().fit([r[:2] for r in train],[r[2] for r in train])
steep = [r for r in test if r[1]>=100]
gap = None
if steep:
    pred = model.predict([r[:2] for r in steep])
    gap = round(sum(r[2]-float(p) for r,p in zip(steep,pred))/len(steep),3)
return *model.coef_.round(3).tolist(), gap`,
    [['[(1,0,15),(2,0,25),(1,100,35)], [(2,100,49),(3,200,81),(1,0,5)]','(10.0, 0.2, 5.0)'],['[(1,0,5),(2,0,8),(1,100,15)], [(2,50,20)]','(3.0, 0.1, None)'],['[(1,0,5),(2,0,8),(1,100,15)], [(1,100,13)]','(3.0, 0.1, -2.0)'],['[], []','None']],
    [['Keep the residual sign.|Bạn giữ dấu phần dư.','r[2]-float(p)','float(p)-r[2]'],['Check the steep group only.|Bạn chỉ xét nhóm dốc.','r[1]>=100','r[1]>=0']],
    `from statistics import fmean
from sklearn.linear_model import LinearRegression
if not train:
    return None
x,h,y = zip(*train)
fit = LinearRegression().fit(list(zip(x,h)),y)
a,b = fit.coef_
errors = [t-float(fit.intercept_+a*d+b*g) for d,g,t in test if g>=100]
return round(float(a),3),round(float(b),3),round(fmean(errors),3) if errors else None`,
    'Compare actual and fitted times only after filtering the test group.|Bạn lọc nhóm kiểm tra rồi mới so thời gian thật với dự báo.',
    'The steep paths take 4 and 6 minutes longer than predicted. The guide should avoid relying on this schedule yet. Check more routes for curvature and repeated hikers before interpreting the slopes.|Hai đường dốc mất thêm 4 và 6 phút so với dự báo. Hướng dẫn viên chưa nên dựa vào lịch này. Đội cần xem thêm tuyến để tìm dấu hiệu quan hệ cong và kiểm khách đi nhiều lần trước khi diễn giải hệ số.',{...sk,...tron})
);
