# Quy tắc phát triển MẠCH GIỚI — web và app caro chiến thuật nhập vai

## 1. Purpose — Mục đích và phạm vi

Xây dựng website và ứng dụng lấy caro làm nền tảng, kết hợp chiến thuật theo lượt, nhập vai và những yếu tố thể loại khác có mục đích. Người chơi xây thế cờ, đọc ý đồ đối thủ, sử dụng năng lực nhân vật và phát triển cách chơi qua các lựa chọn có đánh đổi. Mục tiêu đã xác định là tạo trải nghiệm có bản sắc riêng, chiều sâu và khả năng chơi lại, được thực hiện tỉ mỉ từ luật chơi đến giao diện, kiểm thử và bảo trì.

**MẠCH GIỚI** là tên làm việc đề xuất; câu định vị đề xuất: **“Dệt thế cờ, đánh thức chiến trường.”** Cơ chế mạch trận, lớp nhân vật và hành trình nhập vai là hướng thiết kế đang thử nghiệm trong `Spec.md`, chưa phải bằng chứng về tính độc nhất hoặc thành công trên thị trường.

Chất lượng bắt buộc gồm: luật nhất quán, quyết định chiến thuật dễ nhận biết, khả năng đối phó với kỹ năng, thao tác rõ ràng trên máy tính/điện thoại, chạy ổn định và khả năng dùng chung code. Một bàn caro thông thường chỉ có thể là bước kiểm tra kỹ thuật; chưa đáp ứng mục tiêu sản phẩm lai thể loại này.

Tài liệu này quy định cách làm việc cho lập trình viên và trợ lý AI tham gia dự án. Các từ **BẮT BUỘC**, **KHÔNG ĐƯỢC** là yêu cầu phải tuân thủ; ngoại lệ phải có lý do, phạm vi và người quyết định được ghi lại.

- [Spec.md](./Spec.md): nguồn chuẩn về hành vi sản phẩm, luật chơi và tiêu chí nghiệm thu.
- [Plan.md](./Plan.md): thứ tự triển khai, các quyết định cần chốt và điều kiện hoàn thành từng giai đoạn.
- `Claude.md`: nguồn chuẩn về quy trình và chất lượng code.

Không sao chép toàn bộ đặc tả hoặc kế hoạch vào code hay tài liệu khác. Khi các tài liệu mâu thuẫn, làm rõ và cập nhật nguồn chuẩn trước khi triển khai phần bị ảnh hưởng. Không tự mở rộng phạm vi tính năng.

### Nguyên tắc sáng tạo và kiểm chứng thiết kế

- Mỗi cơ chế mới phải nêu quyết định mới dành cho người chơi, tương tác với caro, chi phí/đánh đổi, cách đối thủ đối phó và cách kiểm chứng bằng chơi thử.
- Kết hợp thể loại để các hệ thống hỗ trợ nhau. RPG phải làm thay đổi cách lựa chọn hoặc xây chiến thuật; không nghiệm thu yếu tố nhập vai chỉ bằng hình nhân vật, tên kỹ năng hoặc tăng chỉ số.
- Thử cơ chế đặc trưng trong phạm vi nhỏ trước khi mở rộng nhân vật, vật phẩm, bản đồ và chế độ. Chỉ mở rộng sau khi đạt điều kiện thử nghiệm tương ứng trong `Plan.md`.
- Hiệu ứng phải có tín hiệu báo trước, phạm vi và hậu quả đọc được theo đặc tả. Kỹ năng mạnh phải có chi phí hoặc cách đối phó đã được kiểm tra.
- Nâng cấp cần mở ra lựa chọn và phong cách có đánh đổi; nếu có chế độ đối kháng, không mặc định dùng sức mạnh tích lũy của hành trình để tạo lợi thế cạnh tranh.
- Phân biệt mục tiêu sáng tạo, giả thuyết thiết kế, kết quả chơi thử và bằng chứng thị trường. Không tuyên bố “đầu tiên”, “độc nhất” hoặc “đã cân bằng” khi chưa có căn cứ tương ứng.
- Đầu tư chiều sâu vào cơ chế, tính nhất quán hình ảnh/âm thanh và độ hoàn thiện của luồng chơi đã chọn. Số lượng tính năng không thay thế trải nghiệm tốt.

