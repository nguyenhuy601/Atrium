# Tra cứu chức năng notification-service

Quản lý thông báo theo người dùng, cập nhật số lượng chưa đọc và xử lý thông báo phát sinh từ hàng đợi.

Các đường dẫn mã nguồn tính từ thư mục của service. Mỗi liên kết đến tên hàm mở đúng vị trí định nghĩa.

Tra cứu [chức năng của từng tệp](#tra-cứu-theo-từng-tệp) theo thư mục và tên tệp.

## Chức năng và mã xử lý

| Chức năng | Thư mục | Tệp và hàm xử lý chính |
| --- | --- | --- |
| Tạo, liệt kê và đánh dấu thông báo | `src/controllers/`, `src/services/`, `src/models/` | [`notification.controller.js`](src/controllers/notification.controller.js) · [`createNotification`](src/controllers/notification.controller.js#L92), [`createBulkNotifications`](src/controllers/notification.controller.js#L135), [`getUserNotifications`](src/controllers/notification.controller.js#L183)<br>[`notification.service.js`](src/services/notification.service.js) · [`createNotification`](src/services/notification.service.js#L80), [`createBulkNotifications`](src/services/notification.service.js#L121), [`getUserNotifications`](src/services/notification.service.js#L168)<br>[`Notification.js`](src/models/Notification.js) |
| Số thông báo chưa đọc, cache và realtime | `src/cache/`, `src/services/`, `src/clients/` | [`notificationReadCache.js`](src/cache/notificationReadCache.js) · [`unreadBadgeCacheKey`](src/cache/notificationReadCache.js#L5), [`getCachedUnreadCount`](src/cache/notificationReadCache.js#L16), [`setCachedUnreadCount`](src/cache/notificationReadCache.js#L31)<br>[`notificationUnreadPush.js`](src/services/notificationUnreadPush.js) · [`emitUnreadSnapshots`](src/services/notificationUnreadPush.js#L69), [`targetsFromNotificationDoc`](src/services/notificationUnreadPush.js#L99), [`countUnreadForScope`](src/services/notificationUnreadPush.js#L41)<br>[`realtime.client.js`](src/clients/realtime.client.js) · [`emitRealtimeEvent`](src/clients/realtime.client.js#L10) |
| Phát và xử lý job thông báo | `src/messaging/`, `src/workers/`, `src/` | [`notificationDispatch.publisher.js`](src/messaging/notificationDispatch.publisher.js) · [`publishDispatchJob`](src/messaging/notificationDispatch.publisher.js#L7)<br>[`notificationDispatch.worker.js`](src/workers/notificationDispatch.worker.js) · [`runNotificationDispatchWorkerLoop`](src/workers/notificationDispatch.worker.js#L101), [`processJob`](src/workers/notificationDispatch.worker.js#L36)<br>[`worker.js`](src/worker.js) · [`start`](src/worker.js#L8), [`shutdown`](src/worker.js#L14) |
| Nhận sự kiện tổ chức | `src/workers/` | [`orgEventsConsumer.js`](src/workers/orgEventsConsumer.js) · [`runOrgEventsConsumerLoop`](src/workers/orgEventsConsumer.js#L109), [`processOrgEvent`](src/workers/orgEventsConsumer.js#L39) |

## HTTP

Ghép tiền tố mount với đường dẫn trong bảng để có URL tại service. Đường dẫn `/` giữ nguyên tiền tố. Cột cuối dẫn tới một số hàm xử lý được gọi trực tiếp từ handler.

### `src/app.js`

Tiền tố mount `/`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [GET `/health`](src/app.js#L19) | [callback tại dòng 19](src/app.js#L19) | — |

### `src/routes/notification.routes.js`

Tiền tố mount `/api/notifications`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [POST `/`](src/routes/notification.routes.js#L8) | [`createNotification`](src/controllers/notification.controller.js#L92) | [`publishDispatchJob`](src/messaging/notificationDispatch.publisher.js#L7), [`createNotification`](src/services/notification.service.js#L80), [`_asyncDispatchEnabled`](src/controllers/notification.controller.js#L87) |
| [POST `/bulk`](src/routes/notification.routes.js#L15) | [`createBulkNotifications`](src/controllers/notification.controller.js#L135) | [`publishDispatchJob`](src/messaging/notificationDispatch.publisher.js#L7), [`createBulkNotifications`](src/services/notification.service.js#L121), [`_asyncDispatchEnabled`](src/controllers/notification.controller.js#L87) |
| [GET `/`](src/routes/notification.routes.js#L22) | [`getUserNotifications`](src/controllers/notification.controller.js#L183) | [`getUserNotifications`](src/services/notification.service.js#L168), [`isObjectIdString`](src/utils/notificationScopePolicy.js#L8), [`resolveScopedAccess`](src/controllers/notification.controller.js#L41) |
| [PATCH `/read-friend-related`](src/routes/notification.routes.js#L25) | [`markFriendRelatedRead`](src/controllers/notification.controller.js#L283) | [`markFriendRelatedRead`](src/services/notification.service.js#L395), [`assertNotificationWriteAllowed`](src/utils/notificationWriteLimit.js#L40), [`logNotificationFailure`](src/controllers/notification.controller.js#L17) |
| [PATCH `/read-voice-room-join-request`](src/routes/notification.routes.js#L31) | [`markVoiceRoomJoinRequestRead`](src/controllers/notification.controller.js#L255) | [`markVoiceRoomJoinRequestRead`](src/services/notification.service.js#L344), [`assertNotificationWriteAllowed`](src/utils/notificationWriteLimit.js#L40), [`logNotificationFailure`](src/controllers/notification.controller.js#L17) |
| [PATCH `/internal/read-voice-room-join-request`](src/routes/notification.routes.js#L37) | [`markVoiceRoomJoinRequestReadInternal`](src/controllers/notification.controller.js#L236) | [`markVoiceRoomJoinRequestRead`](src/services/notification.service.js#L344) |
| [PATCH `/:notificationId/read`](src/routes/notification.routes.js#L44) | [`markAsRead`](src/controllers/notification.controller.js#L313) | [`markAsRead`](src/services/notification.service.js#L259), [`isObjectIdString`](src/utils/notificationScopePolicy.js#L8), [`assertNotificationWriteAllowed`](src/utils/notificationWriteLimit.js#L40), [`logNotificationFailure`](src/controllers/notification.controller.js#L17) |
| [PATCH `/read-all`](src/routes/notification.routes.js#L47) | [`markAllAsRead`](src/controllers/notification.controller.js#L339) | [`markAllAsRead`](src/services/notification.service.js#L296), [`assertNotificationWriteAllowed`](src/utils/notificationWriteLimit.js#L40), [`resolveScopedAccess`](src/controllers/notification.controller.js#L41), [`pickScopeRaw`](src/controllers/notification.controller.js#L76), [`logNotificationFailure`](src/controllers/notification.controller.js#L17) |
| [DELETE `/:notificationId`](src/routes/notification.routes.js#L50) | [`deleteNotification`](src/controllers/notification.controller.js#L366) | [`deleteNotification`](src/services/notification.service.js#L452), [`isObjectIdString`](src/utils/notificationScopePolicy.js#L8), [`assertNotificationWriteAllowed`](src/utils/notificationWriteLimit.js#L40), [`logNotificationFailure`](src/controllers/notification.controller.js#L17) |
| [DELETE `/read/all`](src/routes/notification.routes.js#L53) | [`deleteAllRead`](src/controllers/notification.controller.js#L392) | [`deleteAllRead`](src/services/notification.service.js#L482), [`assertNotificationWriteAllowed`](src/utils/notificationWriteLimit.js#L40), [`resolveScopedAccess`](src/controllers/notification.controller.js#L41), [`pickScopeRaw`](src/controllers/notification.controller.js#L76), [`logNotificationFailure`](src/controllers/notification.controller.js#L17) |

## Tra cứu theo từng tệp

Mỗi dòng mô tả một tệp được theo dõi trong Git. Đường dẫn tính từ thư mục của thành phần. Cột cuối dẫn đến các hàm, khai báo hoặc điểm vào tiêu biểu trong tệp.

### Thư mục

- [`./`](#tep-goc)
- [`src/`](#tep-src)
- [`src/cache/`](#tep-src-cache)
- [`src/clients/`](#tep-src-clients)
- [`src/controllers/`](#tep-src-controllers)
- [`src/messaging/`](#tep-src-messaging)
- [`src/middlewares/`](#tep-src-middlewares)
- [`src/models/`](#tep-src-models)
- [`src/routes/`](#tep-src-routes)
- [`src/services/`](#tep-src-services)
- [`src/utils/`](#tep-src-utils)
- [`src/workers/`](#tep-src-workers)

<a id="tep-goc"></a>

### Tệp ở thư mục gốc

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`.dockerignore`](.dockerignore) | Khai báo tệp và thư mục được loại khỏi Docker build context. | — |
| [`Dockerfile`](Dockerfile) | Định nghĩa image và các bước build hoặc khởi chạy thành phần khi đóng gói bằng Docker. | — |
| [`Dockerfile.dockerignore`](Dockerfile.dockerignore) | Khai báo tệp và thư mục được loại khỏi Docker build context. | — |
| [`package-lock.json`](package-lock.json) | Khóa phiên bản dependency npm và cây dependency để tái lập cài đặt. | — |
| [`package.json`](package.json) | Khai báo metadata, dependency npm và các lệnh `start`, `start:worker`, `dev`, `test`, `postinstall`. | — |

<a id="tep-src"></a>

### `src/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`app.js`](src/app.js) | Tạo ứng dụng HTTP, gắn ngữ cảnh người dùng, router thông báo và middleware lỗi. | [`GET /health`](src/app.js#L19) |
| [`server.js`](src/server.js) | Khởi động HTTP server và các phụ thuộc của notification-service. | [`PORT`](src/server.js#L13) |
| [`worker.js`](src/worker.js) | Khởi động tiến trình xử lý thông báo và dừng các consumer khi tiến trình nhận tín hiệu thoát. | [`start`](src/worker.js#L8), [`shutdown`](src/worker.js#L14) |

<a id="tep-src-cache"></a>

### `src/cache/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`notificationReadCache.js`](src/cache/notificationReadCache.js) | Lấy `cached unread count`, đặt `cached unread count`, vô hiệu hóa `unread badge cache`. | [`unreadBadgeCacheKey`](src/cache/notificationReadCache.js#L5), [`getCachedUnreadCount`](src/cache/notificationReadCache.js#L16), [`setCachedUnreadCount`](src/cache/notificationReadCache.js#L31), [`invalidateUnreadBadgeCache`](src/cache/notificationReadCache.js#L43), [`invalidateUnreadForOrg`](src/cache/notificationReadCache.js#L55) |

<a id="tep-src-clients"></a>

### `src/clients/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`organizationMembership.client.js`](src/clients/organizationMembership.client.js) | Kiểm tra điều kiện của `active org membership`. | [`assertActiveOrgMembership`](src/clients/organizationMembership.client.js#L19) |
| [`realtime.client.js`](src/clients/realtime.client.js) | Phát sự kiện `realtime event`. | [`emitRealtimeEvent`](src/clients/realtime.client.js#L10) |

<a id="tep-src-controllers"></a>

### `src/controllers/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`notification.controller.js`](src/controllers/notification.controller.js) | Tạo `notification`, lấy `user notifications`, đánh dấu `voice room join request read internal`, xóa `notification`. | [`_asyncDispatchEnabled`](src/controllers/notification.controller.js#L87), [`createNotification`](src/controllers/notification.controller.js#L92), [`createBulkNotifications`](src/controllers/notification.controller.js#L135), [`getUserNotifications`](src/controllers/notification.controller.js#L183), [`markVoiceRoomJoinRequestReadInternal`](src/controllers/notification.controller.js#L236), [`markVoiceRoomJoinRequestRead`](src/controllers/notification.controller.js#L255), [`markFriendRelatedRead`](src/controllers/notification.controller.js#L283), +4 mục trong tệp |

<a id="tep-src-messaging"></a>

### `src/messaging/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`notificationDispatch.publisher.js`](src/messaging/notificationDispatch.publisher.js) | Phát `dispatch job`. | [`publishDispatchJob`](src/messaging/notificationDispatch.publisher.js#L7) |

<a id="tep-src-middlewares"></a>

### `src/middlewares/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`errorHandler.js`](src/middlewares/errorHandler.js) | Cung cấp hàm hỗ trợ cho `error handler` qua `errorHandler`, `notFoundHandler`. | [`errorHandler`](src/middlewares/errorHandler.js#L29), [`notFoundHandler`](src/middlewares/errorHandler.js#L22) |
| [`gatewayUser.js`](src/middlewares/gatewayUser.js) | Khai báo dữ liệu cho `gateway user` qua `gatewayUserFromTrustedHeaders`. | [`gatewayUserFromTrustedHeaders`](src/middlewares/gatewayUser.js#L3) |
| [`internalNotificationAuth.js`](src/middlewares/internalNotificationAuth.js) | Cung cấp hàm hỗ trợ cho `internal notification auth` qua `internalNotificationAuth`. | [`internalNotificationAuth`](src/middlewares/internalNotificationAuth.js#L8) |
| [`requireUser.js`](src/middlewares/requireUser.js) | Cung cấp hàm hỗ trợ cho `require user` qua `requireUser`. | [`requireUser`](src/middlewares/requireUser.js#L3) |
| [`sendServiceError.js`](src/middlewares/sendServiceError.js) | Khai báo dữ liệu cho `send service error` qua `INTERNAL_ERROR_CODE`. | [`INTERNAL_ERROR_CODE`](src/middlewares/sendServiceError.js#L3) |

<a id="tep-src-models"></a>

### `src/models/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`Notification.js`](src/models/Notification.js) | Định nghĩa model Mongoose `Notification` với các trường như `userId`, `type`, `title`, `content`, `data`, `isRead`. | [`Notification`](src/models/Notification.js#L66) |

<a id="tep-src-routes"></a>

### `src/routes/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`notification.routes.js`](src/routes/notification.routes.js) | Đăng ký 10 route HTTP cho `notification`, gồm `POST /`, `POST /bulk`, `GET /`, `PATCH /read-friend-related`. Chuyển xử lý tới các handler như `createNotification`, `createBulkNotifications`, `getUserNotifications`. | [`POST /`](src/routes/notification.routes.js#L8), [`POST /bulk`](src/routes/notification.routes.js#L15), [`GET /`](src/routes/notification.routes.js#L22), [`PATCH /read-friend-related`](src/routes/notification.routes.js#L25), [`PATCH /read-voice-room-join-request`](src/routes/notification.routes.js#L31), [`PATCH /internal/read-voice-room-join-request`](src/routes/notification.routes.js#L37), [`PATCH /:notificationId/read`](src/routes/notification.routes.js#L44), +3 mục trong tệp |

<a id="tep-src-services"></a>

### `src/services/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`notification.service.js`](src/services/notification.service.js) | Tạo, liệt kê và cập nhật trạng thái đã đọc của thông báo theo người dùng. | [`createNotification`](src/services/notification.service.js#L80), [`createBulkNotifications`](src/services/notification.service.js#L121), [`getUserNotifications`](src/services/notification.service.js#L168), [`markAsRead`](src/services/notification.service.js#L259), [`markAllAsRead`](src/services/notification.service.js#L296), [`markVoiceRoomJoinRequestRead`](src/services/notification.service.js#L344), [`markFriendRelatedRead`](src/services/notification.service.js#L395), +2 mục trong tệp |
| [`notificationUnreadPush.js`](src/services/notificationUnreadPush.js) | Cập nhật và phát số thông báo chưa đọc qua realtime. | [`emitUnreadSnapshots`](src/services/notificationUnreadPush.js#L69), [`targetsFromNotificationDoc`](src/services/notificationUnreadPush.js#L99), [`countUnreadForScope`](src/services/notificationUnreadPush.js#L41) |

<a id="tep-src-utils"></a>

### `src/utils/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`notificationBulkEvents.js`](src/utils/notificationBulkEvents.js) | Tạo `per user bulk events` và chạy `with concurrency`. | [`buildPerUserBulkEvents`](src/utils/notificationBulkEvents.js#L8), [`runWithConcurrency`](src/utils/notificationBulkEvents.js#L21) |
| [`notificationDto.js`](src/utils/notificationDto.js) | Chọn `summary data`. | [`toClientNotification`](src/utils/notificationDto.js#L27), [`pickSummaryData`](src/utils/notificationDto.js#L17) |
| [`notificationErrorMap.js`](src/utils/notificationErrorMap.js) | Tạo `notification error`. | [`createNotificationError`](src/utils/notificationErrorMap.js#L5), [`notFoundError`](src/utils/notificationErrorMap.js#L9), [`validationError`](src/utils/notificationErrorMap.js#L13), [`toNotificationError`](src/utils/notificationErrorMap.js#L21) |
| [`notificationScopePolicy.js`](src/utils/notificationScopePolicy.js) | Kiểm tra `object id string`, xác định `notification scope`, tạo `personal scope filter`. | [`isObjectIdString`](src/utils/notificationScopePolicy.js#L8), [`resolveNotificationScope`](src/utils/notificationScopePolicy.js#L21), [`buildPersonalScopeFilter`](src/utils/notificationScopePolicy.js#L61), [`buildOrganizationScopeFilter`](src/utils/notificationScopePolicy.js#L82), [`buildScopedUserFilter`](src/utils/notificationScopePolicy.js#L97) |
| [`notificationWriteLimit.js`](src/utils/notificationWriteLimit.js) | Kiểm tra điều kiện của `notification write allowed` và tạo `notification rate limit error`. | [`assertNotificationWriteAllowed`](src/utils/notificationWriteLimit.js#L40), [`createNotificationRateLimitError`](src/utils/notificationWriteLimit.js#L29) |

<a id="tep-src-workers"></a>

### `src/workers/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`notificationDispatch.worker.js`](src/workers/notificationDispatch.worker.js) | Nhận job tạo thông báo từ hàng đợi, thực thi và xử lý nhánh lỗi của job. | [`startNotificationDispatchWorker`](src/workers/notificationDispatch.worker.js#L57), [`stopNotificationDispatchWorker`](src/workers/notificationDispatch.worker.js#L107), [`runNotificationDispatchWorkerLoop`](src/workers/notificationDispatch.worker.js#L101) |
| [`orgEventsConsumer.js`](src/workers/orgEventsConsumer.js) | Tiếp nhận sự kiện tổ chức để tạo hoặc cập nhật thông báo liên quan. | [`startOrgEventsConsumer`](src/workers/orgEventsConsumer.js#L67), [`stopOrgEventsConsumer`](src/workers/orgEventsConsumer.js#L115), [`runOrgEventsConsumerLoop`](src/workers/orgEventsConsumer.js#L109) |
