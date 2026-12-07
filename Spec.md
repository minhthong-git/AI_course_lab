# Spec — MẠCH GIỚI: Caro chiến thuật nhập vai

## 1. Trạng thái và nguồn chuẩn

Phiên bản đặc tả: **0.3 — bản chơi thử Mạch Giới**. Cập nhật: **07/12/2026**.

**Mục tiêu do chủ dự án xác định:** xây dựng web và app lấy caro làm nền, kết hợp chiến thuật, nhập vai/RPG và những thể loại phù hợp để tạo một lối chơi có bản sắc, hướng tới khác biệt và đột phá trong cùng thể loại. Sản phẩm phải được đầu tư về thiết kế, trải nghiệm, độ hoàn thiện và khả năng bảo trì. Mới lạ là mục tiêu phải kiểm chứng bằng cơ chế và trải nghiệm thực tế.

**Thiết kế đang triển khai để hiện thực hóa mục tiêu:** tên MẠCH GIỚI, cơ chế đội hình cung cấp kỹ năng, nhân vật Trận sư và hành trình ngắn có lựa chọn nâng cấp. Source nằm trong `mach-gioi/`, dùng TypeScript/React/Vite và Capacitor cho Android. Tên, cơ chế và thông số chưa được xác nhận bằng playtest với người chơi thật; không ghi chúng thành kết quả về thị trường hoặc cân bằng đã được chứng minh.

Quy tắc ở phần 4 và AC-01–AC-16 là lớp caro nền dùng để kiểm tra kỹ thuật. Phần 8 quy định cách chế độ Mạch Trận mở rộng lớp nền; khi có khác biệt phải áp dụng quy tắc được nêu rõ ở phần 8. Hoàn thành caro nền riêng lẻ chưa đáp ứng mục tiêu sản phẩm mới.

Quy trình phát triển tuân theo [Claude.md](./Claude.md); thứ tự công việc nằm trong [Plan.md](./Plan.md).

## 2. Tên game, định vị và trải nghiệm mục tiêu

### 2.1. Tên đề xuất: MẠCH GIỚI

**Câu định vị:** “Dệt thế cờ, đánh thức chiến trường.”

“Mạch” là các liên kết người chơi tạo trên bàn; “Giới” là thế giới được vận hành bởi những liên kết đó. Tên gắn trực tiếp với cơ chế và có chỗ để mở rộng nhân vật, vùng đất, hành trình. Cách viết không dấu dùng tạm trong mã dự án là `mach-gioi`; chưa chọn tên quốc tế riêng hoặc tên miền.

Đây là tên làm việc, chưa kết luận khả năng đăng ký tên hoặc quyền sử dụng thương mại. Trước phát hành cần kiểm tra riêng trên store, tên miền và phạm vi thị trường dự kiến; việc đặt tên trong tài liệu không tự thực hiện đăng ký hay mua tên miền.

### 2.2. Lời hứa với người chơi

Người chơi vào vai một **Trận sư**, đặt những quân ấn để vừa xây đường thắng vừa dệt mạch cho kỹ năng. Một đội hình tốt có hai giá trị cạnh tranh: giữ nguyên để đe dọa thắng, hoặc khai thác sức mạnh của nó và chấp nhận suy yếu tạm thời. Đối thủ nhìn thấy sự chuẩn bị và có cơ hội đáp trả.

Trải nghiệm cần đạt: dễ hiểu mục tiêu nối quân, có lựa chọn chiến thuật đáng cân nhắc trong mỗi trận, và có động lực thử cách xây nhân vật khác qua nhiều trận. Web và app phải cho cùng kết quả với cùng phiên bản luật, nội dung, seed nếu có và chuỗi hành động.

### 2.3. Vai trò của từng thể loại

| Thành phần | Đóng góp vào lối chơi | Giới hạn thiết kế |
| --- | --- | --- |
| Caro | Đọc thế cờ, tạo đe dọa, nối quân để thắng | Điều kiện thắng phải dễ nhận biết |
| Chiến thuật theo lượt | Cam kết đội hình, thời điểm dùng kỹ năng, kiểm soát ô và nhịp hồi phục | Có chi phí, thông tin dự báo và cách đối phó |
| RPG | Nhập vai Trận sư, bộ kỹ năng và lựa chọn phát triển thay đổi cách giải thế cờ | Nâng cấp phải đổi cách chơi; không chỉ tăng chỉ số |
| Roguelite | Hành trình ngắn, chọn nâng cấp giữa trận, thay đổi đối thủ và thử cách xây nhân vật mới | Chỉ mở rộng sau khi trận đấu đơn đã hấp dẫn |
| Phiêu lưu/cốt truyện | Cho nhân vật, các vùng bàn cờ và đối thủ một lý do tồn tại | Nội dung phục vụ nhịp chơi, chưa làm thế giới mở |

Không bắt buộc bổ sung mọi thể loại. Một cơ chế chỉ được giữ khi làm rõ quyết định mới dành cho người chơi và tương tác tốt với phần đã có.

### 2.4. Các mức sản phẩm

