# Quan hệ database — Smart Household Food Management

Đối chiếu mã nguồn ngày 11/11/2026. Nguồn chính là `backend/src/models/*.model.ts` và cách sử dụng trong services. Backend đang kết nối MongoDB/Mongoose; `database/schema.sql` mô tả một cấu trúc khác và không phải nguồn để nối diagram hiện tại.

## Mở sơ đồ

Trong draw.io / diagrams.net, chọn **File → Open From → Device**, mở [food-management.drawio](food-management.drawio). File có **9 trang, 26 collection và đủ 67 đường tham chiếu Mongoose**, cộng 4 đường logic nét đứt. Trang 01 tập trung vào kho. Một collection có thể được lặp ở trang khác để giữ từng nhóm dễ đọc; đó vẫn là cùng một collection.

Xem nhanh phần kho: [inventory-preview.svg](inventory-preview.svg). Sơ đồ chỉ hiện `_id`, các trường liên kết và trường cần giải thích quan hệ; không thay thế danh sách đầy đủ các cột trong model. Bảng dưới đây chỉ rõ từng trường để nối vào diagram hiện có.

## Cách đọc

- Đường liền: trường có `ref` khai báo trong Mongoose. Nối **trường nguồn → `_id` của collection đích**.
- `!`: required; `?`: optional; `*`: required theo điều kiện. `[]`: phần tử của mảng nhúng. `~` và nét đứt: liên kết logic, không có `ref`.
- Ký hiệu chân quạ là nhiều; vòng tròn là có thể bằng 0; gạch dọc là 1. Với ref đơn, một bản ghi nguồn trỏ đến 1 hoặc 0..1 bản ghi đích; một bản ghi đích có thể được 0..N bản ghi nguồn tham chiếu.
- Ref trong mảng được thể hiện N–N ở cấp collection. Required của một trường trong mảng chỉ áp dụng khi phần tử tồn tại; không bắt buộc cả mảng phải có phần tử.
- `users → user_preferences` là 1 → 0..1 do `userId` unique. Đây là quan hệ gần 1–1, không đảm bảo mọi user đều có preference.
- `ref` không phải foreign key được MongoDB cưỡng chế; không suy ra kiểm tra tồn tại, tự xóa dây chuyền hay `ON DELETE CASCADE`. Required là validator, unique là khai báo index. Chưa kiểm tra dữ liệu hoặc index đã triển khai trên database thực tế.

## Danh sách đầy đủ 67 trường tham chiếu

Cột bội số đọc theo **collection đích → collection nguồn**. `1 → 0..N` là cách gọi quen thuộc 1–n; trường optional có thể không có bản ghi đích.

### 01 Kho thực phẩm

