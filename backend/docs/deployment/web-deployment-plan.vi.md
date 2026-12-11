# Kế hoạch triển khai FreshFriends lên web

Ngày rà soát: **16/11/2026**. Phạm vi: đọc source, kiểm tra dependency/typecheck và thử export web; lập kế hoạch, chưa triển khai hạ tầng hay thay đổi dữ liệu.

> Cập nhật từ chủ dự án trong phiên hướng dẫn: **chưa tạo backend trên Render**. Các đoạn bên dưới nói tận dụng backend Render là giả định từ tài liệu cũ, đã được thay thế: cần tạo Web Service cho backend trước, lấy URL API, sau đó tạo Static Site cho frontend. Chưa có URL web là bình thường ở bước này.

> Email cho demo miễn phí: Brevo hỗ trợ SMTP cổng **2525**; có thể thử `SMTP_PORT=2525`, `SMTP_SECURE=false` với mailer hiện tại (có yêu cầu STARTTLS). Render Free công bố chặn 25/465/587; khả năng gửi thực tế trên 2525 cần kiểm chứng từ service sau deploy. Chưa cần mặc định chuyển sang HTTP API. [Brevo SMTP ports](https://help.brevo.com/hc/en-us/articles/10905415650322-Which-SMTP-port-should-I-use-Port-587-465-or-2525).

## 1. Phương án đề xuất

**Mục tiêu đã xác nhận: demo/đồ án, ưu tiên ít chi phí. Xuất frontend Expo thành website tĩnh, đưa lên Render Static Site và kết nối backend Render hiện có.** Giữ MongoDB và các tích hợp đang sử dụng. Dùng một API instance; nếu instance miễn phí có chế độ ngủ thì chấp nhận giới hạn đó cho demo. Việc mở rộng nhiều instance cần xử lý queue và scheduler trước.

Tài liệu [kiến trúc hiện tại](../architecture/architecture-overview.vi.md) ghi backend Render và Brevo SMTP đã được chủ dự án xác nhận. Lần rà soát này chưa truy cập dashboard, API production hay MongoDB thực tế; cần đối chiếu lại cấu hình đang chạy trước khi thực hiện.

```mermaid
flowchart LR
  U[Trình duyệt desktop / điện thoại] --> W[Render Static Site: Expo web]
  W -->|HTTPS REST / upload| A[Render: Express API, 1 instance]
  A --> DB[(MongoDB Atlas)]
  A --> C[Cloudinary]
  A --> G[Gemini]
  A --> M[Brevo]
  A --> O[OpenRouteService]
  W --> P[payOS checkout]
  A --> P
  P -->|Webhook| A
  P -->|Return / cancel| W
```

Render Static Site hỗ trợ Git deployment, HTTPS và CDN, phù hợp với bundle Expo. Đây là đề xuất dựa trên việc backend đã dùng Render, chưa phải cấu hình hosting web hiện tại. [Tài liệu Render Static Sites](https://render.com/docs/static-sites).

Ưu tiên URL `onrender.com` được cấp sẵn và gói miễn phí trong quota; chưa cần mua domain hoặc nâng gói chỉ để demo. Nếu backend hiện có đã đáp ứng, dùng luôn API đó với tài khoản/dữ liệu demo riêng. Nếu đang có người dùng thật, tạo môi trường demo tách biệt trước khi chạy thử chức năng ghi hoặc migration.

Phạm vi demo đề xuất: landing → đăng ký/OTP/đăng nhập → quản lý thực phẩm và ảnh → scan AI → thực đơn/công thức → household nếu cần trình bày. Chỉ đưa Google login, Family trial/payOS vào kịch bản chính khi đã kiểm chứng end-to-end và đề tài yêu cầu; nếu chưa sẵn sàng thì ẩn/vô hiệu hóa rõ ràng tính năng đó trong bản demo. Các sửa lỗi secret, OTP và trạng thái tài khoản vẫn cần làm trước khi public URL.

## 2. Dự án đang có gì

| Thành phần | Thực tế trong source | Ý nghĩa khi deploy |
|---|---|---|
| Frontend | Expo **58**, React Native 0.88, React Native Web; React Navigation | Dùng chung code hiện có; export SPA, không cần viết lại frontend |
| Nghiệp vụ | Tài khoản/OTP, thực phẩm/kho, scan AI, công thức, thực đơn, mua sắm, household, admin | Cần test luồng hoàn chỉnh sau khi kết nối API |
| Backend | Express 5 + TypeScript; entry `src/server.ts` | Build `tsc`, chạy `node dist/server.js` |
| Database | Mongoose/MongoDB | `database/schema.sql` là mô hình cũ, không chạy để khởi tạo production |
| Ảnh | Upload qua API rồi Cloudinary | Không cần persistent disk chỉ để giữ ảnh |
| Web payment | Family qua payOS | Cần URL return/cancel, webhook và catalog/index đúng |
| Native payment | Premium qua RevenueCat | Giữ cấu hình hiện tại nếu mobile đang dùng |
| Thông báo | Expo Push cho native; web bị bỏ qua | Web v1 chưa có browser push |
| Scan/scheduler | Queue trong RAM API; timer nhắc thực phẩm trong process | Restart mất job đang chạy; nhiều instance có thể lệch job hoặc chạy timer trùng |

Bằng chứng chính: [frontend/package.json](../../../frontend/package.json), [App.tsx](../../../frontend/App.tsx), [backend/package.json](../../package.json), [database.ts](../../src/config/database.ts), [scanJobManager.ts](../../src/services/scanJobManager.ts), [notificationJob.ts](../../src/jobs/notificationJob.ts).

Workspace có npm workspaces ở root nhưng `frontend/` và `backend/` hiện là **hai Git repository riêng**, mỗi repo có lockfile riêng. Git tại `E:/Project` không hoạt động như một repository hợp lệ. Cấu hình hosting mặc định bên dưới áp dụng cho hai repo riêng; không giả định dashboard đang dùng monorepo.

## 3. Kết quả kiểm tra và các việc phải sửa

Kiểm tra thực tế trong lần rà soát này:

- **Web export: đạt**, bằng `npm exec --workspace frontend -- expo export --platform web --output-dir ../.tmp/deploy-audit/web`. Đã tắt dotenv và dùng API placeholder `https://api.example.invalid`; artifact chỉ phục vụ kiểm tra build, không dùng để phát hành. Metro bundle được 1.491 module và tạo `index.html`; bundle JS lớn nhất khoảng 4,2 MB chưa nén. Chưa chạy kiểm thử browser/API thực.
- **Frontend typecheck: chưa đạt**, lỗi thiếu tên type `StorageLocation` nêu dưới đây.
- **Backend typecheck: chưa đạt**, môi trường thiếu module payOS nêu dưới đây; chưa thực hiện clean install.
- Manifest và lockfile riêng của từng repo khớp các dependency trực tiếp khi đối chiếu; chưa chứng minh toàn bộ clean install/build từ hai repo độc lập.
- Chưa chạy migration, seed, test ghi database, test gửi mail hay giao dịch thanh toán. Chưa truy cập dashboard production.

| Mức độ | Phát hiện | Việc cần làm / điều kiện hoàn thành |
|---|---|---|
| Trước build phát hành | Frontend typecheck lỗi `TS2552: Cannot find name 'StorageLocation'` tại `src/features/inventory/services/foodApi.ts:126` | Sửa import/type theo model thực; typecheck xanh |
| Trước build phát hành | Backend typecheck lỗi `TS2307` do môi trường đang thiếu `@payos/node`; manifest và lockfile backend đều khai báo 2.0.5 | Clean install từ lockfile trong checkout/CI riêng rồi chạy lại; chưa kết luận đây là lỗi source |
| Trước phát hành web | Chưa có script build web; API web fallback `http://localhost:4000` | Thêm `build:web`, cố định build config; bắt buộc URL API HTTPS khi build release |
| Trước phát hành web | `UpdateFoodScreen` chỉ upload `file://`; `UserRecipePanel` chỉ nhận file/content; `uploadApi` dùng FormData kiểu native | Nhận Blob/File trên web, upload blob/data URL trước khi lưu; ảnh còn hiển thị sau refresh và trên máy khác |
| Trước mở public | JWT có fallback secret cố định; CORS hiện `cors()` | Bắt buộc secret ở production, cấu hình allowlist origin. CORS không thay thế kiểm tra JWT/quyền truy cập |
| Trước mở public | OTP query chưa kiểm tra tuổi mã; OTP thiếu trong danh sách tạo index khi production tắt autoIndex; chưa thấy rate limit auth | Kiểm tra hết hạn trong nghiệp vụ, OTP ngẫu nhiên bằng crypto, giới hạn gửi/thử mã và đăng nhập; kiểm chứng TTL index |
| Trước mở public | Google login đổi mọi user không ACTIVE thành ACTIVE, kể cả BANNED; verify/resend OTP cũng cần rà trạng thái | Chỉ cho phép chuyển trạng thái hợp lệ; tài khoản BANNED bị từ chối ở mọi luồng cấp quyền/kích hoạt |
| Trước mở public | SMTP gửi thất bại có thể vẫn trả thông báo đã gửi OTP | Test mail từ hosting thực, trả trạng thái đúng, có luồng gửi lại |
| Nếu bật Google login | Client ID hardcode; domain/redirect URI production chưa xác minh | Cấu hình OAuth theo domain thật, xác minh token/email và ràng buộc client phù hợp ở backend; test popup/callback |
| Nếu bật Family/payment | Trial cần unique indexes riêng; return/cancel là đường dẫn web thực | Provision catalog/index có kiểm soát; SPA rewrite; test webhook và đối soát trạng thái |
| Trước dùng ổn định | `/api/health` vẫn HTTP 200 khi DB mất kết nối; chưa có graceful shutdown | Readiness trả 503 khi DB chưa sẵn sàng; xử lý SIGTERM, dừng timer/HTTP và đóng kết nối |
| Trước dùng ổn định | Navigation chưa có `linking`/khôi phục route; refresh thường về Landing | Chốt UX refresh/Back, phục hồi phiên từ token, xử lý 401; payment return phải giữ được mã đơn |

Trong bước clean build, khai báo trực tiếp các package frontend đang import như `expo-constants` và `@react-navigation/native` thay vì phụ thuộc chúng xuất hiện gián tiếp. Sau khi luồng chính ổn định, đo tốc độ tải web trên mạng di động và giảm bundle/font không cần thiết nếu cần.

Luồng thêm thực phẩm và các upload scan mới đã có nhánh Blob; không cần sửa lại toàn bộ upload. Điểm cần chỉnh nằm ở các luồng sửa ảnh/công thức kể trên.

Tham chiếu: [foodApi.ts](../../../frontend/src/features/inventory/services/foodApi.ts), [UpdateFoodScreen.tsx](../../../frontend/src/features/inventory/screens/UpdateFoodScreen.tsx), [uploadApi.ts](../../../frontend/src/services/uploadApi.ts), [app.ts](../../src/app.ts), [jwt.ts](../../src/utils/jwt.ts), [authService.ts](../../src/services/authService.ts), [otp.model.ts](../../src/models/otp.model.ts), [health.ts](../../src/routes/health.ts).

## 4. Các giai đoạn thực hiện

Ước lượng dưới đây cho một người đã quen codebase, có sẵn quyền truy cập các dịch vụ; không bao gồm thời gian chờ tài khoản, DNS hoặc nhà cung cấp. Đây là dự kiến, chưa phải cam kết tiến độ.

**Lộ trình demo ưu tiên, dự kiến 2–3 ngày làm việc:**

| Bước | Công việc | Kết quả |
|---|---|---|
| 1. Chuẩn bị và sửa lỗi | Xác nhận URL/gói API; clean install, sửa typecheck, ảnh web, JWT/OTP; kiểm tra email trên hosting | Những luồng chính chạy được và đủ điều kiện public |
| 2. Xuất và đưa web lên host | Build với API HTTPS; Render Static Site + SPA rewrite; dùng domain được cấp sẵn | URL demo truy cập từ máy khác |
| 3. Diễn tập demo | Tài khoản/dữ liệu demo riêng; thử login, upload, scan, CRUD và luồng của đề tài; ghi lại bản hoạt động để rollback | Kịch bản demo hoàn chỉnh, có dữ liệu/ảnh mẫu và giới hạn được ghi rõ |

Với Render Free, kiểm tra API trước buổi trình bày và chờ nó hoạt động trở lại nếu đang ngủ; không dựa vào timer 6 giờ hoặc job đang chạy để chứng minh thông báo trong demo. Nếu cần minh họa nhắc thực phẩm, dùng dữ liệu mẫu và kịch bản xác định trước. Thao tác chuẩn bị này không loại bỏ giới hạn của gói miễn phí.

**Lộ trình đầy đủ bên dưới dành cho bước chuyển sang sử dụng ổn định**, hoặc khi đề tài yêu cầu toàn bộ Google/payment/backup/CI. Những phần vận hành chưa cần cho demo có thể làm sau.

| Giai đoạn | Công việc | Đầu ra / điều kiện qua bước | Dự kiến |
|---|---|---|---|
| 1. Chốt môi trường | Xác định repo/branch release, URL backend Render, gói hosting, DB hiện có; chọn demo hay production; tạo cấu hình staging tách biệt | Bảng môi trường và phạm vi tính năng v1 | 0,5 ngày |
| 2. Sửa các điểm chặn | Sửa typecheck/dependency, ảnh web, API URL, JWT/OTP/trạng thái tài khoản; chốt email và Google login | Clean install, typecheck, build/export đạt; các luồng lỗi có kiểm tra hồi quy phù hợp | 1–2 ngày |
| 3. Chuẩn bị dữ liệu và API | Backup/restore thử; rà index/catalog; kiểm chứng transaction; cấu hình secrets, health, CORS, shutdown | API staging hoạt động và DB đúng trạng thái | 0,5–1 ngày |
| 4. Deploy web staging | Render Static Site, env build, rewrite, OAuth, callback thanh toán | URL HTTPS chạy bản export production | 0,5 ngày |
| 5. Nghiệm thu và phát hành | Test desktop/mobile browser, OTP, ảnh, scan, household, payment; ghi nhận phiên bản; phát hành và quan sát | Checklist đạt, có phiên bản rollback và backup | 1 ngày |

Tổng dự kiến cho lộ trình đầy đủ là **3,5–5 ngày làm việc**. Bản demo ưu tiên ở trên có phạm vi nghiệm thu hẹp hơn; không xem preview giao diện là nghiệm thu toàn hệ thống.

## 5. Cấu hình deploy cụ thể

### 5.1. Frontend — Render Static Site

Với repository chứa trực tiếp nội dung `frontend/`:

| Mục | Giá trị đề xuất |
|---|---|
| Service type | Static Site |
| Root Directory | Để trống, tức root repo frontend |
| Build Command | `npm ci --include=dev && npx expo export --platform web` |
| Publish Directory | `dist` |
| Rewrite | Source `/*` → Destination `/index.html`, Action **Rewrite**, không phải Redirect |
| Env build | `EXPO_PUBLIC_API_URL=https://<api-host>`; không thêm `/api` vì các service đã có prefix này |
| Dependency install | Đặt `SKIP_INSTALL_DEPS=true` nếu dùng lệnh `npm ci` chủ động như trên |

Thêm `"build:web": "expo export --platform web"` vào scripts và cấu hình `expo.web` rõ `bundler: "metro"`, `output: "single"`. App hiện dùng React Navigation, không có Expo Router; không chọn `static`/`server` chỉ vì frontend được host dưới dạng static site. Expo export tạo bundle trong `dist`. [Expo publishing websites](https://docs.expo.dev/guides/publishing-websites/).

Đặt API URL trước khi build. `EXPO_PUBLIC_*` được đưa vào JavaScript công khai; thay URL cần build lại. Tuyệt đối không đưa Mongo URI, JWT secret, SMTP password hoặc payOS/Gemini secret vào frontend. [Expo environment variables](https://docs.expo.dev/guides/environment-variables/).

Rewrite đặc biệt cần cho `/payment/success` và `/payment/cancel`. Nó chỉ giúp server trả ứng dụng tại đúng đường dẫn; vẫn cần xử lý route/session trong ứng dụng. Render giữ nguyên tài nguyên tồn tại khi xử lý rewrite. [Render redirects and rewrites](https://render.com/docs/redirects-rewrites).

### 5.2. Backend — giữ Render Web Service hiện tại nếu phù hợp

Với repository chứa trực tiếp nội dung `backend/`:

| Mục | Giá trị đề xuất |
|---|---|
| Service type/runtime | Web Service / Node |
| Root Directory | Để trống, tức root repo backend |
| Build Command | `npm ci --include=dev && npm run build` |
| Start Command | `npm start` |
| Health Check Path | `/api/health`, sau khi sửa readiness theo DB |
| Environment | `NODE_ENV=production`; dùng `PORT` do nền tảng cung cấp |
| Instances | 1 ở giai đoạn đầu; demo tận dụng gói hiện có, production cần hoạt động liên tục |

Pin cùng phiên bản Node 24.x đã qua clean CI; dependency Expo/RN trong lockfile yêu cầu nhánh 24 từ 24.3.0. Máy audit đang dùng Node 24.7.0, đây chưa phải chứng nhận build production. Có thể dùng `.node-version` hoặc `NODE_VERSION`; tránh phụ thuộc bản mặc định thay đổi theo ngày tạo service. [Render Node version](https://render.com/docs/node-version).

Nếu thực tế sẽ deploy từ **một monorepo**, để Root Directory ở root repo và dùng lockfile root: frontend build `npm ci --include=dev && npm exec --workspace frontend -- expo export --platform web`, publish `frontend/dist`; backend build `npm ci --include=dev && npm run build -w backend`, start `npm run start -w backend`. Không áp dụng lẫn hai bộ lệnh. Render không cung cấp file ngoài Root Directory cho service. [Render monorepo support](https://render.com/docs/monorepo-support).

### 5.3. Biến môi trường và tích hợp

| Nơi đặt | Biến/cấu hình | Yêu cầu |
|---|---|---|
| Frontend build | `EXPO_PUBLIC_API_URL` | URL HTTPS API đúng môi trường |
| Frontend + Google Console | Web OAuth client ID và authorized origin/redirect URI | Client ID là thông tin công khai; nếu chuyển sang env phải bổ sung code đọc env, hiện đang hardcode |
| Backend | `MONGODB_URI`, `MONGODB_DB_NAME` | DB staging khác production, database user có quyền phù hợp; giới hạn network access theo kết nối hosting |
| Backend | `JWT_SECRET`, `JWT_EXPIRES_IN` | Chỉ giữ secret cũ nếu đủ mạnh và chưa lộ; nếu đang dùng fallback cố định hoặc secret đã lộ thì rotate và yêu cầu đăng nhập lại |
| Backend | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Test upload và đọc ảnh công khai đúng cấu hình |
| Backend | `GEMINI_API_KEY`, các biến model hiện có | Test model được cấu hình, quota và timeout trên môi trường thật |
| Backend | `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_EMAIL`, `SMTP_FROM_NAME` | Người gửi/domain được xác minh; kiểm thử từ Render |
| Backend | `OPENROUTESERVICE_API_KEY` | Cần nếu bật tìm cửa hàng gần đây |
| Backend | `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY` | Secrets chỉ phía server |
| Backend | `PAYOS_RETURN_URL`, `PAYOS_CANCEL_URL` | `https://<web-host>/payment/success` và `https://<web-host>/payment/cancel` |
| payOS dashboard | Webhook | `https://<api-host>/api/payments/payos/webhook` |
| Backend | CORS allowlist | Cần bổ sung code/cấu hình; hiện chưa có biến env CORS được ứng dụng sử dụng |
| Backend hiện có | `REVENUECAT_*` | Giữ nếu mobile đang dùng; không chuyển native payment sang web trong đợt này |

Google OAuth yêu cầu redirect URI trùng cấu hình được phép; lấy URI mà ứng dụng thực tạo trên domain staging/production để đăng ký, không đoán callback path. [Google OAuth web applications](https://developers.google.com/identity/protocols/oauth2/javascript-implicit-flow).

## 6. Ngân sách và email: điểm cần quyết định

Frontend static có thể dùng gói miễn phí trong quota. **Render Free Web Service ngủ sau 15 phút không có traffic, có thể restart, và chặn outbound SMTP 25/465/587.** Điều này ảnh hưởng trực tiếp OTP, timer nhắc thực phẩm và scan queue của dự án. Render cũng chặn cổng 25 trên mọi service. [Giới hạn Render Free](https://render.com/docs/free).

| Mục tiêu | Phương án |
|---|---|
| Demo, ưu tiên tối thiểu chi phí | Static frontend + backend hiện có. Nếu API dùng Free, chấp nhận cold start/job gián đoạn và kiểm chứng đường gửi email; có thể triển khai Brevo HTTP API để gửi OTP |
| Người dùng thật, OTP và tác vụ nền cần ổn định | Static frontend + một API instance luôn hoạt động; DB có backup phù hợp; xác minh SMTP 465/587 hoặc dùng email HTTP API |

Brevo có endpoint gửi email qua HTTPS; chuyển sang cách này là **thay đổi code mailer**, không chỉ đổi biến SMTP. [Brevo transactional email API](https://developers.brevo.com/docs/send-a-transactional-email).

Với demo, mục tiêu là **không phát sinh thêm phí hosting frontend trong quota**, tận dụng API/DB hiện có và giới hạn số lượt AI/upload trong kịch bản trình bày. Chưa chốt tổng tiền tháng vì chưa biết gói Render/Atlas và quota Gemini/Cloudinary/email thực tế; không mặc định mọi tích hợp miễn phí. Nâng gói hoặc mua domain là lựa chọn sau, khi có nhu cầu cụ thể.

## 7. Dữ liệu và migration

1. Nếu mobile đang dùng production API/DB, web sử dụng cùng dữ liệu qua API đó. Tạo môi trường staging riêng; không chạy thử nghiệp vụ có tác dụng ghi lên DB người dùng thật.
2. Backup trước mọi migration; restore thử vào DB staging, kiểm tra số bản ghi và indexes. Bảo vệ dữ liệu cá nhân khi dùng bản sao. Kiểm tra khả năng phục hồi ảnh Cloudinary riêng: backup MongoDB chỉ lưu URL/metadata, không lưu nội dung ảnh.
3. Xác minh MongoDB deployment hỗ trợ transaction vì payment/Family trial có sử dụng; không chọn standalone mongod.
4. Rà unique indexes/dữ liệu trùng trước startup. `connectDatabase()` hiện gọi `createIndexes()` dù `autoIndex=false`; dữ liệu trùng có thể chặn startup. Kiểm tra bổ sung OTP, recommendation state và support ticket vì chúng chưa nằm trong danh sách startup.
5. Family cần catalog `FAMILY_MONTHLY`, `FAMILY_YEARLY` và unique trial indexes. [configureFamilyWebPlans.ts](../../src/scripts/configureFamilyWebPlans.ts) có dry-run/fingerprint, nhưng đọc file `.env` trực tiếp: điều chỉnh để hỗ trợ injected env hoặc chuẩn bị runbook operator trước khi chạy trên hosting. Không tự thêm lệnh apply vào startup/build.
6. Chỉ chạy migration cần thiết sau khi kiểm tra dữ liệu. `migrate:meal-plans` có xóa bản ghi trùng; `migrate:nutrition` sửa nhiều collection; seed category có thể ghi đè metadata. Thử trên bản backup trước.
7. Không dùng nguyên `makeAdmin.ts` để tạo tài khoản production: cần chỉ định đúng DB, người nhận quyền, mật khẩu an toàn và không in credential ra log.

## 8. Kiểm thử và điều kiện phát hành

Trong từng repo riêng, chạy clean install từ lockfile ở checkout/CI riêng, rồi các kiểm tra hiện có:

```text
# frontend repo
npm ci --include=dev
npm run typecheck
npm run test:scan-review
npx expo export --platform web

# backend repo
npm ci --include=dev
npm run typecheck
npm run build
npm run test:scan
npm run test:schedule
```

Không chạy `test:schedule:db` hoặc migration vào production như một bước CI mặc định. Thêm kiểm tra hồi quy tập trung cho những lỗi auth/OTP/upload được sửa, và payment/Family nếu bật trong v1.

Checklist trên URL staging HTTPS với Chrome desktop, một trình duyệt mobile và Safari nếu có đối tượng sử dụng:

- [ ] Landing, đăng ký, OTP thực nhận, OTP hết hạn/sai, gửi lại, đăng nhập, quên mật khẩu.
- [ ] User BANNED không đăng nhập/kích hoạt lại bằng Google hoặc OTP; user thường không truy cập API admin.
- [ ] Refresh/Back/logout/401 đúng hành vi; không gọi localhost hoặc API staging trong production bundle.
- [ ] Thêm/sửa/xóa thực phẩm; ảnh upload còn dùng được sau reload và trên trình duyệt khác.
- [ ] Scan ảnh/hóa đơn, chọn ảnh từ thư viện, từ chối quyền camera, timeout/retry; kết quả chỉ lưu sau xác nhận.
- [ ] Công thức và ảnh công thức, thực đơn, shopping list; layout không che nút thao tác trên màn hình nhỏ.
- [ ] Household invitation/quyền thành viên/đồng bộ từ hai tài khoản; không đọc được dữ liệu hộ khác.
- [ ] Nếu bật Family: trial, checkout thành công/hủy, return sau refresh, webhook trễ/lặp, đối soát khi bỏ lỡ callback. URL return đơn thuần không cấp quyền; giao dịch thử dùng cơ chế test nhà cung cấp nếu có, hoặc kế hoạch giao dịch thật được chốt riêng.
- [ ] API readiness chính xác; log không chứa token/password; theo dõi lỗi 5xx, mail fail, scan fail, payment pending bất thường.
- [ ] Restart thử trên staging: chấp nhận/hướng dẫn retry scan mất job, dữ liệu đã lưu vẫn tồn tại.
- [ ] Chọn bản rollback trước khi phát hành và kiểm chứng backup/restore.

Đạt typecheck/export không đồng nghĩa các tính năng chạy đúng trên browser. Các bài browser demo đang mock API không thay thế checklist với API staging thực.

## 9. Phát hành, CI và rollback

- Mỗi repo có CI clean install → typecheck → tests phù hợp → build/export. Chỉ deploy từ commit đã vượt kiểm tra; tránh auto-deploy ngay khi push mà bỏ qua CI. Có thể dùng deploy hook Render sau CI, lưu URL hook như secret. [Render deploy hooks](https://render.com/docs/deploy-hooks).
- Deploy API tương thích ngược trước nếu có thay đổi contract, sau đó frontend. Chạy migration riêng theo runbook, không trộn vào mỗi lần build.
- Khi dùng domain riêng, cấu hình đồng bộ DNS/HTTPS, frontend API URL, CORS, OAuth và payOS return/cancel/webhook. Test lại sau chuyển domain.
- Ghi lại frontend/backend commit, build env không nhạy cảm, phiên bản schema/index và kết quả smoke test.
- Nếu web lỗi, rollback frontend về deployment đã biết hoạt động. Nếu API lỗi, rollback phiên bản tương thích DB hiện tại và tạm dừng tính năng ghi/thanh toán bị ảnh hưởng.
- Rollback code không hoàn tác dữ liệu. Khi đã có giao dịch mới, cần đối soát hoặc migration sửa tiến, không restore snapshot mù làm mất giao dịch.
- Sau phát hành theo dõi ít nhất một chu kỳ tác vụ nhắc thực phẩm 6 giờ; chỉ tính đến nhiều API instance khi đã có shared scan queue/store và scheduler có cơ chế chống chạy trùng.

## 10. Thứ tự thực hiện đề xuất

**Ưu tiên sửa typecheck/dependency và các luồng ảnh web, sau đó auth/OTP và cấu hình release.** Đầu ra của vòng này là bản build có thể review, cấu hình Render/CI trong repo tương ứng và URL staging sau khi thông tin hosting sẵn sàng.

Thông tin cần bổ sung ở bước triển khai: repo/branch chính xác; URL và gói backend Render hiện tại; xác nhận API/DB có đang phục vụ người dùng thật hay chỉ dùng cho đồ án; Google login và Family/payment có thuộc nội dung bắt buộc của buổi demo không. Mặc định dùng domain hosting cấp sẵn. Secrets được nhập trong dashboard/secret store, không đưa vào tài liệu hoặc chat.