| Mốc | Phạm vi đề xuất | Bằng chứng cần có |
| --- | --- | --- |
| P0 — Caro nền | Core luật, bàn, lượt và kết quả; dùng để kiểm chứng kỹ thuật | AC nền đạt; chưa được gọi là sản phẩm khác biệt |
| P1 — Prototype cơ chế | Hai người cùng thiết bị; một bàn; dệt mạch và một kỹ năng Dệt Sư | Quan sát được lựa chọn giữ thế hoặc khai mạch có ý nghĩa |
| P2 — Bản chơi mẫu hoàn chỉnh | Hai Trận sư; hành trình 3 trận với bot; 2 lần chọn nâng cấp; trận cuối có quy tắc báo trước | Có cả chiều sâu trong trận và thay đổi cách chơi giữa trận |
| P3 — MVP web/app | Hoàn thiện P2 trên web và nền tảng app đã chọn; hướng dẫn, lưu hành trình, tiếp tục chơi, kiểm thử | Đạt tiêu chí kỹ thuật, trải nghiệm và cổng playtest |

Trong P1–P3, ván đang mở không phụ thuộc mạng. P3 phải lưu hành trình cục bộ và khôi phục được; khả năng cài web offline từ lần mở đầu tiên là quyết định riêng. Chế độ hai người cùng thiết bị được dùng để thử cân bằng và có thể giữ làm chế độ phụ.

Chưa thuộc P3: PvP online, tài khoản, chat, xếp hạng, bang hội, giao dịch, hàng chục nhân vật, thế giới mở, mùa giải, đồng bộ nhiều thiết bị và công cụ tạo nội dung cho người dùng. Chưa lên kế hoạch kiếm tiền ở giai đoạn kiểm chứng gameplay.

## 3. Quyết định cho bản chơi thử

| Quyết định | Đề xuất ban đầu | Thời điểm cần chốt |
| --- | --- | --- |
| Luật caro nền | Đúng 5 quân, không thắng khi bị đối thủ chặn hai đầu | Trước khi viết game core |
| Điều kiện thắng Mạch Trận | Từ 5 quân hoạt động liên tiếp; không xét chặn hai đầu | Trước P1; cấu hình dùng cùng bộ kiểm tra chuỗi |
| Bàn cờ | 15 hàng × 15 cột | Trước core và giao diện bàn |
| Lượt đầu | X đi trước ở mỗi ván | Trước core |
| Cơ chế đặc trưng | Dệt mạch → chờ đối thủ đáp trả → khai mạch làm quân suy yếu tạm thời | Trước prototype P1; đánh giá lại qua playtest |
| Phạm vi MVP | P3 trong phần 2.4; P0/P1 là mốc thử nghiệm | Trước lập kiến trúc |
| Nhân vật và nâng cấp | Dệt Sư, Trấn Sư; phát triển bằng lựa chọn có đánh đổi | Trước P2 |
| Thua/hòa trong hành trình | Được thử lại cùng trận, giữ nhân vật/nâng cấp/seed; tăng bộ đếm thử lại; không nhận thưởng khi chưa thắng | Đã triển khai trong bản thử |
| Chủ đề hình ảnh | Kỳ ảo về các trận đồ, chất liệu sơn mài/ngọc/đồng và ánh mạch | Trước thiết kế giao diện hoàn chỉnh |
| Nền tảng app | Android trước; iOS chưa nằm trong bản build hiện tại | Bản thử |
| Công nghệ | TypeScript + React + Vite; Capacitor Android dùng cùng bundle/core; Vitest và ESLint | Đã thiết lập |
| Nền tảng kiểm tra | Core/build trên Node 24; kiểm thử trình duyệt và thiết bị Android ghi bằng chứng riêng trong `mach-gioi/VALIDATION.md` | Trước nghiệm thu giao diện/build |

Nếu chọn biến thể khác, sửa phần 4 và tiêu chí nghiệm thu trước khi triển khai. Không để từng nền tảng tự chọn cách hiểu.

## 4. Luật caro nền đề xuất — dùng chung trong core

### 4.1. Bàn và lượt

- Bàn 15 × 15 ô; mỗi ô trống hoặc chứa đúng một quân X/O.
- X đi trước. Hai bên luân phiên, mỗi lượt đặt một quân vào ô trống.
- Không được đặt ngoài bàn, đặt lên ô đã có quân hoặc đặt sau khi ván kết thúc.
- Nước đi không hợp lệ bị từ chối và không làm thay đổi bất kỳ phần nào của trạng thái ván.

### 4.2. Thắng, chặn và chuỗi dài

