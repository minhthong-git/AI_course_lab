# Dữ liệu fine-tune cho chức năng sinh công thức AI (chuẩn bị, chưa gửi job)

Chạy lúc: 2026-11-17T02:44:15.771Z

**Phương pháp**: chạy pipeline Gemini thật trên các kịch bản đã có, lọc lại bằng đúng bộ kiểm tra tự động của `npm run eval:recipe-generation`; chỉ giữ lần sinh nào TOÀN BỘ công thức trong phản hồi đạt cả 5 tiêu chí và không trùng nguyên liệu.

- Số kịch bản: 4, số lần chạy/kịch bản: 6 (tổng 24 lần gọi Gemini thật).
- **Số mẫu ĐẠT, đưa vào dữ liệu tuning**: 15.
- File dữ liệu: `docs/research/recipe-generation-tuning-data.jsonl` (định dạng chat contents, 1 JSON object/dòng).

## Các lần bị loại (minh bạch, không che)

- Đủ nguyên liệu cơ bản (sáng + trưa) (lần 1): 2 công thức trùng bộ nguyên liệu
- Đủ nguyên liệu cơ bản (sáng + trưa) (lần 2): 1 công thức trùng bộ nguyên liệu
- Đủ nguyên liệu cơ bản (sáng + trưa) (lần 3): 2 công thức trùng bộ nguyên liệu
- Đủ nguyên liệu cơ bản (sáng + trưa) (lần 4): 1 công thức trùng bộ nguyên liệu
- Nguyên liệu sắp hết hạn, cần món tối (lần 1): ít nhất 1 công thức không đạt đủ 5 tiêu chí
- Nguyên liệu sắp hết hạn, cần món tối (lần 3): ít nhất 1 công thức không đạt đủ 5 tiêu chí
- Nguyên liệu sắp hết hạn, cần món tối (lần 4): ít nhất 1 công thức không đạt đủ 5 tiêu chí
- Mục tiêu giảm cân (BMI context) (lần 3): ít nhất 1 công thức không đạt đủ 5 tiêu chí
- Mục tiêu giảm cân (BMI context) (lần 5): 1 công thức trùng bộ nguyên liệu

## Lưu ý quan trọng trước khi gửi job fine-tune

- **15 mẫu là RẤT ÍT** cho một job fine-tune (Google thường khuyến nghị nhiều hơn). Đây là dữ liệu tối thiểu khả thi trong 1 tuần không có GPU — nếu muốn kết quả tốt hơn, chạy lại script này với `RUNS_PER_SCENARIO` cao hơn để có thêm mẫu, hoặc viết thêm kịch bản mới trong `recipeGenerationDataset.ts`.
- **Định dạng chính xác của job tuning (tên field, cách upload, mức phí) cần tự kiểm tra lại trong Google AI Studio / Vertex AI hiện tại** — các API/console của Google có thể đã thay đổi so với lúc viết tài liệu này. File `.jsonl` ở trên dùng định dạng chat `contents` (role user/model) là định dạng phổ biến cho supervised tuning Gemini, nhưng hãy xác nhận lại trước khi gửi.
- Sau khi có model đã fine-tune, đánh giá bằng **chính** `npm run eval:recipe-generation` (trỏ `GEMINI_MODEL`/`GEMINI_MODELS` sang tên model đã tune) để so sánh công bằng với baseline prompt engineering hiện tại — quyết định giữ/không giữ dựa trên số liệu, không dựa trên cảm quan.
