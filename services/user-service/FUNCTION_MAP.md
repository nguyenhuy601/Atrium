# Tra cứu chức năng user-service

Quản lý hồ sơ người dùng, danh bạ, avatar, thông tin năng lực và CV.

Các đường dẫn mã nguồn tính từ thư mục của service. Mỗi liên kết đến tên hàm mở đúng vị trí định nghĩa.

Tra cứu [chức năng của từng tệp](#tra-cứu-theo-từng-tệp) theo thư mục và tên tệp.

## Chức năng và mã xử lý

| Chức năng | Thư mục | Tệp và hàm xử lý chính |
| --- | --- | --- |
| Hồ sơ, danh bạ và trạng thái | `src/controllers/`, `src/services/`, `src/models/` | [`user.controller.js`](src/controllers/user.controller.js) · [`createUserProfile`](src/controllers/user.controller.js#L266), [`getUserProfileById`](src/controllers/user.controller.js#L319), [`getUserProfileByUsername`](src/controllers/user.controller.js#L395)<br>[`user.service.js`](src/services/user.service.js) · [`reclaimProfileByEmail`](src/services/user.service.js#L41), [`ensureUserProfile`](src/services/user.service.js#L83), [`createUserProfile`](src/services/user.service.js#L120)<br>[`UserProfile.js`](src/models/UserProfile.js) |
| Avatar và lưu trữ tệp | `src/middleware/`, `src/utils/` | [`upload.js`](src/middleware/upload.js) · [`resolveExtension`](src/middleware/upload.js#L32)<br>[`avatarStoragePath.js`](src/utils/avatarStoragePath.js) · [`buildAvatarKey`](src/utils/avatarStoragePath.js#L23), [`isLegacyUploadsPath`](src/utils/avatarStoragePath.js#L37), [`isMinioAvatarKey`](src/utils/avatarStoragePath.js#L43)<br>[`objectStorage.js`](src/utils/objectStorage.js) · [`isEnabled`](src/utils/objectStorage.js#L12), [`getBucket`](src/utils/objectStorage.js#L21), [`putObject`](src/utils/objectStorage.js#L52) |
| Hồ sơ năng lực và danh mục năng lực | `src/services/`, `src/constants/` | [`capabilityProfile.service.js`](src/services/capabilityProfile.service.js) · [`emptyCapability`](src/services/capabilityProfile.service.js#L27), [`cloneCapability`](src/services/capabilityProfile.service.js#L247), [`cloneProjectExperiences`](src/services/capabilityProfile.service.js#L191)<br>[`capabilityCatalog.js`](src/constants/capabilityCatalog.js) |
| Tải lên và đọc CV | `src/middleware/`, `src/services/` | [`cvUpload.js`](src/middleware/cvUpload.js)<br>[`cvParse.service.js`](src/services/cvParse.service.js) · [`extractPdfText`](src/services/cvParse.service.js#L17), [`inferYearsExperience`](src/services/cvParse.service.js#L24), [`inferPositionCode`](src/services/cvParse.service.js#L42) |

## HTTP

Ghép tiền tố mount với đường dẫn trong bảng để có URL tại service. Đường dẫn `/` giữ nguyên tiền tố. Cột cuối dẫn tới một số hàm xử lý được gọi trực tiếp từ handler.

### `src/app.js`

Tiền tố mount `/`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [GET `/health`](src/app.js#L37) | [callback tại dòng 37](src/app.js#L37) | — |
| [GET `/health/crypto`](src/app.js#L41) | [callback tại dòng 41](src/app.js#L41) | — |

### `src/routes/user.routes.js`

Tiền tố mount `/api/users`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [PATCH `/internal/status`](src/routes/user.routes.js#L12) | [`patchInternalStatus`](src/controllers/user.controller.js#L647) | [`updateStatus`](src/services/user.service.js#L769), [`toPlainId`](src/utils/userInputSafety.js#L8), [`toStatusPayload`](src/controllers/user.controller.js#L52) |
| [PATCH `/internal/email`](src/routes/user.routes.js#L17) | [`patchInternalEmail`](src/controllers/user.controller.js#L682) | [`updateUserEmailInternal`](src/services/user.service.js#L854), [`safeProfilePayload`](src/controllers/user.controller.js#L83) |
| [POST `/internal/presence/batch`](src/routes/user.routes.js#L23) | [`internalPresenceBatch`](src/controllers/user.controller.js#L600) | — |
| [GET `/internal/profile/:userId`](src/routes/user.routes.js#L30) | [`getUserProfileById`](src/controllers/user.controller.js#L319) | [`getUserProfileById`](src/services/user.service.js#L202), [`isObjectIdString`](src/utils/userInputSafety.js#L3), [`resolveProfileViewMode`](src/utils/profileAccessMode.js#L28), [`fetchAuthSummaryByUserId`](src/clients/authSummary.client.js#L39), [`withAuthEmailFallback`](src/utils/withAuthEmailFallback.js#L13) |
| [GET `/internal/phone/:phone`](src/routes/user.routes.js#L35) | [`getUserProfileByPhone`](src/controllers/user.controller.js#L434) | [`getUserProfileByPhone`](src/services/user.service.js#L835), [`assertUserActionAllowed`](src/utils/userWriteLimit.js#L40), [`isInternalLookup`](src/controllers/user.controller.js#L71), [`actorUserId`](src/controllers/user.controller.js#L67), [`shapeForRequest`](src/controllers/user.controller.js#L111) |
| [GET `/internal/search`](src/routes/user.routes.js#L41) | [`searchUsers`](src/controllers/user.controller.js#L704) | [`searchUsers`](src/services/user.service.js#L799), [`assertUserActionAllowed`](src/utils/userWriteLimit.js#L40), [`readPagination`](src/utils/userInputSafety.js#L26), [`isInternalLookup`](src/controllers/user.controller.js#L71), [`actorUserId`](src/controllers/user.controller.js#L67) |
| [POST `/internal/bootstrap`](src/routes/user.routes.js#L48) | [`createUserProfile`](src/controllers/user.controller.js#L266) | [`getUserProfileById`](src/services/user.service.js#L202), [`ensureUserProfile`](src/services/user.service.js#L83), [`toPlainId`](src/utils/userInputSafety.js#L8), [`safeProfilePayload`](src/controllers/user.controller.js#L83) |
| [POST `/internal/phones/taken`](src/routes/user.routes.js#L54) | [`internalFindTakenPhones`](src/controllers/user.controller.js#L1038) | [`findTakenPhones`](src/services/user.service.js#L450) |
| [POST `/internal/profile/:userId/bulk-fields`](src/routes/user.routes.js#L60) | [`internalBulkImportProfileFields`](src/controllers/user.controller.js#L1059) | [`internalBulkImportProfileFields`](src/services/user.service.js#L561), [`safeProfilePayload`](src/controllers/user.controller.js#L83) |
| [POST `/internal/profile/:userId/deactivate`](src/routes/user.routes.js#L66) | [`internalDeactivateProfile`](src/controllers/user.controller.js#L1081) | [`deleteUserProfile`](src/services/user.service.js#L889), [`safeProfilePayload`](src/controllers/user.controller.js#L83) |
| [POST `/internal/profiles/batch`](src/routes/user.routes.js#L72) | [`internalProfilesBatch`](src/controllers/user.controller.js#L887) | [`getUserProfileById`](src/services/user.service.js#L202), [`fetchAuthSummaryByUserIds`](src/clients/authSummary.client.js#L10), [`safeProfilePayload`](src/controllers/user.controller.js#L83), [`enrichPayloadEmailFromAuth`](src/controllers/user.controller.js#L170) |
| [GET `/me`](src/routes/user.routes.js#L83) | [`getCurrentUser`](src/controllers/user.controller.js#L476) | [`updateStatus`](src/services/user.service.js#L769), [`getUserProfileById`](src/services/user.service.js#L202), [`withAuthEmailFallback`](src/utils/withAuthEmailFallback.js#L13), [`actorUserId`](src/controllers/user.controller.js#L67), [`ensureSelfUserProfile`](src/controllers/user.controller.js#L239) |
| [PATCH `/me/status`](src/routes/user.routes.js#L86) | [`updateStatus`](src/controllers/user.controller.js#L561) | [`updateStatus`](src/services/user.service.js#L769), [`actorUserId`](src/controllers/user.controller.js#L67), [`toStatusPayload`](src/controllers/user.controller.js#L52) |
| [PATCH `/me`](src/routes/user.routes.js#L89) | [`updateUserProfile`](src/controllers/user.controller.js#L526) | [`updateUserProfile`](src/services/user.service.js#L264), [`assertUserActionAllowed`](src/utils/userWriteLimit.js#L40), [`actorUserId`](src/controllers/user.controller.js#L67), [`shapeProfilePayload`](src/controllers/user.controller.js#L97), [`logUserFailure`](src/controllers/user.controller.js#L75) |
| [POST `/avatar`](src/routes/user.routes.js#L109) | [`uploadAvatar`](src/controllers/user.controller.js#L797) | [`getUserProfileById`](src/services/user.service.js#L202), [`setAvatarInternal`](src/services/user.service.js#L392), [`isEnabled`](src/utils/objectStorage.js#L12), [`sniffImageType`](src/utils/imageSniff.js#L31), [`buildAvatarKey`](src/utils/avatarStoragePath.js#L23) |
| [POST `/me/capability/cv`](src/routes/user.routes.js#L118) | [`uploadCapabilityCv`](src/controllers/user.controller.js#L858) | [`uploadCapabilityCv`](src/services/user.service.js#L921), [`actorUserId`](src/controllers/user.controller.js#L67), [`shapeProfilePayload`](src/controllers/user.controller.js#L97) |
| [GET `/search`](src/routes/user.routes.js#L128) | [`searchUsers`](src/controllers/user.controller.js#L704) | [`searchUsers`](src/services/user.service.js#L799), [`assertUserActionAllowed`](src/utils/userWriteLimit.js#L40), [`readPagination`](src/utils/userInputSafety.js#L26), [`isInternalLookup`](src/controllers/user.controller.js#L71), [`actorUserId`](src/controllers/user.controller.js#L67) |
| [GET `/phone/:phone`](src/routes/user.routes.js#L131) | [`getUserProfileByPhone`](src/controllers/user.controller.js#L434) | [`getUserProfileByPhone`](src/services/user.service.js#L835), [`assertUserActionAllowed`](src/utils/userWriteLimit.js#L40), [`isInternalLookup`](src/controllers/user.controller.js#L71), [`actorUserId`](src/controllers/user.controller.js#L67), [`shapeForRequest`](src/controllers/user.controller.js#L111) |
| [GET `/username/:username`](src/routes/user.routes.js#L134) | [`getUserProfileByUsername`](src/controllers/user.controller.js#L395) | [`getUserProfileByUsername`](src/services/user.service.js#L251), [`assertUserActionAllowed`](src/utils/userWriteLimit.js#L40), [`isInternalLookup`](src/controllers/user.controller.js#L71), [`actorUserId`](src/controllers/user.controller.js#L67), [`shapeForRequest`](src/controllers/user.controller.js#L111) |
| [GET `/:userId/avatar`](src/routes/user.routes.js#L137) | [`getUserAvatar`](src/controllers/user.controller.js#L743) | [`getUserProfileById`](src/services/user.service.js#L202), [`isObjectIdString`](src/utils/userInputSafety.js#L3), [`isLegacyUploadsPath`](src/utils/avatarStoragePath.js#L37), [`legacyDiskFileName`](src/utils/avatarStoragePath.js#L69), [`isOwnAvatarKey`](src/utils/avatarStoragePath.js#L53) |
| [GET `/:userId`](src/routes/user.routes.js#L140) | [`getUserProfileById`](src/controllers/user.controller.js#L319) | [`getUserProfileById`](src/services/user.service.js#L202), [`isObjectIdString`](src/utils/userInputSafety.js#L3), [`resolveProfileViewMode`](src/utils/profileAccessMode.js#L28), [`fetchAuthSummaryByUserId`](src/clients/authSummary.client.js#L39), [`withAuthEmailFallback`](src/utils/withAuthEmailFallback.js#L13) |
| [PATCH `/:userId`](src/routes/user.routes.js#L145) | [`patchUserById`](src/controllers/user.controller.js#L921) | [`assertHrOnlyCapabilityReview`](src/services/capabilityProfile.service.js#L721), [`updateUserProfile`](src/services/user.service.js#L264), [`isObjectIdString`](src/utils/userInputSafety.js#L3), [`resolveProfilePatchMode`](src/utils/profileAccessMode.js#L38), [`readStoredSystemAdminState`](src/clients/storedSystemRole.client.js#L10) |
| [PUT `/:userId`](src/routes/user.routes.js#L152) | [`updateUserProfile`](src/controllers/user.controller.js#L526) | [`updateUserProfile`](src/services/user.service.js#L264), [`assertUserActionAllowed`](src/utils/userWriteLimit.js#L40), [`actorUserId`](src/controllers/user.controller.js#L67), [`shapeProfilePayload`](src/controllers/user.controller.js#L97), [`logUserFailure`](src/controllers/user.controller.js#L75) |
| [DELETE `/:userId`](src/routes/user.routes.js#L155) | [`deleteUserProfile`](src/controllers/user.controller.js#L1000) | [`deleteUserProfile`](src/services/user.service.js#L889), [`actorUserId`](src/controllers/user.controller.js#L67), [`toStatusPayload`](src/controllers/user.controller.js#L52) |

## Tra cứu theo từng tệp

Mỗi dòng mô tả một tệp được theo dõi trong Git. Đường dẫn tính từ thư mục của thành phần. Cột cuối dẫn đến các hàm, khai báo hoặc điểm vào tiêu biểu trong tệp.

### Thư mục

- [`./`](#tep-goc)
- [`src/`](#tep-src)
- [`src/clients/`](#tep-src-clients)
- [`src/config/`](#tep-src-config)
- [`src/constants/`](#tep-src-constants)
- [`src/controllers/`](#tep-src-controllers)
- [`src/middleware/`](#tep-src-middleware)
- [`src/middlewares/`](#tep-src-middlewares)
- [`src/models/`](#tep-src-models)
- [`src/routes/`](#tep-src-routes)
- [`src/services/`](#tep-src-services)
- [`src/utils/`](#tep-src-utils)
- [`uploads/`](#tep-uploads)

<a id="tep-goc"></a>

### Tệp ở thư mục gốc

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`.dockerignore`](.dockerignore) | Khai báo tệp và thư mục được loại khỏi Docker build context. | — |
| [`Dockerfile`](Dockerfile) | Định nghĩa image và các bước build hoặc khởi chạy thành phần khi đóng gói bằng Docker. | — |
| [`Dockerfile.dockerignore`](Dockerfile.dockerignore) | Khai báo tệp và thư mục được loại khỏi Docker build context. | — |
| [`package-lock.json`](package-lock.json) | Khóa phiên bản dependency npm và cây dependency để tái lập cài đặt. | — |
| [`package.json`](package.json) | Khai báo metadata, dependency npm và các lệnh `start`, `dev`, `test`, `postinstall`. | — |

<a id="tep-src"></a>

### `src/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`app.js`](src/app.js) | Tạo ứng dụng Express, gắn các endpoint người dùng và lớp phục vụ tệp avatar có kiểm tra truy cập. | [`GET /health`](src/app.js#L37), [`GET /health/crypto`](src/app.js#L41) |
| [`server.js`](src/server.js) | Khởi động HTTP server của user-service và kết nối cơ sở dữ liệu. | [`PORT`](src/server.js#L6) |

<a id="tep-src-clients"></a>

### `src/clients/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`authSummary.client.js`](src/clients/authSummary.client.js) | Lấy `auth summary by user ids`. | [`fetchAuthSummaryByUserIds`](src/clients/authSummary.client.js#L10), [`fetchAuthSummaryByUserId`](src/clients/authSummary.client.js#L39) |
| [`orgMembership.client.js`](src/clients/orgMembership.client.js) | Xác định `company admin level` và kiểm tra `active org member`. | [`resolveCompanyAdminLevel`](src/clients/orgMembership.client.js#L9), [`isActiveOrgMember`](src/clients/orgMembership.client.js#L42) |
| [`storedSystemRole.client.js`](src/clients/storedSystemRole.client.js) | Đọc `stored system admin state`. | [`readStoredSystemAdminState`](src/clients/storedSystemRole.client.js#L10) |

<a id="tep-src-config"></a>

### `src/config/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`uploadsPath.js`](src/config/uploadsPath.js) | Khai báo cấu hình cho `uploads path`. | [`uploadsDir`](src/config/uploadsPath.js#L4) |

<a id="tep-src-constants"></a>

### `src/constants/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`capabilityCatalog.js`](src/constants/capabilityCatalog.js) | Khai báo hằng số và giá trị dùng chung cho `capability catalog`. Chuẩn hóa `skill name` và kiểm tra `position code`. | [`normalizeSkillName`](src/constants/capabilityCatalog.js#L150), [`normalizeBusinessDomainName`](src/constants/capabilityCatalog.js#L187), [`isPositionCode`](src/constants/capabilityCatalog.js#L159), [`isPrimaryDomain`](src/constants/capabilityCatalog.js#L163), [`isAvailability`](src/constants/capabilityCatalog.js#L167), [`isVerificationStatus`](src/constants/capabilityCatalog.js#L171), [`isSeniorityBand`](src/constants/capabilityCatalog.js#L196), +3 mục trong tệp |

<a id="tep-src-controllers"></a>

### `src/controllers/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`user.controller.js`](src/controllers/user.controller.js) | Nhận request hồ sơ, danh bạ, trạng thái, avatar, năng lực và CV. | [`createUserProfile`](src/controllers/user.controller.js#L266), [`getUserProfileById`](src/controllers/user.controller.js#L319), [`getUserProfileByUsername`](src/controllers/user.controller.js#L395), [`getUserProfileByPhone`](src/controllers/user.controller.js#L434), [`getCurrentUser`](src/controllers/user.controller.js#L476), [`updateUserProfile`](src/controllers/user.controller.js#L526), [`updateStatus`](src/controllers/user.controller.js#L561), +13 mục trong tệp |

<a id="tep-src-middleware"></a>

### `src/middleware/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`auth.js`](src/middleware/auth.js) | Cung cấp hàm hỗ trợ cho `auth` qua `protect`. | [`protect`](src/middleware/auth.js#L7) |
| [`cvUpload.js`](src/middleware/cvUpload.js) | Cung cấp hàm hỗ trợ cho `cv upload` qua `fileFilter`. | [`fileFilter`](src/middleware/cvUpload.js#L24) |
| [`errorHandler.js`](src/middleware/errorHandler.js) | Khai báo dữ liệu cho `error handler`. | — |
| [`upload.js`](src/middleware/upload.js) | Xác định `extension`. | [`resolveExtension`](src/middleware/upload.js#L32) |

<a id="tep-src-middlewares"></a>

### `src/middlewares/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`companyAdminAuth.js`](src/middlewares/companyAdminAuth.js) | Gắn `company admin if present` và đọc `organization id`. | [`companyAdminAuth`](src/middlewares/companyAdminAuth.js#L63), [`attachCompanyAdminIfPresent`](src/middlewares/companyAdminAuth.js#L44), [`readOrganizationId`](src/middlewares/companyAdminAuth.js#L5) |
| [`internalServiceAuth.js`](src/middlewares/internalServiceAuth.js) | Cung cấp hàm hỗ trợ cho `internal service auth` qua `internalServiceAuth`. | [`internalServiceAuth`](src/middlewares/internalServiceAuth.js#L5) |
| [`userContext.js`](src/middlewares/userContext.js) | Cung cấp hàm hỗ trợ cho `user context` qua `userContext`. | [`userContext`](src/middlewares/userContext.js#L9) |

<a id="tep-src-models"></a>

### `src/models/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`UserProfile.js`](src/models/UserProfile.js) | Định nghĩa model Mongoose `UserProfile` với các trường như `userId`, `employeeCode`, `username`, `email`, `emailBlindIndex`, `displayName`. | [`UserProfile`](src/models/UserProfile.js#L319) |

<a id="tep-src-routes"></a>

### `src/routes/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`user.routes.js`](src/routes/user.routes.js) | Đăng ký 24 route HTTP cho `user`, gồm `PATCH /internal/status`, `PATCH /internal/email`, `POST /internal/presence/batch`, `GET /internal/profile/:userId`. Chuyển xử lý tới các handler như `patchInternalStatus`, `patchInternalEmail`, `internalPresenceBatch`. | [`PATCH /internal/status`](src/routes/user.routes.js#L12), [`PATCH /internal/email`](src/routes/user.routes.js#L17), [`POST /internal/presence/batch`](src/routes/user.routes.js#L23), [`GET /internal/profile/:userId`](src/routes/user.routes.js#L30), [`GET /internal/phone/:phone`](src/routes/user.routes.js#L35), [`GET /internal/search`](src/routes/user.routes.js#L41), [`POST /internal/bootstrap`](src/routes/user.routes.js#L48), +17 mục trong tệp |

<a id="tep-src-services"></a>

### `src/services/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`capabilityProfile.service.js`](src/services/capabilityProfile.service.js) | Đọc và cập nhật dữ liệu năng lực trong hồ sơ người dùng, áp dụng danh mục năng lực. | [`emptyCapability`](src/services/capabilityProfile.service.js#L27), [`cloneCapability`](src/services/capabilityProfile.service.js#L247), [`cloneProjectExperiences`](src/services/capabilityProfile.service.js#L191), [`mergeClosedBoardExperience`](src/services/capabilityProfile.service.js#L89), [`lockProjectExperienceStatuses`](src/services/capabilityProfile.service.js#L65), [`sanitizeCapabilityFields`](src/services/capabilityProfile.service.js#L271), [`requireSubmitMinimum`](src/services/capabilityProfile.service.js#L431), +10 mục trong tệp |
| [`cvParse.service.js`](src/services/cvParse.service.js) | Đọc nội dung CV và trích thông tin để phục vụ cập nhật hồ sơ. | [`extractPdfText`](src/services/cvParse.service.js#L17), [`inferYearsExperience`](src/services/cvParse.service.js#L24), [`inferPositionCode`](src/services/cvParse.service.js#L42), [`inferPrimaryDomain`](src/services/cvParse.service.js#L55), [`extractSkillsFromText`](src/services/cvParse.service.js#L69), [`extractProjectExperiencesFromText`](src/services/cvParse.service.js#L116), [`mapTextToCapabilityFields`](src/services/cvParse.service.js#L201), +1 mục trong tệp |
| [`user.service.js`](src/services/user.service.js) | Đọc, tìm kiếm và cập nhật hồ sơ người dùng, trạng thái, avatar và dữ liệu phục vụ danh bạ. | [`reclaimProfileByEmail`](src/services/user.service.js#L41), [`ensureUserProfile`](src/services/user.service.js#L83), [`createUserProfile`](src/services/user.service.js#L120), [`getUserProfileById`](src/services/user.service.js#L202), [`getUserProfileByUsername`](src/services/user.service.js#L251), [`updateUserProfile`](src/services/user.service.js#L264), [`setAvatarInternal`](src/services/user.service.js#L392), +11 mục trong tệp |

<a id="tep-src-utils"></a>

### `src/utils/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`avatarStoragePath.js`](src/utils/avatarStoragePath.js) | Tạo `avatar key` và kiểm tra `legacy uploads path`. | [`buildAvatarKey`](src/utils/avatarStoragePath.js#L23), [`isLegacyUploadsPath`](src/utils/avatarStoragePath.js#L37), [`isMinioAvatarKey`](src/utils/avatarStoragePath.js#L43), [`isOwnAvatarKey`](src/utils/avatarStoragePath.js#L53), [`contentTypeFromAvatarPath`](src/utils/avatarStoragePath.js#L63), [`legacyDiskFileName`](src/utils/avatarStoragePath.js#L69) |
| [`imageSniff.js`](src/utils/imageSniff.js) | Cung cấp hàm hỗ trợ cho `image sniff` qua `sniffImageType`. | [`sniffImageType`](src/utils/imageSniff.js#L31) |
| [`jobTitleProfile.js`](src/utils/jobTitleProfile.js) | Gộp yêu cầu trùng `job title` và chuẩn hóa `job title for save`. | [`coalesceJobTitle`](src/utils/jobTitleProfile.js#L6), [`normalizeJobTitleForSave`](src/utils/jobTitleProfile.js#L14) |
| [`objectStorage.js`](src/utils/objectStorage.js) | Kiểm tra `enabled`, lấy `bucket`, ghi `object`, xóa `object`. | [`isEnabled`](src/utils/objectStorage.js#L12), [`getBucket`](src/utils/objectStorage.js#L21), [`putObject`](src/utils/objectStorage.js#L52), [`getObjectStream`](src/utils/objectStorage.js#L65), [`deleteObject`](src/utils/objectStorage.js#L76), [`objectExists`](src/utils/objectStorage.js#L93) |
| [`profileAccessMode.js`](src/utils/profileAccessMode.js) | Kiểm tra `same user`, xác định `profile view mode`, áp dụng `profile response shape`. | [`isSameUser`](src/utils/profileAccessMode.js#L18), [`resolveProfileViewMode`](src/utils/profileAccessMode.js#L28), [`resolveProfilePatchMode`](src/utils/profileAccessMode.js#L38), [`applyProfileResponseShape`](src/utils/profileAccessMode.js#L49) |
| [`profileIndexes.js`](src/utils/profileIndexes.js) | Đảm bảo có `profile indexes`. | [`ensureProfileIndexes`](src/utils/profileIndexes.js#L8) |
| [`profilePii.js`](src/utils/profilePii.js) | Đọc `pii from profile` và ghi `pii patch`. | [`readPiiFromProfile`](src/utils/profilePii.js#L32), [`writePiiPatch`](src/utils/profilePii.js#L73), [`writeEmailPatch`](src/utils/profilePii.js#L42), [`maybeMigrateProfileEmail`](src/utils/profilePii.js#L46), [`maybeMigrateProfilePii`](src/utils/profilePii.js#L56) |
| [`searchQuerySafe.js`](src/utils/searchQuerySafe.js) | Làm sạch `search query`. | [`sanitizeSearchQuery`](src/utils/searchQuerySafe.js#L4) |
| [`storedSystemAdmin.js`](src/utils/storedSystemAdmin.js) | Đánh giá `stored system admin`. | [`evaluateStoredSystemAdmin`](src/utils/storedSystemAdmin.js#L4) |
| [`userErrorMap.js`](src/utils/userErrorMap.js) | Kiểm tra `safe error code`. | [`toUserError`](src/utils/userErrorMap.js#L53), [`isSafeErrorCode`](src/utils/userErrorMap.js#L6) |
| [`userInputSafety.js`](src/utils/userInputSafety.js) | Kiểm tra `object id string` và đọc `pagination`. | [`isObjectIdString`](src/utils/userInputSafety.js#L3), [`toPlainId`](src/utils/userInputSafety.js#L8), [`readPagination`](src/utils/userInputSafety.js#L26), [`maskEmailForLog`](src/utils/userInputSafety.js#L35) |
| [`userWriteLimit.js`](src/utils/userWriteLimit.js) | Kiểm tra điều kiện của `user action allowed` và tạo `user rate limit error`. | [`assertUserActionAllowed`](src/utils/userWriteLimit.js#L40), [`createUserRateLimitError`](src/utils/userWriteLimit.js#L29) |
| [`withAuthEmailFallback.js`](src/utils/withAuthEmailFallback.js) | Cung cấp hàm hỗ trợ cho `with auth email fallback` qua `authEmailFromReq`, `withAuthEmailFallback`. | [`authEmailFromReq`](src/utils/withAuthEmailFallback.js#L1), [`withAuthEmailFallback`](src/utils/withAuthEmailFallback.js#L13) |

<a id="tep-uploads"></a>

### `uploads/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`avatar-1779435737708-582843436.jpg`](uploads/avatar-1779435737708-582843436.jpg) | Tệp ảnh avatar người dùng trong thư mục lưu tệp tải lên. | — |
| [`avatar-1779436162636-2529795.jpg`](uploads/avatar-1779436162636-2529795.jpg) | Tệp ảnh avatar người dùng trong thư mục lưu tệp tải lên. | — |
| [`avatar-1779436842537-85608423.jpg`](uploads/avatar-1779436842537-85608423.jpg) | Tệp ảnh avatar người dùng trong thư mục lưu tệp tải lên. | — |
| [`avatar-1779436909856-638158406.jpg`](uploads/avatar-1779436909856-638158406.jpg) | Tệp ảnh avatar người dùng trong thư mục lưu tệp tải lên. | — |
| [`avatar-1779437159206-942867432.jpg`](uploads/avatar-1779437159206-942867432.jpg) | Tệp ảnh avatar người dùng trong thư mục lưu tệp tải lên. | — |
