import { bai, h, p, loi, hinh, link, chay } from './_chung.mjs';

export const lesson = bai({
  lead: ["The attendant wants a map of 150 rooms beside the key desk. Each room has four measurements but a sheet of paper offers only two directions. Dropping two columns might erase exactly what distinguishes a room from its neighbours. We will try turning the ruler before we discard any dimensions.",
      "Người trực muốn dán sơ đồ 150 phòng cạnh bàn giao chìa. Vấn đề là mỗi phòng có 4 con số còn tờ giấy chỉ có chiều ngang và chiều dọc. Nếu phải bỏ bớt hai cột, liệu ta bỏ nhầm điều làm phòng ấy khác hẳn hàng xóm? Ta sẽ thử xoay thước trước khi bỏ bớt chiều."],
  noiDung: [
    h("The shadow of a row of chairs",
      "Bóng của một hàng ghế"),
    p("Imagine three chairs lined up diagonally across a room at (1,1), (2,2) and (3,3). Drop perpendiculars onto a ruler running along the row and the three marks are clearly separated. Turn the ruler across the row at right angles and all three marks land in the middle. Follow the two directions through the second chair.",
      "Hình dung 3 ghế xếp chéo qua phòng, chân ghế đánh dấu ở (1,1), (2,2) và (3,3). Chiếu vuông góc xuống một thước đặt dọc hàng ghế thì 3 vết cách nhau rõ ràng. Xoay thước ngang hàng ghế, vuông góc với hướng cũ, 3 vết chồng lên nhau ở giữa. Hãy nhìn hai hướng đi qua chiếc ghế thứ 2."),
    hinh({x:[0,4],y:[0,4],vuong:true,ve:[{doan:[[0,0],[4,4]],mau:'xanh'},{doan:[[0,4],[4,0]],mau:'cam',net:'dut'},{diem:[[1,1],[2,2],[3,3]]},{chu:['along','dọc hàng'],tai:[3,3.6]},{chu:['across','ngang hàng'],tai:[1,3.55]}]}, 'Along the row all three positions survive. Across it all project onto the middle chair.', 'Dọc hàng còn đủ ba vị trí. Chiếu lên đường ngang hàng thì cả ba cùng rơi vào ghế giữa.'),
    p("Each outer chair lies one square across and one square up or down from the middle. Its squared distance along the row is 1 + 1 = 2, and the middle contributes zero. The total squared spread around the centre is four along the row and zero across it. For the same chairs the larger total preserves more variation.",
      "2 ghế ngoài cách ghế giữa một ô ngang và một ô dọc. Bình phương khoảng cách dọc hàng là 1 + 1 = 2, còn ghế giữa góp 0. Tổng bình phương độ lệch khỏi tâm là 4 theo hướng dọc, bằng 0 theo hướng ngang. Cùng số ghế, hướng có tổng lớn hơn giữ lại nhiều khác biệt hơn."),
    p("<strong>Principal component analysis</strong>, or PCA, looks for a direction giving the projected points the largest variance. Variance measures spread by adding squared deviations from the mean and dividing by a count, using the number of observations minus one for sample variance. With three chairs we divide 4 by 2 to get 2, while the other direction still gives zero.",
      "<strong>Phân tích thành phần chính</strong>, viết tắt PCA, tìm hướng mà hình chiếu của các điểm có phương sai lớn nhất. Phương sai đo độ phân tán bằng cách cộng bình phương độ lệch khỏi trung bình rồi chia theo số quan sát, với phương sai mẫu thì chia cho số quan sát bớt 1. Trong ví dụ 3 ghế, 4/2 = 2, còn hướng kia vẫn là 0."),
    p("The first direction is the first principal axis, usually labelled PC1 on a plot. The second, PC2, must be perpendicular to the first and retain the greatest remaining spread among allowed directions. In our chair example a position along the row alone recovers both original coordinates. This is <strong>dimensionality reduction</strong>, representing each record with fewer numbers.",
      "Hướng đầu gọi là trục thành phần chính thứ nhất, thường ghi PC1. Trục thứ 2, PC2, phải vuông góc với trục đầu và giữ nhiều biến thiên nhất trong các hướng còn được phép. Ở ví dụ ghế, chỉ cần vị trí dọc hàng đã dựng lại được cả hai toạ độ. Đó là <strong>giảm chiều</strong>, dùng ít con số hơn cho mỗi dòng."),
    h("What disappears when we keep only the shadow?",
      "Cái gì mất khi chỉ giữ bóng?"),
    p("Move a chair to (3,1) and keep the old diagonal ruler fixed for this experiment. Its perpendicular meets the ruler at (2,2), one square left and one up. Look at the dashed segment from the actual position to the position we would recover from the shadow.",
      "Kéo 1 ghế đến (3,1), vẫn giữ nguyên thước chéo cũ để xem chuyện gì xảy ra. Chân đường vuông góc xuống thước ở (2,2), vì đi sang trái một ô và lên một ô sẽ gặp đường chéo ở đó. Nhìn đoạn đứt nối chỗ thật với chỗ ta sẽ dựng lại từ bóng."),
    hinh({x:[0,4],y:[0,4],vuong:true,ve:[{doan:[[0,0],[4,4]],mau:'xanh'},{doan:[[3,1],[2,2]],mau:'cam',net:'dut'},{diem:[[3,1]],chu:['actual','thật'],mau:'cam'},{diem:[[2,2]],chu:['restored','dựng lại'],lech:[-36,-10]}]}, 'One projected coordinate misses a squared distance of 2.', 'Dùng 1 toạ độ chiếu làm mất phần khoảng cách có bình phương bằng 2.'),
    p("The missing segment has squared length two. Spread that over the two fields and the mean squared error per entry is 1. Rebuilding old columns from retained coordinates and comparing against the originals measures <strong>reconstruction error</strong>. It answers a more practical question than whether the picture looks attractive.",
      "Bình phương độ dài đoạn mất là 2. Nếu chia đều cho hai cột thì sai số bình phương trung bình mỗi ô là 1. Khi lấy các toạ độ đã giữ để dựng ngược về cột cũ rồi so với bản gốc, ta đang đo <strong>sai số tái tạo</strong>. Số ấy giúp trả lời một câu thiết thực hơn chuyện hình có đẹp hay không."),
    p("Suppose one extra chair makes the difference between fitting a class and turning it away. A few seats of error may look small across the table yet ruin that session. Use a map to find similar rooms and return to original records to check capacity. A low-variance direction can contain the very detail that matters most.",
      "Giả sử một phòng cần thêm đúng 1 ghế để đủ chỗ. Sai số vài ghế tuy nhỏ trên toàn bảng vẫn làm hỏng buổi đó. Vì thế bản đồ có thể giúp tìm phòng tương tự, còn quyết định đủ ghế hay không phải quay về sổ gốc. Phần biến thiên ít đôi khi lại chứa điều cần tìm nhất."),
    h("Put four fields on the same sheet",
      "Đưa 4 cột lên cùng tờ giấy"),
    p("Take labs.csv from the setup lesson. PCA centres each field but does not divide by its standard deviation. If we leave minutes beside fractions, switching minutes to seconds multiplies deviations by sixty and variance by 3,600. We standardise first to give all four fields equal starting spread.",
      "Lấy labs.csv của bài 0.1. PCA tự đưa trung bình từng cột về 0 nhưng không tự chia cho độ lệch chuẩn. Nếu để nguyên phút và tỷ phần, chỉ việc đổi phút sang giây đã nhân độ lệch lên 60 lần, phương sai lên 3.600 lần. Ta chuẩn hoá trước để mỗi cột bắt đầu với độ phân tán ngang nhau."),
    p("If a weighted sum is all we need, why not multiply every weight by 10 to spread the dots out? A room at coordinate 2 would move to 20 without telling the attendant anything new. PCA avoids rewarding magnification by fixing each direction at unit length before comparing how much variation it captures.",
      "Nếu chỉ cần cộng có trọng số, sao không nhân mọi trọng số lên 10 lần để các chấm tách xa hơn? Phòng đang có toạ độ 2 sẽ thành 20, nhưng người trực vẫn biết đúng từng ấy chuyện về phòng. PCA tránh trò phóng to ấy bằng cách giữ độ dài của mỗi hướng bằng 1, rồi mới so xem hướng nào giữ được nhiều biến thiên hơn."),
    p("To locate a room on an axis, multiply each standardised value by its weight and add the results. For two values both equal to 1 along a diagonal direction, each weight is about 0.707, giving 1·0.707 + 1·0.707 ≈ 1.414. With LabFlow’s four fields, watch which ones pull the dot right and which pull it left.",
      "Để tính vị trí trên một trục, ta nhân từng số đã chuẩn hoá với trọng số của nó rồi cộng lại. Chẳng hạn nếu chỉ có hai cột đều bằng 1 và ta đi theo đường chéo, mỗi trọng số là khoảng 0,707, nên vị trí là 1·0,707 + 1·0,707 ≈ 1,414. Với 4 cột của LabFlow, hãy để ý xem cột nào kéo chấm sang phải và cột nào kéo sang trái."),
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
    p("The script reads four fields and standardises them into Z before calling PCA. With just 150 rooms we can use the full decomposition and retain two axes. Fitting and transforming finds the directions and records each room’s position in T, giving 150 rows and two columns. The first two print statements show each axis’s share of variance and their combined share. Compare those with the final bar.",
      "Mã đọc 4 cột rồi chuẩn hoá thành Z trước khi gọi PCA. Vì bảng chỉ có 150 phòng, ta dùng cách tính đầy đủ và yêu cầu giữ hai trục. Lệnh <code>fit_transform</code> vừa tìm hướng vừa ghi vị trí từng phòng vào T, nên T có 150 hàng và hai cột. Hai dòng in đầu cho biết mỗi trục giữ bao nhiêu phương sai và cả hai cộng lại được bao nhiêu. Hãy so phần ấy với cột cuối trên hình."),
    hinh({x:[0,4],y:[0,60],tenX:[[1,'PC1'],[2,'PC2'],[3,['rest','còn lại']]],truc:['component','thành phần','%','%'],ve:[{cot:[[1,51.14],[2,44.41]],be:0.6},{cot:[[3,4.45]],be:0.6,mau:'cam'},{chu:'51.14',tai:[1,55]},{chu:'44.41',tai:[2,49]},{chu:'4.45',tai:[3,9]}]}, 'The two retained axes account for 95.55 percent of the variance after rounding.', 'Hai trục giữ 95,55% phương sai sau làm tròn.'),
    p("Keeping only the first axis leaves nearly half of the variation outside the picture. Keeping two discards about 4.45%. These shares describe the standardised table. They cannot mean 95.55% of rooms classified correctly because we have never predicted a label.",
      "Chỉ giữ trục đầu thì gần nửa biến thiên còn nằm ngoài hình. Giữ cả hai thì bỏ khoảng 4,45%. Đây là phần biến thiên của bảng đã chuẩn hoá, không thể đọc thành 95,55% phòng được phân loại đúng vì chưa hề có bước đoán nhãn nào."),
    p("The first weight row places positive 0.635 on bookings and negative 0.578 on duration. Many short visits therefore tend to pull a room to the right. The second row gives substantial positive weights to group size and morning share, pulling large morning classes upwards. The other two features also contribute to every position.",
      "Hàng trọng số đầu đặt số dương 0,635 ở lượt đặt và hệ số −0,578 ở thời lượng. Phòng nhiều lượt ngắn vì thế thường đi về bên phải. Hàng 2 dành trọng số dương lớn cho cỡ nhóm và phần buổi sáng, đẩy các phòng đón lớp đông buổi sáng lên cao. Mỗi vị trí còn phụ thuộc cả hai cột kia."),
    p("Open the saved labs-pca.png file. The two columns of T supply each dot’s horizontal and vertical positions. Two clouds on the left separate vertically and a third sits on the right. Check the last three rows of output. Room one is upper left, room two lower left, and room three on the right just below the horizontal axis.",
      "Mở tệp labs-pca.png mà đoạn mã vừa lưu. Hai cột của T lần lượt cho vị trí ngang và dọc của từng chấm. Có 2 đám bên trái tách nhau theo chiều cao và 1 đám bên phải. Đối chiếu ba dòng cuối, phòng đầu nằm bên trái phía trên, phòng 2 trái dưới, phòng ba bên phải hơi dưới trục ngang."),
    p("As a visual check, cover the axis names and pick two nearby rooms that you think might share a roster. Reopen their four fields. If they have similar visit counts but very different party sizes, look for the other measurements whose contributions offset the difference and brought the dots together.",
      "Một phép kiểm bằng mắt là che phần tên trục rồi thử đoán xem hai phòng sát nhau có cùng cần một lịch trực không. Hãy mở lại 4 cột cho cặp đó. Nếu cả hai gần nhau về số lượt nhưng một phòng đón nhóm lớn hơn nhiều, hãy tìm cột nào đã bị đánh đổi để 2 chấm nằm cạnh nhau."),
    p("The reverse check also helps. Choose two rooms the attendant definitely wants to group and locate them on the map. If they are far apart, the property that matters to staff might explain little of the overall spread. Revisit the purpose of the map before increasing the number of axes.",
      "Làm ngược lại cũng hữu ích. Chọn hai phòng mà người trực chắc chắn muốn ghép chung rồi tìm chúng trên hình. Nếu 2 chấm xa nhau, có thể điều người trực quan tâm chỉ chiếm một phần nhỏ biến thiên trên bảng. Khi ấy nên hỏi lại mục đích của bản đồ trước khi tăng số trục."),
    h("When should compression precede learning?",
      "Khi nào nên nén trước khi học tiếp?"),
    p("When several sensors measure the same motion with slightly different noise, retaining their common direction may suppress noise for a downstream model. Compare two workflows on the same evaluation window, one retaining the original fields and one using PCA. For prediction, learn both the scaler and directions on training records and reuse them on later data.",
      "Nếu nhiều cảm biến cùng đo 1 chuyển động và chỉ khác nhau chút nhiễu nhỏ, giữ hướng chuyển động chung có thể bớt nhiễu cho mô hình phía sau. Hãy thử 2 quy trình trên cùng đợt kiểm, 1 giữ cột gốc và 1 qua PCA. Nếu mục tiêu là dự đoán, chỉ học thước chuẩn và hướng trên tập học rồi dùng chúng cho đợt sau."),
    loi("Three distinct clouds can tempt us to replace every original distance with its distance on paper. Overlapping dots can still lie far apart in discarded directions. Inspect reconstruction errors by row before using the map to spot unusual rooms.",
      "Nhìn 3 đám tách biệt rồi vội lấy khoảng cách trên giấy thay cho mọi khoảng cách gốc. Hai điểm nằm chồng nhau vẫn có thể xa ở hai hướng bị bỏ. Hãy kiểm sai số từng dòng trước khi dùng bản đồ để phát hiện phòng lạ."),
  ],
  may: true, phut: 30,
  viec: [
    ["Reconstruct the standardised table with one through four components. Average the squared differences over every entry and compare with the discarded variance share.",
      "Dựng lại bảng chuẩn hoá khi giữ lần lượt 1 đến 4 chiều. Tính trung bình bình phương sai lệch trên mọi ô rồi so với phần phương sai bị bỏ."],
    ["Restore room one in original units using two axes. Compare with 8.93 visits, 0.76 morning share, 130 minutes and 22.8 people and report the direction of the duration error.",
      "Dùng hai trục để dựng lại phòng đầu tiên theo đơn vị ban đầu. So với 8,93 lượt, 0,76 buổi sáng, 130 phút và 22,8 người, rồi cho biết thời lượng lệch về phía nào."],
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
    p("The loop refits PCA with 1 through 4 axes. Each time we project Z onto the chosen axes and use the inverse transform to recover a table. Subtract that reconstruction from Z, square each difference and average over entries. Each standardised column has mean square 1, so the error of 0.04449 with two axes agrees with the discarded share of about 4.45%.",
      "Vòng lặp học lại PCA với từng số trục từ 1 đến 4. Mỗi lần, ta chiếu Z xuống số trục vừa chọn rồi dùng <code>inverse_transform</code> dựng lại bảng. Lấy Z trừ bản dựng, bình phương từng ô và tính trung bình cho ta mức sai lệch trên mỗi ô. Vì mỗi cột chuẩn hoá có trung bình bình phương bằng 1, mức mất 0,04449 khi giữ hai trục khớp với khoảng 4,45% phương sai bị bỏ."),
    p("With all four axes the error rounds to 0. The last line returns to the original two-axis fit, takes the first room from T and reverses PCA before undoing scaling to recover minutes. The result is 117.98 minutes, 12.02 below the original record. A group scheduled on that estimate could arrive while the room is still occupied.",
      "Giữ cả 4 trục thì sai số bằng 0 ở độ chính xác đang in. Dòng cuối quay về bản hai trục ban đầu, lấy riêng phòng đầu trong T rồi đảo PCA trước, đảo chuẩn hoá sau để đọc lại bằng phút. Ta được 117,98 phút, thấp hơn sổ gốc 12,02 phút. Nếu người trực dùng số ấy để hẹn nhóm sau, họ có thể tới khi phòng vẫn còn người."),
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
      "Ta muốn xem cấu trúc của 4 phép đo. Đưa đáp án vào sẽ làm hình chịu ảnh hưởng của điều cần đối chiếu."]],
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
      "“Tôi xem lỗi trên những trường hợp quan trọng. Nếu chúng nằm chủ yếu ở hướng bị bỏ, tôi giữ cột gốc dù hình 2 chiều rất đẹp.”"]],
  ],
  tiep: link("machine-learning", "ml-9-4-ung-dung-thuc-te", "9.4 — Real use cases: segmentation and anomaly hints", "9.4 — Ứng dụng thực tế: phân khúc và gợi ý bất thường"),
  lien: [
    link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"),
    link("math-for-ml", "math-ml-4-4-pca-tu-dau", "4.4 — PCA from scratch: covariance, eigenvectors and explained variance", "4.4 — PCA từ con số 0: hiệp phương sai, vector riêng và phương sai giải thích"),
  ],
});
