# SILENT NIGHT (CANCELLED): tài liệu thiết kế

> **Lộ toàn bộ cốt truyện.** Tài liệu này gộp cốt truyện, lối chơi, hình ảnh và âm thanh của game vào một chỗ.

## 1. Tổng quan

Game hài Giáng Sinh hoá thành chuyện gia đình. Bạn mộng du quanh phòng ngủ suốt một đêm, dẹp năm thứ gây ồn để ngủ được đến 6 giờ sáng. Rồi xé lịch, và vẫn là 24 tháng 12.

| | |
|---|---|
| Thời lượng | 3 đêm, mỗi đêm khoảng 5 phút, tổng khoảng 20 phút |
| Kết thúc | 2 |
| Nền tảng | Trình duyệt máy tính, và điện thoại cầm ngang. Cần WebGL2 |
| Ngôn ngữ trong game | Tiếng Anh |
| Làm cho | Christmas Jam 2026 (Cat Studios), chủ đề CRAZY CHRISTMAS! |
| Chạy | Mở `index.html`, không cần cài đặt, không cần mạng |

**Luật gốc:** giữ thanh NOISE đừng đầy. Đầy là tỉnh giấc, là thua. Đêm cuối luật này bị lật ngược: phải làm đầy nó.

## 2. Cốt truyện

### 2.1 Bản đầu tiên thiếu gì

Bạn chỉ muốn ngủ đến 6 giờ, năm thứ quấy rối kéo đến, và khi xé tờ lịch ngày 24 thì bên dưới vẫn là 24. Cú lật đó đứng một mình: không có gì gài trước, không trả lời "vì sao", và từ lần thắng thứ hai chỉ còn là một con số đếm.

### 2.2 Ý tưởng lõi

**Một câu:** Một người cha ngủ xuyên mọi đêm Giáng Sinh suốt 27 năm. Năm nay con gái anh bảy tuổi, đúng tuổi của anh vào đêm bố anh ra khỏi nhà và không về.

**Cú lật chính:** Sự yên lặng mà người chơi cố giữ suốt game chính là thứ đang nhốt anh ở ngày 24. Cách thắng thật là **làm ồn cho đến khi tỉnh**.

**Chủ đề:** Im lặng không phải bình yên. Tên game đổi nghĩa: thứ bị huỷ cuối cùng là *sự im lặng*.

### 2.3 Sự thật (người chơi ghép dần)

| Lúc | Chuyện đã xảy ra |
|---|---|
| Chiều 24/12/1999 | Hai bố con đắp người tuyết. Bố cho người tuyết mượn mũ và khăn. |
| 11:40 đêm | Sammy, 7 tuổi, phát hiện nhà hết cà rốt và khóc vì tuần lộc sẽ đói. Bố đi mua: *"Five minutes. Back before you wake up."* Chỉ năm phút nên bố không lấy lại mũ khăn. |
| Gần nửa đêm | Sammy hứa thức đợi, đặt báo thức 6 giờ, rồi ngủ quên. |
| 12:10 | Điện thoại reo. Xe của bố trượt băng ở góc phố. Mẹ dừng đồng hồ trên lò sưởi và không bao giờ lên dây lại. |
| 6:00 sáng | Báo thức reo. Sammy chạy ra, thấy mẹ ngồi trong tối. Không ai xé tờ lịch. |
| 2000–2025 | Đêm 24 nào Sam cũng đi ngủ sớm, nhét nút tai. Đứa trẻ trong anh giữ một giao kèo: *chừng nào mình chưa thức dậy, bố vẫn đang trên đường về.* |
| 24/12/2026 | Pip, con gái Sam, bảy tuổi. Cả đêm cô bé tìm cách để bố có một Giáng Sinh. |

- Nhân vật trong game trông như trẻ con, đi dép thỏ, vì trong mơ anh vẫn 7 tuổi.
- Năm nay mọi thứ "crazy" vì Pip bằng đúng tuổi anh năm đó.

**Nhân vật:** Sam (người ngủ, 34 tuổi) · Pip (con gái, 7) · Gran (mẹ Sam, năm nào cũng gọi) · Dad (mất năm 1999).

### 2.4 Năm thứ quấy rối thật ra là gì

