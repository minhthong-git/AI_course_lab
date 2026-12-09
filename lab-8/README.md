# Lab 8 — Build web, Android và bàn giao

Nhánh tương ứng `lab-8`. Dùng repo đã cài dependency theo [Lab 1](https://github.com/minhthong-git/AI_course_lab/blob/lab-1/lab-1/README.md). Các bước Android cần SDK 36 và JDK tương thích với Gradle wrapper, có thể dùng JDK từ Android Studio phù hợp.

Các lệnh dùng thư mục mã game riêng được tạo theo [Lab 1](https://github.com/minhthong-git/AI_course_lab/blob/lab-1/lab-1/README.md). Bắt đầu từ thư mục gốc của repo lab, trừ khi bước đó ghi rõ thư mục khác.

## Mục tiêu

- Tạo bản web production có manifest và cache offline.
- Đồng bộ bundle web vào dự án Capacitor để dùng cùng luật và giao diện.
- Ghi chính xác build nào thành công và bước nào đã thử trên trình duyệt hoặc thiết bị.

## Thực hành

Từ thư mục gốc repo lab, chạy:

```powershell
cd ../AI_course_lab-game/mach-gioi
npm run check
npm run build
npm run preview
```

Mở URL preview, xác nhận vào được game và thực hiện một nước. Khi service worker cài và trình duyệt đã tải bản production, thử mở lại offline. Dùng `Ctrl+C` để dừng preview. Đối chiếu tài nguyên `dist/` với [script tạo cache](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/mach-gioi/scripts/generate-sw.mjs).

Trên Windows, sau khi xác nhận SDK và JDK đã cấu hình:

```powershell
npm run android:sync
cd android
.\gradlew.bat assembleDebug
```

Nếu build thành công, APK debug nằm tại `app/build/outputs/apk/debug/app-debug.apk` tính từ `android/`. Thử trên máy hoặc giả lập nếu có. Mở ván, đặt quân, đổi hướng màn hình, tắt/mở app rồi kiểm tra tiếp tục. Đối chiếu [cấu hình Capacitor](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/mach-gioi/capacitor.config.ts) và [CI](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/.github/workflows/check.yml).

## Kết quả cần nộp

- Ghi lệnh, phiên bản môi trường, kết quả và đường dẫn artifact, nếu đã tạo.
- Ghi thiết bị hay giả lập, các bước thao tác đã xác nhận và vấn đề còn mở. Nếu thiếu SDK/JDK hoặc thiết bị, ghi rõ bước chưa chạy.
- Mô tả cách kiểm tra web và Android cho cùng kết quả với một chuỗi nước đi. Đính kèm kết quả quan sát nếu đã thử trên cả hai nền tảng.