| Trường nguồn | Đích | Required | Bội số | Nguồn model |
|---|---|---|---|---|
| `food_items.userId` | `users._id` | Không | 1 → 0..N | [foodItem.model.ts:8](../../src/models/foodItem.model.ts#L8) |
| `food_items.householdId` | `households._id` | Không | 1 → 0..N | [foodItem.model.ts:9](../../src/models/foodItem.model.ts#L9) |
| `food_items.categoryId` | `food_categories._id` | Có | 1 → 0..N | [foodItem.model.ts:10](../../src/models/foodItem.model.ts#L10) |
| `food_items.storageLocationId` | `storage_locations._id` | Có | 1 → 0..N | [foodItem.model.ts:11](../../src/models/foodItem.model.ts#L11) |
| `food_items.imageSourceScanId` | `scan_results._id` | Không | 1 → 0..N | [foodItem.model.ts:18](../../src/models/foodItem.model.ts#L18) |
| `food_items.scanResultId` | `scan_results._id` | Không | 1 → 0..N | [foodItem.model.ts:50](../../src/models/foodItem.model.ts#L50) |
| `food_items.aiPredictionId` | `ai_predictions._id` | Không | 1 → 0..N | [foodItem.model.ts:51](../../src/models/foodItem.model.ts#L51) |
| `food_items.createdBy` | `users._id` | Có | 1 → 0..N | [foodItem.model.ts:56](../../src/models/foodItem.model.ts#L56) |
| `food_items.updatedBy` | `users._id` | Không | 1 → 0..N | [foodItem.model.ts:57](../../src/models/foodItem.model.ts#L57) |
| `storage_locations.userId` | `users._id` | Không | 1 → 0..N | [storageLocation.model.ts:8](../../src/models/storageLocation.model.ts#L8) |
| `storage_locations.householdId` | `households._id` | Không | 1 → 0..N | [storageLocation.model.ts:9](../../src/models/storageLocation.model.ts#L9) |

- ownerType = USER: sở hữu qua userId; HOUSEHOLD: sở hữu qua householdId. createdBy là người thao tác.
- scanResultId và imageSourceScanId là hai vai trò riêng; một scan có thể liên kết nhiều food_items.
- aiPredictionId có ref trong model; chưa thấy luồng hiện tại gán giá trị cho trường này.

### 02 Kết quả quét và dự đoán

| Trường nguồn | Đích | Required | Bội số | Nguồn model |
|---|---|---|---|---|
| `scan_results.userId` | `users._id` | Có | 1 → 0..N | [scanResult.model.ts:7](../../src/models/scanResult.model.ts#L7) |
| `scan_results.householdId` | `households._id` | Không | 1 → 0..N | [scanResult.model.ts:9](../../src/models/scanResult.model.ts#L9) |
| `scan_results.categoryId` | `food_categories._id` | Không | 1 → 0..N | [scanResult.model.ts:21](../../src/models/scanResult.model.ts#L21) |
| `scan_results.storageLocationId` | `storage_locations._id` | Không | 1 → 0..N | [scanResult.model.ts:22](../../src/models/scanResult.model.ts#L22) |
| `scan_results.candidates[].categoryId` | `food_categories._id` | Không | N–N qua mảng nhúng | [scanResult.model.ts:30](../../src/models/scanResult.model.ts#L30) |
| `ai_predictions.userId` | `users._id` | Có | 1 → 0..N | [aiPrediction.model.ts:7](../../src/models/aiPrediction.model.ts#L7) |
| `ai_predictions.householdId` | `households._id` | Không | 1 → 0..N | [aiPrediction.model.ts:8](../../src/models/aiPrediction.model.ts#L8) |
| `ai_predictions.categoryId` | `food_categories._id` | Có | 1 → 0..N | [aiPrediction.model.ts:10](../../src/models/aiPrediction.model.ts#L10) |
| `ai_predictions.storageLocationId` | `storage_locations._id` | Có | 1 → 0..N | [aiPrediction.model.ts:11](../../src/models/aiPrediction.model.ts#L11) |

- candidates[].categoryId nằm trong mảng nhúng: mỗi candidate có thể thuộc một food_category.
- rawResult chứa bản chụp kết quả và có thể lặp lại ID; các ID snapshot được liệt kê trong tài liệu.
- Không tạo collection candidates hoặc rawResult: chúng được nhúng trong scan_results.

### 03 Danh mục, dinh dưỡng và quy tắc

| Trường nguồn | Đích | Required | Bội số | Nguồn model |
|---|---|---|---|---|
| `food_categories.createdBy` | `users._id` | Không | 1 → 0..N | [foodCategory.model.ts:15](../../src/models/foodCategory.model.ts#L15) |
| `storage_rules.categoryId` | `food_categories._id` | Có | 1 → 0..N | [storageRule.model.ts:7](../../src/models/storageRule.model.ts#L7) |
| `storage_rules.createdBy` | `users._id` | Không | 1 → 0..N | [storageRule.model.ts:23](../../src/models/storageRule.model.ts#L23) |
| `storage_rules.reviewedBy` | `users._id` | Không | 1 → 0..N | [storageRule.model.ts:24](../../src/models/storageRule.model.ts#L24) |
| `nutrition_facts.categoryId` | `food_categories._id` | Có | 1 → 0..N | [nutritionFact.model.ts:9](../../src/models/nutritionFact.model.ts#L9) |
| `nutrition_facts.createdBy` | `users._id` | Không | 1 → 0..N | [nutritionFact.model.ts:22](../../src/models/nutritionFact.model.ts#L22) |
| `nutrition_facts.reviewedBy` | `users._id` | Không | 1 → 0..N | [nutritionFact.model.ts:23](../../src/models/nutritionFact.model.ts#L23) |
| `ai_generated_data.reviewedBy` | `users._id` | Không | 1 → 0..N | [aiGeneratedData.model.ts:23](../../src/models/aiGeneratedData.model.ts#L23) |

- storage_rules: unique(categoryId, storageType); storageType là giá trị chuỗi, không phải ID kho.
- Không có FK food_items → nutrition_facts hoặc storage_locations → storage_rules.
- Hai đường nét đứt từ generatedContent là ID lưu trong Mixed, không khai báo ref trong schema.

### 04 Tài khoản và gia đình

| Trường nguồn | Đích | Required | Bội số | Nguồn model |
|---|---|---|---|---|
| `households.ownerId` | `users._id` | Có | 1 → 0..N | [household.model.ts:8](../../src/models/household.model.ts#L8) |
| `household_members.householdId` | `households._id` | Có | 1 → 0..N | [householdMember.model.ts:7](../../src/models/householdMember.model.ts#L7) |
| `household_members.userId` | `users._id` | Có | 1 → 0..N | [householdMember.model.ts:8](../../src/models/householdMember.model.ts#L8) |
| `household_invitations.householdId` | `households._id` | Có | 1 → 0..N | [householdInvitation.model.ts:7](../../src/models/householdInvitation.model.ts#L7) |
| `household_invitations.invitedBy` | `users._id` | Có | 1 → 0..N | [householdInvitation.model.ts:8](../../src/models/householdInvitation.model.ts#L8) |
| `user_preferences.userId` | `users._id` | Có | 1 → 0..1 | [userPreference.model.ts:7](../../src/models/userPreference.model.ts#L7) |

- user_preferences.userId có unique: một user có 0 hoặc 1 preference; mỗi preference có một user.
- household_members: unique(householdId,userId); mỗi user tối đa một membership ACTIVE.
- Mỗi household tối đa một OWNER ACTIVE. inviteEmail và OTP email là liên hệ logic theo email.

### 05 Công thức và video

| Trường nguồn | Đích | Required | Bội số | Nguồn model |
|---|---|---|---|---|
| `recipes.ingredients[].categoryId` | `food_categories._id` | Không | N–N qua mảng nhúng | [recipe.model.ts:8](../../src/models/recipe.model.ts#L8) |
| `recipes.videoSourceId` | `video_recipe_sources._id` | Không | 1 → 0..N | [recipe.model.ts:37](../../src/models/recipe.model.ts#L37) |
| `recipes.createdBy` | `users._id` | Không | 1 → 0..N | [recipe.model.ts:38](../../src/models/recipe.model.ts#L38) |
| `video_recipe_sources.userId` | `users._id` | Có | 1 → 0..N | [videoRecipeSource.model.ts:7](../../src/models/videoRecipeSource.model.ts#L7) |
| `video_recipe_sources.householdId` | `households._id` | Không | 1 → 0..N | [videoRecipeSource.model.ts:8](../../src/models/videoRecipeSource.model.ts#L8) |
| `video_recipe_sources.recipeId` | `recipes._id` | Không | 1 → 0..N | [videoRecipeSource.model.ts:9](../../src/models/videoRecipeSource.model.ts#L9) |
| `recipe_recommendation_states.userId` | `users._id` | Có | 1 → 0..N | [recipeRecommendationState.model.ts:7](../../src/models/recipeRecommendationState.model.ts#L7) |
| `recipe_recommendation_states.recipeId` | `recipes._id` | Có | 1 → 0..N | [recipeRecommendationState.model.ts:8](../../src/models/recipeRecommendationState.model.ts#L8) |

- Recipe ↔ VideoSource có hai ref ngược chiều, nhưng không có unique: không ép 1–1 trong schema.
- ingredients[].categoryId là ref trong mảng; không có ingredients[].foodItemId.
- recipe_recommendation_states: unique(userId,recipeId), nối user với recipe theo trạng thái.

### 06 Thực đơn và báo cáo

| Trường nguồn | Đích | Required | Bội số | Nguồn model |
|---|---|---|---|---|
| `meal_plans.userId` | `users._id` | Có | 1 → 0..N | [mealPlan.model.ts:51](../../src/models/mealPlan.model.ts#L51) |
| `meal_plans.householdId` | `households._id` | Không | 1 → 0..N | [mealPlan.model.ts:53](../../src/models/mealPlan.model.ts#L53) |
| `meal_plans.meals[].recipeId` | `recipes._id` | Không | N–N qua mảng nhúng | [mealPlan.model.ts:28](../../src/models/mealPlan.model.ts#L28) |
| `meal_plans.meals[].usedFoodItemIds[]` | `food_items._id` | Không | N–N qua mảng nhúng | [mealPlan.model.ts:42](../../src/models/mealPlan.model.ts#L42) |
| `meal_plans.meals[].usedFoods[].foodItemId` | `food_items._id` | Có / phần tử | N–N qua mảng nhúng | [mealPlan.model.ts:7](../../src/models/mealPlan.model.ts#L7) |
| `nutrition_reports.userId` | `users._id` | Có | 1 → 0..N | [nutritionReport.model.ts:18](../../src/models/nutritionReport.model.ts#L18) |
| `nutrition_reports.householdId` | `households._id` | Không | 1 → 0..N | [nutritionReport.model.ts:19](../../src/models/nutritionReport.model.ts#L19) |

- meals[], usedFoodItemIds[] và usedFoods[] là dữ liệu nhúng, không phải collection riêng.
- MealPlan ↔ Recipe và MealPlan ↔ FoodItem là N–N ở cấp collection qua các phần tử trong mảng.
- nutrition_reports tổng hợp theo user/kho/ngày; không có mealPlanId để nối trực tiếp.

### 07 Danh sách mua sắm

| Trường nguồn | Đích | Required | Bội số | Nguồn model |
|---|---|---|---|---|
| `shopping_lists.userId` | `users._id` | Không | 1 → 0..N | [shoppingList.model.ts:28](../../src/models/shoppingList.model.ts#L28) |
| `shopping_lists.householdId` | `households._id` | Không | 1 → 0..N | [shoppingList.model.ts:29](../../src/models/shoppingList.model.ts#L29) |
| `shopping_lists.items[].categoryId` | `food_categories._id` | Không | N–N qua mảng nhúng | [shoppingList.model.ts:9](../../src/models/shoppingList.model.ts#L9) |
| `shopping_lists.items[].addedBy` | `users._id` | Không | N–N qua mảng nhúng | [shoppingList.model.ts:19](../../src/models/shoppingList.model.ts#L19) |
| `shopping_lists.items[].purchasedBy` | `users._id` | Không | N–N qua mảng nhúng | [shoppingList.model.ts:20](../../src/models/shoppingList.model.ts#L20) |
| `shopping_lists.sharedWith[].userId` | `users._id` | Có / phần tử | N–N qua mảng nhúng | [shoppingList.model.ts:42](../../src/models/shoppingList.model.ts#L42) |

- sharedWith[].userId tạo quan hệ N–N chia sẻ; items[].addedBy và purchasedBy ghi người thao tác.
- items[].itemId không có ref và chưa có bằng chứng trỏ tới food_items: không thêm đường nối.
- createdFrom.refId là ID đa hình dự kiến; chưa có ref/refPath hoặc logic resolve đích.

### 08 Gói đăng ký và thanh toán

| Trường nguồn | Đích | Required | Bội số | Nguồn model |
|---|---|---|---|---|
| `subscriptions.userId` | `users._id` | Có | 1 → 0..N | [subscription.model.ts:7](../../src/models/subscription.model.ts#L7) |
| `subscriptions.householdId` | `households._id` | Theo điều kiện | 1 → 0..N | [subscription.model.ts:9](../../src/models/subscription.model.ts#L9) |
| `subscriptions.planId` | `subscription_plans._id` | Có | 1 → 0..N | [subscription.model.ts:14](../../src/models/subscription.model.ts#L14) |
| `payment_transactions.userId` | `users._id` | Có | 1 → 0..N | [paymentTransaction.model.ts:7](../../src/models/paymentTransaction.model.ts#L7) |
| `payment_transactions.planId` | `subscription_plans._id` | Có | 1 → 0..N | [paymentTransaction.model.ts:8](../../src/models/paymentTransaction.model.ts#L8) |
| `payment_transactions.subscriptionId` | `subscriptions._id` | Theo điều kiện | 1 → 0..N | [paymentTransaction.model.ts:9](../../src/models/paymentTransaction.model.ts#L9) |
| `payment_transactions.householdId` | `households._id` | Theo điều kiện | 1 → 0..N | [paymentTransaction.model.ts:10](../../src/models/paymentTransaction.model.ts#L10) |

- subscriptions.householdId bắt buộc khi scope=HOUSEHOLD; scope=USER không được có householdId.
- payment_transactions: householdId bắt buộc với PAYOS; subscriptionId bắt buộc với non-PAYOS hoặc SUCCESS.
- Một subscription có nhiều transaction. Unique PAYOS PENDING/household không làm toàn bộ quan hệ thành 1–1.

### 09 Thông báo, hỗ trợ và nhật ký

| Trường nguồn | Đích | Required | Bội số | Nguồn model |
|---|---|---|---|---|
| `notifications.userId` | `users._id` | Có | 1 → 0..N | [notification.model.ts:7](../../src/models/notification.model.ts#L7) |
| `notifications.householdId` | `households._id` | Không | 1 → 0..N | [notification.model.ts:8](../../src/models/notification.model.ts#L8) |
| `notifications.foodItemId` | `food_items._id` | Không | 1 → 0..N | [notification.model.ts:9](../../src/models/notification.model.ts#L9) |
| `support_tickets.userId` | `users._id` | Có | 1 → 0..N | [supportTicket.model.ts:6](../../src/models/supportTicket.model.ts#L6) |
| `admin_audit_logs.adminId` | `users._id` | Có | 1 → 0..N | [adminAuditLog.model.ts:7](../../src/models/adminAuditLog.model.ts#L7) |

- admin_audit_logs.adminId → users là ref chính thức; targetId được diễn giải theo targetCollection.
- targetId không có đích cố định; bản ghi đích có thể đã bị xóa nên không vẽ một FK cố định.
- Các ref là metadata Mongoose; MongoDB không tự cưỡng chế khóa ngoại hoặc ON DELETE CASCADE.

## Ràng buộc và ngoại lệ cần giữ đúng

1. **Sở hữu kho:** `food_items`, `storage_locations`, `shopping_lists` dùng `ownerType` để chọn `userId` hoặc `householdId`. Không hiểu hai đường nối là bắt buộc đồng thời. `food_items.createdBy` vẫn ghi người thao tác. Service kiểm tra vị trí bảo quản thuộc đúng kho ([foodService.ts](../../src/services/foodService.ts#L300), [storageService.ts](../../src/services/storageService.ts#L75)).
2. **Thành viên gia đình:** `household_members` unique `(householdId,userId)`; partial unique `userId` khi ACTIVE; partial unique `householdId` khi ACTIVE và OWNER. Theo lịch sử có thể xem là N–N, nhưng tại một thời điểm mỗi user chỉ có tối đa một bản ghi thành viên (membership) ACTIVE. `households.ownerId` không unique ([model](../../src/models/householdMember.model.ts#L23)).
3. **Nguồn quét:** `scanResultId` và `imageSourceScanId` có thể khác nhau. Unique `(createdBy,scanResultId,scanItemKey)` chỉ chống lưu trùng một dòng, không biến scan thành 1–1 ([model](../../src/models/foodItem.model.ts#L68), [scanBatchService.ts](../../src/services/scanBatchService.ts#L129)). `aiPredictionId` hiện có ref nhưng chưa thấy luồng ghi trường này.
4. **Recipe và video:** code tạo một cặp rồi gán ID hai chiều, nhưng không có unique trên `recipes.videoSourceId` hay `video_recipe_sources.recipeId`; hai ref không tự đảm bảo cùng cặp hoặc 1–1 ([mealPlanService.ts](../../src/services/mealPlanService.ts#L2133)).
5. **Thực đơn:** unique một phần `(userId,inventoryContextKey,planDateKey)`; không làm user–meal_plan thành 1–1. `usedFoods[].foodItemId` lưu thực phẩm kèm lượng dùng; `usedFoodItemIds[]` là danh sách ID tương ứng, không phải một nghiệp vụ tiêu thụ thứ hai ([model](../../src/models/mealPlan.model.ts#L73), [service](../../src/services/mealPlanService.ts#L324)).
6. **Thanh toán:** `subscriptions.householdId` required khi scope HOUSEHOLD và bị cấm khi USER. `payment_transactions.householdId` required với PAYOS; `subscriptionId` required nếu gateway khác PAYOS hoặc status SUCCESS. PAYOS PENDING có thể chưa có subscription. Các `FAMILY_TRIAL_INDEXES` là descriptor triển khai riêng, không khẳng định index này đã tồn tại trong database ([subscription.model.ts](../../src/models/subscription.model.ts#L35), [paymentTransaction.model.ts](../../src/models/paymentTransaction.model.ts#L7)).

## Liên kết logic / dữ liệu nhúng — không tự thêm FK

| Trường hoặc cặp dữ liệu | Cách hiểu |
|---|---|
| `otps.email → users.email` | Nét đứt; ghép theo email, không có userId/ref. OTP có TTL 300 giây. |
| `household_invitations.inviteEmail → users.email` | Nét đứt; email người nhận. `invitedBy` là ID người gửi, là quan hệ riêng. Có unique email với lời mời PENDING. |
| `ai_generated_data.generatedContent.recipeId → recipes._id` | Nét đứt; ID ghi trong Mixed khi trích xuất video. |
| `ai_generated_data.generatedContent.videoSourceId → video_recipe_sources._id` | Nét đứt; ID ghi trong Mixed khi trích xuất video. |
| `admin_audit_logs.(targetCollection,targetId)` | Đa hình theo collection được chỉ định; không nối targetId cố định vào một bảng. Đích có thể đã bị xóa. |
| `shopping_lists.createdFrom.refId` | Có type MEAL_PLAN/VIDEO_RECIPE/MANUAL nhưng chưa có ref/refPath hoặc logic resolve đích; chưa vẽ như liên kết chắc chắn. |
| `shopping_lists.items[].itemId` | ObjectId không ref. Update/delete tìm `_id` của subdocument; không đủ cơ sở nối itemId với food_items. |
| `food_items ↔ nutrition_facts` | Tra theo foodName/aliases/category; lưu nutritionSnapshot. Không có nutritionFactId được lưu trong food_items. |
| `storage_locations ↔ storage_rules` | Ghép storageType cùng category của món; không có storageRuleId hoặc storageLocationId giữa hai collection này. |
| `nutrition_reports ↔ meal_plans` | Tổng hợp theo user/kho/ngày; không có ref tới meal plan. dailySummary là mảng nhúng. |
| `recipes ↔ households / food_items` | Không có householdId trên recipes hay foodItemId trong ingredients; không thêm FK trực tiếp. |
| planCode, role, scope, ownerType, storageType | Mã/enum hoặc snapshot; không tự tạo bảng hay đường FK. productId/paymentLinkId/orderCode là ID ngoài hệ thống. |

Bằng chứng liên kết logic: [authService.ts](../../src/services/authService.ts#L55), [householdService.ts](../../src/services/householdService.ts#L262), [mealPlanService.ts](../../src/services/mealPlanService.ts#L2165), [adminDataService.ts](../../src/services/adminDataService.ts#L17).

`scan_results.rawResult` là Mixed và có thể lưu các ID snapshot sau; tài liệu ghi nhận riêng để không lặp đường trong diagram:

| Đường dẫn snapshot | Collection đích logic |
|---|---|
| `rawResult.inventoryContext.householdId` | households |
| `rawResult.categoryId`, `rawResult.candidates[].categoryId` | food_categories |
| `rawResult.foods[].categoryId`, `rawResult.foods[].candidates[].categoryId` | food_categories |
| `rawResult.storageSuggestion.storageLocationId`, `rawResult.foods[].storageSuggestion.storageLocationId` | storage_locations |

Nguồn snapshot: [scanRecognitionService.ts](../../src/services/scanRecognitionService.ts#L557), [aiController.ts](../../src/controllers/aiController.ts#L94). `storageGuide` chỉ chứa hướng dẫn, không có storageRuleId. Không suy ra quan hệ từ dataType của ai_generated_data.

## Kiểm tra artifact

- Đọc runtime schema bằng cách import riêng các file model; không gọi connectDatabase, không đọc .env, không truy vấn database.
- Đối chiếu tự động: đủ 26 collection; đủ 67 ref, mỗi ref xuất hiện đúng một lần trên các trang; bốn liên kết logic được phân biệt bằng nét đứt.
- XML draw.io và SVG được kiểm tra cú pháp; các cạnh có đầu mút hợp lệ. File chỉ là tài liệu, không thay đổi schema hoặc dữ liệu ứng dụng.