| Trong game | Người chơi tưởng | Sự thật |
|---|---|---|
| Đội hát ở cửa sổ | Hàng xóm ồn ào | Những cuộc gọi của Gran và những người còn quan tâm |
| Santa chui ống khói | Santa phát rồ | Sam cố nhớ mặt bố, mỗi lần ra một khuôn mặt khác |
| Quà tự nhân đôi | Phép thuật | Những năm chưa mở: quà của Gran, rồi tranh vẽ của Pip |
| Cây thông lớn mãi | Cây phát rồ | Thời gian vẫn trôi, Pip vẫn lớn. Anh tỉa để giữ nguyên đêm đó |
| Tuần lộc đòi cà rốt | Tuần lộc đói | Mặc cảm: "Chính mình đã đòi cà rốt" |

### 2.5 Kịch bản ba đêm

Thắng một đêm thì sang đêm kế. Game nhớ đang ở đêm nào (`snc_story` trong bộ nhớ trình duyệt), và menu cho chọn lại những đêm đã mở. Mỗi đêm mở đầu bằng cận cảnh lò sưởi: bốn chiếc tất có tên và chiếc đồng hồ đứng ở 12:10. Các mốc giờ bám theo lịch xuất hiện ở mục 3.3, trừ 4:00 và 5:40 là mốc riêng của đêm 3.

#### Đêm 1: "All was calm" (hài, gài manh mối)

Người chơi phải tin đây là game hài. Không giải thích gì.

| Giờ | Trên màn hình | Gài điều gì |
|---|---|---|
| 12:00 | All was calm... | |
| 12:02 | (cancelled.) | |
| 12:33 | That was not the wind. | |
| 1:26 | Did that present just... move? | |
| 2:21 | The tree is having a growth spurt. | |
| 3:14 | Something is tap dancing on the roof. Khi ném cà rốt lần đầu: *we have lots.* | Cà rốt là chuyện cũ |
| 5:00 | 5 AM. Everybody is here. Một giây sau: *...almost.* | Thiếu một người |
| 6:00 | Finally. Christmas Day! Xé lịch: It is still December 24. | **Lật 1:** vòng lặp |

Cảnh cuối: tờ lịch vừa xé úp xuống sàn, mặt sau viết bằng sáp màu **BE VERY QUIET**. Đây là bẫy: người chơi tưởng đó là lời khuyên.

Chi tiết nền: bốn chiếc tất có tên MUM, DAD, SAMMY, PIP. Trong đêm này không có gì giải thích "PIP" là ai.

#### Đêm 2: "Quieter this time" (bí ẩn)

| Giờ | Trên màn hình | Ý nghĩa |
|---|---|---|
| 12:00 | Again. Quieter this time. | |
| 12:02 | Nốt nhạc của đội hát ghép thành *Sam-my... Sam-my...* | Họ đang gọi anh |
| 12:33 | No. Not that face. | Santa là nỗ lực nhớ một người |
| 1:26 | Thẻ quà TO DAD. FROM PIP. 2026. Rồi: Dad? You're seven. | **Lật 2:** anh không phải trẻ con |
| 2:21 | How many years tall is that? | **Lật 3:** không phải một đêm, mà là rất nhiều năm |
| 3:14 | Why do we have so many carrots? | |
| 5:09 | So many faces. None of them his. | |
| 6:00 | Một Santa ở lại, dưới mũ không có mặt: *What did I look like, Sammy?* | |

Mặt sau tờ lịch: **SO DAD CAN COME HOME**.

**Lật 4:** anh đang đợi bố. Người chơi tin rằng đêm 3 phải im hơn nữa. Đó chính là cái bẫy cần giăng.

#### Đêm 3: "Not a sound. He's nearly home." (ký ức, rồi đảo ngược)

Chơi như cũ, nhưng mỗi mốc là một mảnh của đêm 1999.

| Giờ | Trên màn hình |
|---|---|
| 12:00 | "Five minutes, Sammy." |
| 12:02 | "Sammy? It's Mum. Are you two coming tomorrow?" |
| 12:33 | He wore that suit. It never fit him. |
| 1:26 | Một hộp quà xanh không nhặt được: TO SAMMY. DON'T OPEN TILL I'M BACK. |
| 2:21 | "Too small for the star. Next year." |
| 3:14 | "We don't have ANY carrots! They'll starve!" Rồi: *You asked.* (**Lật 5**) |
| 4:00 | Ba khung hình: người tuyết (He left his hat.), cột đèn (It was only five minutes.), đồng hồ lò sưởi (12:10. Then the phone rang.) |
| 5:00 | Everybody is here. Except him. |