## 2. Nguyên tắc bắt buộc về code hiện có

**Tìm trước → tái sử dụng → sửa hoặc mở rộng → chỉ viết mới khi có căn cứ.**

Trước khi thêm file, hàm, component, hook, service, model, kiểu dữ liệu, cấu hình hoặc dependency:

1. Tìm theo tên, từ đồng nghĩa và hành vi cần có trong toàn bộ phần source liên quan; dùng `rg`/`rg --files` nếu có.
2. Đọc cách triển khai, các nơi gọi, kiểu dữ liệu, kiểm thử và tài liệu liên quan. Không chỉ kiểm tra tên file.
3. Xác định phần có thể dùng lại hoặc sửa. Ưu tiên sửa tại nơi đang chịu trách nhiệm cho hành vi đó.
4. Nếu cần viết mới, ghi ngắn trong mô tả thay đổi: đã tìm ở đâu, code hiện có thiếu gì và vì sao sửa code cũ không phù hợp.
5. Sau thay đổi, kiểm tra các nơi gọi và xóa phần dư thừa do chính thay đổi tạo ra khi đã xác minh không còn được dùng.

### Không được làm

- Copy/paste logic rồi đổi tên để tạo một phiên bản gần giống.
- Tạo `new`, `v2`, `final`, `backup`, `temp` để né sửa code cũ. Quá trình chuyển đổi có chủ đích phải có kế hoạch bỏ bản cũ và kiểm thử tương thích.
- Viết lại luật thắng/thua, kiểm tra nước đi hoặc chuyển lượt riêng cho web và app.
- Tạo engine hoặc bản sao luồng xử lý riêng cho từng nhân vật, kỹ năng, đối thủ máy hoặc chế độ chơi khi có thể mở rộng hệ thống hiện có.
- Khai báo nhiều nguồn cho cùng một hằng số, schema, kiểu trạng thái hoặc cấu hình luật chơi.
- Ghi đè file, thay toàn bộ nội dung, bỏ hành vi cũ hoặc xóa thay đổi của người khác khi chưa đọc và hiểu tác động.
- Thêm thư viện khi chức năng tương đương đã có trong dự án hoặc có thể thực hiện rõ ràng bằng công cụ hiện dùng.
- Trừu tượng hóa quá mức chỉ vì hai đoạn code trông giống nhau. Chỉ gộp khi chúng có cùng trách nhiệm và cùng lý do thay đổi.

Khi phải hợp nhất code trùng lặp: xác định hành vi cần giữ, chọn một triển khai chuẩn, bổ sung kiểm thử phù hợp, chuyển các nơi gọi, rồi loại bỏ bản dư thừa. Không để hai đường xử lý cùng hoạt động mà không có chủ đích.

## 3. Quy trình chuẩn cho mỗi thay đổi

### Bước 1 — Hiểu yêu cầu và kiểm tra hiện trạng

- Đọc hướng dẫn trong thư mục làm việc, phần liên quan của `Spec.md` và `Plan.md`.
- Kiểm tra trạng thái working tree và các thay đổi đang có nếu dự án đã dùng Git.
- Mô tả ngắn vấn đề, hành vi mong muốn và phần nằm ngoài phạm vi.
- Tìm code có thể tái sử dụng theo mục 2.
- Nếu thiếu thông tin làm thay đổi luật chơi, dữ liệu hoặc hợp đồng công khai, làm rõ trước khi triển khai phần phụ thuộc; vẫn tiếp tục phần độc lập.

### Bước 2 — Lập Plan cho thay đổi

Ghi mục tiêu, module bị ảnh hưởng, thứ tự thực hiện, cách dùng lại code, rủi ro thực tế và cách xác minh. Thay đổi nhỏ có thể ghi ngay trong issue/PR hoặc phần mô tả công việc; không bắt buộc sinh một file kế hoạch mới cho mỗi lần sửa.

### Bước 3 — Xác định Spec và tiêu chí chấp nhận

Mô tả đầu vào, đầu ra, trạng thái, trường hợp lỗi và kết quả có thể quan sát được. Với thay đổi hành vi, cập nhật `Spec.md` hoặc đặc tả liên quan trong cùng thay đổi. Không chỉ ghi “hoạt động đúng” hoặc “UI đẹp”.

