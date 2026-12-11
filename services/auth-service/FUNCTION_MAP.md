# Tra cứu chức năng auth-service

Quản lý tài khoản đăng nhập, phiên xác thực, xác minh email và thao tác quản trị tài khoản.

Các đường dẫn mã nguồn tính từ thư mục của service. Mỗi liên kết đến tên hàm mở đúng vị trí định nghĩa.

Tra cứu [chức năng của từng tệp](#tra-cứu-theo-từng-tệp) theo thư mục và tên tệp.

## Chức năng và mã xử lý

| Chức năng | Thư mục | Tệp và hàm xử lý chính |
| --- | --- | --- |
| Đăng ký, đăng nhập và hồ sơ tài khoản | `src/controllers/`, `src/services/`, `src/models/` | [`auth.controller.js`](src/controllers/auth.controller.js) · [`register`](src/controllers/auth.controller.js#L33), [`login`](src/controllers/auth.controller.js#L150)<br>[`auth.service.js`](src/services/auth.service.js) · [`register`](src/services/auth.service.js#L205), [`login`](src/services/auth.service.js#L365)<br>[`UserAuth.js`](src/models/UserAuth.js) |
| Refresh token, đăng xuất và phiên | `src/services/`, `src/utils/` | [`auth.service.js`](src/services/auth.service.js) · [`refreshToken`](src/services/auth.service.js#L457), [`logout`](src/services/auth.service.js#L506)<br>[`refreshCookie.js`](src/utils/refreshCookie.js) · [`setRefreshCookie`](src/utils/refreshCookie.js#L131), [`clearRefreshCookie`](src/utils/refreshCookie.js#L163)<br>[`tokenVersion.js`](src/utils/tokenVersion.js) · [`bumpTokenVersion`](src/utils/tokenVersion.js#L3), [`accessTokenPayload`](src/utils/tokenVersion.js#L13) |
| Xác minh email, quên và đặt lại mật khẩu | `src/services/`, `src/utils/` | [`auth.service.js`](src/services/auth.service.js) · [`verifyEmail`](src/services/auth.service.js#L914), [`forgotPassword`](src/services/auth.service.js#L574), [`resetPassword`](src/services/auth.service.js#L716)<br>[`email.js`](src/utils/email.js) · [`sendVerificationEmail`](src/utils/email.js#L67), [`sendPasswordResetEmail`](src/utils/email.js#L195), [`sendEmailChangeVerificationEmail`](src/utils/email.js#L288)<br>[`oneTimeToken.js`](src/utils/oneTimeToken.js) · [`hashOneTimeToken`](src/utils/oneTimeToken.js#L5), [`oneTimeTokenQuery`](src/utils/oneTimeToken.js#L10), [`readTokenInput`](src/utils/oneTimeToken.js#L15) |
| Quản trị tài khoản công ty | `src/controllers/`, `src/services/`, `src/middleware/` | [`adminUser.controller.js`](src/controllers/adminUser.controller.js) · [`getSummary`](src/controllers/adminUser.controller.js#L9), [`lockUser`](src/controllers/adminUser.controller.js#L27), [`forcePasswordChange`](src/controllers/adminUser.controller.js#L46)<br>[`adminUser.service.js`](src/services/adminUser.service.js) · [`recordLoginEvent`](src/services/adminUser.service.js#L43), [`getAuthSummary`](src/services/adminUser.service.js#L90), [`getAuthSummaryBatch`](src/services/adminUser.service.js#L97)<br>[`companyAdminAuth.js`](src/middleware/companyAdminAuth.js) · [`companyAdminAuth`](src/middleware/companyAdminAuth.js#L18), [`readOrganizationId`](src/middleware/companyAdminAuth.js#L5) |

## HTTP

Ghép tiền tố mount với đường dẫn trong bảng để có URL tại service. Đường dẫn `/` giữ nguyên tiền tố. Cột cuối dẫn tới một số hàm xử lý được gọi trực tiếp từ handler.

### `src/app.js`

Tiền tố mount `/`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [GET `/health`](src/app.js#L73) | [callback tại dòng 73](src/app.js#L73) | — |
| [GET `/email-status`](src/app.js#L78) | [callback tại dòng 78](src/app.js#L78) | [`isAvailable`](src/utils/email.js#L470) |

### `src/routes/auth.routes.js`

Tiền tố mount `/api/auth`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [POST `/internal/voice-room-invite`](src/routes/auth.routes.js#L76) | [`sendVoiceRoomInviteEmail`](src/controllers/auth.controller.js#L655) | [`sendVoiceRoomInviteEmail`](src/utils/email.js#L428) |
| [POST `/internal/provision`](src/routes/auth.routes.js#L82) | [`provisionUserInternal`](src/controllers/auth.controller.js#L459) | [`provisionUserByAdmin`](src/services/auth.service.js#L777) |
| [POST `/internal/deprovision`](src/routes/auth.routes.js#L89) | [`deprovisionUserInternal`](src/controllers/auth.controller.js#L489) | [`requireObjectId`](src/utils/validateInput.js#L30) |
| [POST `/internal/company-invite-email`](src/routes/auth.routes.js#L95) | [`sendCompanyInviteEmail`](src/controllers/auth.controller.js#L590) | [`isAvailable`](src/utils/email.js#L470), [`sendCompanyInviteEmail`](src/utils/email.js#L332) |
| [POST `/internal/provision-set-password-email`](src/routes/auth.routes.js#L101) | [`sendProvisionSetPasswordEmail`](src/controllers/auth.controller.js#L630) | [`sendProvisionSetPasswordEmail`](src/services/adminUser.service.js#L197), [`resolveSafeFrontendUrl`](src/utils/authInputSafety.js#L67) |
| [GET `/internal/token-version/:userId`](src/routes/auth.routes.js#L107) | [`getTokenVersionInternal`](src/controllers/auth.controller.js#L571) | [`requireObjectId`](src/utils/validateInput.js#L30) |
| [POST `/internal/users-auth-summary`](src/routes/auth.routes.js#L113) | [`internalAuthSummaryBatch`](src/controllers/adminUser.controller.js#L140) | [`getAuthSummaryBatch`](src/services/adminUser.service.js#L97) |
| [POST `/login`](src/routes/auth.routes.js#L121) | [`login`](src/controllers/auth.controller.js#L150) | [`login`](src/services/auth.service.js#L365), [`recordLoginEvent`](src/services/adminUser.service.js#L43), [`hashEmailForLoginEvent`](src/utils/securityEventLog.js#L58), [`setRefreshCookie`](src/utils/refreshCookie.js#L131), [`logSecurityEvent`](src/utils/securityEventLog.js#L20) |
| [POST `/register`](src/routes/auth.routes.js#L122) | [`register`](src/controllers/auth.controller.js#L33) | [`register`](src/services/auth.service.js#L205), [`assertRegisterObserveAllowed`](src/utils/registerObserveLimit.js#L40), [`resolveSafeFrontendUrl`](src/utils/authInputSafety.js#L67) |
| [POST `/refresh-token`](src/routes/auth.routes.js#L123) | [`refreshToken`](src/controllers/auth.controller.js#L214) | [`refreshToken`](src/services/auth.service.js#L457), [`readRefreshTokenFromReq`](src/utils/refreshCookie.js#L103), [`clearRefreshCookie`](src/utils/refreshCookie.js#L163), [`setRefreshCookie`](src/utils/refreshCookie.js#L131) |
| [POST `/forgot-password`](src/routes/auth.routes.js#L130) | [`forgotPassword`](src/controllers/auth.controller.js#L312) | [`forgotPassword`](src/services/auth.service.js#L574), [`resolveSafeFrontendUrl`](src/utils/authInputSafety.js#L67) |
| [POST `/resend-verification`](src/routes/auth.routes.js#L131) | [`resendVerification`](src/controllers/auth.controller.js#L333) | [`resendVerificationEmail`](src/services/auth.service.js#L600), [`resolveSafeFrontendUrl`](src/utils/authInputSafety.js#L67) |
| [POST `/reset-password`](src/routes/auth.routes.js#L132) | [`resetPassword`](src/controllers/auth.controller.js#L393) | [`resetPassword`](src/services/auth.service.js#L716), [`readTokenInput`](src/utils/oneTimeToken.js#L15) |
| [GET `/verify-email`](src/routes/auth.routes.js#L134) | [`verifyEmail`](src/controllers/auth.controller.js#L426) | [`verifyEmail`](src/services/auth.service.js#L914), [`readTokenInput`](src/utils/oneTimeToken.js#L15) |
| [GET `/verify-email-change`](src/routes/auth.routes.js#L135) | [`verifyEmailChange`](src/controllers/auth.controller.js#L377) | [`verifyEmailChange`](src/services/auth.service.js#L673), [`readTokenInput`](src/utils/oneTimeToken.js#L15) |
| [POST `/logout`](src/routes/auth.routes.js#L138) | [`logout`](src/controllers/auth.controller.js#L248) | [`logout`](src/services/auth.service.js#L506), [`clearRefreshCookie`](src/utils/refreshCookie.js#L163) |
| [POST `/change-password`](src/routes/auth.routes.js#L139) | [`changePassword`](src/controllers/auth.controller.js#L272) | [`changePassword`](src/services/auth.service.js#L535), [`setRefreshCookie`](src/utils/refreshCookie.js#L131) |
| [POST `/change-email/request`](src/routes/auth.routes.js#L140) | [`requestEmailChange`](src/controllers/auth.controller.js#L353) | [`requestEmailChange`](src/services/auth.service.js#L628), [`resolveSafeFrontendUrl`](src/utils/authInputSafety.js#L67) |
| [GET `/me`](src/routes/auth.routes.js#L141) | [`getMe`](src/controllers/auth.controller.js#L523) | — |
| [GET `/users/:userId/summary`](src/routes/auth.routes.js#L152) | [`getSummary`](src/controllers/adminUser.controller.js#L9) | [`getAuthSummary`](src/services/adminUser.service.js#L90), [`requireObjectId`](src/utils/validateInput.js#L30) |
| [POST `/users/:userId/lock`](src/routes/auth.routes.js#L153) | [`lockUser`](src/controllers/adminUser.controller.js#L27) | [`setUserLocked`](src/services/adminUser.service.js#L117), [`requireObjectId`](src/utils/validateInput.js#L30), [`readBooleanStrict`](src/utils/authInputSafety.js#L75) |
| [POST `/users/:userId/force-password`](src/routes/auth.routes.js#L154) | [`forcePasswordChange`](src/controllers/adminUser.controller.js#L46) | [`setMustChangePassword`](src/services/adminUser.service.js#L146), [`requireObjectId`](src/utils/validateInput.js#L30) |
| [POST `/users/:userId/reset-password`](src/routes/auth.routes.js#L160) | [`triggerPasswordReset`](src/controllers/adminUser.controller.js#L58) | [`triggerPasswordReset`](src/services/adminUser.service.js#L159), [`requireObjectId`](src/utils/validateInput.js#L30), [`resolveSafeFrontendUrl`](src/utils/authInputSafety.js#L67) |
| [GET `/users/:userId/login-events`](src/routes/auth.routes.js#L166) | [`listLoginEvents`](src/controllers/adminUser.controller.js#L70) | [`listLoginEvents`](src/services/adminUser.service.js#L380), [`requireObjectId`](src/utils/validateInput.js#L30) |
| [POST `/users/:userId/revoke-sessions`](src/routes/auth.routes.js#L171) | [`revokeSessions`](src/controllers/adminUser.controller.js#L85) | [`revokeUserSessions`](src/services/adminUser.service.js#L239), [`requireObjectId`](src/utils/validateInput.js#L30) |
| [POST `/users/:userId/set-password`](src/routes/auth.routes.js#L177) | [`setPassword`](src/controllers/adminUser.controller.js#L96) | [`setPasswordByAdmin`](src/services/adminUser.service.js#L251), [`requireObjectId`](src/utils/validateInput.js#L30) |
| [POST `/users/:userId/activate`](src/routes/auth.routes.js#L183) | [`activatePending`](src/controllers/adminUser.controller.js#L110) | [`activatePendingByAdmin`](src/services/adminUser.service.js#L284), [`requireObjectId`](src/utils/validateInput.js#L30) |
| [POST `/users/:userId/resend-verification`](src/routes/auth.routes.js#L189) | [`resendVerification`](src/controllers/adminUser.controller.js#L127) | [`resendVerificationByUserId`](src/services/adminUser.service.js#L329), [`requireObjectId`](src/utils/validateInput.js#L30), [`resolveSafeFrontendUrl`](src/utils/authInputSafety.js#L67) |

## Tra cứu theo từng tệp

Mỗi dòng mô tả một tệp được theo dõi trong Git. Đường dẫn tính từ thư mục của thành phần. Cột cuối dẫn đến các hàm, khai báo hoặc điểm vào tiêu biểu trong tệp.

### Thư mục

- [`./`](#tep-goc)
- [`scripts/`](#tep-scripts)
- [`src/`](#tep-src)
- [`src/clients/`](#tep-src-clients)
- [`src/config/`](#tep-src-config)
- [`src/controllers/`](#tep-src-controllers)
- [`src/middleware/`](#tep-src-middleware)
- [`src/models/`](#tep-src-models)
- [`src/routes/`](#tep-src-routes)
- [`src/services/`](#tep-src-services)
- [`src/utils/`](#tep-src-utils)

<a id="tep-goc"></a>

### Tệp ở thư mục gốc

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`.dockerignore`](.dockerignore) | Khai báo tệp và thư mục được loại khỏi Docker build context. | — |
| [`Dockerfile`](Dockerfile) | Định nghĩa image và các bước build hoặc khởi chạy thành phần khi đóng gói bằng Docker. | — |
| [`Dockerfile.dockerignore`](Dockerfile.dockerignore) | Khai báo tệp và thư mục được loại khỏi Docker build context. | — |
| [`README.md`](README.md) | Hướng dẫn cấu hình và sử dụng auth-service. | — |
| [`nodemon.json`](nodemon.json) | Khai báo dữ liệu cấu hình `nodemon`. | — |
| [`package-lock.json`](package-lock.json) | Khóa phiên bản dependency npm và cây dependency để tái lập cài đặt. | — |
| [`package.json`](package.json) | Khai báo metadata, dependency npm và các lệnh `start`, `dev`, `test`, `postinstall`. | — |
| [`test-email.js`](test-email.js) | Cung cấp hàm hỗ trợ cho `test email` qua `testEmail`. | [`testEmail`](test-email.js#L9) |

<a id="tep-scripts"></a>

### `scripts/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`lookupEmailsByIds.js`](scripts/lookupEmailsByIds.js) | Cung cấp hàm hỗ trợ cho `lookup emails by ids` qua `main`. | [`main`](scripts/lookupEmailsByIds.js#L4) |

<a id="tep-src"></a>

### `src/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`app.js`](src/app.js) | Tạo ứng dụng Express cho xác thực, gắn giới hạn request và router tài khoản, đồng thời cung cấp health và trạng thái email. | [`GET /health`](src/app.js#L73), [`GET /email-status`](src/app.js#L78) |
| [`server.js`](src/server.js) | Nạp cấu hình, kết nối các phụ thuộc và khởi động HTTP server của auth-service. | [`PORT`](src/server.js#L15) |

<a id="tep-src-clients"></a>

### `src/clients/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`orgMembership.client.js`](src/clients/orgMembership.client.js) | Xác định `company admin level` và kiểm tra `active org member`. | [`resolveCompanyAdminLevel`](src/clients/orgMembership.client.js#L9), [`isActiveOrgMember`](src/clients/orgMembership.client.js#L42) |

<a id="tep-src-config"></a>

### `src/config/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`jwt.js`](src/config/jwt.js) | Sinh `access token`, xác minh `access token`, giải mã `token`. | [`generateAccessToken`](src/config/jwt.js#L18), [`generateRefreshToken`](src/config/jwt.js#L25), [`generateOpaqueRefreshToken`](src/config/jwt.js#L33), [`verifyAccessToken`](src/config/jwt.js#L39), [`verifyRefreshToken`](src/config/jwt.js#L48), [`decodeToken`](src/config/jwt.js#L57) |
| [`securityFeatureFlags.js`](src/config/securityFeatureFlags.js) | Lấy `security feature flags`. | [`getSecurityFeatureFlags`](src/config/securityFeatureFlags.js#L19), [`envFlag`](src/config/securityFeatureFlags.js#L5) |

<a id="tep-src-controllers"></a>

### `src/controllers/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`adminUser.controller.js`](src/controllers/adminUser.controller.js) | Nhận thao tác quản trị tài khoản như đọc tóm tắt, khóa, kích hoạt, đặt lại mật khẩu, xem lịch sử đăng nhập và thu hồi phiên. | [`getSummary`](src/controllers/adminUser.controller.js#L9), [`lockUser`](src/controllers/adminUser.controller.js#L27), [`forcePasswordChange`](src/controllers/adminUser.controller.js#L46), [`triggerPasswordReset`](src/controllers/adminUser.controller.js#L58), [`listLoginEvents`](src/controllers/adminUser.controller.js#L70), [`revokeSessions`](src/controllers/adminUser.controller.js#L85), [`setPassword`](src/controllers/adminUser.controller.js#L96), +3 mục trong tệp |
| [`auth.controller.js`](src/controllers/auth.controller.js) | Nhận request đăng ký, đăng nhập, refresh, đăng xuất, xác minh email, đổi mật khẩu và các luồng provisioning nội bộ. | [`register`](src/controllers/auth.controller.js#L33), [`login`](src/controllers/auth.controller.js#L150), [`refreshToken`](src/controllers/auth.controller.js#L214), [`logout`](src/controllers/auth.controller.js#L248), [`changePassword`](src/controllers/auth.controller.js#L272), [`forgotPassword`](src/controllers/auth.controller.js#L312), [`resendVerification`](src/controllers/auth.controller.js#L333), +11 mục trong tệp |

<a id="tep-src-middleware"></a>

### `src/middleware/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`companyAdminAuth.js`](src/middleware/companyAdminAuth.js) | Đọc `organization id`. | [`companyAdminAuth`](src/middleware/companyAdminAuth.js#L18), [`readOrganizationId`](src/middleware/companyAdminAuth.js#L5) |
| [`errorHandler.js`](src/middleware/errorHandler.js) | Khai báo dữ liệu cho `error handler`. | — |
| [`requireClientHeader.js`](src/middleware/requireClientHeader.js) | Cung cấp hàm hỗ trợ cho `require client header` qua `requireClientHeader`. | [`requireClientHeader`](src/middleware/requireClientHeader.js#L8) |
| [`requireStoredSystemAdmin.js`](src/middleware/requireStoredSystemAdmin.js) | Cung cấp hàm hỗ trợ cho `require stored system admin` qua `requireStoredSystemAdmin`. | [`requireStoredSystemAdmin`](src/middleware/requireStoredSystemAdmin.js#L13) |
| [`sendServiceError.js`](src/middleware/sendServiceError.js) | Gửi `error from catch`. | [`sendErrorFromCatch`](src/middleware/sendServiceError.js#L6) |
| [`sensitiveAuthLimiter.js`](src/middleware/sensitiveAuthLimiter.js) | Tạo `sensitive auth limiter`. | [`createSensitiveAuthLimiter`](src/middleware/sensitiveAuthLimiter.js#L10), [`createAdminAccountLimiter`](src/middleware/sensitiveAuthLimiter.js#L30), [`createRefreshTokenLimiter`](src/middleware/sensitiveAuthLimiter.js#L53) |

<a id="tep-src-models"></a>

### `src/models/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`AuthLoginEvent.js`](src/models/AuthLoginEvent.js) | Định nghĩa model Mongoose `AuthLoginEvent` với các trường như `userId`, `emailHash`, `success`, `ip`, `userAgent`, `errorCode`. | [`AuthLoginEvent`](src/models/AuthLoginEvent.js#L49), [`AuthLoginEvent`](src/models/AuthLoginEvent.js#L48) |
| [`UserAuth.js`](src/models/UserAuth.js) | Định nghĩa model Mongoose `UserAuth` với các trường như `userId`, `email`, `emailBlindIndex`, `encV`, `password`, `firstName`. | [`UserAuth`](src/models/UserAuth.js#L270), [`LOGIN_FAILS_BEFORE_SOFT_LOCK`](src/models/UserAuth.js#L199), [`LOGIN_SOFT_LOCK_MS`](src/models/UserAuth.js#L204), [`LOGIN_SOFT_LOCKS_BEFORE_HARD`](src/models/UserAuth.js#L209), [`LOGIN_HARD_LOCK_MS`](src/models/UserAuth.js#L214) |

<a id="tep-src-routes"></a>

### `src/routes/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`auth.routes.js`](src/routes/auth.routes.js) | Đăng ký 28 route HTTP cho `auth`, gồm `POST /internal/voice-room-invite`, `POST /internal/provision`, `POST /internal/deprovision`, `POST /internal/company-invite-email`. Chuyển xử lý tới các handler như `sendVoiceRoomInviteEmail`, `provisionUserInternal`, `deprovisionUserInternal`. | [`POST /internal/voice-room-invite`](src/routes/auth.routes.js#L76), [`POST /internal/provision`](src/routes/auth.routes.js#L82), [`POST /internal/deprovision`](src/routes/auth.routes.js#L89), [`POST /internal/company-invite-email`](src/routes/auth.routes.js#L95), [`POST /internal/provision-set-password-email`](src/routes/auth.routes.js#L101), [`GET /internal/token-version/:userId`](src/routes/auth.routes.js#L107), [`POST /internal/users-auth-summary`](src/routes/auth.routes.js#L113), +21 mục trong tệp |

<a id="tep-src-services"></a>

### `src/services/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`adminUser.service.js`](src/services/adminUser.service.js) | Đọc trạng thái tài khoản, quản trị khóa và mật khẩu, thu hồi phiên và ghi nhận sự kiện đăng nhập. | [`recordLoginEvent`](src/services/adminUser.service.js#L43), [`getAuthSummary`](src/services/adminUser.service.js#L90), [`getAuthSummaryBatch`](src/services/adminUser.service.js#L97), [`setUserLocked`](src/services/adminUser.service.js#L117), [`setMustChangePassword`](src/services/adminUser.service.js#L146), [`triggerPasswordReset`](src/services/adminUser.service.js#L159), [`sendProvisionSetPasswordEmail`](src/services/adminUser.service.js#L197), +5 mục trong tệp |
| [`auth.service.js`](src/services/auth.service.js) | Thực thi vòng đời tài khoản và phiên, xác minh thông tin đăng nhập, quản lý token, xác minh email và đặt lại mật khẩu. | [`normalizeSystemRole`](src/services/auth.service.js#L121), [`issueSessionTokens`](src/services/auth.service.js#L127), [`rotateRefreshTokens`](src/services/auth.service.js#L176), [`register`](src/services/auth.service.js#L205), [`login`](src/services/auth.service.js#L365), [`refreshToken`](src/services/auth.service.js#L457), [`logout`](src/services/auth.service.js#L506), +8 mục trong tệp |

<a id="tep-src-utils"></a>

### `src/utils/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`appError.js`](src/utils/appError.js) | Khai báo dữ liệu cho `app error` qua `AppError`. | [`AppError`](src/utils/appError.js#L12) |
| [`authEmailPii.js`](src/utils/authEmailPii.js) | Tìm `user auth by email` và nạp dữ liệu cho `auth email doc`. | [`findUserAuthByEmail`](src/utils/authEmailPii.js#L10), [`hydrateAuthEmailDoc`](src/utils/authEmailPii.js#L20) |
| [`authErrorMap.js`](src/utils/authErrorMap.js) | Kiểm tra `safe error code`. | [`toAuthError`](src/utils/authErrorMap.js#L19), [`isSafeErrorCode`](src/utils/authErrorMap.js#L7), [`timingSafeStringEquals`](src/utils/authErrorMap.js#L54) |
| [`authInputSafety.js`](src/utils/authInputSafety.js) | Kiểm tra `object id string`, xác định `safe frontend url`, đọc `boolean strict`. | [`isObjectIdString`](src/utils/authInputSafety.js#L4), [`maskEmailForLog`](src/utils/authInputSafety.js#L9), [`maskIpForHr`](src/utils/authInputSafety.js#L17), [`truncateForStore`](src/utils/authInputSafety.js#L30), [`escapeHtml`](src/utils/authInputSafety.js#L39), [`resolveSafeFrontendUrl`](src/utils/authInputSafety.js#L67), [`readBooleanStrict`](src/utils/authInputSafety.js#L75) |
| [`bootstrapUserProfile.js`](src/utils/bootstrapUserProfile.js) | Khởi tạo hồ sơ người dùng và tạo `bootstrap username`. | [`bootstrapUserProfile`](src/utils/bootstrapUserProfile.js#L40), [`buildBootstrapUsername`](src/utils/bootstrapUserProfile.js#L17), [`buildDisplayName`](src/utils/bootstrapUserProfile.js#L12) |
| [`dateOfBirth.js`](src/utils/dateOfBirth.js) | Xác thực dữ liệu `registration date of birth`. | [`validateRegistrationDateOfBirth`](src/utils/dateOfBirth.js#L16) |
| [`email.js`](src/utils/email.js) | Khởi tạo kết nối gửi thư và dựng email xác minh, đặt lại mật khẩu, lời mời công ty hoặc phòng thoại. | [`logMailError`](src/utils/email.js#L5) |
| [`jwtDuration.js`](src/utils/jwtDuration.js) | Phân tích cú pháp `jwt duration to ms`, lấy `refresh token ttl ms`, làm mới `token expires at from now`. | [`parseJwtDurationToMs`](src/utils/jwtDuration.js#L11), [`getRefreshTokenTtlMs`](src/utils/jwtDuration.js#L21), [`refreshTokenExpiresAtFromNow`](src/utils/jwtDuration.js#L25), [`refreshTokenRedisTtlSeconds`](src/utils/jwtDuration.js#L29) |
| [`oneTimeToken.js`](src/utils/oneTimeToken.js) | Tính mã băm cho `one time token` và đọc `token input`. | [`hashOneTimeToken`](src/utils/oneTimeToken.js#L5), [`oneTimeTokenQuery`](src/utils/oneTimeToken.js#L10), [`readTokenInput`](src/utils/oneTimeToken.js#L15) |
| [`password.js`](src/utils/password.js) | Tính mã băm cho `password`, so sánh `password`, xác thực dữ liệu `password strength`, sinh `temporary password`. | [`hashPassword`](src/utils/password.js#L11), [`comparePassword`](src/utils/password.js#L28), [`validatePasswordStrength`](src/utils/password.js#L47), [`generateTemporaryPassword`](src/utils/password.js#L90) |
| [`refreshCookie.js`](src/utils/refreshCookie.js) | Lấy `refresh cookie name`, kiểm tra `cookie secure`, đọc `refresh token from req`, đặt cookie refresh token. | [`getRefreshCookieName`](src/utils/refreshCookie.js#L9), [`getRefreshCookiePath`](src/utils/refreshCookie.js#L13), [`getRefreshCookieDomain`](src/utils/refreshCookie.js#L40), [`getSessionMarkerCookieName`](src/utils/refreshCookie.js#L17), [`getSessionMarkerCookiePath`](src/utils/refreshCookie.js#L21), [`isCookieSecure`](src/utils/refreshCookie.js#L78), [`readRefreshTokenFromReq`](src/utils/refreshCookie.js#L103), +2 mục trong tệp |
| [`refreshTokenGrace.js`](src/utils/refreshTokenGrace.js) | Cung cấp hàm hỗ trợ cho `refresh token grace` qua `previousRefreshGraceMs`, `previousRefreshStillValid`, `shouldClearCookiesOnRefreshFailure`. | [`previousRefreshGraceMs`](src/utils/refreshTokenGrace.js#L4), [`previousRefreshStillValid`](src/utils/refreshTokenGrace.js#L10), [`shouldClearCookiesOnRefreshFailure`](src/utils/refreshTokenGrace.js#L24) |
| [`refreshTokenHash.js`](src/utils/refreshTokenHash.js) | Tính mã băm cho `refresh token` và làm mới `token matches`. | [`hashRefreshToken`](src/utils/refreshTokenHash.js#L9), [`refreshTokenMatches`](src/utils/refreshTokenHash.js#L17), [`previousRefreshTokenMatches`](src/utils/refreshTokenHash.js#L26) |
| [`registerObserveLimit.js`](src/utils/registerObserveLimit.js) | Kiểm tra điều kiện của `register observe allowed` và đăng ký `limiter error`. | [`assertRegisterObserveAllowed`](src/utils/registerObserveLimit.js#L40), [`registerLimiterError`](src/utils/registerObserveLimit.js#L24), [`registerObserveConfig`](src/utils/registerObserveLimit.js#L11) |
| [`securityEventLog.js`](src/utils/securityEventLog.js) | Tính mã băm cho `email for login event` và kiểm tra điều kiện của `security payload safe`. | [`logSecurityEvent`](src/utils/securityEventLog.js#L20), [`hashEmailForLoginEvent`](src/utils/securityEventLog.js#L58), [`assertSecurityPayloadSafe`](src/utils/securityEventLog.js#L71) |
| [`shouldSkipAuthRouteRateLimit.js`](src/utils/shouldSkipAuthRouteRateLimit.js) | Cung cấp hàm hỗ trợ cho `should skip auth route rate limit` qua `shouldSkipAuthRouteRateLimit`. | [`shouldSkipAuthRouteRateLimit`](src/utils/shouldSkipAuthRouteRateLimit.js#L12) |
| [`storedSystemAdmin.js`](src/utils/storedSystemAdmin.js) | Đánh giá `stored system admin`. | [`evaluateStoredSystemAdmin`](src/utils/storedSystemAdmin.js#L6) |
| [`tokenVersion.js`](src/utils/tokenVersion.js) | Cung cấp hàm hỗ trợ cho phiên bản token qua `bumpTokenVersion`, `accessTokenPayload`. | [`bumpTokenVersion`](src/utils/tokenVersion.js#L3), [`accessTokenPayload`](src/utils/tokenVersion.js#L13) |
| [`validateInput.js`](src/utils/validateInput.js) | Cung cấp hàm hỗ trợ cho `validate input` qua `requireParam`, `requireUserId`, `requireObjectId`. | [`requireParam`](src/utils/validateInput.js#L4), [`requireUserId`](src/utils/validateInput.js#L17), [`requireObjectId`](src/utils/validateInput.js#L30) |
