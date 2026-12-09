# Kết quả kiểm tra ngày 09/12/2026

| Kiểm tra | Kết quả |
| --- | --- |
| `npm ci` trên Windows với Node.js 24 | Cài từ lockfile thành công. |
| `npm run check` | ESLint và TypeScript đạt. Vitest đạt 63/63 ca trên 4 file. |
| `npm run build` | Build production thành công, tạo service worker và bộ cache gồm 7 tài nguyên. |
| HTTP trên Vite preview | Trang chính, JS, CSS, manifest, service worker và hai icon PNG trả HTTP 200. |
| `npx cap sync android` và `gradlew.bat assembleDebug` | Build thành công với JDK 24 và SDK 36. Kiểm tra APK có manifest, DEX, trang game và service worker trong bundle. |

APK debug nằm tại `android/app/build/outputs/apk/debug/app-debug.apk` sau build. Các thông báo Gradle về phiên bản metadata SDK và kho `flatDir` không chặn build.

Các bước còn chờ kiểm tra gồm thao tác giao diện trên trình duyệt, mở lại offline, chạy APK trên thiết bị hoặc giả lập, đối chiếu chuỗi nước đi web/Android và chơi thử với người dùng. Kết quả build và test tự động chưa xác nhận độ cân bằng hoặc mức độ hấp dẫn.