Với cơ chế chiến đấu, đặc tả phải xác định điều kiện dùng, lựa chọn mục tiêu, chi phí, thời điểm có hiệu lực, thứ tự xử lý, khả năng đối phó, kết quả lỗi và các tương tác liên quan. Số lượt, phạm vi và thông số cân bằng chỉ có một nguồn chuẩn trong `Spec.md` hoặc dữ liệu nội dung được đặc tả chỉ định; không chép chúng vào nhiều tài liệu.

### Bước 4 — Triển khai thay đổi nhỏ, có trọng tâm

- Sửa tại module chịu trách nhiệm; giữ phong cách và kiến trúc đã thống nhất.
- Tách thay đổi chức năng khỏi refactor lớn không liên quan.
- Giữ tương thích với nơi gọi hiện có hoặc cập nhật toàn bộ nơi gọi bị ảnh hưởng.
- Không đưa placeholder, kết quả giả, lỗi bị bỏ qua hoặc nhánh chưa hoàn thành vào luồng sử dụng chính.

### Bước 5 — Kiểm thử và kiểm tra tự động

Chạy các kiểm tra tương ứng với phần thay đổi theo mục 5. Xử lý lỗi do thay đổi gây ra trước khi báo hoàn thành. Nếu không thể chạy, ghi rõ lý do, phạm vi chưa xác minh và cách kiểm tra còn thiếu.

### Bước 6 — Tự review và bàn giao

- Đọc diff cuối cùng: đúng phạm vi, không trùng logic, không thay đổi ngoài ý muốn, không lộ bí mật.
- Kiểm tra lại tiêu chí chấp nhận và cập nhật tài liệu chịu ảnh hưởng.
- Báo rõ đã thay đổi gì, vì sao, đã kiểm tra thế nào và hạn chế còn lại.
- Chỉ đánh dấu hoàn thành khi đạt Definition of Done ở mục 8.

## 4. Quy chuẩn thiết kế và viết code

### Kiến trúc và trạng thái

- Logic luật chơi thuộc một **game core** dùng chung; không phụ thuộc UI, DOM, framework, network hoặc storage.
- UI hiển thị trạng thái và gửi hành động. Adapter xử lý lưu trữ, nền tảng và kết nối khi có nhu cầu.
- Chỉ có một nguồn trạng thái có thẩm quyền cho mỗi ván. Kết quả, người thắng và lượt chơi được core xác định.
- Hàm kiểm tra luật phải có kết quả xác định với cùng đầu vào. Không âm thầm sửa state truyền vào.
- RuleSet phải được kiểm tra hợp lệ trước khi tạo ván và cố định trong suốt ván; không rải các giá trị luật trực tiếp trong UI.
- Dùng chung source của core giữa web và app khi chọn công nghệ. Nếu giới hạn nền tảng ngăn việc này, phải ghi quyết định kiến trúc và bộ kiểm tra tương thích; không tự tạo engine thứ hai.
- Đặt quân, cam kết mạch và kỹ năng đi qua một luồng xử lý hành động/hiệu ứng dùng chung. Xác thực toàn bộ hành động trước khi áp dụng chi phí và thay đổi trạng thái; hành động lỗi không được chỉ thực hiện một phần.
- Nhân vật, kỹ năng và nâng cấp dùng định nghĩa dữ liệu cùng các hành vi dùng chung khi hợp lý. Chỉ bổ sung loại hiệu ứng mới khi hành vi hiện có không biểu đạt được; không xây framework tổng quát vượt nhu cầu đã kiểm chứng.
- Tách cấu hình bất biến của trận khỏi trạng thái thay đổi như mạch đang cam kết, thời gian hồi, hiệu ứng và quân ngủ mạch. Tách trạng thái một trận khỏi tiến trình của cả hành trình.
- Nếu có ngẫu nhiên, core nhận nguồn ngẫu nhiên có seed rõ ràng. Cùng trạng thái đầu, seed, phiên bản luật/nội dung và chuỗi hành động phải tái hiện cùng kết quả; không gọi ngẫu nhiên ngầm trong UI.
- Replay ghi đủ điều kiện khởi tạo và hành động đã được chấp nhận. Đối thủ máy phải gửi hành động qua cùng bộ xác thực như người chơi; không được tự sửa bàn hoặc bỏ qua chi phí.
- Kiểm tra kết quả ở đúng các thời điểm trong đặc tả, kể cả sau kỹ năng và khi hiệu ứng kết thúc. Không giả định chỉ quân vừa đặt mới có thể làm thay đổi điều kiện thắng.

