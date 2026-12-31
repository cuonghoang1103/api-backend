import { modun, doc, viet, sk, tron, dai } from './_ml.mjs';

export default modun('ml-5-5-luu-nap-an-toan',
  doc('A missing step|Bước bị bỏ quên',
    'A bakery quotes baking time using a trained scale and a final linear model. The new service sends the raw weight in grams directly to the last step.|Lò bánh ước lượng thời gian nướng qua bộ chuẩn hoá và mô hình tuyến tính cuối chuỗi. Dịch vụ mới đưa thẳng khối lượng tính bằng gam vào bước cuối.',
    `weight = 240
z = (weight-200)/40
def minutes(x):
    return 12 + 2*x`,
    ['z','minutes(z)','minutes(weight)'],['1.0','14.0','492'],
    [['Use both scale parameters.|Bạn dùng cả hai mốc chuẩn hoá.',0,'40'],['Trace the raw input separately.|Bạn lần riêng đường đi của số gốc.',2,'14.0']],
    'Check the units expected by the last step.|Bạn xem bước cuối chờ đơn vị nào.',
    'Skipping the scale turns 14 minutes into 492. The bakery should block this release. It needs raw-input checks and actual baking times for new recipes.|Bỏ qua bước chuẩn hoá khiến 14 phút thành 492 phút. Lò nên dừng phát hành bản này. Thợ cần thử từ đầu vào gốc và đo thời gian nướng thật của công thức mới.'),
  viet('A round trip in memory|Lưu rồi nạp lại trong bộ nhớ',
    'A rope maker estimates length in metres from spool mass in grams. You may load only the buffer you just wrote yourself. Loading an unfamiliar joblib or pickle file can run code.|Xưởng dây ước lượng chiều dài theo mét từ khối lượng cuộn theo gam. Bạn chỉ được nạp lại vùng nhớ vừa tự ghi vì tệp joblib hay pickle lạ có thể chạy mã khi nạp.',
    'Train lists (grams, metres) with at least two distinct masses when nonempty. Probe lists masses. Fit a StandardScaler and LinearRegression pipeline with intercept on one-column training inputs. Save the whole pipeline with joblib.dump to io.BytesIO, seek to 0 and reload with joblib.load. Return (list of float predictions in metres after loading, bool indicating all predictions match the original within 0.00001 m before rounding). Either list empty gives None.|train gồm các cặp gam và mét, có ít nhất 2 mức khối lượng nếu có dữ liệu. probe liệt kê khối lượng. Bạn học pipeline StandardScaler và LinearRegression có hệ số chặn trên bảng 1 cột. Dùng joblib.dump ghi cả chuỗi vào io.BytesIO, gọi seek(0) rồi nạp bằng joblib.load. Trả tuple danh sách dự báo float theo mét sau nạp và cờ bool báo mọi dự báo khớp bản gốc trong sai số 0,00001 m trước khi làm tròn. Một bên rỗng trả None.',
    'restore(train, probe)', `from io import BytesIO
import joblib
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression
if not train or not probe:
    return None
pipe = make_pipeline(StandardScaler(), LinearRegression())
pipe.fit([[x] for x,y in train], [y for x,y in train])
rows = [[v] for v in probe]
before = pipe.predict(rows)
buf = BytesIO()
joblib.dump(pipe, buf)
buf.seek(0)
after = joblib.load(buf).predict(rows)
return after.round(3).tolist(), all(abs(a-b)<=0.00001 for a,b in zip(before,after))`,
    [['[(2,5),(6,13)], [4,8]','([9.0, 17.0], True)'],['[(10,8),(14,6)], [12]','([7.0], True)'],['[], [1]','None'],['[(1,2),(2,3)], []','None']],
    [['Save the full chain.|Bạn lưu cả chuỗi.','joblib.dump(pipe,','joblib.dump(pipe[-1],'],['Keep the input in grams.|Bạn giữ đầu vào theo gam.','predict(rows)\nreturn','predict(pipe[0].transform(rows))\nreturn']],
    `import io, joblib
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import StandardScaler
if not (probe and train):
    return None
x,y = zip(*train)
model = Pipeline([('scale',StandardScaler()),('fit',LinearRegression())]).fit(list(zip(x)),y)
rows = list(zip(probe))
with io.BytesIO() as f:
    joblib.dump(model,f)
    f.seek(0)
    pred = joblib.load(f).predict(rows)
return [round(float(v),3) for v in pred], bool(max(abs(model.predict(rows)-pred))<=1e-5)`,
    'Compare predictions on raw inputs before rounding.|Bạn so dự báo trên đầu vào gốc trước khi làm tròn.',
    'Both probes should survive the round trip. That check alone cannot approve the model. The workshop also needs verified provenance and errors on new spools.|Hai cuộn mẫu cần cho cùng kết quả sau khi nạp. Chỉ phép thử ấy chưa đủ để duyệt mô hình. Xưởng còn cần xác minh nguồn và đo sai số trên cuộn mới.',{...sk,...tron}),
  viet('An attachment from a stranger|Tệp đính kèm từ người lạ',
    'A theatre receives a ticket forecast. A matching version note can come from the same stranger as the file, so the reviewer checks approval separately. The team considers skops for reviewing types and ONNX for prediction outside Python.|Nhà hát nhận mô hình dự báo vé. Người gửi lạ có thể tự viết cả bảng phiên bản nên người duyệt kiểm nguồn riêng. Đội cân nhắc skops để xem các kiểu dữ liệu và ONNX để chạy dự báo ngoài Python.',
    'Each entry is (source verified, approved file confirmed, environment matches, ordered columns match, format), with four bools and a string. Return a list of decisions in order. Use "stop" if any check fails. Otherwise use "review" for skops, "convert" for onnx (verify conversion and outputs), "probe" for joblib or pickle (test known inputs in isolation), and "stop" for other formats. Empty gives []. Do not load any files.|Mỗi dòng gồm 4 cờ bool đã xác minh nguồn, đúng tệp đã duyệt, môi trường khớp, thứ tự cột khớp và chuỗi định dạng. Trả danh sách quyết định theo thứ tự. Dùng "stop" nếu có cờ sai. Khi đủ điều kiện, dùng "review" cho skops để duyệt kiểu, "convert" cho onnx để kiểm chuyển đổi và đầu ra, "probe" cho joblib hoặc pickle để thử mẫu trong môi trường cách ly, "stop" cho định dạng khác. Rỗng trả []. Bạn chỉ xét thông tin, không nạp tệp.',
    'decide(entries)', `actions = {'skops':'review','onnx':'convert','pickle':'probe','joblib':'probe'}
return [actions.get(fmt,'stop') if all((source,approved,env,cols)) else 'stop'
        for source,approved,env,cols,fmt in entries]`,
    [["[(False,True,True,True,'joblib'),(True,True,True,True,'skops')]","['stop', 'review']"],["[(True,False,True,True,'pickle'),(True,True,False,True,'onnx')]","['stop', 'stop']"],["[(True,True,True,True,'onnx'),(True,True,True,True,'joblib'),(True,True,True,True,'other')]","['convert', 'probe', 'stop']"],['[]','[]']],
    [['Verify the sender separately.|Bạn xác minh người gửi riêng.','all((source,approved,env,cols))','all((approved,env,cols))'],['Check the environment too.|Bạn kiểm cả môi trường.','all((source,approved,env,cols))','all((source,approved,cols))']],
    `out = []
for *checks,fmt in entries:
    action = 'stop'
    if False not in checks:
        if fmt in ('joblib','pickle'):
            action = 'probe'
        elif fmt == 'skops':
            action = 'review'
        elif fmt == 'onnx':
            action = 'convert'
    out.append(action)
return out`,
    'A matching note cannot replace approval.|Bảng phiên bản khớp vẫn cần xác nhận phê duyệt.',
    'The first file stops at the source check. The theatre needs an approved copy and a controlled test before use. Keep the training code, data snapshot and versions for rebuilding.|Tệp đầu bị dừng ở bước xác minh nguồn. Nhà hát cần bản đã duyệt và lần thử có kiểm soát trước khi dùng. Đội nên giữ mã học, bản chụp dữ liệu và các phiên bản để dựng lại.'),
  viet('A handover for the cold room|Bàn giao dự báo cho kho lạnh',
    'A cold room predicts electricity use in kWh from the outside temperature. The receiver needs a report on later days and a check on the exact pipeline sent to the meter service.|Kho lạnh dự báo điện năng theo kWh từ nhiệt độ ngoài trời. Người nhận cần báo cáo trên những ngày sau và phép thử đúng chuỗi xử lý gửi cho dịch vụ đồng hồ.',
    'Days lists (day number, °C, kWh) with unique integer days. Sort by day and reserve the last n days for testing. Return None if n is outside 1 to len(days)−2 or the training temperatures are constant. Fit StandardScaler then LinearRegression with intercept as one pipeline on the earlier days. Save it with joblib to a new BytesIO and load only that buffer after seek(0). Return (last training day as int, training mean temperature, test MAE, baseline test MAE, same) with three floats and a bool. MAE is mean absolute error in kWh. The baseline predicts the training mean kWh. Same checks every original and loaded test prediction within 0.00001 kWh before rounding.|days gồm các bộ ngày nguyên duy nhất, nhiệt độ °C và điện năng kWh. Xếp theo ngày rồi giữ n ngày cuối để kiểm. Trả None nếu n ngoài khoảng 1 đến len(days)−2 hoặc nhiệt độ tập học không đổi. Bạn học pipeline StandardScaler rồi LinearRegression có hệ số chặn trên những ngày trước. Ghi cả chuỗi bằng joblib vào BytesIO mới rồi seek(0) và chỉ nạp lại vùng nhớ ấy. Trả tuple ngày học cuối kiểu int, nhiệt độ trung bình tập học, MAE kiểm tra, MAE của mốc so sánh kiểu float và cờ same kiểu bool. MAE là trung bình lỗi tuyệt đối theo kWh, mốc dự đoán bằng trung bình kWh tập học. same kiểm mọi dự báo gốc và sau nạp khớp trong sai số 0,00001 kWh trước khi làm tròn.',
    'handover(days, n)', `from io import BytesIO
import joblib
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression
if not 1 <= n <= len(days)-2:
    return None
rows = sorted(days)
train, test = rows[:-n], rows[-n:]
x = [[r[1]] for r in train]
y = [r[2] for r in train]
if len({v[0] for v in x})<2:
    return None
pipe = make_pipeline(StandardScaler(), LinearRegression()).fit(x,y)
new = [[r[1]] for r in test]
before = pipe.predict(new)
buf = BytesIO()
joblib.dump(pipe,buf)
buf.seek(0)
after = joblib.load(buf).predict(new)
def mae(pred):
    return round(sum(abs(float(p)-r[2]) for p,r in zip(pred,test))/n,3)
base = sum(y)/len(y)
return train[-1][0], round(float(pipe[0].mean_[0]),3), mae(after), mae([base]*n), all(abs(a-b)<=1e-5 for a,b in zip(before,after))`,
    [['[(4,8,14),(2,4,9),(1,2,5),(3,6,14)], 2','(2, 3.0, 2.0, 7.0, True)'],['[(1,2,8),(2,6,4),(3,4,7)], 1','(2, 4.0, 1.0, 1.0, True)'],['[(1,1,4),(2,1,5),(3,4,6)], 1','None'],['[], 0','None']],
    [['Sort before cutting the data.|Bạn xếp ngày trước khi chia.','sorted(days)','days'],['Keep the full chain.|Bạn lưu cả chuỗi.','joblib.dump(pipe,','joblib.dump(pipe[-1],']],
    `from io import BytesIO
from statistics import fmean
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression
import joblib
if n<1 or len(days)-n<2:
    return None
d,x,y = zip(*sorted(days))
if min(x[:-n])==max(x[:-n]):
    return None
chain = Pipeline([('a',StandardScaler()),('b',LinearRegression())])
chain.fit(list(zip(x[:-n])),y[:-n])
query = list(zip(x[-n:]))
with BytesIO() as stream:
    joblib.dump(chain,stream)
    stream.seek(0)
    result = joblib.load(stream).predict(query)
def error(values):
    return round(fmean(abs(u-v) for u,v in zip(values,y[-n:])),3)
return d[-n-1],round(fmean(x[:-n]),3),error(result),error([fmean(y[:-n])]*n),bool(max(abs(result-chain.predict(query)))<=1e-5)`,
    'Reserve the later days before learning either reference.|Bạn giữ ngày sau riêng trước khi tính cả hai mốc.',
    'On the two later days the pipeline misses by 1 and 3 kWh, versus 7 kWh on average for the baseline. The cold room needs a longer trial before use. Check another season and record the approved version with the probes.|Trong 2 ngày sau, chuỗi dự báo lệch 1 và 3 kWh, còn mốc đơn giản lệch trung bình 7 kWh. Kho cần thử lâu hơn trước khi dùng. Đội nên kiểm thêm mùa khác và lưu phiên bản đã duyệt cùng các mẫu thử.',{...dai,...tron})
);
