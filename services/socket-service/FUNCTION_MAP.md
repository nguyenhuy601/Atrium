# Tra cứu chức năng socket-service

Cung cấp namespace Socket.IO `/chat` cho realtime, presence, typing và tương tác với phòng chat.

Các đường dẫn mã nguồn tính từ thư mục của service. Mỗi liên kết đến tên hàm mở đúng vị trí định nghĩa.

Tra cứu [chức năng của từng tệp](#tra-cứu-theo-từng-tệp) theo thư mục và tên tệp.

## Chức năng và mã xử lý

| Chức năng | Thư mục | Tệp và hàm xử lý chính |
| --- | --- | --- |
| Khởi động server và Redis adapter | `src/` | [`server.js`](src/server.js) · [`startListen`](src/server.js#L124), [`attachRedisAdapterIfEnabled`](src/server.js#L104) |
| Đăng ký namespace, gửi DM và typing | `src/socket/`, `src/messaging/` | [`chat.namespace.js`](src/socket/chat.namespace.js) · [`registerChatNamespace`](src/socket/chat.namespace.js#L112)<br>[`rabbitPublisher.js`](src/messaging/rabbitPublisher.js) · [`publishFriendDm`](src/messaging/rabbitPublisher.js#L51) |
| Presence, focus DM và focus phòng dự án | `src/socket/`, `src/presence/` | [`chat.namespace.js`](src/socket/chat.namespace.js) · [`syncPresenceUserStatus`](src/socket/chat.namespace.js#L58)<br>[`redisPresence.js`](src/presence/redisPresence.js) · [`setOnline`](src/presence/redisPresence.js#L10)<br>[`redisFriendChatFocus.js`](src/presence/redisFriendChatFocus.js) · [`setActive`](src/presence/redisFriendChatFocus.js#L10), [`refreshTtl`](src/presence/redisFriendChatFocus.js#L27), [`clear`](src/presence/redisFriendChatFocus.js#L45)<br>[`redisProjectRoomFocus.js`](src/presence/redisProjectRoomFocus.js) · [`setActive`](src/presence/redisProjectRoomFocus.js#L20), [`refreshTtl`](src/presence/redisProjectRoomFocus.js#L45), [`clear`](src/presence/redisProjectRoomFocus.js#L69) |
| Phát sự kiện realtime đến người dùng hoặc phòng | `src/socket/`, `src/` | [`realtimeHub.js`](src/socket/realtimeHub.js) · [`emitToUser`](src/socket/realtimeHub.js#L7)<br>[`server.js`](src/server.js) |
| Kiểm tra quyền phòng và giới hạn sự kiện | `src/utils/` | [`orgRoomAccess.js`](src/utils/orgRoomAccess.js) · [`assertOrgChannelSocketAccess`](src/utils/orgRoomAccess.js#L29), [`gatewayInternalToken`](src/utils/orgRoomAccess.js#L7), [`internalHeaders`](src/utils/orgRoomAccess.js#L11)<br>[`socketEventRateLimit.js`](src/utils/socketEventRateLimit.js) · [`isSocketEventRateLimited`](src/utils/socketEventRateLimit.js#L10)<br>[`socketEventValidation.js`](src/utils/socketEventValidation.js) · [`validateFriendSendPayload`](src/utils/socketEventValidation.js#L8)<br>[`roomSendPolicy.js`](src/utils/roomSendPolicy.js) · [`rejectClientRoomSend`](src/utils/roomSendPolicy.js#L5) |

## HTTP

Ghép tiền tố mount với đường dẫn trong bảng để có URL tại service. Đường dẫn `/` giữ nguyên tiền tố. Cột cuối dẫn tới một số hàm xử lý được gọi trực tiếp từ handler.

### `src/server.js`

Tiền tố mount `/`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [GET `/health`](src/server.js#L62) | [callback tại dòng 62](src/server.js#L62) | — |
| [POST `/internal/realtime/publish`](src/server.js#L71) | [callback tại dòng 71](src/server.js#L71) | [`publishRealtimeEvent`](src/socket/realtimeHub.js#L34) |

## Sự kiện Socket.IO

### Namespace /chat

| Sự kiện | Vị trí callback | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| `presence:subscribe` | [callback tại dòng 135](src/socket/chat.namespace.js#L135) | [`isOnline`](src/presence/redisPresence.js#L45), [`emitRateLimited`](src/socket/chat.namespace.js#L36) |
| `friend:send` | [callback tại dòng 189](src/socket/chat.namespace.js#L189) | [`publishFriendDm`](src/messaging/rabbitPublisher.js#L51), [`refreshTtl`](src/presence/redisPresence.js#L27), [`isSocketEventRateLimited`](src/utils/socketEventRateLimit.js#L10), [`validateFriendSendPayload`](src/utils/socketEventValidation.js#L8) |
| `friend:typing_start` | [callback tại dòng 271](src/socket/chat.namespace.js#L271) | [`emitToUser`](src/socket/realtimeHub.js#L7) |
| `friend:typing_stop` | [callback tại dòng 276](src/socket/chat.namespace.js#L276) | [`emitToUser`](src/socket/realtimeHub.js#L7) |
| `friend:chat_focus` | [callback tại dòng 281](src/socket/chat.namespace.js#L281) | [`setActive`](src/presence/redisFriendChatFocus.js#L10), [`clear`](src/presence/redisFriendChatFocus.js#L45) |
| `room:chat_focus` | [callback tại dòng 291](src/socket/chat.namespace.js#L291) | [`setActive`](src/presence/redisProjectRoomFocus.js#L20), [`clear`](src/presence/redisProjectRoomFocus.js#L69) |
| `room:join` | [callback tại dòng 308](src/socket/chat.namespace.js#L308) | [`assertOrgChannelSocketAccess`](src/utils/orgRoomAccess.js#L29), [`resolveSocketAuthHeader`](src/utils/socketAuthHeader.js#L4), [`emitRateLimited`](src/socket/chat.namespace.js#L36) |
| `room:leave` | [callback tại dòng 348](src/socket/chat.namespace.js#L348) | — |
| `room:typing_start` | [callback tại dòng 354](src/socket/chat.namespace.js#L354) | — |
| `room:typing_stop` | [callback tại dòng 365](src/socket/chat.namespace.js#L365) | — |
| `room:send` | [callback tại dòng 376](src/socket/chat.namespace.js#L376) | [`rejectClientRoomSend`](src/utils/roomSendPolicy.js#L5) |
| `disconnect` | [callback tại dòng 390](src/socket/chat.namespace.js#L390) | [`clear`](src/presence/redisFriendChatFocus.js#L45), [`clear`](src/presence/redisProjectRoomFocus.js#L69), [`clear`](src/presence/redisPresence.js#L61), [`syncPresenceUserStatus`](src/socket/chat.namespace.js#L58), [`cancelPendingOffline`](src/socket/chat.namespace.js#L46) |

## Tra cứu theo từng tệp

Mỗi dòng mô tả một tệp được theo dõi trong Git. Đường dẫn tính từ thư mục của thành phần. Cột cuối dẫn đến các hàm, khai báo hoặc điểm vào tiêu biểu trong tệp.

### Thư mục

- [`./`](#tep-goc)
- [`src/`](#tep-src)
- [`src/messaging/`](#tep-src-messaging)
- [`src/presence/`](#tep-src-presence)
- [`src/socket/`](#tep-src-socket)
- [`src/utils/`](#tep-src-utils)

<a id="tep-goc"></a>

### Tệp ở thư mục gốc

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`.dockerignore`](.dockerignore) | Khai báo tệp và thư mục được loại khỏi Docker build context. | — |
| [`Dockerfile`](Dockerfile) | Định nghĩa image và các bước build hoặc khởi chạy thành phần khi đóng gói bằng Docker. | — |
| [`package-lock.json`](package-lock.json) | Khóa phiên bản dependency npm và cây dependency để tái lập cài đặt. | — |
| [`package.json`](package.json) | Khai báo metadata, dependency npm và các lệnh `start`, `dev`, `postinstall`. | — |

<a id="tep-src"></a>

### `src/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`server.js`](src/server.js) | Khởi động Socket.IO, gắn Redis adapter và xác thực namespace, đồng thời đăng ký endpoint publish sự kiện realtime. | [`GET /health`](src/server.js#L62), [`POST /internal/realtime/publish`](src/server.js#L71), [`server.listen`](src/server.js#L125), [`process.on(SIGTERM)`](src/server.js#L161) |

<a id="tep-src-messaging"></a>

### `src/messaging/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`rabbitPublisher.js`](src/messaging/rabbitPublisher.js) | Đưa yêu cầu gửi DM từ kết nối realtime vào hàng đợi để chat-service xử lý. | [`publishFriendDm`](src/messaging/rabbitPublisher.js#L51), [`getChannel`](src/messaging/rabbitPublisher.js#L11) |

<a id="tep-src-presence"></a>

### `src/presence/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`redisFriendChatFocus.js`](src/presence/redisFriendChatFocus.js) | Lưu trạng thái người dùng đang mở cuộc trò chuyện trực tiếp, gia hạn TTL khi còn hoạt động và xóa trạng thái khi rời. | [`setActive`](src/presence/redisFriendChatFocus.js#L10), [`refreshTtl`](src/presence/redisFriendChatFocus.js#L27), [`clear`](src/presence/redisFriendChatFocus.js#L45), [`keyFor`](src/presence/redisFriendChatFocus.js#L6) |
| [`redisPresence.js`](src/presence/redisPresence.js) | Ghi và tra cứu trạng thái online của người dùng qua Redis. | [`setOnline`](src/presence/redisPresence.js#L10), [`refreshTtl`](src/presence/redisPresence.js#L27), [`isOnline`](src/presence/redisPresence.js#L45), [`clear`](src/presence/redisPresence.js#L61), [`keyFor`](src/presence/redisPresence.js#L6) |
| [`redisProjectRoomFocus.js`](src/presence/redisProjectRoomFocus.js) | Lưu và gia hạn trạng thái đang mở phòng chat dự án của người dùng trong Redis. | [`setActive`](src/presence/redisProjectRoomFocus.js#L20), [`refreshTtl`](src/presence/redisProjectRoomFocus.js#L45), [`clear`](src/presence/redisProjectRoomFocus.js#L69), [`focusKey`](src/presence/redisProjectRoomFocus.js#L12) |

<a id="tep-src-socket"></a>

### `src/socket/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`chat.namespace.js`](src/socket/chat.namespace.js) | Quản lý kết nối /chat, presence, gửi DM, typing, focus và vào hoặc rời phòng chat. | [`registerChatNamespace`](src/socket/chat.namespace.js#L112), [`presence:subscribe`](src/socket/chat.namespace.js#L135), [`friend:send`](src/socket/chat.namespace.js#L189), [`friend:typing_start`](src/socket/chat.namespace.js#L271), [`friend:typing_stop`](src/socket/chat.namespace.js#L276), [`friend:chat_focus`](src/socket/chat.namespace.js#L281), [`room:chat_focus`](src/socket/chat.namespace.js#L291), +6 mục trong tệp |
| [`realtimeHub.js`](src/socket/realtimeHub.js) | Phát sự kiện Socket.IO tới phòng hoặc tới phòng định danh của một người dùng. | [`setChatNamespace`](src/socket/realtimeHub.js#L3), [`publishRealtimeEvent`](src/socket/realtimeHub.js#L34), [`emitToUser`](src/socket/realtimeHub.js#L7), [`emitToUsers`](src/socket/realtimeHub.js#L13), [`emitToRoom`](src/socket/realtimeHub.js#L22), [`emitBroadcast`](src/socket/realtimeHub.js#L28) |

<a id="tep-src-utils"></a>

### `src/utils/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`orgRoomAccess.js`](src/utils/orgRoomAccess.js) | Kiểm tra người dùng có quyền vào kênh tổ chức trước khi đăng ký phòng Socket.IO. | [`assertOrgChannelSocketAccess`](src/utils/orgRoomAccess.js#L29), [`gatewayInternalToken`](src/utils/orgRoomAccess.js#L7), [`internalHeaders`](src/utils/orgRoomAccess.js#L11) |
| [`roomSendPolicy.js`](src/utils/roomSendPolicy.js) | Trả lỗi khi client yêu cầu gửi tin qua sự kiện `room:send` và chỉ đường tới API REST. | [`rejectClientRoomSend`](src/utils/roomSendPolicy.js#L5) |
| [`socketAuthHeader.js`](src/utils/socketAuthHeader.js) | Xác định giá trị header xác thực từ thông tin phiên Socket.IO. | [`resolveSocketAuthHeader`](src/utils/socketAuthHeader.js#L4) |
| [`socketEventRateLimit.js`](src/utils/socketEventRateLimit.js) | Kiểm tra số lần người dùng phát một sự kiện Socket.IO trong cửa sổ giới hạn. | [`isSocketEventRateLimited`](src/utils/socketEventRateLimit.js#L10) |
| [`socketEventValidation.js`](src/utils/socketEventValidation.js) | Kiểm tra người nhận và nội dung payload trước khi xử lý yêu cầu gửi DM. | [`validateFriendSendPayload`](src/utils/socketEventValidation.js#L8) |
