# SILENT NIGHT (CANCELLED): kịch bản cốt truyện

> **Spoiler toàn bộ.** Kịch bản này đã được đưa vào game, đủ ba đêm và hai cái kết. Lời thoại nằm trong `src/story.js`, các cảnh trong `src/scenes.js`, luật của đêm 3 trong `src/sim.js`.

## 0. Cốt truyện trước khi sửa

Bạn chỉ muốn ngủ đến 6 giờ, năm thứ quấy rối kéo đến, và khi xé tờ lịch ngày 24 thì bên dưới vẫn là 24. Cú lật đó đứng một mình: không có gì gài trước, không trả lời "vì sao", và từ lần thắng thứ hai chỉ còn là một con số đếm.

## 1. Ý tưởng lõi

**Một câu:** Một người cha ngủ xuyên mọi đêm Giáng Sinh suốt 27 năm. Năm nay con gái anh bảy tuổi, đúng tuổi của anh vào đêm bố anh ra khỏi nhà và không về.

**Cú lật chính:** Sự yên lặng mà người chơi cố giữ suốt game chính là thứ đang nhốt anh ở ngày 24. Cách thắng thật là **làm ồn cho đến khi tỉnh**.

**Chủ đề:** Im lặng không phải bình yên. Tên game đổi nghĩa: thứ bị huỷ cuối cùng là *sự im lặng*.

## 2. Sự thật (người chơi ghép dần)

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

## 3. Năm thứ quấy rối thật ra là gì

| Trong game | Người chơi tưởng | Sự thật |
|---|---|---|
| Đội hát ở cửa sổ | Hàng xóm ồn ào | Những cuộc gọi của Gran và những người còn quan tâm |
| Santa chui ống khói | Santa phát rồ | Sam cố nhớ mặt bố, mỗi lần ra một khuôn mặt khác |
| Quà tự nhân đôi | Phép thuật | Những năm chưa mở: quà của Gran, rồi tranh vẽ của Pip |
| Cây thông lớn mãi | Cây phát rồ | Thời gian vẫn trôi, Pip vẫn lớn. Anh tỉa để giữ nguyên đêm đó |
| Tuần lộc đòi cà rốt | Tuần lộc đói | Mặc cảm: "Chính mình đã đòi cà rốt" |

## 4. Kịch bản ba đêm

Thắng một đêm thì sang đêm kế. Game nhớ đang ở đêm nào (`snc_story` trong bộ nhớ trình duyệt), và menu cho chọn lại những đêm đã mở. Mỗi đêm mở đầu bằng cận cảnh lò sưởi: bốn chiếc tất có tên và chiếc đồng hồ đứng ở 12:10. Các mốc giờ bám theo lịch xuất hiện trong `src/sim.js`, trừ 4:00 và 5:40 là mốc mới.

### Đêm 1: "All was calm" (hài, gài manh mối)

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

### Đêm 2: "Quieter this time" (bí ẩn)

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

### Đêm 3: "Not a sound. He's nearly home." (ký ức, rồi đảo ngược)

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

#### 5:40: cú lật chính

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

## 5. Hai cái kết

### Kết thật: WIDE AWAKE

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

### Kết lặp: ngủ tiếp

Nếu đến 6:00 người chơi vẫn giữ yên lặng: báo thức reo, xé lịch, vẫn 24. Camera lùi ra: **cạnh giường Sam có thêm một chiếc giường nhỏ**, Pip nằm đó, tai nhét nút.

> She only wants to sleep until 6 AM.

Không ai chết thêm, nhưng đáng sợ hơn: cô bé đã học cách ngủ cho qua Giáng Sinh. Chơi lại đêm 3, chiếc giường nhỏ vẫn ở đó cho đến khi người chơi đánh thức Sam.

## 6. Thua cũng kể chuyện

Dưới câu đùa sẵn có ở màn thua, thêm một dòng nhỏ: thứ anh thoáng thấy khi tỉnh nửa vời.

| Thủ phạm | Dòng thêm |
|---|---|
| Đội hát | (a phone buzzing: "Mum") |
| Santa | (a photo, face down) |
| Quà | (a small voice: "I made you another one.") |
| Cây | (pencil marks on a door frame) |
| Tuần lộc | (small boots by the door) |

Nhờ vậy người chơi biết "thức dậy" thì thấy được sự thật, trước khi game yêu cầu họ làm thế.

## 7. Bảng gài và trả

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

## 8. Phần nào nằm ở đâu

| Phần | Tệp |
|---|---|
| Lời dẫn từng đêm, dòng ở màn thua, lưu tiến độ | `src/story.js` |
| Các cảnh ngắn: mở màn, 4:00, 5:40, năm việc, hai cái kết | `src/scenes.js` |
| Đêm 3: giỏ cạn, mốc 5:40, năm việc đảo ngược, 45 giây cuối | `src/sim.js` |
| Pip, bố, Sam người lớn, Santa không mặt, hộp nhạc | `src/people.js` |
| Tên trên tất, mặt sau tờ lịch, tranh, ván đo, giường nhỏ | `src/house.js` |
| Ánh sáng buổi sáng, góc máy, diễn xuất | `src/view.js` |

`npm run story` kiểm tra luật của đêm 3 không cần trình duyệt. `npm test` chơi cả ba đêm và hai cái kết trong Chromium.