##### 5:40: cú lật chính

Suốt đêm 3 giỏ cà rốt vơi dần theo từng củ ném đi. Đến lúc này nó **trống**. Mọi thứ của giấc mơ tan biến cùng lúc, hộp nhạc tắt. Cửa hé ra, một đôi ủng vàng nhỏ.

> "Dad? We're out of carrots."
> "I'll just go to the corner. Five minutes."
> "Go back to sleep."

Người chơi đã nghe câu "five minutes", đã thấy cột đèn buộc nơ đỏ ở góc đường. Không cần giải thích thêm.

Thanh **NOISE** về 0 và đổi thành **WAKE UP**. Đồng hồ chậm lại, khoảng 45 giây thật cho 20 phút trong game. Pip đi dọc theo dấu chân cũ về phía cột đèn, thỉnh thoảng ngoái lại: đó là chiếc đồng hồ đếm ngược. Năm bong bóng hiện lên với hành động ngược lại. Mỗi việc nạp một phần năm thanh, làm theo thứ tự nào cũng được:

| Hành động | Điều xảy ra |
|---|---|
| Open the window | Tiếng hát ùa vào. Gran: "We're on our way, love." |
| Drop the shears | Cây vươn cao. Trên tấm ván đo chiều cao cạnh cửa: PIP 3… 5… 7, vạch 7 ngang đúng vạch SAMMY 7. *Exactly as tall as you were.* |
| Open it | Tranh Pip vẽ "DAD AS SANTA". Gương mặt là của Sam. |
| Put the fire out | Santa cuối cùng chui xuống lò nguội và tháo râu: **mặt của Sam**. Bố trông giống hệt anh; khuôn mặt anh tìm suốt 27 năm ở ngay trong gương. *"It was the ice, Sammy. It was never the carrots. Go get your girl."* |
| Call them (giỏ cà rốt trống) | Cả đàn tuần lộc cùng giậm. *Come on, then. All of you. LOUDER.* |

Thanh đầy, anh mở mắt, màn hình hiện **Wide awake.** Đó đúng là màn thua suốt từ đầu, giờ là màn thắng.

### 2.6 Hai cái kết

#### Kết thật: WIDE AWAKE

Trời sáng lên từ từ (không chớp, đúng mục Comfort). Vẫn căn phòng đó. Pip đang xỏ dở một chiếc ủng.

> **Sam:** "Pip. Wait. Come here."
> **Pip:** "But the reindeer..."
> **Sam:** "They can wait."

Pip chìa ra một hộp nhạc: tiếng Silent Night nghe cả đêm là cô bé vặn bên giường bố.

> **Pip:** "I opened the green one. Sorry."
> **Sam:** "No. It was time."

Tờ lịch được xé: **25**. Tuyết bắt đầu lấp dấu chân. Pip chỉ ra người tuyết:

> **Pip:** "Whose hat is that?"
> **Sam:** "Your grandad's. Want to hear about him?"

Tên game hiện lại: Silent Night **(cancelled)**. Menu sau đó ghi *Christmas mornings: 1*.

#### Kết lặp: ngủ tiếp

Nếu đến 6:00 người chơi vẫn giữ yên lặng: báo thức reo, xé lịch, vẫn 24. Camera lùi ra: **cạnh giường Sam có thêm một chiếc giường nhỏ**, Pip nằm đó, tai nhét nút.

> She only wants to sleep until 6 AM.

Không ai chết thêm, nhưng đáng sợ hơn: cô bé đã học cách ngủ cho qua Giáng Sinh. Chơi lại đêm 3, chiếc giường nhỏ vẫn ở đó cho đến khi người chơi đánh thức Sam.

### 2.7 Thua cũng kể chuyện

Dưới câu đùa sẵn có ở màn thua, thêm một dòng nhỏ: thứ anh thoáng thấy khi tỉnh nửa vời.

| Thủ phạm | Dòng thêm |
|---|---|
| Đội hát | (a phone buzzing: "Mum") |
| Santa | (a photo, face down) |
| Quà | (a small voice: "I made you another one.") |
| Cây | (pencil marks on a door frame) |
| Tuần lộc | (small boots by the door) |

Nhờ vậy người chơi biết "thức dậy" thì thấy được sự thật, trước khi game yêu cầu họ làm thế.

### 2.8 Bảng gài và trả