- Sau mỗi nước đi hợp lệ, xét 4 trục đi qua quân vừa đặt: ngang, dọc và hai đường chéo.
- Một trục tạo thắng khi **toàn bộ chuỗi liên tiếp trên trục đó có đúng 5 quân** cùng bên và không bị đối thủ chặn ở cả hai đầu.
- Một đầu được coi là bị chặn chỉ khi ô liền kề ngoài chuỗi tồn tại trên bàn và chứa quân đối thủ. Biên bàn không tính là quân chặn.
- Chuỗi có từ 6 quân trở lên không tạo thắng trên trục đó; nước đi vẫn hợp lệ.
- Chỉ cần một trục thỏa điều kiện là thắng, kể cả khi trục khác có chuỗi dài hơn 5 hoặc bị chặn hai đầu.
- Không áp dụng luật cấm nước đi đặc biệt như luật Renju trong cấu hình này.
- Nếu có nhiều trục thắng cùng lúc, lưu các chuỗi thắng để giao diện có thể hiển thị nhất quán.

### 4.3. Kết thúc và ván mới

- Kiểm tra thắng trước khi kiểm tra hòa. Hết ô trống và không có người thắng thì hòa.
- Khi kết thúc, giữ bàn và kết quả để xem; từ chối mọi nước đi tiếp theo.
- Khi ván đang chơi và đã có nước đi, thao tác tạo ván mới cần xác nhận để tránh mất ván do chạm nhầm. Hủy xác nhận giữ nguyên ván.
- Ván mới xóa bàn, kết quả, chuỗi thắng, lịch sử nước đi và đưa lượt về X.
- P0/P1 có thể giữ ván trong bộ nhớ phiên hiện tại. P3 phải lưu/khôi phục theo phần 9. Đổi kích thước cửa sổ hoặc xoay thiết bị trong phiên đang chạy luôn phải giữ ván.

### 4.4. Cấu hình luật và hợp đồng core

RuleSet tối thiểu mô tả số hàng/cột, số quân để thắng, người đi trước, cách xử lý chuỗi dài và quy tắc chặn hai đầu. Mỗi mốc chỉ triển khai cấu hình đã chốt; không cần xây màn hình tùy chỉnh luật hoặc engine tổng quát cho mọi biến thể.

- Kiểm tra RuleSet lúc tạo ván; từ chối cấu hình không hỗ trợ hoặc không hợp lệ.
- Không đổi RuleSet giữa ván. Thay đổi cấu hình phải bắt đầu ván mới.
- Trạng thái tối thiểu: bàn, RuleSet, lượt hiện tại khi đang chơi, số nước đã đi, lịch sử và kết quả.
- Kết quả phân biệt rõ đang chơi, thắng và hòa; trạng thái thắng có bên thắng và vị trí chuỗi thắng.
- Hành động nhận trạng thái và dữ liệu đầu vào; trả trạng thái mới hoặc lỗi có thể phân biệt. Đặt quân, dùng kỹ năng và bot đều qua cùng đường xác thực/chuyển trạng thái. Không sửa trực tiếp trạng thái đầu vào.
- Core không gọi UI, storage, đồng hồ hoặc network để quyết định luật.

## 5. Trải nghiệm và yêu cầu chất lượng

- Bàn cờ, ký hiệu X/O, lượt và kết quả phải dễ đọc trên các kích thước được hỗ trợ.
- Web dùng được bằng chuột, cảm ứng và bàn phím. Ô phải có nhãn hàng/cột và trạng thái; focus luôn nhận biết được.
- Trên màn hình hẹp, thiết kế kích thước ô hoặc cơ chế phóng/di chuyển bàn để đặt quân chính xác; không thu nhỏ đến mức khó chọn.
- Quân chỉ được hiển thị theo trạng thái mà core đã chấp nhận. Nhiều thao tác liên tiếp không được làm mất đồng bộ bàn và lượt.
- Đổi bố cục hoặc render lại không khởi tạo lại ván đang chơi.
- Không yêu cầu tài khoản hoặc thu thập dữ liệu cá nhân cho P3. Chỉ số playtest ban đầu được ghi nhận trong phiên thử với người tham gia biết rõ mục đích.
- Thời gian phản hồi đặt quân phải được đo trên thiết bị đại diện và đạt ngân sách thống nhất trước nghiệm thu; chưa có số đo thì không tuyên bố đã đạt hiệu năng.
- Nếu mở rộng chơi online, bổ sung đặc tả quyền quyết định nước đi ở server, xác thực lượt, kết nối lại và xử lý sự kiện trùng trước khi viết tính năng.

## 6. Tiêu chí nghiệm thu lớp caro nền

Các tiêu chí dưới đây áp dụng cho cấu hình nền không bật kỹ năng. Chế độ Mạch Trận dùng lại các bất biến tương ứng và phải đạt thêm HX ở phần 10; cách đếm quân có hiệu lực, kết thúc ván và reset được mở rộng rõ trong phần 8–9.