### Cách viết

- Tên biến/hàm/file rõ nghĩa, nhất quán với quy ước của stack được chọn.
- Mỗi module có trách nhiệm rõ; hàm đủ nhỏ để đọc và kiểm tra. Tránh số đo hình thức hoặc abstraction không cần thiết.
- Với ngôn ngữ có type system, dùng chế độ kiểm tra chặt phù hợp; hạn chế ép kiểu hoặc bỏ kiểm tra để làm hết lỗi.
- Kiểm tra dữ liệu tại ranh giới hệ thống. Lỗi phải có loại/ngữ cảnh và phản hồi phù hợp cho người dùng.
- Không dùng `catch` rỗng, không nuốt lỗi, không tắt lint/typecheck/test để che vấn đề.
- Comment giải thích lý do, giới hạn hoặc thuật toán khó; không chép lại điều code đã thể hiện.
- Chọn formatter/linter theo stack, lưu cấu hình trong repo và chạy nhất quán ở máy local/CI.
- Không commit secret, dữ liệu người dùng, log nhạy cảm, dependency đã cài hoặc sản phẩm build ngoài quy ước của repo.
- Dependency mới phải có mục đích rõ, được quản lý bằng cơ chế khóa phiên bản của stack và kiểm tra ảnh hưởng tới build/bảo trì.

### UI và khả năng tiếp cận

- Tách component theo trách nhiệm; tái sử dụng thành phần chung khi hành vi thực sự giống nhau.
- Hỗ trợ bố cục máy tính và điện thoại; tránh thao tác chạm nhầm hoặc làm mất ván khi đổi bố cục.
- Phân biệt X/O bằng ký hiệu, không chỉ bằng màu. Hiển thị lượt đi và kết quả rõ ràng.
- Hiển thị rõ mạch đang chuẩn bị, lượt có thể kích hoạt, quân ngủ mạch, phạm vi ảnh hưởng và chi phí kỹ năng. Hiệu ứng hình ảnh không được che mất trạng thái chiến thuật; hỗ trợ giảm chuyển động khi phù hợp.
- Web phải có điều hướng bàn phím, focus dễ thấy và nhãn ô có ý nghĩa cho công cụ hỗ trợ đọc màn hình.
- Không nhúng thông tin kỹ thuật nội bộ vào thông báo lỗi dành cho người chơi.

## 5. Quy tắc kiểm thử

Chọn kiểm thử theo mức rủi ro và hành vi thay đổi. Không tạo test chỉ để lặp lại chi tiết triển khai hoặc tăng số lượng.

### Game core — bắt buộc có kiểm thử tự động

- Khởi tạo bàn, lượt đầu và trạng thái đúng với RuleSet.
- Nước đi hợp lệ; ô đã có quân; tọa độ ngoài bàn hoặc sai kiểu; nước đi sau khi ván kết thúc.
- Nước đi bị từ chối không làm đổi bàn, lượt, số nước hoặc kết quả.
- Thắng theo hàng, cột, hai đường chéo; chuỗi ở cạnh/góc; chuỗi bị ngắt; không nối nhầm cuối hàng sang đầu hàng sau.
- Các quy tắc chuỗi dài hơn số quân thắng, chặn hai đầu và biên bàn theo `Spec.md`.
- Kiểm tra thắng trước hòa tại đúng các thời điểm theo `Spec.md`; kiểm tra bàn đầy, không còn hành động hợp lệ và lặp trạng thái nếu chế độ có quy định tương ứng.
- Trạng thái đầu vào không bị sửa ngoài hợp đồng; cùng trạng thái và hành động cho cùng kết quả.
- Bắt đầu trận mới reset đúng dữ liệu trận; bắt đầu hành trình mới reset đúng dữ liệu hành trình. Không xóa nhầm tiến trình được phép giữ lại.

### Cơ chế chiến thuật và nhập vai — kiểm tra theo phạm vi đã triển khai