| Manh mối | Lúc đầu trông như | Cuối cùng là | Có sẵn trước khi sửa? |
|---|---|---|---|
| "One night is about five minutes." (menu) | Hướng dẫn | "Five minutes" của bố | Có |
| Lịch ngày 24 | Trang trí | Tờ lịch không ai xé | Có |
| Đồng hồ lò sưởi đứng im ở khoảng 12:10 | Đồ trang trí | Giờ điện thoại reo | Có |
| Dấu chân từ cửa đi ra | Cảnh tuyết | Bước chân của bố | Có, thêm cảnh tuyết lấp |
| Người tuyết đội mũ, quàng khăn | Dễ thương | Mũ và khăn của bố | Có |
| Cột đèn buộc nơ đỏ | Đồ Noel | Góc đường tai nạn | Có |
| Bốn chiếc tất, một chiếc giường | Trang trí | Bốn người | Có, thêm tên |
| Giỏ cà rốt đầy | Vật phẩm | Mặc cảm, rồi cạn | Có, thêm chỗ cạn dần |
| Santa mỗi ông một mặt | Cho đa dạng | Không nhớ mặt bố | Có |
| Hộp nhạc Silent Night | Nhạc nền | Pip vặn bên giường | Có |
| Cây lớn mãi | Trò đùa | Năm tháng, và Pip | Có |
| "Wide awake." | Thua | Thắng | Có |

## 3. Lối chơi

### 3.1 Điều khiển

| Việc | Cách làm |
|---|---|
| Di chuyển | WASD hoặc phím mũi tên |
| Làm việc trước mặt | `Space` (hoặc E, Enter) |
| Chuột, cảm ứng | Bấm vào một thứ, nhân vật tự đi tới và xử lý nó |
| Tạm dừng, âm lượng | Esc hoặc P, hoặc nút góc trên bên phải |
| Qua nhanh cảnh truyện | `Space` hoặc chạm màn hình, mỗi lần một nhịp |

Chỉ có một nút hành động. Việc nó làm tuỳ vào thứ đang ở gần.

### 3.2 Thanh NOISE

- Chạy từ 0 đến 100. Mỗi thứ đang quấy rối cộng thêm tiếng ồn mỗi giây, và cộng một cú giật khi nó vừa xuất hiện.
- Phòng yên thì thanh tự tụt, khoảng 3 đến 4 điểm mỗi giây.
- Tốc độ tăng có trần: 4,8 điểm mỗi giây, sau 5:00 còn 3,2. Loạn đến đâu người chơi vẫn còn thời gian để cứu.
- Khi thua, game nêu tên thủ phạm: thứ ồn nhất trong thời gian gần đó.

### 3.3 Năm thứ quấy rối

Một đêm dài 300 giây thật, tức một giờ trong game là 50 giây. Mỗi thứ góp mặt vào một giờ khác nhau, để người chơi học từng thứ một.

| Giờ | Thứ quấy rối | Cách dẹp | Nặng dần thế nào |
|---|---|---|---|
| 12:02 | Đội hát bật tung cửa sổ | Đóng cửa sổ | Từ 2 người lên 6, sau 5:00 là 7. Khoảng 10 giây sau lại đến |
| 12:33 | Santa chui ống khói | Giữ lửa cháy | Mỗi lượt 1 đến 3 ông, trong phòng tối đa 10 |
| 1:26 | Quà tự nhân đôi | Ôm tối đa 3 hộp, ném ra cửa | Mỗi hộp đẻ thêm một hộp cùng màu sau khoảng 7 đến 11 giây, tối đa 12 |
| 2:21 | Cây thông lớn mãi | Cắt tỉa | Khoảng 30 đến 36 giây là lớn hết cỡ, mỗi nhát cắt bớt gần một phần ba |
| 3:14 | Tuần lộc giậm trên mái | Lấy cà rốt trong giỏ, ném ra cửa | Mỗi lần đến thêm một con, từ 1 lên 4, sau 5:00 là 5 |

- **Lửa là phòng thủ, không phải dọn dẹp.** Lửa còn cháy thì Santa vừa chạm vào là phóng ngược lên ống khói. Lửa tắt thì họ vào phòng và đi lang thang. Nhóm lại lửa thì họ nóng quá, tự ra cửa.
- Một khúc củi thêm nửa lò. Đầy lò cháy được khoảng 22 đến 26 giây, sau 5:00 còn 19 giây.
- Đang ôm quà mà đi ngang hộp khác thì tự nhặt luôn. Đang ôm quà thì không lấy được cà rốt.