| ID | Tình huống | Kết quả cần đạt |
| --- | --- | --- |
| AC-01 | Tạo ván mới | 225 ô trống, X đi trước, chưa có kết quả |
| AC-02 | X đặt vào một ô trống | Có đúng một quân X tại ô đó; chuyển lượt sang O |
| AC-03 | Đặt vào ô đã có quân, ngoài bàn hoặc tọa độ không hợp lệ | Báo lỗi phù hợp; toàn bộ trạng thái giữ nguyên |
| AC-04 | Tạo chuỗi đúng 5 trên một trong 4 trục, không bị chặn hai đầu | Ván kết thúc; xác định đúng bên thắng và chuỗi thắng |
| AC-05 | Chuỗi đúng 5 bị quân đối thủ chặn hai đầu | Không thắng trên trục đó |
| AC-06 | Chuỗi đúng 5 chạm biên, đầu còn lại bị đối thủ chặn | Vẫn thắng vì biên không được tính là quân chặn |
| AC-07 | Nước đi nối thành chuỗi từ 6 quân trở lên | Không thắng trên trục đó; kiểm tra các trục còn lại bình thường |
| AC-08 | Hết ô và không có chuỗi thắng hợp lệ | Kết quả hòa |
| AC-09 | Nước cuối lấp đầy bàn đồng thời tạo thắng hợp lệ | Kết quả thắng, không phải hòa |
| AC-10 | Đặt quân sau thắng/hòa | Bị từ chối; giữ nguyên kết quả và bàn |
| AC-11 | Tạo ván mới / hủy xác nhận giữa ván | Tạo mới thì reset đúng; hủy thì giữ nguyên toàn bộ ván |
| AC-12 | Cùng cấu hình và chuỗi nước đi trên web/app | Bàn, lượt, lỗi và kết quả giống nhau |
| AC-13 | Thao tác nhanh nhiều lần trên cùng ô | Chỉ nước hợp lệ đầu tiên được ghi nhận; không chuyển lượt thừa |
| AC-14 | Đổi kích thước hoặc xoay thiết bị khi chơi | Ván đang chạy được giữ nguyên và bàn vẫn sử dụng được |
| AC-15 | Chơi bằng bàn phím trên web | Chọn ô, đặt quân và nhận biết lượt/kết quả được mà không cần chuột |
| AC-16 | RuleSet không hợp lệ hoặc không được hỗ trợ | Không tạo ván; trả lỗi rõ ràng |

## 7. Quy tắc cập nhật đặc tả

Khi thay đổi hành vi, cập nhật mục tương ứng, tiêu chí nghiệm thu và kiểm thử trong cùng phạm vi công việc. Ghi lý do cùng ảnh hưởng tới người chơi/dữ liệu; không duy trì hai đặc tả đang có hiệu lực cho cùng một hành vi.

Từ v0.2, mục tiêu “MVP chỉ là hai người chơi caro thông thường” của v0.1 được thay bằng P3 ở phần 2.4. Giữ lớp caro nền để tái sử dụng và kiểm tra; không lập engine mới riêng cho gameplay kết hợp.

## 8. Mạch Trận — cơ chế đặc trưng đề xuất

### 8.1. Quyết định trung tâm

**Giữ đội hình để nối đường thắng, hay khai mạch để đổi thế trận và chịu một khoảng suy yếu?**

Không dùng thanh năng lượng tự tăng theo thời gian trong P1. Khả năng thi triển đến từ chính đội hình người chơi đã đặt và công khai trên bàn. Đây là giả thuyết tạo bản sắc cần được kiểm chứng, chưa phải tuyên bố cơ chế này chưa từng xuất hiện ở bất kỳ game nào.

### 8.2. Nhịp một lượt và tạo mạch

- Một lượt có đúng một hành động chính: **đặt một quân** hoặc **dùng một kỹ năng**. Không vừa đặt quân vừa dùng kỹ năng trong cùng lượt.
- Sau hành động đặt quân, người chơi có thể chỉ định **3 quân của mình liên tiếp theo một trong 4 trục, gồm quân vừa đặt**, làm một mạch. Chỉ định là bước hoàn tất nước đặt, không tạo thêm quân hoặc thêm lượt.
- Ba quân phải đang hoạt động. Có thể chọn một đoạn ba trong chuỗi dài hơn nếu ván chưa kết thúc; UI cho thấy chính xác ba quân được chọn.
- Mỗi bên có tối đa một mạch chờ/sẵn sàng. Chỉ định mạch mới thay mạch cũ và bắt đầu lại thời gian chuẩn bị; bỏ qua bước chỉ định thì giữ mạch cũ.
- Mạch mới chờ hết một lượt hợp lệ của đối thủ, rồi sẵn sàng ở đầu lượt tiếp theo của chủ mạch. Mọi người đều nhìn thấy mạch, lớp nhân vật và kỹ năng có thể dùng.
- Từ lúc dùng kỹ năng đến hết hành động đó không được chỉ định mạch mới. Phải đặt quân trong một lượt sau để dệt mạch tiếp.
- Mạch tham chiếu danh tính quân, không chỉ tọa độ. Nếu một quân thành phần rời vị trí, không còn thẳng hàng hoặc mất trạng thái hoạt động trước lúc dùng, mạch mất hiệu lực; kiểm tra điều kiện này sau mọi chuyển trạng thái.