- Cam kết mạch hợp lệ/không hợp lệ; tín hiệu báo trước và cơ hội phản ứng đúng với đặc tả; không được kích hoạt sớm hoặc dùng mạch không còn đủ điều kiện.
- Mạch giao nhau, quân ngủ mạch, điều kiện mục tiêu, chi phí và thời gian hồi; từ chối kỹ năng không làm mất tài nguyên, lượt hoặc một phần đội hình.
- Thứ tự hiệu ứng, thời điểm giảm thời gian hồi, phục hồi quân và xử lý nhiều hiệu ứng đồng thời; kiểm tra các ranh giới đầu/cuối lượt.
- Quân ngủ mạch đóng góp vào chuỗi thắng và chặn đường đúng đặc tả. Kiểm tra lại toàn bộ vùng chịu ảnh hưởng sau biến đổi, không chỉ một ô.
- Tái hiện trận với cùng seed và phiên bản nội dung; replay và đối thủ máy tuân cùng điều kiện hợp lệ với người chơi.
- Tổ hợp kỹ năng/nâng cấp đã hỗ trợ, lợi thế bên đi trước và trường hợp lặp vô hạn. Phân biệt lỗi luật với vấn đề cân bằng, nhưng đều phải có cách tái hiện khi báo lỗi.
- Chơi thử có mục tiêu, ghi số người/số trận, quan sát và giới hạn dữ liệu. Test tự động đạt không đủ để kết luận cơ chế hấp dẫn hoặc đã cân bằng.

### Tích hợp và giao diện

- Kiểm tra luồng bắt đầu ván → đặt quân → đổi lượt → thắng/hòa → chơi lại.
- Kiểm tra nhấn/chạm nhanh nhiều lần không gây hai nước trên một ô hoặc mất đồng bộ lượt.
- Kiểm tra UI phản ánh đúng core, khóa nước đi sau kết thúc và xử lý lỗi có thể hiểu được.
- Kiểm tra xem trước và xác nhận kỹ năng, hủy lựa chọn, hiển thị cơ hội phản ứng và thời điểm hiệu ứng kết thúc; trạng thái hiển thị phải khớp core.
- Với hành trình đã triển khai, kiểm tra chọn nhân vật/nâng cấp, chuyển trận, thua/kết thúc hành trình và khôi phục tiến trình theo đặc tả.
- Smoke test các nền tảng đã cam kết, bố cục hẹp và thao tác bàn phím của web; bổ sung test tự động cho lỗi có nguy cơ lặp lại.
- Nếu thêm storage/network sau này, kiểm tra dữ liệu hỏng, mất kết nối, sự kiện trùng/thứ tự sai và trạng thái khi khôi phục.

### Cách chạy và báo cáo

- Khi đã chọn stack, ghi lệnh cài đặt, format check, lint, typecheck nếu có, test và build thực tế trong README. Không tự ghi rằng một lệnh đã tồn tại hoặc đã chạy.
- Trong lúc sửa, chạy nhóm kiểm tra liên quan. Trước khi hợp nhất, chạy các bước bắt buộc đã cấu hình trong CI.
- Thay đổi chỉ sửa tài liệu: kiểm tra nội dung, liên kết và tính nhất quán; không bắt buộc tạo/chạy test ứng dụng không liên quan.
- Phân biệt rõ: đã chạy và đạt, đã chạy và lỗi, chưa chạy. Không báo “pass” khi chưa có kết quả.

## 6. Fix — Quy trình sửa lỗi

1. Ghi bước tái hiện, môi trường, kết quả thực tế và kết quả mong muốn.
2. Tìm nguyên nhân tại module chịu trách nhiệm và kiểm tra nơi gọi liên quan.
3. Với lỗi logic hoặc hành vi có nguy cơ tái diễn, thêm regression test thể hiện lỗi trước khi sửa nếu có thể; xác nhận test thất bại vì đúng lỗi đó.
4. Sửa nguyên nhân bằng thay đổi nhỏ nhất đủ đúng. Không thêm một bản logic song song, điều kiện đặc biệt rải rác hoặc tắt kiểm tra.
5. Chạy lại test tái hiện và các kiểm tra cho phạm vi ảnh hưởng.
6. Ghi nguyên nhân, cách sửa, kết quả xác minh; cập nhật đặc tả nếu trước đó có mâu thuẫn hoặc thiếu quy định.