**5:00, giờ cao điểm:** cả năm thứ đến cùng lúc. Lúc 5:09 có mười Santa rơi xuống một lượt.

### 3.4 Chỉ dẫn trong game

- Mỗi vấn đề có một bong bóng nằm ngay trên thứ gây ra nó, kèm số lượng. Lần đầu gặp thì có thêm chữ hướng dẫn, sau đó chỉ còn biểu tượng.
- Đứng đủ gần thì bong bóng hiện `Space`. Không có màn hướng dẫn riêng.

### 3.5 Độ khó

Thua một đêm thì đêm sau dịu đi một nấc, tối đa ba nấc: thanh tụt nhanh hơn, tăng chậm hơn. Ngủ trọn một đêm thì mất lại một nấc.

Độ khó được chỉnh bằng bot, mỗi loại chơi 200 đêm:

| Bot | Tỉ lệ thắng |
|---|---|
| Không làm gì | 0%, thua sau khoảng 50 giây |
| Vụng (phản xạ 3 giây, trượt 35%) | 0%, trụ được khoảng 195 giây |
| Mới chơi (phản xạ 2,2 giây, trượt 25%) | 36%, sau ba lần thua lên 76% |
| Trung bình (phản xạ 1,4 giây) | 100% |
| Giỏi (phản xạ 0,7 giây) | 100% |

### 3.6 Đêm 3 khác gì

- Luật giống hai đêm đầu cho đến 5:40. Giỏ cà rốt vơi dần và cạn lúc 5:31.
- Lấy cà rốt từ giỏ đã cạn, hoặc cứ để đến 5:40, thì mọi thứ quấy rối biến mất cùng lúc.
- Thanh NOISE về 0 và thành WAKE UP. Năm việc ngược lại, mỗi việc một phần năm thanh, thứ tự nào cũng được, trong 45 giây thật.
- Làm đủ năm việc là tỉnh (kết thật). Để hết giờ là ngủ tiếp (kết lặp). Đến 6:00 mới đủ việc thứ năm vẫn được tính.

### 3.7 Lưu tiến trình

Game nhớ đêm đang chơi, đã rơi vào kết lặp hay chưa, số buổi sáng Giáng Sinh, số đêm đã ngủ trọn và âm lượng. Menu cho chọn lại những đêm đã mở. Sau kết thật, game quay về đêm 1 và mở cả ba đêm.

## 4. Hình ảnh

### 4.1 Phong cách

- Một ngôi nhà búp bê 3D bị tháo mặt trước, nhìn từ xa bằng ống kính hẹp nên giống mô hình thật. Cả phòng, mái nhà và khu vườn luôn nằm trong một khung hình, vì năm thứ quấy rối ở năm chỗ khác nhau.
- Dáng tròn, mập, đầu to như đồ chơi. Chất liệu phải sờ được: len đan, lông, nhung, gỗ, đồng, giấy gói quà, tuyết.
- Trong nhà ấm, ngoài trời lạnh. Bóng tối ngả xanh, chỗ sáng ngả vàng.

### 4.2 Màu

| Màu | Dùng cho |
|---|---|
| Xanh lục của giấy dán tường, đỏ của rèm, nâu gỗ | Căn phòng |
| Xanh đêm `#2a3d78`, gần 6 giờ ngả tím hồng `#86609a` | Trời và sương ngoài nhà |
| Vàng `#ffd86b` | Nút, điểm nhấn, thanh WAKE UP |
| Đỏ san hô `#ff5e4d` | Bong bóng của thứ đang ồn |

Lời thoại không ghi tên người nói. Màu chữ trùng với màu chiếc tất của người đó trên lò sưởi: bố xanh lục, mẹ đỏ, Pip vàng, Sam xanh dương.

### 4.3 Nhân vật và đồ vật

- **Người ngủ:** pyjama kẻ xanh, mũ ngủ có quả bông, mắt nhắm, bong bóng nước mũi phồng theo hơi thở và vỡ khi quá ồn.
- **Santa:** năm kiểu mặt, da và râu khác nhau. Thêm hai ông chỉ có trong truyện: ông không có mặt (đêm 2) và ông tháo râu ra là mặt của Sam (đêm 3).
- **Đội hát:** bảy người hàng xóm khác hẳn nhau, mỗi người một kiểu mũ và khăn.
- **Quà:** năm màu giấy, có mắt. Hộp xanh lá năm 1999 không có mắt, vì nó chỉ là một hộp quà.
- **Pip:** pyjama vàng, hai bím tóc, tất đỏ, ủng vàng.
- **Trong phòng:** giường chăn chắp vá, lò sưởi với bốn chiếc tất có tên, đồng hồ đứng ở 12:10, tờ lịch, giỏ cà rốt, ván đo chiều cao cạnh cửa.
- **Ngoài trời:** người tuyết, cột đèn buộc nơ đỏ, dấu chân đi ra mà không có dấu chân đi về.