Chọn ô và chọn/bỏ qua mạch là dữ liệu của **cùng một hành động đặt quân**. Trước xác nhận chỉ có preview; chưa ghi quân vào state có thẩm quyền hoặc chuyển lượt. Nếu mạch được chỉ định không hợp lệ, từ chối toàn bộ hành động. Nếu nước đặt đã tạo chiến thắng, hoàn tất ngay khi xác nhận ô, không mở bước chọn mạch và không tạo mạch mới. Một nước đặt không tạo mạch có thể xác nhận trực tiếp; không bắt người chơi qua hộp thoại không cần thiết.

### 8.3. Chi phí và hồi phục

- Dùng kỹ năng tiêu thụ mạch sẵn sàng, đồng thời khiến cả 3 quân nguồn **ngủ mạch**. Quân vẫn chiếm ô và chặn nước đặt, nhưng không góp vào chuỗi thắng hoặc mạch mới trong thời gian ngủ.
- Thông số thử đầu: dùng kỹ năng ở lượt riêng thứ `k` của người chơi thì quân thức ở **đầu lượt riêng `k + 2`**. Như vậy chúng vẫn ngủ trong lượt kế tiếp của chính người chơi và có thời điểm hồi phục công khai.
- Không cộng dồn thời gian ngủ hoặc tự kích hoạt chuỗi kỹ năng trong P1. Một mạch chỉ chi trả cho một kỹ năng; nguồn đã ngủ không được chi lần hai.
- Phải kiểm tra toàn bộ nguồn, mục tiêu và điều kiện trước khi áp dụng chi phí. Hành động lỗi không làm ngủ quân, mất mạch hoặc mất lượt.
- Preview hiển thị quân bị ảnh hưởng, các ô hợp lệ, lợi ích và thời điểm thức. Hủy preview không thay đổi state.

### 8.4. Hai vai trò nhân vật

| Trận sư | Kỹ năng đề xuất | Chi phí/cơ hội đánh đổi | Phạm vi |
| --- | --- | --- | --- |
| Dệt Sư | **Chuyển Ấn:** dịch chuyển đồng thời hai quân đang hoạt động của mình, ngoài ba quân nguồn; mỗi quân đến một ô trống kề cạnh ngang/dọc với nó | Ba quân nguồn ngủ; không đặt quân mới; bỏ trống hai ô xuất phát để đổi vị trí ở hai điểm | P1 |
| Trấn Sư | **Khóa Ô:** phong ấn đồng thời hai ô trống phân biệt; mỗi ô kề cạnh ngang/dọc với ít nhất một quân nguồn | Ba quân nguồn ngủ; kiểm soát hai điểm trong một lượt nhưng chỉ tạm thời và không tạo quân mới | P2 |

Ô bị phong ấn không nhận quân và không nhận mục tiêu dịch chuyển. Phong ấn hết ở đầu lượt tiếp theo của người tạo, sau khi đối thủ đã có một lượt đáp trả. Ô phong ấn không phải quân X/O, không nối chuỗi, và không được tính là quân đối thủ chặn đầu theo luật nền.

Khóa Ô yêu cầu cả hai mục tiêu hợp lệ ngay trước hành động; không được khóa một phần nếu mục tiêu còn lại sai. Tác dụng hai điểm cần được thử để xác minh lợi ích so với đặt một quân thường, đồng thời kiểm tra nguy cơ khóa lặp gây bế tắc.

Chuyển Ấn phải có đúng hai nguồn khác nhau và hai đích khác nhau; cả hai đích trống và không bị phong ấn ngay trước hành động. Không cho chuyển vòng vào ô nguồn vừa bỏ trống. Nếu một trong hai dịch chuyển không hợp lệ thì từ chối toàn bộ kỹ năng. Giá trị cần thử là khả năng can thiệp hai điểm trong một hành động, với chi phí bỏ lại hai vị trí và làm ba quân nguồn ngủ.

Các quân ngủ vẫn thuộc chủ cũ, chiếm ô và làm ngắt chuỗi hoạt động đi xuyên qua ô đó. Điều kiện thắng Mạch Trận không xét chặn hai đầu như quy định tại phần 8.6. P1/P2 không cho kỹ năng xóa, chuyển chủ hoặc di chuyển quân đối thủ. Cách đối phó hiện có là chặn đường phát triển, kiểm soát mục tiêu kỹ năng và tạo đe dọa buộc đối thủ đổi kế hoạch; không mô tả rằng người chơi có thể phá mạch đối thủ nếu chưa có hành động cho phép.

### 8.5. Ví dụ một quyết định chơi

Bạn có ba quân ngang đã chuẩn bị thành mạch và hai quân khác ở gần hai ô đối thủ đang đe dọa. Một nước đặt chỉ bịt được một điểm; Chuyển Ấn có thể chuyển hai quân để can thiệp cả hai điểm, nhưng khiến mạch nguồn ngủ qua lượt kế tiếp của bạn và bỏ trống hai ô cũ. Trong thế khác, giữ nguyên mạch và đặt quân thứ tư để tạo áp lực có thể có lợi hơn. Đối thủ nhìn được hai lựa chọn và thời điểm hồi phục để quyết định đẩy nhanh tấn công hoặc chặn mục tiêu dịch chuyển.

