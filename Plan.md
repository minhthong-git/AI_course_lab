# Plan — Phát triển MẠCH GIỚI trên web và app

## 1. Mục tiêu và hiện trạng

Xây dựng game lấy caro làm nền, kết hợp chiến thuật theo lượt, nhập vai và các yếu tố roguelite phù hợp để tạo bản sắc có thể nhận biết qua cách chơi. Định hướng đề xuất là **MẠCH GIỚI — “Dệt thế cờ, đánh thức chiến trường.”**

Mục tiêu sáng tạo đã được chủ dự án yêu cầu. Cơ chế cụ thể, tên làm việc và thông số trong `Spec.md` là đề xuất cần thử nghiệm. Điểm cần đầu tư trước là quyết định giữ đội hình hoặc khai thác đội hình cho kỹ năng, sau đó mới mở rộng nhân vật/hành trình. Độ mới được đối chiếu với sản phẩm liên quan và phản hồi chơi thực tế.

Hiện trạng cập nhật ngày **07/12/2026**: source bản thử ở `mach-gioi/`; đã có core, bot, hành trình, lưu tiến trình, giao diện React và dự án Capacitor Android. Repo Git kế thừa `main` của `minhthong-git/AI_course_lab`, phát triển trên nhánh `huy`. Có lệnh kiểm tra và cấu hình CI; kết quả thực tế ghi tại `mach-gioi/VALIDATION.md`. Chưa có playtest với người chơi thật; các cổng trải nghiệm chưa được đánh dấu đạt.

- Hành vi sản phẩm và các quyết định đề xuất: [Spec.md](./Spec.md).
- Quy tắc thực hiện bắt buộc: [Claude.md](./Claude.md).

Mỗi giai đoạn chỉ được đánh dấu xong khi có đầu ra và bằng chứng kiểm tra. Không đặt lịch hoàn thành hoặc coi các lựa chọn công nghệ là đã chốt khi chưa có căn cứ. Các mốc P0–P3 được định nghĩa duy nhất trong `Spec.md` phần 2.4; P0 caro nền chưa đủ nghiệm thu mục tiêu sản phẩm.

## 2. Giai đoạn 0 — Định hình bản sắc và thiết kế thử nghiệm

**Trạng thái: đã chọn thiết kế và công nghệ để làm bản thử; chưa hoàn tất kiểm chứng trải nghiệm.**

- Chốt định vị người chơi, tên làm việc, nhịp trận và phạm vi P1–P3 trong `Spec.md`.
- Đối chiếu các sản phẩm được dẫn nguồn ở phần 12 của `Spec.md`; ghi điểm quan sát thực tế khi chơi thử, không chỉ dựa vào nhãn thể loại.
- Viết/thử các tình huống giữ mạch, khai mạch, hồi phục và đối phó bằng bàn mô phỏng đơn giản trước khi đầu tư mỹ thuật lớn.
- Chốt luật và thứ tự hiệu ứng, đặc biệt sự khác nhau giữa cấu hình caro nền và Mạch Trận. Mỗi cấu hình có ID/phiên bản rõ.
- Chọn nền tảng app cùng phạm vi trình duyệt/hệ điều hành hỗ trợ.
- Chọn stack dựa trên khả năng chia sẻ core, năng lực bảo trì và cách build cho các nền tảng đã chọn.
- Ghi quyết định, lý do và hệ quả; chỉ lập tài liệu kiến trúc riêng nếu quyết định đủ phức tạp để cần tài liệu riêng.

**Đầu ra:** thiết kế P1 đủ cụ thể để thực hiện, các tình huống kiểm chứng quyết định chiến thuật, phạm vi P3 rõ và lựa chọn công nghệ/nền tảng cụ thể.

**Điều kiện qua giai đoạn:** có thể giải thích một lượt bằng ví dụ cụ thể; không còn mơ hồ về luật hoặc nền tảng ảnh hưởng trực tiếp tới phần sắp triển khai. Không cần chốt nội dung ngoài mốc đang làm hoặc chờ tên thương mại cuối cùng để thử cơ chế.

## 3. Giai đoạn 1 — Thiết lập dự án và công cụ chất lượng