### 4.4 Chuyển động

- Đồ vật có vật lý: quà ném ra lăn và nằm lại trên tuyết, cửa đập vào khung rồi nảy, dây đèn và tranh rung khi nhà bị giậm.
- Mũ ngủ quất theo như sợi roi. Santa chui xuống làm ống khói phình ra thành cục. Cây lớn quá thì chọc lên khỏi trần nhà.
- Vật lý chỉ để nhìn, không bao giờ ảnh hưởng đến luật chơi.

### 4.5 Ánh sáng và ống kính

- Lửa, đèn ngủ, dây đèn bốn màu và ánh trăng chiếu xiên qua cửa sổ, có bụi bay trong vệt sáng.
- Ánh sáng loang quanh chỗ sáng, rừng thông phía sau hơi mờ, không khí rung trên lò sưởi.
- Càng ồn thì viền màn hình càng ửng đỏ, báo sắp tỉnh.

### 4.6 Giao diện

- Đồng hồ góc trên trái, thanh NOISE ở giữa bên dưới, cạnh nó là một khuôn mặt: ngủ, cựa mình (trên 45), sắp tỉnh (trên 80).
- Chữ tượng thanh bật ra tại chỗ: SLAM!, THUD ×3, YEET!, HOT HOT HOT!
- Trong cảnh truyện, hai dải đen khép vào và mọi nút bấm biến mất. Chuyển cảnh bằng mí mắt nhắm rồi mở.
- Phông chữ: Mountains of Christmas cho tiêu đề, Quicksand cho phần còn lại.

### 4.7 Dễ chịu khi chơi

Không chớp sáng, không hù doạ. Máy bật chế độ giảm chuyển động thì rung hình chỉ còn một phần năm và hiệu ứng giao diện tắt.

## 5. Nhạc và âm thanh

### 5.1 Ý tưởng

Một hộp nhạc cứ cố chơi cho hết bài Silent Night, còn mọi người thì không cho. Cuối truyện mới biết đó là hộp nhạc Pip vặn bên giường bố. Toàn bộ tiếng được tạo trực tiếp bằng code, không có file âm thanh.

### 5.2 Nhạc

| Bài | Nhịp | Khi nào |
|---|---|---|
| Silent Night | 3/4, 92 bpm | Hộp nhạc, suốt đêm |
| Jingle Bells | 4/4, 176 bpm | Đội hát. Từ 5:00 hộp nhạc cũng chuyển sang bài này, thêm chuông xe trượt và nhanh dần tới 1,6 lần |
| Deck the Halls | 4/4, 168 bpm | Đội hát, cứ lần ghé thứ ba |

- Cả ba bài đều thuộc phạm vi công cộng, chơi ở giọng đô trưởng.
- Ồn trên 45 thì hộp nhạc thỉnh thoảng lạc nửa cung.
- Đội hát có 2 đến 4 bè, hơi phô. Mở cửa sổ thì họ át hộp nhạc, đóng lại thì chỉ còn tiếng ù sau kính.

### 5.3 Im lặng là một nhạc cụ

- Hộp nhạc tắt hẳn ở những chỗ nặng nhất: Santa không mặt cuối đêm 2, ba khung hình lúc 4:00, từ 5:40 của đêm 3 cho đến khi tỉnh, và lúc xé lịch ở kết lặp.
- Sau 5:40, mở cửa sổ thì đội hát lần đầu hát đúng bài Silent Night.
- Sáng 25, hộp nhạc chạy lại, lần này thấy được ai đang vặn nó.

### 5.4 Tiếng động