Đây là đánh đổi giữa vị trí, nhịp hành động và cơ hội nối quân. Giá trị RPG nằm ở cách Trận sư/nâng cấp làm thay đổi đánh đổi này.

### 8.6. Thứ tự giải quyết và điều kiện kết thúc

1. Đầu lượt: hết hạn hiệu ứng đến hạn và khôi phục quân đồng thời; cập nhật trạng thái mạch; kiểm tra thắng trước khi nhận hành động.
2. Nhận một hành động hợp lệ và hoàn tất lựa chọn đi kèm; cập nhật trạng thái một cách nguyên tử.
3. Kiểm tra lại mạch còn hợp lệ và quét chuỗi thắng trên **toàn bàn**. Không chỉ kiểm tra quân vừa đặt, vì dịch chuyển hoặc thức mạch cũng thay đổi thế cờ.
4. Nếu chưa có người thắng, kiểm tra điều kiện hòa rồi chuyển lượt.

**Khác biệt có chủ đích với cấu hình caro nền:** Mạch Trận thắng với **từ 5 quân đang hoạt động liên tiếp trở lên**, không xét chặn hai đầu. Lựa chọn này làm rõ kết quả khi có dịch chuyển/ngủ mạch; được biểu diễn bằng RuleSet của cùng bộ kiểm tra chuỗi, không viết một bộ kiểm tra thắng thứ hai. Mọi trục và biên bàn vẫn được kiểm tra như phần 4.

Kỹ năng hoặc việc thức mạch được phép tạo chiến thắng; preview và dòng thời gian phải thể hiện khả năng này. Với cấu hình P1/P2, trạng thái có cả hai bên thắng cùng lúc sau một bước là lỗi bất biến cần điều tra, không tự chọn người thắng ngẫu nhiên. Bất kỳ nội dung tương lai nào có thể hợp lệ tạo kết quả đó phải bổ sung quy tắc phân xử trước khi triển khai.

Hòa của lớp nền được mở rộng: bàn đầy không tự kết thúc nếu còn hiệu ứng sẽ thay đổi trạng thái hoặc còn hành động kỹ năng hợp lệ. Chỉ cho **chờ bắt buộc** khi không có hành động chính hợp lệ và còn hiệu ứng thời hạn; đây không phải nút bỏ lượt tùy ý. Nếu cả hai bên hết hành động và không còn hiệu ứng thời hạn thì hòa.

Để chặn vòng lặp dịch chuyển, giới hạn thử nghiệm là **200 lượt đã hoàn tất cho mỗi ván**, tính cả lượt chờ bắt buộc. Sau lượt thứ 200, xử lý bước đầu lượt kế tiếp và kiểm tra thắng đến hạn rồi mới tuyên bố hòa nếu chưa có người thắng; không nhận hành động thứ 201. Giá trị này là tham số cân bằng, không phải kết quả đo thời lượng đã đạt.

## 9. Nhập vai, hành trình và phong cách thể hiện

### 9.1. Hành trình P2/P3

- Chọn Trận sư → trận nhập môn → chọn một trong hai nâng cấp → trận có áp lực chiến thuật mới → chọn một trong hai nâng cấp → trận thủ lĩnh → xem kết quả và thử cách xây nhân vật khác.
- Bot phải sử dụng cùng hành động hợp lệ và RuleSet với người chơi. Cấp độ đến từ cách chọn hành động; không âm thầm được thêm quân, biết lựa chọn chưa công khai hoặc bỏ qua chi phí.
- Trận thủ lĩnh **Tâm Mạch**: đối thủ đi trước; mọi kỹ năng của cả hai bên làm nguồn ngủ thêm một lượt riêng, cộng với phần tăng từ nâng cấp. Quy tắc hiển thị trước trận và cố định trong RuleSet.
- Lần thử ban đầu có 2 nhân vật, 3 trận và 4 nâng cấp: Viễn Ấn/Viễn Trấn mở phạm vi tới hai bước ngang/dọc; Tà Tuyến/Bát Phương cho chọn đường chéo. Có cả hai nâng cấp thì phạm vi theo khoảng cách Chebyshev tối đa hai ô. Mỗi nâng cấp đã chọn tăng thời gian ngủ một lượt riêng.
- Mỗi lần nhận thưởng được chọn một nâng cấp còn lại phù hợp nhân vật, hoặc **giữ nguyên lối chơi** để không tăng thời gian ngủ. Không cho chọn trùng hoặc chọn nâng cấp của lớp khác. Các thông số runtime nằm trong core và định nghĩa nội dung tương ứng; UI hiển thị từ nguồn chung.
- Có ít nhất hai cách xây nhân vật dẫn tới lựa chọn khác nhau trên bàn. Không công nhận thay đổi chân dung hoặc cộng số thuần túy là bằng chứng đã có chiều sâu RPG.
- Trong P3, các lựa chọn sức mạnh là của hành trình hiện tại. Mở khóa lâu dài nếu bổ sung sau ưu tiên mở cách chơi; không để thời gian cày quyết định sẵn thắng/thua trong PvP.

### 9.2. Tiến trình và khả năng chơi lại

