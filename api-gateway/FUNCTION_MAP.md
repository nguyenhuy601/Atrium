# Tra cứu chức năng api-gateway

Điểm vào HTTP của hệ thống. Gateway xác thực và phân quyền request, định tuyến đến service đích và chuyển tiếp kết nối Socket.IO.

Các đường dẫn mã nguồn tính từ thư mục của service. Mỗi liên kết đến tên hàm mở đúng vị trí định nghĩa.

Tra cứu [chức năng của từng tệp](#tra-cứu-theo-từng-tệp) theo thư mục và tên tệp.

## Chức năng và mã xử lý

| Chức năng | Thư mục | Tệp và hàm xử lý chính |
| --- | --- | --- |
| Định tuyến API và workspace task board | `src/config/`, `src/middlewares/`, `src/routes/` | [`services.js`](src/config/services.js) · [`resolveReqApiPath`](src/config/services.js#L133), [`getServiceByPath`](src/config/services.js#L148), [`isWorkspaceTaskBoardPath`](src/config/services.js#L142)<br>[`proxy.middleware.js`](src/middlewares/proxy.middleware.js) · [`proxyMiddleware`](src/middlewares/proxy.middleware.js#L66)<br>[`index.js`](src/routes/index.js) |
| Xác thực và đồng bộ phiên | `src/middlewares/`, `src/clients/` | [`auth.middleware.js`](src/middlewares/auth.middleware.js) · [`authMiddleware`](src/middlewares/auth.middleware.js#L30), [`authMiddlewareAsync`](src/middlewares/auth.middleware.js#L41)<br>[`authTokenVersionClient.js`](src/clients/authTokenVersionClient.js) · [`fetchTokenVersionFromAuth`](src/clients/authTokenVersionClient.js#L10) |
| Phân quyền theo route | `src/config/`, `src/middlewares/`, `src/services/` | [`permissions.js`](src/config/permissions.js) · [`classifyPermissionRoute`](src/config/permissions.js#L494)<br>[`permission.middleware.js`](src/middlewares/permission.middleware.js) · [`permissionMiddleware`](src/middlewares/permission.middleware.js#L75)<br>[`role.service.js`](src/services/role.service.js) · [`checkPermission`](src/services/role.service.js#L24), [`getUserRole`](src/services/role.service.js#L62) |
| Chuyển tiếp header nhận dạng | `src/middlewares/` | [`forwardHeaders.js`](src/middlewares/forwardHeaders.js) · [`stripSpoofedForwardHeaders`](src/middlewares/forwardHeaders.js#L22), [`applyTrustedIdentityHeaders`](src/middlewares/forwardHeaders.js#L34) |
| Giới hạn tần suất | `src/middlewares/`, `src/` | [`rateLimiters.js`](src/middlewares/rateLimiters.js) · [`rateLimitKey`](src/middlewares/rateLimiters.js#L9), [`isSearchRequest`](src/middlewares/rateLimiters.js#L15)<br>[`app.js`](src/app.js) |
| Proxy Socket.IO, voice signaling và tệp tải lên | `src/` | [`app.js`](src/app.js)<br>[`server.js`](src/server.js) |
| Swagger và OpenAPI | `src/swagger/` | [`mountSwagger.js`](src/swagger/mountSwagger.js) · [`mountSwagger`](src/swagger/mountSwagger.js#L70)<br>[`isSwaggerEnabled.js`](src/swagger/isSwaggerEnabled.js) · [`isSwaggerEnabled`](src/swagger/isSwaggerEnabled.js#L18) |

Prefix API được ánh xạ trong [cấu hình định tuyến](src/config/services.js). Các đường dẫn có điểm mount riêng gồm [`/socket.io`](src/app.js#L116), [`/voice-socket` theo cấu hình](src/app.js#L144), [`/uploads`](src/app.js#L180) và [`/api/docs` theo cấu hình Swagger](src/swagger/mountSwagger.js#L113). Kết nối WebSocket đi qua [callback `upgrade`](src/server.js#L86).

## HTTP

Ghép tiền tố mount với đường dẫn trong bảng để có URL tại service. Đường dẫn `/` giữ nguyên tiền tố. Cột cuối dẫn tới một số hàm xử lý được gọi trực tiếp từ handler.

### `src/app.js`

Tiền tố mount `/`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [GET `/health`](src/app.js#L18) | [callback tại dòng 18](src/app.js#L18) | — |
| [GET `/metrics`](src/app.js#L23) | [callback tại dòng 23](src/app.js#L23) | — |

### `src/routes/index.js`

Tiền tố mount `/`. Express đăng ký handler `GET /metrics` trong `app.js` trước router này.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [GET `/metrics`](src/routes/index.js#L8) | [callback tại dòng 8](src/routes/index.js#L8) | — |

### `src/swagger/mountSwagger.js`

Tiền tố mount `/`. Các route này được bật theo cấu hình Swagger.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [GET `/api/docs.json`](src/swagger/mountSwagger.js#L75) | [callback tại dòng 75](src/swagger/mountSwagger.js#L75) | — |
| [GET `/api/docs.yaml`](src/swagger/mountSwagger.js#L81) | [callback tại dòng 81](src/swagger/mountSwagger.js#L81) | — |
| [GET `/api/docs-assets/download-links.js`](src/swagger/mountSwagger.js#L108) | [callback tại dòng 108](src/swagger/mountSwagger.js#L108) | — |

## Tra cứu theo từng tệp

Mỗi dòng mô tả một tệp được theo dõi trong Git. Đường dẫn tính từ thư mục của thành phần. Cột cuối dẫn đến các hàm, khai báo hoặc điểm vào tiêu biểu trong tệp.

### Thư mục

- [`./`](#tep-goc)
- [`scripts/`](#tep-scripts)
- [`src/`](#tep-src)
- [`src/clients/`](#tep-src-clients)
- [`src/config/`](#tep-src-config)
- [`src/middlewares/`](#tep-src-middlewares)
- [`src/routes/`](#tep-src-routes)
- [`src/services/`](#tep-src-services)
- `src/swagger/` · [`src/swagger/`](#tep-src-swagger), [`src/swagger/components/`](#tep-src-swagger-components), [`src/swagger/paths/`](#tep-src-swagger-paths)
- [`src/utils/`](#tep-src-utils)

<a id="tep-goc"></a>

### Tệp ở thư mục gốc

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`.dockerignore`](.dockerignore) | Khai báo tệp và thư mục được loại khỏi Docker build context. | — |
| [`Dockerfile`](Dockerfile) | Định nghĩa image và các bước build hoặc khởi chạy thành phần khi đóng gói bằng Docker. | — |
| [`README.md`](README.md) | Hướng dẫn cấu hình và sử dụng API Gateway. | — |
| [`docker-entrypoint.sh`](docker-entrypoint.sh) | Script shell chạy bước khởi tạo của container trước khi chuyển sang tiến trình ứng dụng. | — |
| [`package-lock.json`](package-lock.json) | Khóa phiên bản dependency npm và cây dependency để tái lập cài đặt. | — |
| [`package.json`](package.json) | Khai báo metadata, dependency npm và các lệnh `start`, `dev`, `openapi:build`, `openapi:lint`, `test`, `postinstall`. | — |

<a id="tep-scripts"></a>

### `scripts/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`run-openapi-build.cjs`](scripts/run-openapi-build.cjs) | Khai báo dữ liệu cho `run openapi build`. | — |
| [`run-openapi-lint.cjs`](scripts/run-openapi-lint.cjs) | Khai báo dữ liệu cho `run openapi lint`. | — |

<a id="tep-src"></a>

### `src/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`app.js`](src/app.js) | Tạo ứng dụng Express, đăng ký health và metrics, gắn Swagger, CORS, giới hạn tần suất và các proxy polling hoặc tải tệp. | [`GET /health`](src/app.js#L18), [`GET /metrics`](src/app.js#L23) |
| [`server.js`](src/server.js) | Khởi động máy chủ HTTP của gateway và chuyển sự kiện WebSocket upgrade tới socket-service hoặc voice-service theo đường dẫn. | [`PORT`](src/server.js#L27), [`VOICE_SIGNAL_PATH`](src/server.js#L28), [`SOCKET_PROXY_TIMEOUT_MS`](src/server.js#L39) |

<a id="tep-src-clients"></a>

### `src/clients/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`authTokenVersionClient.js`](src/clients/authTokenVersionClient.js) | Lấy `token version from auth`. | [`fetchTokenVersionFromAuth`](src/clients/authTokenVersionClient.js#L10) |
| [`storedSystemRole.client.js`](src/clients/storedSystemRole.client.js) | Đọc `stored system admin state`. | [`readStoredSystemAdminState`](src/clients/storedSystemRole.client.js#L8) |

<a id="tep-src-config"></a>

### `src/config/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`permissions.js`](src/config/permissions.js) | Ánh xạ phương thức HTTP và path thành hành động cần kiểm tra quyền, kèm các ngoại lệ theo loại tài nguyên. | [`getAction`](src/config/permissions.js#L512), [`extractServerId`](src/config/permissions.js#L571), [`isNoPermissionRoute`](src/config/permissions.js#L463), [`isAdminServiceAuthRoute`](src/config/permissions.js#L471), [`isTaskAuthBypassRoute`](src/config/permissions.js#L476), [`isDownstreamAuthorizedRoute`](src/config/permissions.js#L484), [`classifyPermissionRoute`](src/config/permissions.js#L494), +9 mục trong tệp |
| [`permissions.selfDocument.test.js`](src/config/permissions.selfDocument.test.js) | Kiểm thử `permissions self document`. Ca kiểm thử gồm `isSelfDocumentLibraryRead`, `allows listing only the caller’s own documents`, `still requires file.file.download for another owner or a single document`. | [`isSelfDocumentLibraryRead`](src/config/permissions.selfDocument.test.js#L17), [`allows listing only the caller’s own documents`](src/config/permissions.selfDocument.test.js#L18), [`still requires file.file.download for another owner or a single document`](src/config/permissions.selfDocument.test.js#L22) |
| [`services.js`](src/config/services.js) | Ánh xạ prefix API đến upstream, nhận diện workspace task board, phân loại route public hoặc nội bộ và chuẩn hóa URL request. | [`getServiceByPath`](src/config/services.js#L148), [`isPublicRoute`](src/config/services.js#L170), [`isAuthInternalS2SPath`](src/config/services.js#L180), [`isUserBlockedInternalPath`](src/config/services.js#L212), [`stripClientSuppliedInternalHeaders`](src/config/services.js#L201), [`normalizePath`](src/config/services.js#L130), [`resolveReqApiPath`](src/config/services.js#L133), +1 mục trong tệp |

<a id="tep-src-middlewares"></a>

### `src/middlewares/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`auth.middleware.js`](src/middlewares/auth.middleware.js) | Xác thực request ở gateway, kiểm tra token phiên và xác lập thông tin định danh dùng cho bước phân quyền hoặc chuyển tiếp. | [`authMiddleware`](src/middlewares/auth.middleware.js#L30) |
| [`forwardHeaders.js`](src/middlewares/forwardHeaders.js) | Loại bỏ `spoofed forward headers` và áp dụng `trusted identity headers`. | [`stripSpoofedForwardHeaders`](src/middlewares/forwardHeaders.js#L22), [`applyTrustedIdentityHeaders`](src/middlewares/forwardHeaders.js#L34) |
| [`permission.middleware.js`](src/middlewares/permission.middleware.js) | Áp dụng chính sách phân quyền theo route và tra cứu quyền ở role-permission-service khi cần. | [`permissionMiddleware`](src/middlewares/permission.middleware.js#L75) |
| [`permissionDenyUnmapped.js`](src/middlewares/permissionDenyUnmapped.js) | Xác định `deny unmapped`. | [`resolveDenyUnmapped`](src/middlewares/permissionDenyUnmapped.js#L1) |
| [`proxy.middleware.js`](src/middlewares/proxy.middleware.js) | Tìm upstream, dựng request chuyển tiếp, truyền response từ service đích và ánh xạ lỗi proxy thành phản hồi HTTP. | [`proxyMiddleware`](src/middlewares/proxy.middleware.js#L66) |
| [`rateLimiters.js`](src/middlewares/rateLimiters.js) | Kiểm tra `search request`. | [`rateLimitKey`](src/middlewares/rateLimiters.js#L9), [`isSearchRequest`](src/middlewares/rateLimiters.js#L15) |

<a id="tep-src-routes"></a>

### `src/routes/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`index.js`](src/routes/index.js) | Đăng ký chuỗi middleware xác thực, giới hạn tra cứu, phân quyền và chuyển tiếp request đến proxy. | [`GET /metrics`](src/routes/index.js#L8) |

<a id="tep-src-services"></a>

### `src/services/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`role.service.js`](src/services/role.service.js) | Kiểm tra `permission` và lấy `user role`. | [`checkPermission`](src/services/role.service.js#L24), [`getUserRole`](src/services/role.service.js#L62) |

<a id="tep-src-swagger"></a>

### `src/swagger/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`isSwaggerEnabled.js`](src/swagger/isSwaggerEnabled.js) | Kiểm tra `swagger enabled`. | [`isSwaggerEnabled`](src/swagger/isSwaggerEnabled.js#L18), [`isSwaggerLiveScanEnabled`](src/swagger/isSwaggerEnabled.js#L35) |
| [`mountSwagger.js`](src/swagger/mountSwagger.js) | Đăng ký 3 route HTTP cho `mount swagger`, gồm `GET /api/docs.json`, `GET /api/docs.yaml`, `GET /api/docs-assets/download-links.js`. | [`GET /api/docs.json`](src/swagger/mountSwagger.js#L75), [`GET /api/docs.yaml`](src/swagger/mountSwagger.js#L81), [`GET /api/docs-assets/download-links.js`](src/swagger/mountSwagger.js#L108) |
| [`openapi.base.js`](src/swagger/openapi.base.js) | Tạo `open api base`. | [`buildOpenApiBase`](src/swagger/openapi.base.js#L38) |
| [`openapi.bundle.json`](src/swagger/openapi.bundle.json) | Tài liệu OpenAPI đã đóng gói để Swagger UI và các endpoint tài liệu sử dụng. | — |

<a id="tep-src-swagger-components"></a>

### `src/swagger/components/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`auth.schemas.js`](src/swagger/components/auth.schemas.js) | Khai báo schema và cấu trúc dữ liệu cho `auth`. | [`LoginRequest`](src/swagger/components/auth.schemas.js#L5), [`RegisterRequest`](src/swagger/components/auth.schemas.js#L30), [`RefreshTokenRequest`](src/swagger/components/auth.schemas.js#L56), [`AuthTokenData`](src/swagger/components/auth.schemas.js#L68) |
| [`common.schemas.js`](src/swagger/components/common.schemas.js) | Khai báo schema và cấu trúc dữ liệu cho `common`. | [`ValidationFieldError`](src/swagger/components/common.schemas.js#L5), [`ApiSuccess`](src/swagger/components/common.schemas.js#L22), [`ApiError`](src/swagger/components/common.schemas.js#L44), [`ValidationErrorBody`](src/swagger/components/common.schemas.js#L72), [`MembershipRole`](src/swagger/components/common.schemas.js#L89), [`MongoObjectId`](src/swagger/components/common.schemas.js#L96) |
| [`op.helpers.js`](src/swagger/components/op.helpers.js) | Tạo `operation`. | [`buildOperation`](src/swagger/components/op.helpers.js#L42), [`pathParam`](src/swagger/components/op.helpers.js#L94) |
| [`pagination.schemas.js`](src/swagger/components/pagination.schemas.js) | Khai báo schema và cấu trúc dữ liệu cho `pagination`. | [`PageQuery`](src/swagger/components/pagination.schemas.js#L5), [`SizeQuery`](src/swagger/components/pagination.schemas.js#L13), [`PageTokenQuery`](src/swagger/components/pagination.schemas.js#L22), [`PageResponse`](src/swagger/components/pagination.schemas.js#L31), [`CursorPageResponse`](src/swagger/components/pagination.schemas.js#L70) |
| [`upload.schemas.js`](src/swagger/components/upload.schemas.js) | Khai báo schema và cấu trúc dữ liệu cho `upload`. | [`UploadAvatarMultipart`](src/swagger/components/upload.schemas.js#L5), [`UploadCapabilityCvMultipart`](src/swagger/components/upload.schemas.js#L19) |

<a id="tep-src-swagger-paths"></a>

### `src/swagger/paths/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`auth.paths.js`](src/swagger/paths/auth.paths.js) | Khai báo các endpoint và thao tác OpenAPI của nhóm `auth`. | [`/api/auth/login`](src/swagger/paths/auth.paths.js#L8), [`/api/auth/register`](src/swagger/paths/auth.paths.js#L39), [`/api/auth/refresh-token`](src/swagger/paths/auth.paths.js#L64), [`/api/auth/logout`](src/swagger/paths/auth.paths.js#L87), [`/api/auth/me`](src/swagger/paths/auth.paths.js#L97), [`/api/auth/forgot-password`](src/swagger/paths/auth.paths.js#L110), [`/api/auth/reset-password`](src/swagger/paths/auth.paths.js#L136), +2 mục trong tệp |
| [`health-bff.paths.js`](src/swagger/paths/health-bff.paths.js) | Khai báo các endpoint và thao tác OpenAPI của nhóm `health bff`. | [`/api/reports/v1/dashboard/me`](src/swagger/paths/health-bff.paths.js#L8), [`/api/organizations/{orgId}/documents-overview`](src/swagger/paths/health-bff.paths.js#L22) |
| [`organizations.paths.js`](src/swagger/paths/organizations.paths.js) | Khai báo các endpoint và thao tác OpenAPI của nhóm các tổ chức. | [`/api/organizations/my`](src/swagger/paths/organizations.paths.js#L9), [`/api/organizations/{orgId}/org-roles`](src/swagger/paths/organizations.paths.js#L22), [`/api/organizations/{orgId}/hr-positions`](src/swagger/paths/organizations.paths.js#L35), [`/api/organizations/{orgId}/master-data`](src/swagger/paths/organizations.paths.js#L48), [`/api/organizations/{orgId}/master-data/enabled`](src/swagger/paths/organizations.paths.js#L65), [`/api/organizations/{orgId}/members`](src/swagger/paths/organizations.paths.js#L114) |
| [`projects.paths.js`](src/swagger/paths/projects.paths.js) | Khai báo các endpoint và thao tác OpenAPI của nhóm các dự án. | [`/api/projects`](src/swagger/paths/projects.paths.js#L9), [`/api/projects/{projectId}/members`](src/swagger/paths/projects.paths.js#L68), [`/api/projects/{projectId}/members/{memberUserId}/roles`](src/swagger/paths/projects.paths.js#L81), [`/api/projects/role-catalog`](src/swagger/paths/projects.paths.js#L115), [`/api/projects/roles`](src/swagger/paths/projects.paths.js#L137) |
| [`social.paths.js`](src/swagger/paths/social.paths.js) | Khai báo các endpoint và thao tác OpenAPI của nhóm `social`. | [`/api/messages`](src/swagger/paths/social.paths.js#L9), [`/api/friends`](src/swagger/paths/social.paths.js#L36), [`/api/notifications`](src/swagger/paths/social.paths.js#L46) |
| [`users.paths.js`](src/swagger/paths/users.paths.js) | Khai báo các endpoint và thao tác OpenAPI của nhóm `users`. | [`/api/users/{userId}`](src/swagger/paths/users.paths.js#L8), [`/api/users/me`](src/swagger/paths/users.paths.js#L26), [`/api/users/avatar`](src/swagger/paths/users.paths.js#L43), [`/api/users/me/capability/cv`](src/swagger/paths/users.paths.js#L65) |
| [`voice-docs-ai.paths.js`](src/swagger/paths/voice-docs-ai.paths.js) | Khai báo các endpoint và thao tác OpenAPI của nhóm `voice docs ai`. | [`/api/documents`](src/swagger/paths/voice-docs-ai.paths.js#L8), [`/api/documents/{documentId}/versions`](src/swagger/paths/voice-docs-ai.paths.js#L18), [`/api/roles`](src/swagger/paths/voice-docs-ai.paths.js#L41) |

<a id="tep-src-utils"></a>

### `src/utils/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`storedSystemAdmin.js`](src/utils/storedSystemAdmin.js) | Đánh giá `stored system admin`. | [`evaluateStoredSystemAdmin`](src/utils/storedSystemAdmin.js#L6) |