**Trạng thái: đã thiết lập source, dependency khóa phiên bản, TypeScript, ESLint, Vitest, lệnh build và cấu hình GitHub Actions. CI từ xa cần có kết quả chạy để xác nhận.**

- Kiểm tra lại source trước khi scaffold, vì workspace có thể đã được bổ sung sau khi viết kế hoạch.
- Thiết lập quản lý phiên bản và cấu trúc phù hợp với stack đã chọn.
- Tách trách nhiệm core, dữ liệu nội dung, web, app và adapter; cấu trúc thư mục theo công nghệ, không tạo sẵn hàng loạt module rỗng.
- Thiết kế hợp đồng hành động/hiệu ứng đủ cho P1; tái sử dụng cho nhân vật và bot sau này. Không dựng framework kỹ năng tổng quát trước khi có nhu cầu cụ thể.
- Cấu hình formatter, linter, typecheck nếu stack hỗ trợ, test runner và build.
- Ghi lệnh cài đặt/chạy/kiểm tra thực tế trong README, kèm phiên bản runtime cần thiết.
- Thiết lập CI chạy các kiểm tra bắt buộc khi đã có nền tảng lưu repo; ghi rõ việc còn thiếu nếu chưa có CI từ xa.

**Đầu ra:** dự án có thể cài đặt và chạy bằng các bước đã ghi; cơ chế dùng chung core được xác định.

**Điều kiện qua giai đoạn:** cài đặt, kiểm tra cấu hình và build khởi đầu thành công từ môi trường sạch phù hợp. Chỉ ghi “CI đạt” sau khi có kết quả CI thực tế.

## 4. Giai đoạn 2 — P0: nền luật và hành động có thể kiểm chứng

**Trạng thái: đã triển khai core dùng chung và kiểm thử tự động.**

- Xây kiểu dữ liệu bàn, trạng thái, RuleSet, nước đi và kết quả.
- Viết khởi tạo ván, xác thực nước đi, chuyển trạng thái và bắt đầu ván mới.
- Viết một nơi xử lý phát hiện thắng/hòa theo RuleSet đã chốt; cả caro nền và Mạch Trận dùng chung bộ kiểm tra chuỗi.
- Kiểm thử 4 trục, cạnh/góc, chuỗi bị ngắt, chặn hai đầu, chuỗi dài và thắng trên nước cuối.
- Kiểm thử hành động không hợp lệ không đổi state; core xác định được kết quả mà không cần UI.
- Đọc lại source để phát hiện và hợp nhất các kiểm tra luật bị lặp.

**Đầu ra:** core độc lập và bộ kiểm thử thể hiện rõ luật đã thống nhất.

**Điều kiện qua giai đoạn:** đạt AC-01 đến AC-10 và AC-16 ở cấp core; reset đạt phần trạng thái của AC-11. Các test bắt buộc về luật đều đạt. Chưa đánh dấu mục tiêu gameplay khác biệt hoàn thành ở mốc này.

## 5. Giai đoạn 3 — P1: prototype Mạch Trận trên web

**Trạng thái: đã triển khai cơ chế và giao diện; cổng chơi thử với người dùng còn chờ.**

- Xây bàn cờ, chỉ báo lượt/kết quả, chọn mạch, preview kỹ năng và thao tác bắt đầu ván mới.
- Nối UI với core dùng chung; không kiểm tra luật độc lập trong component.
- Triển khai một Trận sư và Chuyển Ấn theo phần 8 của `Spec.md`; hai người cùng thiết bị đủ để thử cơ chế.
- Xử lý chuẩn bị, tiêu thụ mạch, ngủ/thức, hết hạn và kiểm tra thắng sau hiệu ứng; có log hành động phục vụ tái hiện lỗi.
- Cho người chơi đọc được chi phí và thời điểm hồi phục bằng hình/nhãn trước khi xác nhận.
- Kiểm tra thao tác nhanh, giữ state khi thay đổi bố cục, bàn phím cơ bản và ván đang chơi không phụ thuộc mạng.
- Thực hiện vòng thử người chơi nhỏ theo phần 11 của `Spec.md`. Ghi cả tình huống kỹ năng không đáng dùng, chiến thuật áp đảo và lời phàn nàn.

**Đầu ra:** prototype chơi trọn trận, có cơ chế đặc trưng và báo cáo thử nghiệm thực tế.

