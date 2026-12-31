import { modun, doc, viet, sk, tron, dai } from './_ml.mjs';

export default modun('ml-6-4-polynomial',
  doc('A curved ramp|Đường dốc cong',
    'A skate park models ramp height in cm from horizontal distance x in metres. The fitted line uses both x and its square, so each extra metre can change height by a different amount.|Sân trượt mô tả chiều cao dốc theo cm từ khoảng cách ngang x tính bằng mét. Đường khớp dùng cả x và bình phương của x nên mỗi mét thêm vào có thể làm chiều cao đổi khác nhau.',
    `def height(x):
    return 3 + 2*x + x*x`,
    ['height(2)','height(3)-height(2)','height(4)-height(3)'],['11','7','9'],
    [['Keep the square term.|Bạn giữ số hạng bình phương.',0,'7'],['The slope varies with distance.|Độ dốc thay đổi theo khoảng cách.',2,'7']],
    'Evaluate the same function at both ends of each metre.|Bạn tính cùng một hàm tại hai đầu mỗi đoạn.',
    'The rise grows from 7 to 9 cm. The park needs measurements before using this curve for construction. Check the fit at the far end of the ramp.|Độ cao tăng từ 7 lên 9 cm trên hai đoạn liên tiếp. Sân cần đo thực tế trước khi dùng đường cong này để thi công. Đội nên kiểm riêng phần cuối dốc.'),
  viet('A joint effect|Tác động khi hai yếu tố cùng đổi',
    'A greenhouse logs humidity and light. The grower asks for a column that can express a stronger effect of light at high humidity.|Nhà kính ghi độ ẩm và ánh sáng. Chủ vườn cần thêm một cột để mô hình diễn tả được ảnh hưởng mạnh hơn của ánh sáng khi độ ẩm cao.',
    'Rows lists integer pairs (humidity in percent, light in lux). Use PolynomialFeatures with degree 2 and include_bias=False. Return a list of lists of ints in the order x, y, x², xy, y², where x is humidity and y is light. Empty gives [].|rows gồm cặp số nguyên độ ẩm x theo % và độ sáng y theo lux. Bạn dùng PolynomialFeatures bậc 2 với include_bias=False. Trả danh sách các list số nguyên theo thứ tự x, y, x², xy, y². Rỗng trả [].',
    'expand(rows)', `from sklearn.preprocessing import PolynomialFeatures
if not rows:
    return []
poly = PolynomialFeatures(degree=2,include_bias=False)
return poly.fit_transform(rows).astype(int).tolist()`,
    [['[(2,3),(4,1)]','[[2, 3, 4, 6, 9], [4, 1, 16, 4, 1]]'],['[(0,7)]','[[0, 7, 0, 0, 49]]'],['[]','[]']],
    [['Let the model learn its own intercept.|Bạn để mô hình tự học hệ số chặn.','include_bias=False','include_bias=True'],['Keep the square terms.|Bạn giữ các số hạng bình phương.','degree=2','degree=2,interaction_only=True']],
    `from sklearn.preprocessing import PolynomialFeatures
if not rows:
    return []
p = PolynomialFeatures(2,include_bias=False).fit(rows)
return [list(map(int,row)) for row in p.transform(rows)]`,
    'The cross term multiplies two different readings.|Cột tương tác nhân hai số đo khác nhau.',
    'The product is 6 on the first row. More columns alone cannot justify deployment. The grower needs validation errors and checks on conditions outside the training range.|Tích ở dòng đầu bằng 6. Thêm cột chưa đủ để quyết định dùng mô hình. Chủ vườn cần đo lỗi trên tập xác nhận và kiểm các điều kiện ngoài khoảng đã học.',sk),
  viet('The smallest useful degree|Bậc thấp nhất đủ dùng',
    'A workshop estimates the cost of cutting round seals. A colleague picked the highest degree because the training error kept falling.|Xưởng cắt gioăng tròn ước tính chi phí gia công. Đồng nghiệp chọn bậc cao nhất vì sai số trên tập học cứ giảm.',
    'Train and valid list (radius in mm, cost in thousands of đồng). Nonempty train has at least four distinct radii. Compare degrees 1, 2 and 3 using a pipeline of StandardScaler, PolynomialFeatures without bias and LinearRegression with intercept. Choose the smallest degree within 0.1 of the lowest validation MAE, the mean absolute error in thousands of đồng. Return (degree as int, its validation MAE as float). Either list empty gives None.|train và valid gồm cặp bán kính mm và chi phí theo nghìn đồng. Nếu có dữ liệu, train có ít nhất 4 bán kính khác nhau. Bạn so bậc 1, 2 và 3 qua pipeline StandardScaler, PolynomialFeatures bỏ cột hằng và LinearRegression có hệ số chặn. Chọn bậc nhỏ nhất có MAE xác nhận cao hơn mức thấp nhất tối đa 0,1. MAE là trung bình lỗi tuyệt đối theo nghìn đồng. Trả cặp bậc kiểu int và MAE xác nhận của bậc đó kiểu float. Một bên rỗng trả None.',
    'degree(train, valid)', `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
if not train or not valid:
    return None
scores = []
for d in (1,2,3):
    m = make_pipeline(StandardScaler(), PolynomialFeatures(d,include_bias=False), LinearRegression())
    m.fit([[x] for x,y in train],[y for x,y in train])
    pred = m.predict([[x] for x,y in valid])
    scores.append(mean_absolute_error([y for x,y in valid],pred))
chosen = next(i for i,v in enumerate(scores) if v<=min(scores)+0.1)
return chosen+1, round(float(scores[chosen]),3)`,
    [['[(0,1),(1,2),(2,5),(3,10),(4,17)], [(5,27),(6,38)]','(2, 1.0)'],['[(0,1),(1,3),(2,5),(3,7)], [(4,10)]','(1, 1.0)'],['[(0,0),(1,1),(2,8),(3,27)], [(4,64)]','(3, 0.0)'],['[], []','None']],
    [['Prefer the simplest near the best.|Bạn ưu tiên bậc thấp gần mức tốt nhất.','(1,2,3)','(3,2,1)'],['Validation must stay separate.|Bạn giữ riêng tập xác nhận.','for x,y in valid],pred','for x,y in train],m.predict([[x] for x,y in train])']],
    `from sklearn.pipeline import Pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.linear_model import LinearRegression
from statistics import fmean
if not valid or not train:
    return None
x,y = zip(*train)
u,v = zip(*valid)
def score(d):
    model = Pipeline([('s',StandardScaler()),('p',PolynomialFeatures(d,include_bias=False)),('m',LinearRegression())])
    model.fit(list(zip(x)),y)
    return fmean(abs(a-b) for a,b in zip(v,model.predict(list(zip(u)))))
errors = {d:score(d) for d in range(1,4)}
d = min(k for k in errors if errors[k]-min(errors.values())<=0.1)
return d, round(errors[d],3)`,
    'Use validation to choose both accuracy and complexity.|Bạn dùng tập xác nhận để cân nhắc sai số và độ phức tạp.',
    'The quadratic and cubic forecasts both miss by one thousand đồng. The workshop should keep degree 2 for the next trial. A separate test is still needed for larger seals.|Bậc 2 và 3 cùng lệch trung bình 1 nghìn đồng. Xưởng nên giữ bậc 2 cho lần thử tiếp theo. Đội vẫn cần một tập kiểm tra riêng cho gioăng lớn.',{...sk,...tron}),
  viet('The last crates of the season|Những thùng cuối vụ',
    'A dragon fruit grower estimates packing time from crate weight. A simple line and a curve compete on one batch, then the grower opens a separate final batch.|Chủ vườn thanh long ước tính thời gian đóng gói từ khối lượng thùng. Đường thẳng và đường cong được so trên một đợt, sau đó chủ vườn mới mở đợt cuối để chấm.',
    'Each list contains (kg, minutes), with at least three distinct training weights if nonempty. Return None if any list is empty. Fit pipelines on train with StandardScaler, PolynomialFeatures of degree 1 or 2 without bias, and Ridge with intercept and the given positive alpha. Choose the smaller validation MAE, using degree 1 when within 0.01 minutes of the best. Return (degree as int, validation MAE, test MAE, test baseline MAE, test R²) as floats after the degree. MAE averages absolute errors in minutes, the baseline predicts the training mean. R²=1−S/T, with S the test sum of squared errors and T the sum of squared deviations from the test mean. Use None for R² when T=0.|Mỗi danh sách gồm cặp kg và phút, train có ít nhất 3 mức cân nếu có dữ liệu. Một danh sách rỗng trả None. Bạn học trên train với pipeline StandardScaler, PolynomialFeatures bậc 1 hoặc 2 bỏ cột hằng và Ridge có hệ số chặn với alpha dương đã cho. Chọn MAE trên valid thấp hơn, ưu tiên bậc 1 nếu cách mức tốt nhất tối đa 0,01 phút. Trả tuple bậc kiểu int, MAE xác nhận, MAE kiểm tra, MAE mốc trên tập kiểm tra và R² kiểm tra kiểu float. MAE lấy trung bình lỗi tuyệt đối theo phút, mốc dùng trung bình tập học. R²=1−S/T với S là tổng lỗi bình phương trên test và T là tổng bình phương độ lệch so với trung bình test. T=0 thì R² trả None.',
    'packing(train, valid, test, alpha)', `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler, PolynomialFeatures
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error, r2_score
if not train or not valid or not test:
    return None
def table(rows):
    return [[x] for x,y in rows], [y for x,y in rows]
x,y = table(train)
u,v = table(valid)
models = [make_pipeline(StandardScaler(),PolynomialFeatures(d,include_bias=False),Ridge(alpha=alpha)).fit(x,y) for d in (1,2)]
errors = [mean_absolute_error(v,m.predict(u)) for m in models]
i = int(errors[1]+0.01<errors[0])
a,b = table(test)
pred = models[i].predict(a)
base = [sum(y)/len(y)]*len(b)
r = r2_score(b,pred) if min(b)!=max(b) else None
return i+1, *(round(float(z),3) if z is not None else None for z in (errors[i],mean_absolute_error(b,pred),mean_absolute_error(b,base),r))`,
    [['[(1,2),(2,4),(3,6)], [(4,7)], [(4,6),(5,10)], 3','(1, 1.0, 1.5, 4.0, -0.125)'],['[(1,2),(2,4),(3,6)], [(4,6)], [(4,8)], 3','(1, 0.0, 2.0, 4.0, None)'],['[(1,3),(2,1),(3,3)], [(4,6)], [(4,6),(5,11)], 1.5','(2, 0.333, 0.333, 6.167, 0.982)'],['[(1,3),(2,1),(3,3)], [(4,6)], [(4,2),(5,3)], 1.5','(2, 0.333, 5.667, 0.5, -143.444)'],['[], [], [], 1','None']],
    [['Use the training mean for the baseline.|Bạn lấy trung bình tập học làm mốc.','sum(y)/len(y)','sum(b)/len(b)'],['Keep the final batch sealed during selection.|Bạn giữ kín đợt cuối khi chọn bậc.','u,v = table(valid)','u,v = table(test)']],
    `from sklearn.pipeline import Pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.linear_model import Ridge
from statistics import fmean, pvariance
if not (train and valid and test):
    return None
x,y = zip(*train)
def run(d):
    m = Pipeline([('scale',StandardScaler()),('expand',PolynomialFeatures(d,include_bias=False)),('ridge',Ridge(alpha=alpha))])
    m.fit(list(zip(x)),y)
    return m
def misses(model,rows):
    x,y = zip(*rows)
    return [float(a-b) for a,b in zip(y,model.predict(list(zip(x))))]
fits = [run(1),run(2)]
scores = [fmean(map(abs,misses(m,valid))) for m in fits]
j = 0 if scores[0]-scores[1]<=0.01 else 1
errors = misses(fits[j],test)
truth = [r[1] for r in test]
baseline = fmean(abs(a-fmean(y)) for a in truth)
var = pvariance(truth)
r = 1-fmean(e**2 for e in errors)/var if var else None
return j+1,round(scores[j],3),round(fmean(map(abs,errors)),3),round(baseline,3),round(r,3) if r is not None else None`,
    'Select on valid and use test only after fixing the degree.|Bạn chọn trên valid rồi mới mở test khi đã chốt bậc.',
    'The line predicts 6 and 7 minutes on the final batch. Its MAE beats the training mean, yet R² is negative against the test mean. Two crates cannot justify deployment. Check more weights and repeat on the next harvest.|Đường thẳng dự báo 6 và 7 phút ở đợt cuối. MAE tốt hơn mốc trung bình tập học nhưng R² âm khi so với trung bình tập kiểm. Chỉ 2 thùng chưa đủ để đưa máy vào dùng. Chủ vườn cần thử thêm mức cân và kiểm lại ở vụ sau.',{...dai,...tron})
);