Tách rõ `MatchState` (ván hiện tại), `RunState` (hành trình/nhân vật/nâng cấp) và cấu hình người chơi. Chơi lại một ván hoặc sang trận tiếp theo không được xóa nhầm lựa chọn của hành trình. Bắt đầu hành trình mới phải reset đúng dữ liệu hành trình.

P3 lưu cục bộ sau chuyển trạng thái hợp lệ, có phiên bản schema, phiên bản nội dung và bản lưu hợp lệ gần nhất. Khi dữ liệu hỏng hoặc không tương thích, báo rõ và đưa cách khôi phục/bắt đầu mới; không âm thầm áp dụng luật mới vào ván cũ. Ngẫu nhiên cho lựa chọn hành trình nếu có phải dùng seed và được ghi lại; không rút xác suất trúng/trượt ẩn trong P1.

### 9.3. Bản sắc hình ảnh và âm thanh

Đề xuất thế giới kỳ ảo về những vùng đất được giữ lại bởi các mạch ấn. Trận sư tranh tài bằng việc dệt và điều khiển trận đồ. Hình ảnh dùng chất liệu sơn mài, ngọc và đồng, với đường mạch sáng có kiểm soát; nhân vật và biểu tượng được thiết kế riêng.

Bàn phải đọc được trước khi hiệu ứng được trang trí: quân hai bên khác ký hiệu; mạch chờ, sẵn sàng, ngủ và phong ấn có hình dạng/nhãn phân biệt. Có lựa chọn giảm chuyển động và tắt âm; hiệu ứng không che mục tiêu hoặc chặn thao tác. Âm thanh giúp nhận biết đặt quân, mạch sẵn sàng và hồi phục, không là kênh thông tin duy nhất.

## 10. Tiêu chí cho gameplay kết hợp

| ID | Tình huống | Kết quả cần đạt | Mốc |
| --- | --- | --- | --- |
| HX-01 | Tạo mạch từ nước đặt | Đúng ba quân hoạt động, cùng chủ, liên tiếp, có quân vừa đặt; giới hạn một mạch mỗi bên; đặt/chọn mạch cùng một cập nhật nguyên tử | P1 |
| HX-02 | Dùng mạch chưa qua lượt đối thủ | Bị từ chối, không đổi state; sẵn sàng đúng đầu lượt quy định | P1 |
| HX-03 | Dùng kỹ năng hợp lệ | Một hành động, tiêu thụ đúng mạch, ngủ đúng ba quân nguồn | P1 |
| HX-04 | Nguồn/mục tiêu sai hoặc hủy preview | Không mất quân, mạch, hiệu ứng hoặc lượt | P1 |
| HX-05 | Quân ngủ và thức | Vẫn chiếm ô; không nối chuỗi/mạch khi ngủ; thức đúng đầu lượt riêng k+2 | P1 |
| HX-06 | Chuyển Ấn | Dịch đúng hai quân ngoài nguồn đến hai ô kề trống phân biệt; cập nhật nguyên tử, không tạo bản sao | P1 |
| HX-07 | Thay thế hoặc làm mất điều kiện mạch | Mạch cũ không còn quyền kích hoạt; mạch mới phải chuẩn bị lại | P1 |
| HX-08 | Thắng sau dịch chuyển/thức mạch | Quét đúng toàn bàn và kết thúc trước khi nhận hành động tiếp | P1 |
| HX-09 | Bàn đầy hoặc vòng lặp kỹ năng | Hòa/chờ bắt buộc/giới hạn lượt đúng phần 8.6; không bỏ qua thắng đến hạn | P1 |
| HX-10 | Khóa Ô và hết hạn | Đúng hai ô trống hợp lệ, cập nhật nguyên tử; không đặt/dịch vào ô; hết hạn đúng một lượt đối thủ; không tính nhầm là quân | P2 |
| HX-11 | Bot thực hiện hành động | Qua cùng validator; không có thông tin/quyền hành động không được phép | P2 |
| HX-12 | Đi hết hành trình 3 trận | Hai lần chọn nâng cấp có hiệu lực ở các trận tiếp theo; có kết thúc rõ | P2 |
| HX-13 | Đổi nhân vật/cách nâng cấp | Quan sát được lựa chọn chiến thuật khác nhau; có tình huống đánh đổi | P2 |
| HX-14 | Quy tắc trận thủ lĩnh | Hiển thị trước khi bắt đầu; có tương tác được đặc tả và test riêng | P2 |
| HX-15 | Replay cùng phiên bản, seed và hành động | Cùng trạng thái, hiệu ứng, lượt và kết quả trên web/app | P3 |
| HX-16 | Tải lại/khởi động lại giữa hành trình | Khôi phục đúng ván, nhân vật, nâng cấp và thời hạn hiệu ứng | P3 |
| HX-17 | Bản lưu hỏng hoặc khác phiên bản | Xử lý có thông báo và phương án phục hồi; không đổi ngầm luật | P3 |
| HX-18 | Reset ván/reset hành trình | Chỉ reset đúng phạm vi được chọn, có xác nhận khi làm mất tiến trình | P2/P3 |
| HX-19 | Đọc bàn và preview bằng cảm ứng/bàn phím | Nhận biết nguồn, mục tiêu, chi phí và thời điểm hồi phục; không phụ thuộc màu/âm | P3 |
| HX-20 | Cấu hình nội dung thiếu/sai ID hoặc tham số | Từ chối trước khi tạo trận; không chạy hiệu ứng không xác định | P2 |
| HX-21 | Chuỗi thắng của Mạch Trận | Từ 5 quân hoạt động vẫn thắng dù bị chặn hai đầu; quân ngủ ngắt chuỗi; không dùng nhầm cấu hình caro nền | P1 |

