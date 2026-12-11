# Tra cứu chức năng role-permission-service

Quản lý vai trò, quyền, nhóm quyền, gán vai trò cho người dùng và đồng bộ dữ liệu kiểm tra quyền.

Các đường dẫn mã nguồn tính từ thư mục của service. Mỗi liên kết đến tên hàm mở đúng vị trí định nghĩa.

Tra cứu [chức năng của từng tệp](#tra-cứu-theo-từng-tệp) theo thư mục và tên tệp.

## Chức năng và mã xử lý

| Chức năng | Thư mục | Tệp và hàm xử lý chính |
| --- | --- | --- |
| Vai trò và gán vai trò | `src/controllers/`, `src/services/`, `src/models/` | [`role.controller.js`](src/controllers/role.controller.js) · [`createRole`](src/controllers/role.controller.js#L14), [`getRoleById`](src/controllers/role.controller.js#L74), [`getRolesByServer`](src/controllers/role.controller.js#L104)<br>[`role.service.js`](src/services/role.service.js) · [`mergeDuplicateSystemRole`](src/services/role.service.js#L107), [`createRole`](src/services/role.service.js#L152), [`getRoleById`](src/services/role.service.js#L227)<br>[`Role.js`](src/models/Role.js)<br>[`UserRole.js`](src/models/UserRole.js) |
| Tra cứu và kiểm tra quyền | `src/controllers/`, `src/services/` | [`permission.controller.js`](src/controllers/permission.controller.js) · [`checkPermission`](src/controllers/permission.controller.js#L9), [`getUserPermissions`](src/controllers/permission.controller.js#L33), [`getUserRole`](src/controllers/permission.controller.js#L61)<br>[`permission.service.js`](src/services/permission.service.js) · [`checkPermission`](src/services/permission.service.js#L103), [`hasPermission`](src/services/permission.service.js#L153), [`getUserPermissions`](src/services/permission.service.js#L199)<br>[`permissionCacheEntries.js`](src/services/permissionCacheEntries.js) · [`buildOrgPermissionCacheEntry`](src/services/permissionCacheEntries.js#L10), [`buildProjectPermissionCacheEntry`](src/services/permissionCacheEntries.js#L23) |
| RBAC, mẫu nhóm quyền và liên kết nhóm | `src/controllers/`, `src/services/`, `src/config/` | [`rbac.controller.js`](src/controllers/rbac.controller.js) · [`getCatalog`](src/controllers/rbac.controller.js#L13), [`listSystemPermissions`](src/controllers/rbac.controller.js#L17), [`listGroups`](src/controllers/rbac.controller.js#L27)<br>[`rbac.service.js`](src/services/rbac.service.js) · [`seedSystemTemplates`](src/services/rbac.service.js#L100), [`getCatalog`](src/services/rbac.service.js#L122), [`listSystemPermissions`](src/services/rbac.service.js#L126)<br>[`rbacPermissions.js`](src/config/rbacPermissions.js) · [`isValidMasterPermission`](src/config/rbacPermissions.js#L506), [`isProjectMasterPermission`](src/config/rbacPermissions.js#L142), [`isProjectPackTemplateKey`](src/config/rbacPermissions.js#L148) |
| Đồng bộ RBAC và xóa cache | `src/workers/`, `src/utils/` | [`rbacProjectionConsumer.js`](src/workers/rbacProjectionConsumer.js) · [`runRbacProjectionConsumerLoop`](src/workers/rbacProjectionConsumer.js#L137), [`processMessage`](src/workers/rbacProjectionConsumer.js#L71), [`invalidateFromEvent`](src/workers/rbacProjectionConsumer.js#L36)<br>[`invalidatePermissionCache.js`](src/utils/invalidatePermissionCache.js) · [`invalidatePermissionsCacheForRole`](src/utils/invalidatePermissionCache.js#L4) |

## HTTP

Ghép tiền tố mount với đường dẫn trong bảng để có URL tại service. Đường dẫn `/` giữ nguyên tiền tố. Cột cuối dẫn tới một số hàm xử lý được gọi trực tiếp từ handler.

### `src/app.js`

Tiền tố mount `/`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [GET `/health`](src/app.js#L13) | [callback tại dòng 13](src/app.js#L13) | — |

### `src/routes/role.routes.js`

Tiền tố mount `/api/roles`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [POST `/`](src/routes/role.routes.js#L15) | [`createRole`](src/controllers/role.controller.js#L14) | [`createRole`](src/services/role.service.js#L152), [`validateRoleCreateInput`](src/utils/roleInputPolicy.js#L114) |
| [GET `/server/:serverId`](src/routes/role.routes.js#L16) | [`getRolesByServer`](src/controllers/role.controller.js#L104) | [`getRolesByServer`](src/services/role.service.js#L241) |
| [POST `/assign`](src/routes/role.routes.js#L21) | [`assignRoleToUser`](src/controllers/role.controller.js#L120) | [`assignRoleToUser`](src/services/role.service.js#L301) |
| [POST `/remove`](src/routes/role.routes.js#L22) | [`removeRoleFromUser`](src/controllers/role.controller.js#L154) | [`removeRoleFromUser`](src/services/role.service.js#L368) |
| [GET `/user/:userId/server/:serverId`](src/routes/role.routes.js#L23) | [`getUserRoles`](src/controllers/role.controller.js#L187) | [`getUserRoles`](src/services/role.service.js#L434) |
| [GET `/:roleId`](src/routes/role.routes.js#L28) | [`getRoleById`](src/controllers/role.controller.js#L74) | [`getRoleById`](src/services/role.service.js#L227) |
| [PATCH `/:roleId`](src/routes/role.routes.js#L29) | [`updateRole`](src/controllers/role.controller.js#L203) | [`updateRole`](src/services/role.service.js#L471), [`validateRoleUpdateInput`](src/utils/roleInputPolicy.js#L118) |
| [PUT `/:roleId`](src/routes/role.routes.js#L30) | [`updateRole`](src/controllers/role.controller.js#L203) | [`updateRole`](src/services/role.service.js#L471), [`validateRoleUpdateInput`](src/utils/roleInputPolicy.js#L118) |
| [DELETE `/:roleId`](src/routes/role.routes.js#L31) | [`deleteRole`](src/controllers/role.controller.js#L230) | [`deleteRole`](src/services/role.service.js#L545) |

### `src/routes/internalRole.routes.js`

Tiền tố mount `/api/internal/roles`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [POST `/purge-by-server/:serverId`](src/routes/internalRole.routes.js#L6) | [`purgeByServerContext`](src/controllers/role.controller.js#L249) | [`purgeByServerContext`](src/services/role.service.js#L605) |
| [POST `/backfill-role-read`](src/routes/internalRole.routes.js#L12) | [`backfillRoleRead`](src/controllers/role.controller.js#L260) | [`backfillRoleReadPermission`](src/services/role.service.js#L655) |
| [POST `/backfill-role-read/:serverId`](src/routes/internalRole.routes.js#L18) | [`backfillRoleRead`](src/controllers/role.controller.js#L260) | [`backfillRoleReadPermission`](src/services/role.service.js#L655) |
| [GET `/server/:serverId/assignments`](src/routes/internalRole.routes.js#L25) | [`listAssignmentsByServer`](src/controllers/role.controller.js#L271) | [`listAssignmentsByServer`](src/services/role.service.js#L448) |

### `src/routes/permission.routes.js`

Tiền tố mount `/api/permissions`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [POST `/check`](src/routes/permission.routes.js#L15) | [`checkPermission`](src/controllers/permission.controller.js#L9) | [`checkPermission`](src/services/permission.service.js#L103) |
| [GET `/user/:userId/server/:serverId`](src/routes/permission.routes.js#L22) | [`getUserPermissions`](src/controllers/permission.controller.js#L33) | [`getUserPermissions`](src/services/permission.service.js#L199) |
| [GET `/user/:userId/server/:serverId/role`](src/routes/permission.routes.js#L30) | [`getUserRole`](src/controllers/permission.controller.js#L61) | [`getUserRole`](src/services/permission.service.js#L235) |
| [GET `/system`](src/routes/permission.routes.js#L39) | [`listSystemPermissions`](src/controllers/rbac.controller.js#L17) | [`listSystemPermissions`](src/services/rbac.service.js#L126) |
| [GET `/catalog`](src/routes/permission.routes.js#L45) | [`listSystemPermissions`](src/controllers/rbac.controller.js#L17) | [`listSystemPermissions`](src/services/rbac.service.js#L126) |
| [GET `/groups`](src/routes/permission.routes.js#L51) | [`listGroups`](src/controllers/rbac.controller.js#L27) | [`listOrganizationGroups`](src/services/rbac.service.js#L301) |
| [POST `/groups/clone`](src/routes/permission.routes.js#L58) | [`cloneGroup`](src/controllers/rbac.controller.js#L45) | [`cloneTemplate`](src/services/rbac.service.js#L149), [`assignGroupToRole`](src/services/rbac.service.js#L308), [`actorUserId`](src/controllers/rbac.controller.js#L7) |
| [PATCH `/groups/:groupId`](src/routes/permission.routes.js#L66) | [`renameGroup`](src/controllers/rbac.controller.js#L113) | [`renameOrganizationGroup`](src/services/rbac.service.js#L207), [`actorUserId`](src/controllers/rbac.controller.js#L7) |
| [PUT `/groups/:groupId/grants`](src/routes/permission.routes.js#L74) | [`setGroupGrants`](src/controllers/rbac.controller.js#L142) | [`setOrganizationGroupGrants`](src/services/rbac.service.js#L251), [`actorUserId`](src/controllers/rbac.controller.js#L7) |
| [GET `/roles/:roleId/groups`](src/routes/permission.routes.js#L82) | [`listRoleGroups`](src/controllers/rbac.controller.js#L163) | [`listRoleBindings`](src/services/rbac.service.js#L382), [`listOrganizationGroups`](src/services/rbac.service.js#L301) |
| [PUT `/roles/:roleId/groups`](src/routes/permission.routes.js#L89) | [`replaceRoleGroups`](src/controllers/rbac.controller.js#L185) | [`replaceRoleGroups`](src/services/rbac.service.js#L351), [`actorUserId`](src/controllers/rbac.controller.js#L7) |
| [POST `/direct-replace`](src/routes/permission.routes.js#L97) | [`directReplace`](src/controllers/rbac.controller.js#L212) | [`directReplaceOrganization`](src/services/rbac.service.js#L559), [`actorUserId`](src/controllers/rbac.controller.js#L7) |
| [POST `/internal/ensure-project-create-grant`](src/routes/permission.routes.js#L106) | [`ensureProjectCreateGrant`](src/controllers/rbac.controller.js#L231) | [`ensureProjectCreateGrant`](src/services/rbac.service.js#L685), [`actorUserId`](src/controllers/rbac.controller.js#L7) |

## Tra cứu theo từng tệp

Mỗi dòng mô tả một tệp được theo dõi trong Git. Đường dẫn tính từ thư mục của thành phần. Cột cuối dẫn đến các hàm, khai báo hoặc điểm vào tiêu biểu trong tệp.

### Thư mục

- [`./`](#tep-goc)
- [`src/`](#tep-src)
- [`src/clients/`](#tep-src-clients)
- [`src/config/`](#tep-src-config)
- [`src/controllers/`](#tep-src-controllers)
- [`src/middleware/`](#tep-src-middleware)
- [`src/models/`](#tep-src-models)
- [`src/routes/`](#tep-src-routes)
- [`src/scripts/`](#tep-src-scripts)
- [`src/services/`](#tep-src-services)
- [`src/utils/`](#tep-src-utils)
- [`src/workers/`](#tep-src-workers)

<a id="tep-goc"></a>

### Tệp ở thư mục gốc

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`.dockerignore`](.dockerignore) | Khai báo tệp và thư mục được loại khỏi Docker build context. | — |
| [`Dockerfile`](Dockerfile) | Định nghĩa image và các bước build hoặc khởi chạy thành phần khi đóng gói bằng Docker. | — |
| [`package-lock.json`](package-lock.json) | Khóa phiên bản dependency npm và cây dependency để tái lập cài đặt. | — |
| [`package.json`](package.json) | Khai báo metadata, dependency npm và các lệnh `start`, `dev`, `test`, `postinstall`. | — |

<a id="tep-src"></a>

### `src/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`app.js`](src/app.js) | Tạo ứng dụng Express và đăng ký endpoint vai trò, quyền và route nội bộ. | [`GET /health`](src/app.js#L13) |
| [`server.js`](src/server.js) | Khởi động HTTP server và consumer đồng bộ dữ liệu phục vụ phân quyền. | [`PORT`](src/server.js#L7) |

<a id="tep-src-clients"></a>

### `src/clients/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`notification.client.js`](src/clients/notification.client.js) | Kiểm tra `configured`, tạo `role removed notification`, thông báo về `role removed`. | [`isConfigured`](src/clients/notification.client.js#L13), [`buildRoleRemovedNotification`](src/clients/notification.client.js#L17), [`notifyRoleRemoved`](src/clients/notification.client.js#L66) |
| [`orgRbacClient.js`](src/clients/orgRbacClient.js) | Lấy `effective org grants`. | [`fetchEffectiveOrgGrants`](src/clients/orgRbacClient.js#L20) |
| [`organizationMemberships.client.js`](src/clients/organizationMemberships.client.js) | Lấy `organization memberships`. | [`fetchOrganizationMemberships`](src/clients/organizationMemberships.client.js#L20) |

<a id="tep-src-config"></a>

### `src/config/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`rbacPermissions.js`](src/config/rbacPermissions.js) | Kiểm tra `valid master permission`, loại bỏ `project grants unless project pack`, lấy `template definition`, kiểm tra điều kiện của `catalog integrity`. | [`isValidMasterPermission`](src/config/rbacPermissions.js#L506), [`isProjectMasterPermission`](src/config/rbacPermissions.js#L142), [`isProjectPackTemplateKey`](src/config/rbacPermissions.js#L148), [`stripProjectGrantsUnlessProjectPack`](src/config/rbacPermissions.js#L155), [`getTemplateDefinition`](src/config/rbacPermissions.js#L510), [`assertCatalogIntegrity`](src/config/rbacPermissions.js#L514), [`materializeLegacyPermissions`](src/config/rbacPermissions.js#L552), +2 mục trong tệp |
| [`rbacRoleTemplateMap.js`](src/config/rbacRoleTemplateMap.js) | Khai báo cấu hình cho `rbac role template map`. | [`templateKeyForOrgRole`](src/config/rbacRoleTemplateMap.js#L42), [`templateKeyForProjectRole`](src/config/rbacRoleTemplateMap.js#L46), [`membershipRoleToTemplateKey`](src/config/rbacRoleTemplateMap.js#L51) |

<a id="tep-src-controllers"></a>

### `src/controllers/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`permission.controller.js`](src/controllers/permission.controller.js) | Kiểm tra `permission` và lấy `user permissions`. | [`checkPermission`](src/controllers/permission.controller.js#L9), [`getUserPermissions`](src/controllers/permission.controller.js#L33), [`getUserRole`](src/controllers/permission.controller.js#L61) |
| [`rbac.controller.js`](src/controllers/rbac.controller.js) | Lấy `catalog`, liệt kê `system permissions`, sao chép `group`, đổi tên `group`. | [`getCatalog`](src/controllers/rbac.controller.js#L13), [`listSystemPermissions`](src/controllers/rbac.controller.js#L17), [`listGroups`](src/controllers/rbac.controller.js#L27), [`cloneGroup`](src/controllers/rbac.controller.js#L45), [`renameGroup`](src/controllers/rbac.controller.js#L113), [`setGroupGrants`](src/controllers/rbac.controller.js#L142), [`listRoleGroups`](src/controllers/rbac.controller.js#L163), +3 mục trong tệp |
| [`role.controller.js`](src/controllers/role.controller.js) | Tạo vai trò, lấy `role by id`, phân công `role to user`, gỡ `role from user`. | [`createRole`](src/controllers/role.controller.js#L14), [`getRoleById`](src/controllers/role.controller.js#L74), [`getRolesByServer`](src/controllers/role.controller.js#L104), [`assignRoleToUser`](src/controllers/role.controller.js#L120), [`removeRoleFromUser`](src/controllers/role.controller.js#L154), [`getUserRoles`](src/controllers/role.controller.js#L187), [`updateRole`](src/controllers/role.controller.js#L203), +4 mục trong tệp |

<a id="tep-src-middleware"></a>

### `src/middleware/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`authenticateOrInternal.js`](src/middleware/authenticateOrInternal.js) | Cung cấp hàm hỗ trợ cho `authenticate or internal` qua `authenticateOrInternal`. | [`authenticateOrInternal`](src/middleware/authenticateOrInternal.js#L8) |
| [`errorHandler.js`](src/middleware/errorHandler.js) | Khai báo dữ liệu cho `error handler`. | — |
| [`internalGatewayAuth.js`](src/middleware/internalGatewayAuth.js) | Cung cấp hàm hỗ trợ cho `internal gateway auth` qua `internalGatewayAuth`. | [`internalGatewayAuth`](src/middleware/internalGatewayAuth.js#L6) |
| [`rbacWriteLimit.js`](src/middleware/rbacWriteLimit.js) | Cung cấp hàm hỗ trợ cho `rbac write limit` qua `rbacWriteLimit`. | [`rbacWriteLimit`](src/middleware/rbacWriteLimit.js#L5) |
| [`requireOrgRoleManager.js`](src/middleware/requireOrgRoleManager.js) | Cung cấp hàm hỗ trợ cho `require org role manager` qua `requireOrgRoleManager`, `requireOrgMember`, `requireSelfOrOrgManager`. | [`requireOrgRoleManager`](src/middleware/requireOrgRoleManager.js#L66), [`requireOrgMember`](src/middleware/requireOrgRoleManager.js#L113), [`requireSelfOrOrgManager`](src/middleware/requireOrgRoleManager.js#L158) |
| [`requireRoleAccess.js`](src/middleware/requireRoleAccess.js) | Cung cấp hàm hỗ trợ cho `require role access` qua `requireRolePermission`. | [`requireRolePermission`](src/middleware/requireRoleAccess.js#L39) |
| [`sendServiceError.js`](src/middleware/sendServiceError.js) | Khai báo dữ liệu cho `send service error` qua `sendServiceError`, `sendErrorFromCatch`, `INTERNAL_ERROR_CODE`. | [`sendServiceError`](src/middleware/sendServiceError.js#L6), [`sendErrorFromCatch`](src/middleware/sendServiceError.js#L7), [`INTERNAL_ERROR_CODE`](src/middleware/sendServiceError.js#L8) |

<a id="tep-src-models"></a>

### `src/models/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`OrganizationPermissionGroup.js`](src/models/OrganizationPermissionGroup.js) | Định nghĩa model Mongoose `OrganizationPermissionGroup` với các trường như `organizationId`, `templateKey`, `specialization`, `name`, `grants`, `isActive`. | [`OrganizationPermissionGroup`](src/models/OrganizationPermissionGroup.js#L23) |
| [`PermissionGroupTemplate.js`](src/models/PermissionGroupTemplate.js) | Định nghĩa model Mongoose `PermissionGroupTemplate` với các trường như `key`, `label`, `description`, `grants`, `isSystem`, `isActive`. | [`PermissionGroupTemplate`](src/models/PermissionGroupTemplate.js#L17) |
| [`Role.js`](src/models/Role.js) | Định nghĩa model Mongoose `Role` với các trường như `name`, `description`, `scope`, `serverId`, `organizationId`, `permissions`. | [`Role`](src/models/Role.js#L76), [`ROLE_SCOPES`](src/models/Role.js#L3) |
| [`RolePermissionGroupBinding.js`](src/models/RolePermissionGroupBinding.js) | Định nghĩa model Mongoose `RolePermissionGroupBinding` với các trường như `organizationId`, `roleId`, `permissionGroupId`, `roleLayer`, `isActive`, `assignedBy`. | [`RolePermissionGroupBinding`](src/models/RolePermissionGroupBinding.js#L36) |
| [`UserRole.js`](src/models/UserRole.js) | Định nghĩa model Mongoose `UserRole` với các trường như `userId`, `serverId`, `roleId`, `assignedBy`, `assignedAt`, `expiresAt`. | [`UserRole`](src/models/UserRole.js#L47) |

<a id="tep-src-routes"></a>

### `src/routes/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`internalRole.routes.js`](src/routes/internalRole.routes.js) | Đăng ký 4 route HTTP cho `internal role`, gồm `POST /purge-by-server/:serverId`, `POST /backfill-role-read`, `POST /backfill-role-read/:serverId`, `GET /server/:serverId/assignments`. Chuyển xử lý tới các handler như `purgeByServerContext`, `backfillRoleRead`, `listAssignmentsByServer`. | [`POST /purge-by-server/:serverId`](src/routes/internalRole.routes.js#L6), [`POST /backfill-role-read`](src/routes/internalRole.routes.js#L12), [`POST /backfill-role-read/:serverId`](src/routes/internalRole.routes.js#L18), [`GET /server/:serverId/assignments`](src/routes/internalRole.routes.js#L25) |
| [`permission.routes.js`](src/routes/permission.routes.js) | Đăng ký 13 route HTTP cho `permission`, gồm `POST /check`, `GET /user/:userId/server/:serverId`, `GET /user/:userId/server/:serverId/role`, `GET /system`. Chuyển xử lý tới các handler như `checkPermission`, `getUserPermissions`, `getUserRole`. | [`POST /check`](src/routes/permission.routes.js#L15), [`GET /user/:userId/server/:serverId`](src/routes/permission.routes.js#L22), [`GET /user/:userId/server/:serverId/role`](src/routes/permission.routes.js#L30), [`GET /system`](src/routes/permission.routes.js#L39), [`GET /catalog`](src/routes/permission.routes.js#L45), [`GET /groups`](src/routes/permission.routes.js#L51), [`POST /groups/clone`](src/routes/permission.routes.js#L58), +6 mục trong tệp |
| [`role.routes.js`](src/routes/role.routes.js) | Đăng ký 9 route HTTP cho vai trò, gồm `POST /`, `GET /server/:serverId`, `POST /assign`, `POST /remove`. Chuyển xử lý tới các handler như `createRole`, `getRolesByServer`, `assignRoleToUser`. | [`POST /`](src/routes/role.routes.js#L15), [`GET /server/:serverId`](src/routes/role.routes.js#L16), [`POST /assign`](src/routes/role.routes.js#L21), [`POST /remove`](src/routes/role.routes.js#L22), [`GET /user/:userId/server/:serverId`](src/routes/role.routes.js#L23), [`GET /:roleId`](src/routes/role.routes.js#L28), [`PATCH /:roleId`](src/routes/role.routes.js#L29), +2 mục trong tệp |

<a id="tep-src-scripts"></a>

### `src/scripts/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`rbacDirectReplace.js`](src/scripts/rbacDirectReplace.js) | Phân tích cú pháp `args` và xác định `organization ids`. | [`parseArgs`](src/scripts/rbacDirectReplace.js#L20), [`resolveOrganizationIds`](src/scripts/rbacDirectReplace.js#L31), [`main`](src/scripts/rbacDirectReplace.js#L44) |
| [`rbacRebindMembers.js`](src/scripts/rbacRebindMembers.js) | Phân tích cú pháp `args`. | [`parseArgs`](src/scripts/rbacRebindMembers.js#L21), [`main`](src/scripts/rbacRebindMembers.js#L31) |

<a id="tep-src-services"></a>

### `src/services/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`permission.service.js`](src/services/permission.service.js) | Tra cứu danh sách quyền và kiểm tra quyền có hiệu lực cho một hành động. | [`checkPermission`](src/services/permission.service.js#L103), [`hasPermission`](src/services/permission.service.js#L153), [`getUserPermissions`](src/services/permission.service.js#L199), [`getUserRole`](src/services/permission.service.js#L235), [`packUserPermissions`](src/services/permission.service.js#L15), [`readCachedGrantCodes`](src/services/permission.service.js#L53), [`readCachedGrantScopes`](src/services/permission.service.js#L60), +2 mục trong tệp |
| [`permissionCacheEntries.js`](src/services/permissionCacheEntries.js) | Tạo `org permission cache entry`. | [`buildOrgPermissionCacheEntry`](src/services/permissionCacheEntries.js#L10), [`buildProjectPermissionCacheEntry`](src/services/permissionCacheEntries.js#L23) |
| [`rbac.service.js`](src/services/rbac.service.js) | Quản lý cấu hình RBAC, mẫu nhóm quyền và liên kết giữa vai trò với nhóm quyền. | [`seedSystemTemplates`](src/services/rbac.service.js#L100), [`getCatalog`](src/services/rbac.service.js#L122), [`listSystemPermissions`](src/services/rbac.service.js#L126), [`cloneTemplate`](src/services/rbac.service.js#L149), [`renameOrganizationGroup`](src/services/rbac.service.js#L207), [`setOrganizationGroupGrants`](src/services/rbac.service.js#L251), [`listOrganizationGroups`](src/services/rbac.service.js#L301), +12 mục trong tệp |
| [`role.service.js`](src/services/role.service.js) | Quản lý vai trò và gán quyền hoặc vai trò cho người dùng. | [`mergeDuplicateSystemRole`](src/services/role.service.js#L107), [`createRole`](src/services/role.service.js#L152), [`getRoleById`](src/services/role.service.js#L227), [`getRolesByServer`](src/services/role.service.js#L241), [`assignRoleToUser`](src/services/role.service.js#L301), [`removeRoleFromUser`](src/services/role.service.js#L368), [`getUserRoles`](src/services/role.service.js#L434), +7 mục trong tệp |

<a id="tep-src-utils"></a>

### `src/utils/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`assignedUserRoles.js`](src/utils/assignedUserRoles.js) | Phân tích cú pháp `object id`, tuần tự hóa `assigned role`, ánh xạ `populated user roles`. | [`parseObjectId`](src/utils/assignedUserRoles.js#L10), [`activeUserRoleQuery`](src/utils/assignedUserRoles.js#L18), [`serializeAssignedRole`](src/utils/assignedUserRoles.js#L27), [`mapPopulatedUserRoles`](src/utils/assignedUserRoles.js#L35) |
| [`invalidatePermissionCache.js`](src/utils/invalidatePermissionCache.js) | Vô hiệu hóa `permissions cache for role`. | [`invalidatePermissionsCacheForRole`](src/utils/invalidatePermissionCache.js#L4) |
| [`permissionPackScope.js`](src/utils/permissionPackScope.js) | Kiểm tra `hierarchy role name`. | [`isHierarchyRoleName`](src/utils/permissionPackScope.js#L5), [`coercePermissionPackScope`](src/utils/permissionPackScope.js#L21) |
| [`rbacTestUnlock.js`](src/utils/rbacTestUnlock.js) | Kiểm tra `test unlock enabled` và kiểm tra điều kiện của `test unlock safe for boot`. | [`isTestUnlockEnabled`](src/utils/rbacTestUnlock.js#L1), [`assertTestUnlockSafeForBoot`](src/utils/rbacTestUnlock.js#L8) |
| [`rbacWriteLimit.js`](src/utils/rbacWriteLimit.js) | Kiểm tra điều kiện của `rbac write allowed` và tạo `rbac write limit error`. | [`assertRbacWriteAllowed`](src/utils/rbacWriteLimit.js#L29), [`createRbacWriteLimitError`](src/utils/rbacWriteLimit.js#L16) |
| [`roleInputPolicy.js`](src/utils/roleInputPolicy.js) | Xác thực dữ liệu `role create input`, kiểm tra điều kiện của `role mutation allowed`, kiểm tra khả năng `use blank legacy`, ánh xạ `mongo duplicate error`. | [`validateRoleCreateInput`](src/utils/roleInputPolicy.js#L114), [`validateRoleUpdateInput`](src/utils/roleInputPolicy.js#L118), [`assertRoleMutationAllowed`](src/utils/roleInputPolicy.js#L133), [`canUseBlankLegacy`](src/utils/roleInputPolicy.js#L156), [`mapMongoDuplicateError`](src/utils/roleInputPolicy.js#L161), [`mapCastError`](src/utils/roleInputPolicy.js#L171) |
| [`roleOrgScope.js`](src/utils/roleOrgScope.js) | Kiểm tra `valid object id`, thu thập `requested org ids`, xác định `role bound org`, tạo `role org filter`. | [`isValidObjectId`](src/utils/roleOrgScope.js#L3), [`collectRequestedOrgIds`](src/utils/roleOrgScope.js#L15), [`resolveRoleBoundOrg`](src/utils/roleOrgScope.js#L30), [`resolveRequestOrg`](src/utils/roleOrgScope.js#L49), [`buildRoleOrgFilter`](src/utils/roleOrgScope.js#L71), [`roleOrgIdsFromDoc`](src/utils/roleOrgScope.js#L80) |

<a id="tep-src-workers"></a>

### `src/workers/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`rbacProjectionConsumer.js`](src/workers/rbacProjectionConsumer.js) | Tiếp nhận sự kiện thay đổi phân quyền để vô hiệu hóa dữ liệu cache liên quan. | [`isConsumerEnabled`](src/workers/rbacProjectionConsumer.js#L28), [`processMessage`](src/workers/rbacProjectionConsumer.js#L71), [`invalidateFromEvent`](src/workers/rbacProjectionConsumer.js#L36), [`runRbacProjectionConsumerLoop`](src/workers/rbacProjectionConsumer.js#L137), [`stopRbacProjectionConsumer`](src/workers/rbacProjectionConsumer.js#L147) |