**Điều kiện qua giai đoạn:** đạt HX-01–HX-09 và HX-21; có bằng chứng cả giữ thế lẫn khai mạch tạo quyết định hợp lý. Nếu kỹ năng luôn thừa hoặc luôn áp đảo, quay lại chỉnh P1; không bù bằng việc thêm nhiều nhân vật.

## 6. Giai đoạn 4 — P2: bản chơi mẫu thể hiện chiến thuật và nhập vai

**Trạng thái: đã có hai Trận sư, hành trình ba trận, bot và lựa chọn nâng cấp; chiều sâu/cân bằng chưa được xác nhận bằng playtest.**

- Thêm Trấn Sư qua cùng cơ chế hành động/hiệu ứng; kiểm tra toàn bộ tương tác với Dệt Sư.
- Xây bot đủ cho các trận mẫu, chọn hành động từ cùng validator; không tạo bản luật riêng trong AI.
- Xây hành trình 3 trận và 2 lần chọn nâng cấp; thiết kế một nhóm nhỏ nội dung có đánh đổi rõ.
- Đặc tả quy tắc trận thủ lĩnh, cách báo trước và các trường hợp biên trước khi code.
- Tách MatchState và RunState; xác định reset đúng phạm vi và hành vi thất bại/kết thúc hành trình.
- Xây hướng dẫn bằng tình huống chơi, bảng nhân vật, kết quả và thông tin nâng cấp.
- Áp dụng định hướng mỹ thuật/âm thanh trong `Spec.md` ở một phạm vi nhỏ đủ thể hiện chất lượng dự kiến; ưu tiên đọc được bàn và hiệu ứng.
- Thử ít nhất hai cách xây nhân vật; kiểm tra người chơi có thay đổi quyết định theo lựa chọn nâng cấp không.

**Đầu ra:** một hành trình ngắn hoàn chỉnh có chiến thuật, phát triển nhân vật và bản sắc thể hiện.

**Điều kiện qua giai đoạn:** các HX áp dụng cho P2 đạt; cổng trải nghiệm ở `Spec.md` có dữ liệu thực tế. Mọi cơ chế mới có mô tả lợi ích, đánh đổi và cách đối phó; không coi chân dung nhân vật là đủ chứng minh RPG.

## 7. Giai đoạn 5 — P3: hoàn thiện web và app

**Trạng thái: đang kiểm chứng bản web/Android và lưu hành trình; theo dõi kết quả tại `mach-gioi/VALIDATION.md`.**

- Xây giao diện app theo nền tảng đã chốt và tái sử dụng core.
- Dùng lại UI nếu phù hợp công nghệ; tách riêng phần tương tác/nền tảng thực sự khác.
- Hoàn thiện web với điều hướng bàn phím, nhãn trợ năng, bố cục hẹp, giảm chuyển động và tùy chọn âm thanh.
- Triển khai lưu/khôi phục hành trình cục bộ, schema/phiên bản nội dung và cách xử lý dữ liệu hỏng.
- Kiểm tra cảm ứng, kích thước bàn, đổi bố cục và vòng đời màn hình; khôi phục đúng hiệu ứng khi tiếp tục phiên.
- Chạy cùng tập hành động/seed/phiên bản tham chiếu trên web và app để đối chiếu trạng thái/kết quả.
- Tạo bản build kiểm tra trên thiết bị hoặc môi trường đại diện; ghi rõ đã dùng thiết bị thật hay giả lập.

**Đầu ra:** web và bản app có thể chơi trọn hành trình, lưu và tiếp tục trên nền tảng mục tiêu.

**Điều kiện qua giai đoạn:** đạt các tiêu chí áp dụng cho web/app, AC-12 và HX-15–HX-19. Không xem giao diện web responsive là đã hoàn tất app khi yêu cầu app chưa được đáp ứng.

## 8. Giai đoạn 6 — Nghiệm thu sản phẩm và chuẩn bị phát hành

**Trạng thái: chưa nghiệm thu sản phẩm cuối. Bản source/build thử không đồng nghĩa đã đạt cân bằng, QA trên thiết bị hoặc phát hành store.**

