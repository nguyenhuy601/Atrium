# Tra cứu chức năng chat-service

Xử lý tin nhắn DM và tin nhắn kênh, tìm kiếm, phản ứng, bình chọn, trạng thái đã đọc và tệp đính kèm.

Các đường dẫn mã nguồn tính từ thư mục của service. Mỗi liên kết đến tên hàm mở đúng vị trí định nghĩa.

Tra cứu [chức năng của từng tệp](#tra-cứu-theo-từng-tệp) theo thư mục và tên tệp.

## Chức năng và mã xử lý

| Chức năng | Thư mục | Tệp và hàm xử lý chính |
| --- | --- | --- |
| Tin nhắn, lịch sử, tìm kiếm, phản ứng và bình chọn | `src/controllers/`, `src/services/`, `src/models/` | [`message.controller.js`](src/controllers/message.controller.js) · [`deleteDmBetweenUsers`](src/controllers/message.controller.js#L221), [`getMessageInternal`](src/controllers/message.controller.js#L255), [`createCallLogInternal`](src/controllers/message.controller.js#L271)<br>[`message.service.js`](src/services/message.service.js) · [`ensureDmConversation`](src/services/message.service.js#L125), [`createMessage`](src/services/message.service.js#L151), [`createCallLogMessage`](src/services/message.service.js#L196)<br>[`Message.js`](src/models/Message.js) |
| Vị trí đọc trong kênh | `src/services/`, `src/models/` | [`roomReadCursor.service.js`](src/services/roomReadCursor.service.js) · [`listCursorsForRoom`](src/services/roomReadCursor.service.js#L26), [`markRoomReadUpTo`](src/services/roomReadCursor.service.js#L36), [`getCursorMapForUserRooms`](src/services/roomReadCursor.service.js#L108)<br>[`RoomReadCursor.js`](src/models/RoomReadCursor.js) |
| Tệp đính kèm, quyền đọc và dọn tệp | `src/utils/`, `src/jobs/` | [`storageUpload.js`](src/utils/storageUpload.js) · [`uploadBuffer`](src/utils/storageUpload.js#L31), [`isFirebaseBillingOrPermissionError`](src/utils/storageUpload.js#L5)<br>[`storageRead.js`](src/utils/storageRead.js) · [`normalizeStoragePath`](src/utils/storageRead.js#L6), [`assertAllowedStoragePath`](src/utils/storageRead.js#L10), [`guessFileNameFromPath`](src/utils/storageRead.js#L26)<br>[`storageAccess.js`](src/utils/storageAccess.js) · [`isStorageReadStrict`](src/utils/storageAccess.js#L16), [`isOwnTempPath`](src/utils/storageAccess.js#L24), [`decideStorageRead`](src/utils/storageAccess.js#L36)<br>[`storageGc.js`](src/jobs/storageGc.js) · [`startStorageGcScheduler`](src/jobs/storageGc.js#L8) |
| Kiểm tra quyền truy cập kênh và dự án | `src/services/`, `src/utils/` | [`orgAccessReadModel.js`](src/services/orgAccessReadModel.js) · [`resolveOrgChannelAccess`](src/services/orgAccessReadModel.js#L93), [`invalidateLocalOrgAcl`](src/services/orgAccessReadModel.js#L141), [`normalizeAclPayload`](src/services/orgAccessReadModel.js#L21)<br>[`projectMembershipReadModel.js`](src/services/projectMembershipReadModel.js) · [`listProjectIdsForUser`](src/services/projectMembershipReadModel.js#L8), [`listAllProjectIdsForUser`](src/services/projectMembershipReadModel.js#L78), [`hasActiveProjectMembership`](src/services/projectMembershipReadModel.js#L18)<br>[`messageAccess.js`](src/utils/messageAccess.js) · [`resolveParticipantId`](src/utils/messageAccess.js#L1), [`assertCanAccessMessage`](src/utils/messageAccess.js#L11), [`assertCanMarkMessageAsRead`](src/utils/messageAccess.js#L40) |
| Nhận tin DM từ hàng đợi | `src/workers/` | [`friendDmConsumer.js`](src/workers/friendDmConsumer.js) · [`runFriendDmConsumerLoop`](src/workers/friendDmConsumer.js#L163), [`processPayload`](src/workers/friendDmConsumer.js#L42) |
| Xử lý sự kiện tổ chức và dự án | `src/workers/` | [`orgEventsConsumer.js`](src/workers/orgEventsConsumer.js) · [`runOrgEventsConsumerLoop`](src/workers/orgEventsConsumer.js#L118), [`processOrgEvent`](src/workers/orgEventsConsumer.js#L30)<br>[`projectChatEventsConsumer.js`](src/workers/projectChatEventsConsumer.js) · [`runProjectChatEventsConsumerLoop`](src/workers/projectChatEventsConsumer.js#L241), [`processProjectChatEvent`](src/workers/projectChatEventsConsumer.js#L168), [`processWorkActivity`](src/workers/projectChatEventsConsumer.js#L113) |

Kết nối realtime mặc định đi qua namespace `/chat` của [socket-service](../socket-service/FUNCTION_MAP.md). Hai namespace trong `src/socket/` của chat-service phục vụ cấu hình tương thích cũ.

## HTTP

Ghép tiền tố mount với đường dẫn trong bảng để có URL tại service. Đường dẫn `/` giữ nguyên tiền tố. Cột cuối dẫn tới một số hàm xử lý được gọi trực tiếp từ handler.

### `src/app.js`

Tiền tố mount `/`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [POST `/api/messages/storage/upload`](src/app.js#L23) | [`uploadStorageObject`](src/controllers/message.controller.js#L432) | [`isEnabled`](src/utils/firebaseStorage.js#L25), [`isEnabled`](src/utils/objectStorage.js#L12), [`sanitizeFileName`](src/utils/firebaseStorage.js#L162), [`uploadBuffer`](src/utils/storageUpload.js#L31), [`getBucket`](src/utils/objectStorage.js#L21) |
| [GET `/api/messages/storage/object`](src/app.js#L29) | [`downloadStorageObject`](src/controllers/message.controller.js#L531) | [`requireUserId`](src/utils/validateInput.js#L30), [`assertAllowedStoragePath`](src/utils/storageRead.js#L10), [`decideStorageRead`](src/utils/storageAccess.js#L36), [`isStorageReadStrict`](src/utils/storageAccess.js#L16), [`openStorageObjectReadStream`](src/utils/storageRead.js#L72) |
| [GET `/health`](src/app.js#L35) | [callback tại dòng 35](src/app.js#L35) | — |

### `src/routes/message.routes.js`

Tiền tố mount `/api/messages`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [POST `/internal/dm/delete-between`](src/routes/message.routes.js#L46) | [`deleteDmBetweenUsers`](src/controllers/message.controller.js#L221) | [`deleteDirectMessagesBetweenUsers`](src/services/message.service.js#L861), [`emitRealtimeEvent`](src/clients/realtime.client.js#L10) |
| [GET `/internal/messages/:messageId`](src/routes/message.routes.js#L52) | [`getMessageInternal`](src/controllers/message.controller.js#L255) | [`getMessageById`](src/services/message.service.js#L217), [`chatMessageNotFound`](src/controllers/message.controller.js#L68) |
| [PATCH `/internal/messages/:messageId/file-promoted`](src/routes/message.routes.js#L58) | [`promoteMessageFileInternal`](src/controllers/message.controller.js#L311) | [`promoteFileForTask`](src/services/message.service.js#L933), [`chatMessageNotFound`](src/controllers/message.controller.js#L68) |
| [GET `/internal/storage/signed-read`](src/routes/message.routes.js#L64) | [`getSignedReadUrlInternal`](src/controllers/message.controller.js#L332) | [`isEnabled`](src/utils/firebaseStorage.js#L25), [`getSignedReadUrl`](src/utils/firebaseStorage.js#L118), [`chatForbidden`](src/controllers/message.controller.js#L76) |
| [POST `/internal/purge-organization-messages`](src/routes/message.routes.js#L70) | [`purgeOrganizationMessagesInternal`](src/controllers/message.controller.js#L1743) | — |
| [POST `/internal/call-log`](src/routes/message.routes.js#L76) | [`createCallLogInternal`](src/controllers/message.controller.js#L271) | [`createCallLogMessage`](src/services/message.service.js#L196), [`attachSignedReadUrlToMessage`](src/utils/attachSignedReadUrls.js#L117), [`emitRealtimeEvent`](src/clients/realtime.client.js#L10) |
| [POST `/internal/system-channel-message`](src/routes/message.routes.js#L82) | [`createSystemChannelMessageInternal`](src/controllers/message.controller.js#L1761) | [`createMessage`](src/services/message.service.js#L151), [`attachSignedReadUrlToMessage`](src/utils/attachSignedReadUrls.js#L117), [`parseMessageRefs`](src/utils/messageRefs.js#L17), [`emitRealtimeEvent`](src/clients/realtime.client.js#L10) |
| [POST `/storage/signed-upload`](src/routes/message.routes.js#L92) | [`createSignedUploadUrl`](src/controllers/message.controller.js#L363) | [`isEnabled`](src/utils/firebaseStorage.js#L25), [`sanitizeFileName`](src/utils/firebaseStorage.js#L162), [`getSignedUploadUrl`](src/utils/firebaseStorage.js#L75) |
| [POST `/`](src/routes/message.routes.js#L99) | [`createMessage`](src/controllers/message.controller.js#L631) | [`hasActiveProjectMembership`](src/services/projectMembershipReadModel.js#L18), [`getMessageById`](src/services/message.service.js#L217), [`createMessage`](src/services/message.service.js#L151), [`listContextCallAudienceUserIds`](src/services/projectMembershipReadModel.js#L48), [`isContextCallEnabled`](src/utils/contextCallVisibility.js#L10) |
| [GET `/stats/summary`](src/routes/message.routes.js#L102) | [`getMessageStatsSummary`](src/controllers/message.controller.js#L959) | [`countIncomingMessagesInRange`](src/services/message.service.js#L246), [`countUnreadIncoming`](src/services/message.service.js#L266), [`chatUnauthorized`](src/controllers/message.controller.js#L60) |
| [GET `/unread/org`](src/routes/message.routes.js#L105) | [`getUnreadOrgMessagesFeed`](src/controllers/message.controller.js#L921) | [`findUnreadOrgRoomMessages`](src/services/message.service.js#L288), [`attachSignedReadUrlsToMessages`](src/utils/attachSignedReadUrls.js#L51), [`chatUnauthorized`](src/controllers/message.controller.js#L60) |
| [GET `/search`](src/routes/message.routes.js#L108) | [`searchMessages`](src/controllers/message.controller.js#L1061) | [`searchOrgMessages`](src/services/message.service.js#L965), [`attachSignedReadUrlsToMessages`](src/utils/attachSignedReadUrls.js#L51), [`parseTrustedAllowedRoomIds`](src/controllers/message.controller.js#L203), [`fetchAccessibleChannelIds`](src/controllers/message.controller.js#L197), [`chatForbidden`](src/controllers/message.controller.js#L76) |
| [GET `/`](src/routes/message.routes.js#L111) | [`getMessages`](src/controllers/message.controller.js#L1189) | [`countUnreadByPeer`](src/services/message.service.js#L538), [`listLastDmByPeer`](src/services/message.service.js#L573), [`searchDmMessages`](src/services/message.service.js#L1152), [`markConversationAsRead`](src/services/message.service.js#L504), [`markRoomReadUpTo`](src/services/roomReadCursor.service.js#L36) |
| [GET `/:messageId`](src/routes/message.routes.js#L114) | [`getMessageById`](src/controllers/message.controller.js#L1009) | [`getMessageById`](src/services/message.service.js#L217), [`requireObjectId`](src/utils/validateInput.js#L4), [`requireUserId`](src/utils/validateInput.js#L30), [`attachSignedReadUrlToMessage`](src/utils/attachSignedReadUrls.js#L117), [`chatMessageNotFound`](src/controllers/message.controller.js#L68) |
| [PATCH `/:messageId/read`](src/routes/message.routes.js#L117) | [`markAsRead`](src/controllers/message.controller.js#L1428) | [`getMessageById`](src/services/message.service.js#L217), [`markAsRead`](src/services/message.service.js#L464), [`attachSignedReadUrlToMessage`](src/utils/attachSignedReadUrls.js#L117), [`chatMessageNotFound`](src/controllers/message.controller.js#L68), [`resolveParticipantId`](src/controllers/message.controller.js#L92) |
| [DELETE `/:messageId`](src/routes/message.routes.js#L120) | [`deleteMessage`](src/controllers/message.controller.js#L1613) | [`getMessageById`](src/services/message.service.js#L217), [`deleteMessage`](src/services/message.service.js#L791), [`requireObjectId`](src/utils/validateInput.js#L4), [`requireUserId`](src/utils/validateInput.js#L30), [`fetchAccessibleChannelPermissionMatrix`](src/utils/orgChannelPermissions.js#L6) |
| [PATCH `/:messageId/recall`](src/routes/message.routes.js#L127) | [`recallMessage`](src/controllers/message.controller.js#L1662) | [`recallMessage`](src/services/message.service.js#L821), [`attachSignedReadUrlToMessage`](src/utils/attachSignedReadUrls.js#L117), [`emitDmToParticipants`](src/controllers/message.controller.js#L157) |
| [POST `/:messageId/reactions`](src/routes/message.routes.js#L134) | [`addReaction`](src/controllers/message.controller.js#L1509) | [`getMessageById`](src/services/message.service.js#L217), [`addReaction`](src/services/message.service.js#L622), [`attachSignedReadUrlToMessage`](src/utils/attachSignedReadUrls.js#L117), [`emitRealtimeEvent`](src/clients/realtime.client.js#L10), [`chatMessageNotFound`](src/controllers/message.controller.js#L68) |
| [DELETE `/:messageId/reactions/:emoji`](src/routes/message.routes.js#L139) | [`removeReaction`](src/controllers/message.controller.js#L1543) | [`getMessageById`](src/services/message.service.js#L217), [`removeReaction`](src/services/message.service.js#L750), [`attachSignedReadUrlToMessage`](src/utils/attachSignedReadUrls.js#L117), [`emitRealtimeEvent`](src/clients/realtime.client.js#L10), [`chatMessageNotFound`](src/controllers/message.controller.js#L68) |
| [POST `/:messageId/votes`](src/routes/message.routes.js#L145) | [`votePoll`](src/controllers/message.controller.js#L1580) | [`getMessageById`](src/services/message.service.js#L217), [`votePoll`](src/services/message.service.js#L681), [`attachSignedReadUrlToMessage`](src/utils/attachSignedReadUrls.js#L117), [`emitRealtimeEvent`](src/clients/realtime.client.js#L10), [`chatMessageNotFound`](src/controllers/message.controller.js#L68) |
| [PATCH `/:messageId/edit`](src/routes/message.routes.js#L152) | [`editMessage`](src/controllers/message.controller.js#L1696) | [`editMessage`](src/services/message.service.js#L891), [`attachSignedReadUrlToMessage`](src/utils/attachSignedReadUrls.js#L117), [`emitRealtimeEvent`](src/clients/realtime.client.js#L10), [`emitDmToParticipants`](src/controllers/message.controller.js#L157) |
| [PATCH `/:messageId`](src/routes/message.routes.js#L159) | [`editMessage`](src/controllers/message.controller.js#L1696) | [`editMessage`](src/services/message.service.js#L891), [`attachSignedReadUrlToMessage`](src/utils/attachSignedReadUrls.js#L117), [`emitRealtimeEvent`](src/clients/realtime.client.js#L10), [`emitDmToParticipants`](src/controllers/message.controller.js#L157) |

## Sự kiện Socket.IO

### Namespace /friends khi CHAT_SOCKET_ENABLED bật

| Sự kiện | Vị trí callback | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| `send_message` | [callback tại dòng 14](src/socket/friend.socket.js#L14) | [`createMessage`](src/services/message.service.js#L151), [`assertDmCanSend`](src/utils/verifyDmRelationship.js#L128) |
| `mark_read` | [callback tại dòng 59](src/socket/friend.socket.js#L59) | [`markAsRead`](src/services/message.service.js#L464) |
| `typing` | [callback tại dòng 73](src/socket/friend.socket.js#L73) | — |
| `stop_typing` | [callback tại dòng 83](src/socket/friend.socket.js#L83) | — |
| `disconnect` | [callback tại dòng 94](src/socket/friend.socket.js#L94) | — |

### Namespace /servers khi CHAT_SOCKET_ENABLED bật

| Sự kiện | Vị trí callback | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| `join_room` | [callback tại dòng 11](src/socket/server.socket.js#L11) | — |
| `leave_room` | [callback tại dòng 29](src/socket/server.socket.js#L29) | — |
| `send_message` | [callback tại dòng 38](src/socket/server.socket.js#L38) | [`createMessage`](src/services/message.service.js#L151), [`assertCanWriteInOrgChannel`](src/utils/orgChannelPermissions.js#L20) |
| `mark_read` | [callback tại dòng 75](src/socket/server.socket.js#L75) | [`markAsRead`](src/services/message.service.js#L464) |
| `typing` | [callback tại dòng 89](src/socket/server.socket.js#L89) | — |
| `stop_typing` | [callback tại dòng 100](src/socket/server.socket.js#L100) | — |
| `disconnect` | [callback tại dòng 112](src/socket/server.socket.js#L112) | — |

## Tra cứu theo từng tệp

Mỗi dòng mô tả một tệp được theo dõi trong Git. Đường dẫn tính từ thư mục của thành phần. Cột cuối dẫn đến các hàm, khai báo hoặc điểm vào tiêu biểu trong tệp.

### Thư mục

- [`./`](#tep-goc)
- [`src/`](#tep-src)
- [`src/clients/`](#tep-src-clients)
- [`src/config/`](#tep-src-config)
- [`src/controllers/`](#tep-src-controllers)
- [`src/events/`](#tep-src-events)
- [`src/jobs/`](#tep-src-jobs)
- [`src/middleware/`](#tep-src-middleware)
- [`src/models/`](#tep-src-models)
- [`src/routes/`](#tep-src-routes)
- [`src/scripts/`](#tep-src-scripts)
- [`src/services/`](#tep-src-services)
- [`src/socket/`](#tep-src-socket)
- [`src/utils/`](#tep-src-utils)
- [`src/workers/`](#tep-src-workers)

<a id="tep-goc"></a>

### Tệp ở thư mục gốc

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`.dockerignore`](.dockerignore) | Khai báo tệp và thư mục được loại khỏi Docker build context. | — |
| [`Dockerfile`](Dockerfile) | Định nghĩa image và các bước build hoặc khởi chạy thành phần khi đóng gói bằng Docker. | — |
| [`Dockerfile.dockerignore`](Dockerfile.dockerignore) | Khai báo tệp và thư mục được loại khỏi Docker build context. | — |
| [`README.md`](README.md) | Hướng dẫn cấu hình và sử dụng chat-service. | — |
| [`package-lock.json`](package-lock.json) | Khóa phiên bản dependency npm và cây dependency để tái lập cài đặt. | — |
| [`package.json`](package.json) | Khai báo metadata, dependency npm và các lệnh `start`, `dev`, `backfill:dm-conversation`, `test`, `postinstall`. | — |

<a id="tep-src"></a>

### `src/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`app.js`](src/app.js) | Tạo ứng dụng Express và gắn router tin nhắn. Đăng ký upload và download tệp trước bộ phân tích JSON. | [`POST /api/messages/storage/upload`](src/app.js#L23), [`GET /api/messages/storage/object`](src/app.js#L29), [`GET /health`](src/app.js#L35) |
| [`server.js`](src/server.js) | Khởi động HTTP server, consumer sự kiện, lịch dọn tệp và Socket.IO tương thích cũ khi được cấu hình. | [`PORT`](src/server.js#L27), [`isChatSocketEnabled`](src/server.js#L29) |

<a id="tep-src-clients"></a>

### `src/clients/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`orgProjectChannel.client.js`](src/clients/orgProjectChannel.client.js) | Xác định `project channel id`. | [`resolveProjectChannelId`](src/clients/orgProjectChannel.client.js#L11) |
| [`realtime.client.js`](src/clients/realtime.client.js) | Phát sự kiện `realtime event`. | [`emitRealtimeEvent`](src/clients/realtime.client.js#L10) |
| [`userService.client.js`](src/clients/userService.client.js) | Lấy `user profile by id internal`. | [`fetchUserProfileByIdInternal`](src/clients/userService.client.js#L3) |

<a id="tep-src-config"></a>

### `src/config/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`fileRetention.js`](src/config/fileRetention.js) | Kiểm tra `mime denied`. | [`ttlMsForRetentionContext`](src/config/fileRetention.js#L8), [`baseMimeType`](src/config/fileRetention.js#L66), [`isMimeDenied`](src/config/fileRetention.js#L70), [`isMimeAllowed`](src/config/fileRetention.js#L74) |

<a id="tep-src-controllers"></a>

### `src/controllers/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`message.controller.js`](src/controllers/message.controller.js) | Nhận request cho tin nhắn, tìm kiếm, trạng thái đã đọc, phản ứng, bình chọn và tệp đính kèm. | [`deleteDmBetweenUsers`](src/controllers/message.controller.js#L221), [`getMessageInternal`](src/controllers/message.controller.js#L255), [`createCallLogInternal`](src/controllers/message.controller.js#L271), [`promoteMessageFileInternal`](src/controllers/message.controller.js#L311), [`getSignedReadUrlInternal`](src/controllers/message.controller.js#L332), [`createSignedUploadUrl`](src/controllers/message.controller.js#L363), [`uploadStorageObject`](src/controllers/message.controller.js#L432), +19 mục trong tệp |

<a id="tep-src-events"></a>

### `src/events/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`message.event.js`](src/events/message.event.js) | Khai báo dữ liệu cho `message event` qua `messageEvent`. | [`messageEvent`](src/events/message.event.js#L30) |

<a id="tep-src-jobs"></a>

### `src/jobs/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`storageGc.js`](src/jobs/storageGc.js) | Lập lịch và thực thi việc dọn tệp đính kèm theo chính sách lưu giữ. | [`startStorageGcScheduler`](src/jobs/storageGc.js#L8) |

<a id="tep-src-middleware"></a>

### `src/middleware/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`errorHandler.js`](src/middleware/errorHandler.js) | Cung cấp hàm hỗ trợ cho `error handler` qua `errorHandler`, `notFoundHandler`. | [`errorHandler`](src/middleware/errorHandler.js#L39), [`notFoundHandler`](src/middleware/errorHandler.js#L32) |
| [`sendServiceError.js`](src/middleware/sendServiceError.js) | Khai báo dữ liệu cho `send service error` qua `sendServiceError`, `sendErrorFromCatch`, `INTERNAL_ERROR_CODE`. | [`sendServiceError`](src/middleware/sendServiceError.js#L6), [`sendErrorFromCatch`](src/middleware/sendServiceError.js#L7), [`INTERNAL_ERROR_CODE`](src/middleware/sendServiceError.js#L8) |
| [`userWriteRateLimit.js`](src/middleware/userWriteRateLimit.js) | Tạo `user write rate limiter`. | [`createUserWriteRateLimiter`](src/middleware/userWriteRateLimit.js#L22) |

<a id="tep-src-models"></a>

### `src/models/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`Conversation.js`](src/models/Conversation.js) | Định nghĩa model Mongoose `Conversation` với các trường như `type`, `members`, `organizationId`. | [`Conversation`](src/models/Conversation.js#L32) |
| [`Message.js`](src/models/Message.js) | Định nghĩa model Mongoose `Message` với các trường như `senderId`, `receiverId`, `roomId`, `conversationId`, `content`, `messageType`. | [`Message`](src/models/Message.js#L191) |
| [`RoomReadCursor.js`](src/models/RoomReadCursor.js) | Định nghĩa model Mongoose `RoomReadCursor` với các trường như `roomId`, `userId`, `lastReadMessageId`, `lastReadAt`. | [`RoomReadCursor`](src/models/RoomReadCursor.js#L39) |
| [`UserOrgChannelAccess.js`](src/models/UserOrgChannelAccess.js) | Định nghĩa model Mongoose `UserOrgChannelAccess` với các trường như `userId`, `organizationId`, `channelIds`, `permissionsByChannelId`, `scope`, `updatedAt`. | [`UserOrgChannelAccess`](src/models/UserOrgChannelAccess.js#L19) |
| [`UserProjectMembership.js`](src/models/UserProjectMembership.js) | Định nghĩa model Mongoose `UserProjectMembership` với các trường như `userId`, `organizationId`, `projectIds`, `updatedAt`. | [`UserProjectMembership`](src/models/UserProjectMembership.js#L17) |

<a id="tep-src-routes"></a>

### `src/routes/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`message.routes.js`](src/routes/message.routes.js) | Đăng ký 22 route HTTP cho `message`, gồm `POST /internal/dm/delete-between`, `GET /internal/messages/:messageId`, `PATCH /internal/messages/:messageId/file-promoted`, `GET /internal/storage/signed-read`. Chuyển xử lý tới các handler như `deleteDmBetweenUsers`, `getMessageInternal`, `promoteMessageFileInternal`. | [`POST /internal/dm/delete-between`](src/routes/message.routes.js#L46), [`GET /internal/messages/:messageId`](src/routes/message.routes.js#L52), [`PATCH /internal/messages/:messageId/file-promoted`](src/routes/message.routes.js#L58), [`GET /internal/storage/signed-read`](src/routes/message.routes.js#L64), [`POST /internal/purge-organization-messages`](src/routes/message.routes.js#L70), [`POST /internal/call-log`](src/routes/message.routes.js#L76), [`POST /internal/system-channel-message`](src/routes/message.routes.js#L82), +15 mục trong tệp |

<a id="tep-src-scripts"></a>

### `src/scripts/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`backfillDmConversationId.js`](src/scripts/backfillDmConversationId.js) | Phân tích cú pháp `args`, đảm bảo có `conversation`, chạy `backfill dm conversation id`. | [`parseArgs`](src/scripts/backfillDmConversationId.js#L11), [`ensureConversation`](src/scripts/backfillDmConversationId.js#L18), [`run`](src/scripts/backfillDmConversationId.js#L40) |
| [`backfillMessageSearchIndex.js`](src/scripts/backfillMessageSearchIndex.js) | Phân tích cú pháp `args`. | [`BATCH`](src/scripts/backfillMessageSearchIndex.js#L28), [`parseArgs`](src/scripts/backfillMessageSearchIndex.js#L30), [`main`](src/scripts/backfillMessageSearchIndex.js#L39) |
| [`registerShared.js`](src/scripts/registerShared.js) | Đăng ký `shared`. | [`registerShared`](src/scripts/registerShared.js#L20) |

<a id="tep-src-services"></a>

### `src/services/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`message.service.js`](src/services/message.service.js) | Lưu và truy vấn tin nhắn, xử lý tương tác trên tin nhắn và kiểm tra phạm vi đọc hoặc sửa. | [`ensureDmConversation`](src/services/message.service.js#L125), [`createMessage`](src/services/message.service.js#L151), [`createCallLogMessage`](src/services/message.service.js#L196), [`getMessageById`](src/services/message.service.js#L217), [`countIncomingMessagesInRange`](src/services/message.service.js#L246), [`countUnreadIncoming`](src/services/message.service.js#L266), [`findUnreadOrgRoomMessages`](src/services/message.service.js#L288), +18 mục trong tệp |
| [`orgAccessReadModel.js`](src/services/orgAccessReadModel.js) | Xác định `org channel access`, vô hiệu hóa `local org acl`, chuẩn hóa `acl payload`. | [`resolveOrgChannelAccess`](src/services/orgAccessReadModel.js#L93), [`invalidateLocalOrgAcl`](src/services/orgAccessReadModel.js#L141), [`normalizeAclPayload`](src/services/orgAccessReadModel.js#L21) |
| [`orgServiceCircuit.js`](src/services/orgServiceCircuit.js) | Kiểm tra `open`, ghi nhận `success`, tạo `circuit open error`. | [`isOpen`](src/services/orgServiceCircuit.js#L7), [`recordSuccess`](src/services/orgServiceCircuit.js#L16), [`recordFailure`](src/services/orgServiceCircuit.js#L21), [`createCircuitOpenError`](src/services/orgServiceCircuit.js#L28) |
| [`projectMembershipReadModel.js`](src/services/projectMembershipReadModel.js) | Liệt kê `project ids for user`, kiểm tra sự hiện diện của `active project membership`, áp dụng `member changed`. | [`listProjectIdsForUser`](src/services/projectMembershipReadModel.js#L8), [`listAllProjectIdsForUser`](src/services/projectMembershipReadModel.js#L78), [`hasActiveProjectMembership`](src/services/projectMembershipReadModel.js#L18), [`applyMemberChanged`](src/services/projectMembershipReadModel.js#L25), [`listContextCallAudienceUserIds`](src/services/projectMembershipReadModel.js#L48), [`visibilityMongoClauseForViewer`](src/services/projectMembershipReadModel.js#L85) |
| [`roomReadCursor.service.js`](src/services/roomReadCursor.service.js) | Lưu và tra cứu vị trí đã đọc của người dùng trong phòng chat. | [`listCursorsForRoom`](src/services/roomReadCursor.service.js#L26), [`markRoomReadUpTo`](src/services/roomReadCursor.service.js#L36), [`getCursorMapForUserRooms`](src/services/roomReadCursor.service.js#L108), [`receiptForOutgoingMessage`](src/services/roomReadCursor.service.js#L134), [`cursorDto`](src/services/roomReadCursor.service.js#L16) |

<a id="tep-src-socket"></a>

### `src/socket/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`friend.socket.js`](src/socket/friend.socket.js) | Đăng ký callback Socket.IO cho `send_message`, `mark_read`, `typing`, `stop_typing`, `disconnect`. | [`friendSocket`](src/socket/friend.socket.js#L5), [`send_message`](src/socket/friend.socket.js#L14), [`mark_read`](src/socket/friend.socket.js#L59), [`typing`](src/socket/friend.socket.js#L73), [`stop_typing`](src/socket/friend.socket.js#L83), [`disconnect`](src/socket/friend.socket.js#L94) |
| [`index.js`](src/socket/index.js) | Khởi tạo `socket`. | [`initializeSocket`](src/socket/index.js#L7) |
| [`server.socket.js`](src/socket/server.socket.js) | Đăng ký callback Socket.IO cho `join_room`, `leave_room`, `send_message`, `mark_read`, `typing`. | [`serverSocket`](src/socket/server.socket.js#L5), [`join_room`](src/socket/server.socket.js#L11), [`leave_room`](src/socket/server.socket.js#L29), [`send_message`](src/socket/server.socket.js#L38), [`mark_read`](src/socket/server.socket.js#L75), [`typing`](src/socket/server.socket.js#L89), [`stop_typing`](src/socket/server.socket.js#L100), +1 mục trong tệp |

<a id="tep-src-utils"></a>

### `src/utils/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`attachSignedReadUrls.js`](src/utils/attachSignedReadUrls.js) | Gắn `signed read urls to messages` và vô hiệu hóa `signed read cache for storage path`. | [`attachSignedReadUrlsToMessages`](src/utils/attachSignedReadUrls.js#L51), [`attachSignedReadUrlToMessage`](src/utils/attachSignedReadUrls.js#L117), [`invalidateSignedReadCacheForStoragePath`](src/utils/attachSignedReadUrls.js#L36) |
| [`chatErrorMap.js`](src/utils/chatErrorMap.js) | Kiểm tra `user message type allowed` và tạo `chat error`. | [`isUserMessageTypeAllowed`](src/utils/chatErrorMap.js#L11), [`createChatError`](src/utils/chatErrorMap.js#L19), [`toChatError`](src/utils/chatErrorMap.js#L37), [`isDuplicateKeyError`](src/utils/chatErrorMap.js#L57) |
| [`contextCallVisibility.js`](src/utils/contextCallVisibility.js) | Kiểm tra `context call enabled`, phân tích cú pháp `visibility`, hợp nhất `mongo filter`. | [`isContextCallEnabled`](src/utils/contextCallVisibility.js#L10), [`isContextVisibleToRoom`](src/utils/contextCallVisibility.js#L17), [`parseVisibility`](src/utils/contextCallVisibility.js#L25), [`isProjectIntersectionVisibility`](src/utils/contextCallVisibility.js#L36), [`viewerCanSeePayload`](src/utils/contextCallVisibility.js#L49), [`mongoVisibilityFilter`](src/utils/contextCallVisibility.js#L58), [`mergeMongoFilter`](src/utils/contextCallVisibility.js#L69), +1 mục trong tệp |
| [`crossTeamContextNotify.js`](src/utils/crossTeamContextNotify.js) | Kiểm tra `cross team notify enabled`. | [`isCrossTeamNotifyEnabled`](src/utils/crossTeamContextNotify.js#L17), [`maybeNotifyCrossTeamContext`](src/utils/crossTeamContextNotify.js#L97) |
| [`dmPushNotification.js`](src/utils/dmPushNotification.js) | Cung cấp hàm hỗ trợ cho `dm push notification` qua `maybeNotifyDmReceived`. | [`maybeNotifyDmReceived`](src/utils/dmPushNotification.js#L51) |
| [`firebaseStorage.js`](src/utils/firebaseStorage.js) | Kiểm tra `enabled`, lấy `bucket`, tải lên `object buffer`, xóa `object`. | [`isEnabled`](src/utils/firebaseStorage.js#L25), [`getBucket`](src/utils/firebaseStorage.js#L34), [`getSignedUploadUrl`](src/utils/firebaseStorage.js#L75), [`getSignedReadUrl`](src/utils/firebaseStorage.js#L118), [`uploadObjectBuffer`](src/utils/firebaseStorage.js#L100), [`deleteObject`](src/utils/firebaseStorage.js#L133), [`copyObject`](src/utils/firebaseStorage.js#L150), +1 mục trong tệp |
| [`friendChatFocus.js`](src/utils/friendChatFocus.js) | Kiểm tra `on friend chat page`. | [`isOnFriendChatPage`](src/utils/friendChatFocus.js#L10) |
| [`messageAccess.js`](src/utils/messageAccess.js) | Xác định `participant id` và kiểm tra điều kiện của `can access message`. | [`resolveParticipantId`](src/utils/messageAccess.js#L1), [`assertCanAccessMessage`](src/utils/messageAccess.js#L11), [`assertCanMarkMessageAsRead`](src/utils/messageAccess.js#L40) |
| [`messageDto.js`](src/utils/messageDto.js) | Cung cấp hàm hỗ trợ cho `message dto` qua `toClientMessage`, `slimFileMeta`. | [`toClientMessage`](src/utils/messageDto.js#L63), [`slimFileMeta`](src/utils/messageDto.js#L4) |
| [`messageKeywordScore.js`](src/utils/messageKeywordScore.js) | Kiểm tra `message search rank enabled`, tách token cho `message text`, chấm điểm `message text`, xếp hạng `messages by keyword`. | [`isMessageSearchRankEnabled`](src/utils/messageKeywordScore.js#L6), [`tokenizeMessageText`](src/utils/messageKeywordScore.js#L16), [`scoreMessageText`](src/utils/messageKeywordScore.js#L30), [`rankMessagesByKeyword`](src/utils/messageKeywordScore.js#L61) |
| [`messageMutationPolicy.js`](src/utils/messageMutationPolicy.js) | Kiểm tra `org room message`, xác định `room delete access`, tạo `delete filter`. | [`isOrgRoomMessage`](src/utils/messageMutationPolicy.js#L7), [`resolveRoomDeleteAccess`](src/utils/messageMutationPolicy.js#L11), [`buildDeleteFilter`](src/utils/messageMutationPolicy.js#L17) |
| [`messageRefs.js`](src/utils/messageRefs.js) | Phân tích cú pháp `message refs`. | [`parseMessageRefs`](src/utils/messageRefs.js#L17) |
| [`objectStorage.js`](src/utils/objectStorage.js) | Kiểm tra `enabled`, lấy `bucket`, ghi `object`, xóa `object`. | [`isEnabled`](src/utils/objectStorage.js#L12), [`getBucket`](src/utils/objectStorage.js#L21), [`putObject`](src/utils/objectStorage.js#L52), [`getObjectStream`](src/utils/objectStorage.js#L66), [`objectExists`](src/utils/objectStorage.js#L77), [`deleteObject`](src/utils/objectStorage.js#L93) |
| [`orgAclCacheRead.js`](src/utils/orgAclCacheRead.js) | Đọc `org acl from redis`, ghi `org acl to redis`, xóa `org acl from redis`, xóa dữ liệu `org acl redis for org`. | [`readOrgAclFromRedis`](src/utils/orgAclCacheRead.js#L30), [`writeOrgAclToRedis`](src/utils/orgAclCacheRead.js#L54), [`deleteOrgAclFromRedis`](src/utils/orgAclCacheRead.js#L74), [`purgeOrgAclRedisForOrg`](src/utils/orgAclCacheRead.js#L86), [`resolveUserIdFromReq`](src/utils/orgAclCacheRead.js#L14) |
| [`orgChannelPermissions.js`](src/utils/orgChannelPermissions.js) | Lấy `accessible channel permission matrix` và kiểm tra điều kiện của `can write in org channel`. | [`fetchAccessibleChannelPermissionMatrix`](src/utils/orgChannelPermissions.js#L6), [`assertCanWriteInOrgChannel`](src/utils/orgChannelPermissions.js#L20), [`assertCanReadInOrgChannel`](src/utils/orgChannelPermissions.js#L32) |
| [`organizationForwardHeaders.js`](src/utils/organizationForwardHeaders.js) | Cung cấp hàm hỗ trợ cho `organization forward headers` qua `headersForOrganizationForward`. | [`headersForOrganizationForward`](src/utils/organizationForwardHeaders.js#L8) |
| [`pollPolicy.js`](src/utils/pollPolicy.js) | Tạo `poll from input`, kiểm tra `poll closed`, kiểm tra điều kiện của `vote selection`. | [`buildPollFromInput`](src/utils/pollPolicy.js#L14), [`isPollClosed`](src/utils/pollPolicy.js#L48), [`assertVoteSelection`](src/utils/pollPolicy.js#L55), [`toPublicPoll`](src/utils/pollPolicy.js#L81) |
| [`projectMentionActionUrl.js`](src/utils/projectMentionActionUrl.js) | Tạo `project mention action url`. | [`buildProjectMentionActionUrl`](src/utils/projectMentionActionUrl.js#L1) |
| [`projectMentionNotify.js`](src/utils/projectMentionNotify.js) | Kiểm tra `project mention notify enabled`, xác định `mentioned user ids`, lọc `verified mention ids`, tạo `action url`. | [`isProjectMentionNotifyEnabled`](src/utils/projectMentionNotify.js#L16), [`maybeNotifyProjectMentions`](src/utils/projectMentionNotify.js#L117), [`resolveMentionedUserIds`](src/utils/projectMentionNotify.js#L70), [`filterVerifiedMentionIds`](src/utils/projectMentionNotify.js#L59), [`buildActionUrl`](src/utils/projectMentionNotify.js#L110) |
| [`projectRoomFocus.js`](src/utils/projectRoomFocus.js) | Kiểm tra `focused on project room`. | [`isFocusedOnProjectRoom`](src/utils/projectRoomFocus.js#L10) |
| [`roomReadCursorLogic.js`](src/utils/roomReadCursorLogic.js) | So sánh `message ids`, kiểm tra `message seen by cursor`, xác định `outgoing room receipt`. | [`compareMessageIds`](src/utils/roomReadCursorLogic.js#L7), [`isMessageSeenByCursor`](src/utils/roomReadCursorLogic.js#L20), [`shouldAdvanceCursor`](src/utils/roomReadCursorLogic.js#L28), [`resolveOutgoingRoomReceipt`](src/utils/roomReadCursorLogic.js#L39) |
| [`storageAccess.js`](src/utils/storageAccess.js) | Kiểm tra `storage read strict`, ra quyết định cho `storage read`, tạo `download headers`, tính mã băm cho `user id for log`. | [`isStorageReadStrict`](src/utils/storageAccess.js#L16), [`isOwnTempPath`](src/utils/storageAccess.js#L24), [`decideStorageRead`](src/utils/storageAccess.js#L36), [`isRiskyInlineMime`](src/utils/storageAccess.js#L44), [`buildDownloadHeaders`](src/utils/storageAccess.js#L57), [`hashUserIdForLog`](src/utils/storageAccess.js#L68), [`storagePathPrefixForLog`](src/utils/storageAccess.js#L72) |
| [`storageRead.js`](src/utils/storageRead.js) | Chuẩn hóa `storage path`, kiểm tra điều kiện của `allowed storage path`, mở `storage object read stream`. | [`normalizeStoragePath`](src/utils/storageRead.js#L6), [`assertAllowedStoragePath`](src/utils/storageRead.js#L10), [`guessFileNameFromPath`](src/utils/storageRead.js#L26), [`guessContentTypeFromFileName`](src/utils/storageRead.js#L41), [`withUtf8ContentType`](src/utils/storageRead.js#L32), [`openStorageObjectReadStream`](src/utils/storageRead.js#L72) |
| [`storageUpload.js`](src/utils/storageUpload.js) | Tải lên `buffer` và kiểm tra `firebase billing or permission error`. | [`uploadBuffer`](src/utils/storageUpload.js#L31), [`isFirebaseBillingOrPermissionError`](src/utils/storageUpload.js#L5) |
| [`validateInput.js`](src/utils/validateInput.js) | Cung cấp hàm hỗ trợ cho `validate input` qua `requireObjectId`, `requireParam`, `requireUserId`. | [`requireObjectId`](src/utils/validateInput.js#L4), [`requireParam`](src/utils/validateInput.js#L17), [`requireUserId`](src/utils/validateInput.js#L30) |
| [`verifyDmRelationship.js`](src/utils/verifyDmRelationship.js) | Kiểm tra điều kiện của `dm can send`, tạo `dm relationship headers`, kiểm tra `lazy ensure enabled`, xóa `relationship cache`. | [`assertDmCanSend`](src/utils/verifyDmRelationship.js#L128), [`buildDmRelationshipHeaders`](src/utils/verifyDmRelationship.js#L79), [`dmErrorToJson`](src/utils/verifyDmRelationship.js#L155), [`isLazyEnsureEnabled`](src/utils/verifyDmRelationship.js#L14), [`clearRelationshipCache`](src/utils/verifyDmRelationship.js#L19) |

<a id="tep-src-workers"></a>

### `src/workers/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`friendDmConsumer.js`](src/workers/friendDmConsumer.js) | Nhận DM từ hàng đợi, lọc sự kiện trùng và lưu tin nhắn theo cặp người dùng. | [`startFriendDmConsumer`](src/workers/friendDmConsumer.js#L125), [`stopFriendDmConsumer`](src/workers/friendDmConsumer.js#L169), [`runFriendDmConsumerLoop`](src/workers/friendDmConsumer.js#L163) |
| [`orgEventsConsumer.js`](src/workers/orgEventsConsumer.js) | Nhận sự kiện tổ chức và cập nhật dữ liệu truy cập dùng bởi chat-service. | [`startOrgEventsConsumer`](src/workers/orgEventsConsumer.js#L69), [`stopOrgEventsConsumer`](src/workers/orgEventsConsumer.js#L124), [`runOrgEventsConsumerLoop`](src/workers/orgEventsConsumer.js#L118), [`processOrgEvent`](src/workers/orgEventsConsumer.js#L30) |
| [`projectChatEventsConsumer.js`](src/workers/projectChatEventsConsumer.js) | Nhận sự kiện dự án hoặc hoạt động công việc để tạo thông báo trong phòng chat tương ứng. | [`startProjectChatEventsConsumer`](src/workers/projectChatEventsConsumer.js#L192), [`stopProjectChatEventsConsumer`](src/workers/projectChatEventsConsumer.js#L247), [`runProjectChatEventsConsumerLoop`](src/workers/projectChatEventsConsumer.js#L241), [`processProjectChatEvent`](src/workers/projectChatEventsConsumer.js#L168), [`processWorkActivity`](src/workers/projectChatEventsConsumer.js#L113), [`isConsumerEnabled`](src/workers/projectChatEventsConsumer.js#L25) |
