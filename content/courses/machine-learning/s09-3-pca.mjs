import { bai, h, p, loi, hinh, link, chay } from './_chung.mjs';

export const lesson = bai({
  lead: ["The attendant wants a map of 150 rooms beside the key desk. Each room has four measurements but a sheet of paper offers only two directions. Dropping two columns might erase exactly what distinguishes a room from its neighbours. We will try turning the ruler before we discard any dimensions.",
      "Người trực muốn dán sơ đồ 150 phòng cạnh bàn giao chìa. Vấn đề là mỗi phòng có bốn con số còn tờ giấy chỉ có chiều ngang và chiều dọc. Nếu phải bỏ bớt hai cột, liệu ta bỏ nhầm điều làm phòng ấy khác hẳn hàng xóm? Ta sẽ thử xoay thước trước khi bỏ bớt chiều."],
  noiDung: [
    h("The shadow of a row of chairs",
      "Bóng của một hàng ghế"),
    p("Imagine three chairs lined up diagonally across a room at (1,1), (2,2) and (3,3). Drop perpendiculars onto a ruler running along the row and the three marks are clearly separated. Turn the ruler across the row at right angles and all three marks land in the middle. Follow the two directions through the second chair.",
      "Hình dung ba ghế xếp chéo qua phòng, chân ghế đánh dấu ở (1,1), (2,2) và (3,3). Chiếu vuông góc xuống một thước đặt dọc hàng ghế thì ba vết cách nhau rõ ràng. Xoay thước ngang hàng ghế, vuông góc với hướng cũ, ba vết chồng lên nhau ở giữa. Hãy nhìn hai hướng đi qua chiếc ghế thứ hai."),
    hinh({x:[0,4],y:[0,4],vuong:true,ve:[{doan:[[0,0],[4,4]],mau:'xanh'},{doan:[[0,4],[4,0]],mau:'cam',net:'dut'},{diem:[[1,1],[2,2],[3,3]]},{chu:['along','dọc hàng'],tai:[3,3.6]},{chu:['across','ngang hàng'],tai:[1,3.55]}]}, 'Along the row all three positions survive. Across it all project onto the middle chair.', 'Dọc hàng còn đủ ba vị trí. Chiếu lên đường ngang hàng thì cả ba cùng rơi vào ghế giữa.'),
    p("Each outer chair lies one square across and one square up or down from the middle. Its squared distance along the row is one plus one, making two, and the middle contributes zero. The total squared spread around the centre is four along the row and zero across it. For the same chairs the larger total preserves more variation.",
      "Hai ghế ngoài cách ghế giữa một ô ngang và một ô dọc. Bình phương khoảng cách dọc hàng là một cộng một bằng hai, còn ghế giữa góp không. Tổng bình phương độ lệch khỏi tâm là bốn theo hướng dọc, bằng không theo hướng ngang. Cùng số ghế, hướng có tổng lớn hơn giữ lại nhiều khác biệt hơn."),
    p("<strong>Principal component analysis</strong>, or PCA, looks for a direction giving the projected points the largest variance. Variance measures spread by adding squared deviations from the mean and dividing by a count, using the number of observations minus one for sample variance. With three chairs we divide four by two to get two, while the other direction still gives zero.",
      "<strong>Phân tích thành phần chính</strong>, viết tắt PCA, tìm hướng mà hình chiếu của các điểm có phương sai lớn nhất. Phương sai đo độ phân tán bằng cách cộng bình phương độ lệch khỏi trung bình rồi chia theo số quan sát, với phương sai mẫu thì chia cho số quan sát bớt một. Trong ví dụ ba ghế, bốn chia hai được hai, còn hướng kia vẫn là không."),
    p("The first direction is the first principal axis, usually labelled PC1 on a plot. The second, PC2, must be perpendicular to the first and retain the greatest remaining spread among allowed directions. In our chair example a position along the row alone recovers both original coordinates. This is <strong>dimensionality reduction</strong>, representing each record with fewer numbers.",
      "Hướng đầu gọi là trục thành phần chính thứ nhất, thường ghi PC1. Trục thứ hai, PC2, phải vuông góc với trục đầu và giữ nhiều biến thiên nhất trong các hướng còn được phép. Ở ví dụ ghế, chỉ cần vị trí dọc hàng đã dựng lại được cả hai toạ độ. Đó là <strong>giảm chiều</strong>, dùng ít con số hơn cho mỗi dòng."),
    h("What disappears when we keep only the shadow?",
      "Cái gì mất khi chỉ giữ bóng?"),
    p("Move a chair to (3,1) and keep the old diagonal ruler fixed for this experiment. Its perpendicular meets the ruler at (2,2), one square left and one up. Look at the dashed segment from the actual position to the position we would recover from the shadow.",
      "Kéo một ghế đến (3,1), vẫn giữ nguyên thước chéo cũ để xem chuyện gì xảy ra. Chân đường vuông góc xuống thước ở (2,2), vì đi sang trái một ô và lên một ô sẽ gặp đường chéo ở đó. Nhìn đoạn đứt nối chỗ thật với chỗ ta sẽ dựng lại từ bóng."),
    hinh({x:[0,4],y:[0,4],vuong:true,ve:[{doan:[[0,0],[4,4]],mau:'xanh'},{doan:[[3,1],[2,2]],mau:'cam',net:'dut'},{diem:[[3,1]],chu:['actual','thật'],mau:'cam'},{diem:[[2,2]],chu:['restored','dựng lại'],lech:[-36,-10]}]}, 'One projected coordinate misses a squared distance of two.', 'Dùng một toạ độ chiếu làm mất phần khoảng cách có bình phương bằng hai.'),
    p("The missing segment has squared length two. Spread that over the two fields and the mean squared error per entry is one. Rebuilding old columns from retained coordinates and comparing against the originals measures <strong>reconstruction error</strong>. It answers a more practical question than whether the picture looks attractive.",
      "Bình phương độ dài đoạn mất là hai. Nếu chia đều cho hai cột thì sai số bình phương trung bình mỗi ô là một. Khi lấy các toạ độ đã giữ để dựng ngược về cột cũ rồi so với bản gốc, ta đang đo <strong>sai số tái tạo</strong>. Số ấy giúp trả lời một câu thiết thực hơn chuyện hình có đẹp hay không."),
    p("Suppose one extra chair makes the difference between fitting a class and turning it away. A few seats of error may look small across the table yet ruin that session. Use a map to find similar rooms and return to original records to check capacity. A low-variance direction can contain the very detail that matters most.",
      "Giả sử một phòng cần thêm đúng một ghế để đủ chỗ. Sai số vài ghế tuy nhỏ trên toàn bảng vẫn làm hỏng buổi đó. Vì thế bản đồ có thể giúp tìm phòng tương tự, còn quyết định đủ ghế hay không phải quay về sổ gốc. Phần biến thiên ít đôi khi lại chứa điều cần tìm nhất."),
    h("Put four fields on the same sheet",
      "Đưa bốn cột lên cùng tờ giấy"),
    p("Take labs.csv from the setup lesson. PCA centres each field but does not divide by its standard deviation. If we leave minutes beside fractions, switching minutes to seconds multiplies deviations by sixty and variance by 3,600. We standardise first to give all four fields equal starting spread.",
      "Lấy labs.csv của bài cài đặt. PCA tự đưa trung bình từng cột về không nhưng không tự chia cho độ lệch chuẩn. Nếu để nguyên phút và tỷ phần, chỉ việc đổi phút sang giây đã nhân độ lệch lên 60 lần, phương sai lên 3.600 lần. Ta chuẩn hoá trước để mỗi cột bắt đầu với độ phân tán ngang nhau."),
    p("Think of a new coordinate as a weighted sum of the four standardised values. Taking half of one and half of three and adding yields two. PCA uses the same multiply-and-add idea but chooses direction vectors of unit length so simply stretching a vector cannot inflate variance. Pay attention to the signs of the weights about to appear.",
      "Hãy coi mỗi chiều mới như một tổng có trọng số của bốn số đã chuẩn hoá. Chẳng hạn cộng hai số một và ba, mỗi số lấy một nửa, ta được hai. PCA cũng nhân rồi cộng nhưng chọn trọng số sao cho thước dài một đơn vị, tránh việc chỉ kéo dài thước đã có vẻ tăng phương sai. Chú ý dấu của các trọng số sắp in."),
    chay(`import pandas as pd
from sklearn.preprocessing import StandardScaler
d = pd.read_csv("labs.csv")
X = d[["bookings_per_day", "morning_share", "avg_minutes", "avg_group"]]
scale = StandardScaler()
Z = scale.fit_transform(X)
import numpy as np
import matplotlib.pyplot as plt
from sklearn.decomposition import PCA
pca = PCA(n_components=2, svd_solver="full")
T = pca.fit_transform(Z)
print(pca.explained_variance_ratio_.round(4))
print(round(pca.explained_variance_ratio_.sum(), 4))
print(pca.components_.round(3))
print(T[:3].round(3))
plt.scatter(T[:, 0], T[:, 1], s=14)
plt.xlabel("PC1")
plt.ylabel("PC2")
plt.savefig("labs-pca.png")
plt.close()`,
`[0.5114 0.4441]
0.9555
[[ 0.635 -0.457 -0.578 -0.233]
 [ 0.276  0.54  -0.401  0.687]]
[[-0.714  1.19 ]
 [-1.202 -1.17 ]
 [ 1.543 -0.196]]`, 'python'),
    p("We ask for two dimensions and a full decomposition suitable for this small table. The fit and transform step learns directions and returns T with 150 rows of two coordinates each. The first two numbers are the shares of original variance captured along each axis. The next line sums them. Compare the first two bars below with the remainder.",
      "Ta yêu cầu giữ hai chiều và dùng cách tính đầy đủ phù hợp với bảng nhỏ. <code>fit_transform</code> vừa học hướng vừa trả bảng T có 150 hàng, mỗi hàng hai toạ độ. Hai số đầu là tỷ phần phương sai gốc nằm dọc từng trục, còn dòng sau cộng chúng lại. Nhìn hai cột đầu rồi so với phần còn lại."),
    hinh({x:[0,4],y:[0,60],truc:['component','thành phần','%','%'],ve:[{cot:[[1,51.14],[2,44.41]],be:0.6},{cot:[[3,4.45]],be:0.6,mau:'cam'},{chu:'PC1',tai:[1,55]},{chu:'PC2',tai:[2,49]},{chu:['rest','còn lại'],tai:[3,9]}]}, 'The two retained axes account for 95.55 percent of the variance after rounding.', 'Hai trục giữ 95,55% phương sai sau làm tròn.'),
    p("Keeping only the first axis leaves nearly half of the variation outside the picture. Keeping two discards about 4.45%. These shares describe the standardised table. They cannot mean 95.55% of rooms classified correctly because we have never predicted a label.",
      "Chỉ giữ trục đầu thì gần nửa biến thiên còn nằm ngoài hình. Giữ cả hai thì bỏ khoảng 4,45%. Đây là phần biến thiên của bảng đã chuẩn hoá, không thể đọc thành 95,55% phòng được phân loại đúng vì chưa hề có bước đoán nhãn nào."),
    p("The first weight row places positive 0.635 on bookings and negative 0.578 on duration. Many short visits therefore tend to pull a room to the right. The second row gives substantial positive weights to group size and morning share, pulling large morning classes upwards. The other two features also contribute to every position.",
      "Hàng trọng số đầu đặt số dương 0,635 ở lượt đặt và hệ số −0,578 ở thời lượng. Phòng nhiều lượt ngắn vì thế thường đi về bên phải. Hàng hai dành trọng số dương lớn cho cỡ nhóm và phần buổi sáng, đẩy các phòng đón lớp đông buổi sáng lên cao. Mỗi vị trí còn phụ thuộc cả hai cột kia."),
    p("Open the saved labs-pca.png file. The two columns of T supply each dot’s horizontal and vertical positions. Two clouds on the left separate vertically and a third sits on the right. Check the last three rows of output. Room one is upper left, room two lower left, and room three on the right just below the horizontal axis.",
      "Mở tệp labs-pca.png mà đoạn mã vừa lưu. Hai cột của T lần lượt cho vị trí ngang và dọc của từng chấm. Có hai đám bên trái tách nhau theo chiều cao và một đám bên phải. Đối chiếu ba dòng cuối, phòng đầu nằm bên trái phía trên, phòng hai trái dưới, phòng ba bên phải hơi dưới trục ngang."),
    p("As a visual check, cover the axis names and pick two nearby rooms that you think might share a roster. Reopen their four fields. If they have similar visit counts but very different party sizes, look for the other measurements whose contributions offset the difference and brought the dots together.",
      "Một phép kiểm bằng mắt là che phần tên trục rồi thử đoán xem hai phòng sát nhau có cùng cần một lịch trực không. Hãy mở lại bốn cột cho cặp đó. Nếu cả hai gần nhau về số lượt nhưng một phòng đón nhóm lớn hơn nhiều, hãy tìm cột nào đã bị đánh đổi để hai chấm nằm cạnh nhau."),
    p("The reverse check also helps. Choose two rooms the attendant definitely wants to group and locate them on the map. If they are far apart, the property that matters to staff might explain little of the overall spread. Revisit the purpose of the map before increasing the number of axes.",
      "Làm ngược lại cũng hữu ích. Chọn hai phòng mà người trực chắc chắn muốn ghép chung rồi tìm chúng trên hình. Nếu hai chấm xa nhau, có thể điều người trực quan tâm chỉ chiếm một phần nhỏ biến thiên trên bảng. Khi ấy nên hỏi lại mục đích của bản đồ trước khi tăng số trục."),
    h("When should compression precede learning?",
      "Khi nào nên nén trước khi học tiếp?"),
    p("When several sensors measure the same motion with slightly different noise, retaining their common direction may suppress noise for a downstream model. Compare two workflows on the same evaluation window, one retaining the original fields and one using PCA. For prediction, learn both the scaler and directions on training records and reuse them on later data.",
      "Nếu nhiều cảm biến cùng đo một chuyển động và chỉ khác nhau chút nhiễu nhỏ, giữ hướng chuyển động chung có thể bớt nhiễu cho mô hình phía sau. Hãy thử hai quy trình trên cùng đợt kiểm, một giữ cột gốc và một qua PCA. Nếu mục tiêu là dự đoán, chỉ học thước chuẩn và hướng trên tập học rồi dùng chúng cho đợt sau."),
    loi("Three distinct clouds can tempt us to replace every original distance with its distance on paper. Overlapping dots can still lie far apart in discarded directions. Inspect reconstruction errors by row before using the map to spot unusual rooms.",
      "Nhìn ba đám tách biệt rồi vội lấy khoảng cách trên giấy thay cho mọi khoảng cách gốc. Hai điểm nằm chồng nhau vẫn có thể xa ở hai hướng bị bỏ. Hãy kiểm sai số từng dòng trước khi dùng bản đồ để phát hiện phòng lạ."),
  ],
  may: true, phut: 30,
  viec: [
    ["Reconstruct the standardised table with one through four components. Average the squared differences over every entry and compare with the discarded variance share.",
      "Dựng lại bảng chuẩn hoá khi giữ lần lượt một đến bốn chiều. Tính trung bình bình phương sai lệch trên mọi ô rồi so với phần phương sai bị bỏ."],
    ["Restore room one in original units using two axes. Compare with 8.93 visits, 0.76 morning share, 130 minutes and 22.8 people and report the direction of the duration error.",
      "Dùng hai trục để dựng lại phòng thứ nhất theo đơn vị ban đầu. So với 8,93 lượt, 0,76 buổi sáng, 130 phút và 22,8 người, rồi cho biết thời lượng lệch về phía nào."],
  ],
  giai: [
    chay(`for n in [1, 2, 3, 4]:
    m = PCA(n_components=n, svd_solver="full").fit(Z)
    back = m.inverse_transform(m.transform(Z))
    print(n, round(float(np.mean((Z - back)**2)), 5))
print(scale.inverse_transform(pca.inverse_transform(T[:1])).round(2))`,
`1 0.48859
2 0.04449
3 0.01591
4 0.0
[[  8.45   0.8  117.98  20.52]]`, 'python'),
    p("Each standardised column has mean square one here, so losing 0.04449 matches about 4.45%. Undoing PCA before scaling recovers 117.98 minutes, an underestimate of 12.02 minutes. Keeping all four directions gives zero error at the displayed precision.",
      "Mỗi cột sau chuẩn hoá có trung bình bình phương bằng một trên bảng này, nên mức mất 0,04449 khớp khoảng 4,45%. Đổi ngược PCA trước rồi mới đổi ngược chuẩn hoá cho 117,98 phút, thấp hơn 12,02 phút. Giữ cả bốn trục cho sai số bằng không ở độ chính xác đang in."),
  ],
  tuKiem: [
    [["Why does the crosswise chair direction fail?",
      "Tại sao hướng ngang hàng ghế vô ích?"],
      ["All the projections coincide. They provide no way to distinguish the chairs.",
      "Mọi bóng đều trùng nhau. Không thể dựa vào chúng để phân biệt ghế."]],
    [["Can an axis reverse sign?",
      "Trục có đổi dấu được không?"],
      ["Reversing both the direction and its coordinates mirrors the plot. Distances and retained variance stay unchanged.",
      "Đảo cả hướng lẫn toạ độ chỉ lật hình. Khoảng cách và phần phương sai giữ lại vẫn thế."]],
    [["Why exclude style?",
      "Tại sao không đưa style vào?"],
      ["We want structure from the four measurements. Including the answer would let it shape the picture we hope to check.",
      "Ta muốn xem cấu trúc của bốn phép đo. Đưa đáp án vào sẽ làm hình chịu ảnh hưởng của điều cần đối chiếu."]],
    [["Should every task keep two axes?",
      "Có nên giữ hai trục cho mọi bài?"],
      ["Two axes suit a sheet of paper. For prediction choose the count by performance on held-out examples.",
      "Hai chiều tiện vẽ trên giấy. Với dự đoán, hãy chọn số chiều bằng kết quả trên dữ liệu giữ riêng."]],
  ],
  phongVan: [
    [["Does PCA just select columns?",
      "PCA có thay chọn cột không?"],
      ["“I still need the original fields to compute weighted sums. If I want to stop collecting a field, I need to test removing it altogether.”",
      "“Tôi vẫn cần các cột gốc để tính tổng có trọng số. Nếu muốn ngừng thu một cột, tôi phải kiểm phương án bỏ hẳn nó.”"]],
    [["When would you reject compression?",
      "Khi nào từ chối nén?"],
      ["“I inspect errors on the cases that matter. If they depend on discarded directions, I keep the original fields even when the two-dimensional plot looks compelling.”",
      "“Tôi xem lỗi trên những trường hợp quan trọng. Nếu chúng nằm chủ yếu ở hướng bị bỏ, tôi giữ cột gốc dù hình hai chiều rất đẹp.”"]],
  ],
  tiep: link("machine-learning", "ml-9-4-ung-dung-thuc-te", "9.4 — Real use cases: segmentation and anomaly hints", "9.4 — Ứng dụng thực tế: phân khúc và gợi ý bất thường"),
  lien: [
    link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"),
    link("math-for-ml", "math-ml-4-4-pca-tu-dau", "4.4 — PCA from scratch: covariance, eigenvectors and explained variance", "4.4 — PCA từ con số 0: hiệp phương sai, vector riêng và phương sai giải thích"),
  ],
});