- Đối chiếu toàn bộ AC/HX trong phạm vi đã chốt với bằng chứng kiểm thử; ghi các lỗi còn mở.
- Rà lại cổng playtest và đối chiếu sản phẩm liên quan; mô tả khác biệt bằng các tình huống chơi có thật.
- Chạy format/lint/typecheck/test/build phù hợp trên phiên bản chuẩn bị bàn giao.
- Đo phản hồi đặt quân trên thiết bị đại diện và so với ngân sách đã thống nhất.
- Rà soát code trùng, dependency không dùng, lỗi UI và thông báo khó hiểu.
- Hoàn thiện README, hướng dẫn chơi, giới hạn P3 và ghi chú phiên bản; mọi nội dung quảng bá phải phù hợp tính năng đã có.
- Trước dùng tên thương mại chính thức, rà soát tên trên các kênh phát hành/thị trường dự kiến; tên làm việc không được coi là đã đăng ký.
- Chuẩn bị artifact phát hành và hướng dẫn quay lại bản trước nếu đã có bản đang chạy.

**Đầu ra:** phiên bản đạt nghiệm thu cùng hướng dẫn chạy và kết quả kiểm tra.

**Điều kiện hoàn thành MVP:** web và app đều đáp ứng P3, đặc tả đã chốt, cổng trải nghiệm và Definition of Done. Caro nền hoặc một màn demo kỹ năng riêng lẻ chưa đáp ứng mục tiêu này. Việc triển khai public hoặc đưa app lên store là bước riêng khi được yêu cầu; không tự coi việc viết kế hoạch là yêu cầu phát hành.

## 9. Chu kỳ sửa lỗi và bảo trì

Sau mỗi thay đổi, áp dụng quy trình trong `Claude.md`: xác định yêu cầu → tìm code cũ → lập kế hoạch nhỏ → cập nhật đặc tả → sửa/tái sử dụng → kiểm thử → review → cập nhật tài liệu.

Ưu tiên công việc theo tác động:

1. Lỗi luật/hiệu ứng, sai trạng thái, mất dữ liệu thuộc phạm vi cam kết hoặc không thể chạy/build.
2. Lỗi chặn thao tác, trải nghiệm trên nền tảng hỗ trợ và khả năng tiếp cận.
3. Sửa chiến thuật áp đảo hoặc cơ chế không tạo lựa chọn dựa trên dữ liệu thử; cải thiện hiệu năng có số đo, giảm trùng lặp và nợ kỹ thuật có tác động cụ thể.
4. Tính năng mới đã được xác định phạm vi và tiêu chí nghiệm thu.

Không tự lên lịch bảo trì, thêm tính năng ngoài phạm vi hoặc viết lại hệ thống khi chỉ cần sửa module hiện có.

## 10. Rủi ro thiết kế và cách xử lý

| Rủi ro cần kiểm chứng | Dấu hiệu | Việc cần làm |
| --- | --- | --- |
| Kết hợp nhiều thể loại nhưng thiếu trọng tâm | Người thử chỉ nhắc số lượng kỹ năng, không giải thích quyết định chính | Thu gọn về giữ mạch/khai mạch, thử lại trước mở rộng |
| Kỹ năng thua kém đặt quân thường | Có nguồn nhưng hiếm khi dùng; không tìm được tình huống có lợi | Đổi tác dụng/chi phí bằng cùng pipeline; không thêm kỹ năng chỉ để tăng số lượng |
| Vòng lặp hoặc lợi thế áp đảo | Một lựa chọn luôn đúng, một bên giữ thế vô hạn | Kiểm tra chi phí, thời hạn, điều kiện hòa và đối phó; lưu replay gây lỗi |
| Quá khó đọc trên điện thoại | Chạm nhầm, không biết quân nào ngủ hoặc sắp thức | Sửa bố cục, ký hiệu và preview trước tăng hiệu ứng hình ảnh |
| RPG không đổi cách chơi | Chọn nâng cấp nào cũng đặt quân giống nhau | Thiết kế lại nâng cấp theo tình huống và đánh đổi quan sát được |
| Phạm vi vượt khả năng hoàn thiện | Tăng số nhân vật/bản đồ khi P1/P2 còn lỗi | Giữ giới hạn nội dung trong Spec, hoàn thiện một hành trình trước |

Các rủi ro trên là giả thuyết cần theo dõi, không phải lỗi đã được quan sát ở một sản phẩm đang chạy.