- Tiếng nào cũng phát ra từ đúng phía của nó, nên nghe cũng biết phải chạy về đâu: cửa sổ bên trái, lò sưởi ở giữa, cửa ra vào bên phải.
- Tiếng ngáy là thanh NOISE bằng tai: chậm và sâu khi yên, ngắn và lo khi ồn.
- Santa rơi xuống có tiếng còi trượt rồi tiếng huỵch. Tiếng móng tuần lộc dày thêm theo số con.
- Điện thoại rung trên bàn gỗ: nghe ở cuộc gọi của mẹ đầu đêm 3, và ở khung hình đồng hồ 12:10.
- Ở 5:40, mỗi việc làm xong có ba nốt đi lên, việc sau cao hơn việc trước.
- Âm lượng chung và nhạc có hai thanh chỉnh riêng.

## 6. Kỹ thuật

- Một file `index.html` khoảng 1 MB, chạy không cần mạng. Bên trong là three.js, phông chữ và toàn bộ code đã đóng gói.
- Không có file hình, mô hình hay âm thanh nào: tất cả tạo bằng code lúc mở game.
- Luật chơi tách hẳn khỏi hình và tiếng, nên bot chơi được hàng trăm đêm mà không cần trình duyệt.
- Máy chậm thì tự hạ độ phân giải theo bốn mức, rồi vẽ bóng thưa hơn. Điện thoại dùng mô hình thô hơn một chút.
- Thêm `?debug` vào địa chỉ để mở công cụ thử: `__sn.start(false, 3, true)` vào thẳng đêm 3.

**Mã nguồn chia file** (trước khi đóng gói, kèm công cụ build và test) nằm trong lịch sử git, commit `8f61091`. `index.html` được build từ commit đó. Muốn sửa game thì lấy lại nguồn từ đây:

```bash
git checkout 8f61091 -- src tools docs package.json package-lock.json .gitignore
```

Sửa xong thì build lại và chép đè lên `index.html`:

```bash
npm install && npm run build && cp dist/index.html index.html
```

| Phần | Tệp ở commit đó |
|---|---|
| Luật chơi, lịch xuất hiện, đêm 3 | `src/sim.js` |
| Lời dẫn từng đêm, dòng ở màn thua, lưu tiến độ | `src/story.js` |
| Các cảnh ngắn | `src/scenes.js` |
| Nhân vật | `src/people.js` |
| Căn phòng, đồ đạc | `src/house.js` |
| Ngoài trời, lửa, dây đèn | `src/decor.js` |
| Cảnh 3D, góc máy, diễn xuất | `src/view.js` |
| Hạt, tuyết rơi, vệt trăng | `src/fx.js` |
| Ống kính | `src/post.js` |
| Vật lý | `src/physics.js` |
| Nặn mô hình, chất liệu | `src/sculpt.js`, `src/skins.js` |
| Nhạc và tiếng | `src/audio.js` |
| Giao diện | `src/ui.js`, `src/style.css` |
| Vòng lặp, điều khiển | `src/main.js` |

## 7. Ghi công và khai báo AI

- **Game:** luongcongduy97, làm cùng Claude.
- **Giai điệu:** Silent Night (Franz Xaver Gruber, 1818), Jingle Bells (James Lord Pierpont, 1857), Deck the Halls (dân ca xứ Wales). Đều thuộc phạm vi công cộng, không dùng bản thu nào.
- Mọi mô hình, biểu tượng, chất liệu và tiếng động được làm riêng cho game.

| Phần mềm có trong `index.html` | Phiên bản | Giấy phép |
|---|---|---|
| [three.js](https://threejs.org), three.js authors | 0.188.0 | MIT |
| [Quicksand](https://fontsource.org/fonts/quicksand), The Quicksand Project Authors | 5.3.1 | SIL OFL 1.1 |
| [Mountains of Christmas](https://fontsource.org/fonts/mountains-of-christmas), Tart Workshop | 5.3.1 | Apache 2.0 |

**Khai báo AI** (trong game có bản tiếng Anh ở menu, mục AI Disclosure):

- Game được làm bằng Claude, mô hình AI của Anthropic, qua Claude Code, dưới sự chỉ đạo của một người.
- Claude làm code, mô hình và hình vẽ bằng code, chuyển động, nhạc và tiếng tổng hợp, cốt truyện và lời thoại, chỉnh độ khó và bộ test.
- Người làm đặt ra ý tưởng, năm thứ quấy rối và luật chơi, chọn hướng đi, chơi thử, báo lỗi và quyết định phát hành.
- Không dùng công cụ AI nào khác, không có hình, âm thanh hay giọng nói do AI sinh ra. Lúc chơi không có gì được AI tạo thêm.