## 11. Cách kiểm chứng chất lượng và sự khác biệt

**Mục tiêu thử nghiệm ban đầu, chưa phải kết quả:** hướng dẫn khoảng 3 phút, một trận khoảng 5–10 phút, một hành trình 3 trận khoảng 20–30 phút. Đo thực tế và điều chỉnh thiết kế nếu sai lệch, không ép thời gian bằng đồng hồ khi chưa có nhu cầu.

- Thử sớm với 5–8 người có mức quen caro khác nhau. Ghi số người, số ván, phiên bản luật và thiết bị; nhóm nhỏ dùng tìm vấn đề, không suy ra độ yêu thích của toàn thị trường.
- Ít nhất 80% người thử giải thích được mục tiêu thắng, điều kiện sẵn sàng và chi phí ngủ mạch sau hướng dẫn. Báo cả số lượng thực tế, ví dụ 4/5, không chỉ báo tỷ lệ.
- Ít nhất 70% hoàn thành trận thứ hai mà không cần người hướng dẫn thao tác hộ.
- Quan sát và ghi lại tối thiểu hai tình huống giữ đội hình hợp lý, hai tình huống khai mạch hợp lý. Nếu kỹ năng luôn kém đặt quân hoặc luôn là lựa chọn tốt nhất, phải sửa cơ chế.
- P2 phải có ít nhất hai cách xây nhân vật vận hành được qua hành trình mẫu và giải thích được chúng khác nhau ở quyết định nào.
- Đổi bên đi trước, kiểm tra các cặp nhân vật và ghi kỹ năng bị lạm dụng, thời gian chờ, vòng lặp. Không kết luận đã cân bằng từ vài ván.
- Hỏi người thử mô tả bằng lời của họ điều gì khiến game khác và có muốn thử một cách xây nhân vật khác không. Ghi cả phản hồi không thích; không dùng câu hỏi dẫn dắt để xác nhận ý tưởng.
- Nếu chưa đạt cổng trải nghiệm, tiếp tục sửa P1/P2 trước khi tăng số nhân vật, vật phẩm hoặc nội dung cốt truyện.

## 12. Đối chiếu sản phẩm tham khảo và giả thuyết khác biệt

Khảo sát sơ bộ ngày **02/12/2026**, dựa trên mô tả do nhà phát triển công bố; chưa phải khảo sát đầy đủ hay đánh giá sau khi chơi các game này.

| Tham khảo | Điểm được mô tả công khai | Hướng MẠCH GIỚI cần kiểm chứng |
| --- | --- | --- |
| [Gomoku, But with Skills](https://store.steampowered.com/app/5082910/) | Roguelite một người, phối hợp quân/kỹ năng/di vật và tạo điểm để vượt yêu cầu màn | Đội hình công khai là chi phí kỹ năng và đường thắng trong đối kháng theo lượt |
| [Gomoklear](https://store.steampowered.com/app/4834910/Gomoklear) | Gomoku roguelike, nối năm để dọn quân, có tạo/xóa/di chuyển/biến đổi quân | Giữ quân trên bàn trong trạng thái ngủ và khai thác nhịp hồi phục có thể dự đoán |
| [Gomoku: Road to Glory](https://oudpipi.itch.io/gomoku-road-to-glory) | Kết hợp gomoku, roguelike auto-battler và quản lý sự nghiệp; nhân vật tự đặt quân khi đấu | Người chơi trực tiếp quyết định từng nước và thời điểm đánh đổi đội hình |

**Suy luận thiết kế:** chỉ ghép nhãn “caro + kỹ năng + RPG/roguelite” chưa đủ để tạo khác biệt. Trọng tâm đề xuất là tổ hợp **đội hình có hai công dụng + chuẩn bị công khai + ngủ/hồi phục tạo cửa sổ chiến thuật + phát triển nhân vật thay đổi đánh đổi đó**. Bảng này không khẳng định các game tham khảo thiếu mọi yếu tố tương tự, và không chứng minh MẠCH GIỚI độc nhất hoặc chắc chắn thành công.

Trước khi đầu tư nội dung lớn, cần chơi/đánh giá đối chiếu các sản phẩm liên quan, cập nhật nguồn và thử prototype với người chơi. Bản sắc phải xuất hiện trong quyết định và cảm nhận thực tế, không chỉ trong tên hoặc danh sách tính năng.