Với lỗi trận đấu hoặc cân bằng, kèm phiên bản luật/nội dung, cấu hình nhân vật, seed nếu có và chuỗi hành động tái hiện. Không sửa thông số cân bằng để che một lỗi xử lý luật.

Lỗi giao diện nhỏ có thể xác minh trực quan khi tự động hóa không mang lại giá trị tương xứng; phải ghi thao tác và kết quả đã quan sát. Không dùng ngoại lệ này để bỏ kiểm thử luật chơi.

## 7. Maintain — Quy tắc bảo trì

- Giữ `Spec.md`, `Plan.md`, README, cấu hình và code nhất quán sau thay đổi liên quan.
- Refactor phải bảo toàn hành vi hiện có trừ phần thay đổi đã được đặc tả. Xác minh bằng test phù hợp trước và sau.
- Khi gặp code chết hoặc trùng lặp trong phạm vi sửa, xử lý khi đủ căn cứ; với thay đổi lớn hơn, ghi nợ kỹ thuật kèm tác động và điều kiện xử lý.
- Chỉ xóa code sau khi kiểm tra nơi gọi, export, cấu hình, liên kết động và hợp đồng bên ngoài liên quan.
- Cập nhật dependency theo nhóm nhỏ, đọc thay đổi không tương thích và chạy kiểm tra. Không nâng cấp hàng loạt không có mục đích.
- Khi triển khai lưu trận/hành trình, dữ liệu phải có phiên bản schema và phương án chuyển đổi/khôi phục trước khi đổi định dạng. Kiểm tra tiến trình cũ và xử lý dữ liệu không tương thích rõ ràng.
- Phiên bản luật và nội dung cân bằng phải truy vết được. Không áp dụng âm thầm thông số mới vào trận đang chạy; hành trình/replay cũ được giữ phiên bản hoặc chuyển đổi theo chính sách đã đặc tả.
- Mỗi lần điều chỉnh cân bằng phải ghi vấn đề quan sát được, thay đổi, dữ liệu thử nghiệm và tác động tới các bộ kỹ năng liên quan; tránh sửa nhiều thông số không có giả thuyết kiểm chứng.
- Lỗi build, test không ổn định hoặc lỗi lặp lại phải được điều tra; không coi chạy lại nhiều lần đến khi đạt là cách sửa.
- Mỗi bản phát hành ghi thay đổi đáng chú ý, lỗi đã sửa và giới hạn đã biết. Thay đổi triển khai có rủi ro phải có cách quay lại trạng thái hoạt động trước.

## 8. Definition of Done — Điều kiện hoàn thành

- [ ] Đáp ứng tiêu chí chấp nhận của phạm vi được giao.
- [ ] Đã tìm và đánh giá khả năng dùng lại code hiện có.
- [ ] Không tạo logic trùng lặp, không ghi đè thay đổi ngoài phạm vi.
- [ ] Các trường hợp biên và lỗi liên quan được xử lý.
- [ ] Các kiểm tra bắt buộc phù hợp đã đạt; có bằng chứng kết quả.
- [ ] Luồng sử dụng bị ảnh hưởng đã được xác minh trên nền tảng liên quan.
- [ ] Với thay đổi thiết kế, đã kiểm tra tính dễ hiểu, lựa chọn chiến thuật và khả năng đối phó theo cổng chơi thử áp dụng; không chỉ xác nhận code chạy được.
- [ ] Tài liệu và hợp đồng bị ảnh hưởng đã được cập nhật.
- [ ] Diff đã được review; không còn debug tạm, secret hoặc phần thừa do thay đổi tạo ra.
- [ ] Báo cáo bàn giao trung thực về kết quả và giới hạn còn lại.

Nếu thiếu điều kiện bắt buộc, trạng thái là **chưa hoàn thành** hoặc **bị chặn có lý do**, không được tự đánh dấu đạt.

## 9. Mẫu mô tả thay đổi

```text
Mục tiêu / vấn đề:
Hành vi mong muốn và phạm vi:
Code đã kiểm tra để tái sử dụng:
Thay đổi dự kiến / lý do phải tạo mới nếu có:
Tiêu chí chấp nhận:
Quyết định chiến thuật / đánh đổi / cách đối phó (nếu có):
Kiểm thử và kết quả thực tế:
Tài liệu cần cập nhật:
Rủi ro, giới hạn hoặc việc còn thiếu:
```
