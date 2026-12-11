# Tra cứu chức năng voice-service

Quản lý cuộc gọi, cuộc họp, lobby phòng thoại và signaling mediasoup.

Các đường dẫn mã nguồn tính từ thư mục của service. Mỗi liên kết đến tên hàm mở đúng vị trí định nghĩa.

Tra cứu [chức năng của từng tệp](#tra-cứu-theo-từng-tệp) theo thư mục và tên tệp.

## Chức năng và mã xử lý

| Chức năng | Thư mục | Tệp và hàm xử lý chính |
| --- | --- | --- |
| Phiên cuộc gọi và chuyển trạng thái | `src/controllers/`, `src/services/`, `src/call/` | [`call.controller.js`](src/controllers/call.controller.js) · [`initiate`](src/controllers/call.controller.js#L15), [`getCall`](src/controllers/call.controller.js#L49), [`accept`](src/controllers/call.controller.js#L76)<br>[`callSession.service.js`](src/services/callSession.service.js) · [`initiate`](src/services/callSession.service.js#L219), [`accept`](src/services/callSession.service.js#L305), [`reject`](src/services/callSession.service.js#L321)<br>[`callFsm.js`](src/call/callFsm.js) · [`applyCallAction`](src/call/callFsm.js#L14), [`normId`](src/call/callFsm.js#L5) |
| Cuộc họp, tham gia và điều phối | `src/controllers/`, `src/services/` | [`meeting.controller.js`](src/controllers/meeting.controller.js) · [`bootstrapRoom`](src/controllers/meeting.controller.js#L539)<br>[`meeting.service.js`](src/services/meeting.service.js) · [`assertCanManageMeeting`](src/services/meeting.service.js#L29), [`assertMeetingHost`](src/services/meeting.service.js#L19)<br>[`meetingModeratePolicy.js`](src/services/meetingModeratePolicy.js) · [`resolveParticipantRemoval`](src/services/meetingModeratePolicy.js#L5)<br>[`meetingModerateNotify.js`](src/services/meetingModerateNotify.js) · [`resolveMeetingRoomId`](src/services/meetingModerateNotify.js#L8), [`notifyParticipantKicked`](src/services/meetingModerateNotify.js#L15), [`notifyParticipantMuted`](src/services/meetingModerateNotify.js#L42) |
| Lobby, lời mời và yêu cầu vào phòng | `src/controllers/`, `src/services/`, `src/presence/` | [`voiceRoom.controller.js`](src/controllers/voiceRoom.controller.js) · [`registerHost`](src/controllers/voiceRoom.controller.js#L18), [`getLobby`](src/controllers/voiceRoom.controller.js#L44), [`createJoinRequest`](src/controllers/voiceRoom.controller.js#L72)<br>[`voiceRoomLobby.service.js`](src/services/voiceRoomLobby.service.js) · [`getLobby`](src/services/voiceRoomLobby.service.js#L15), [`registerHost`](src/services/voiceRoomLobby.service.js#L21), [`isHost`](src/services/voiceRoomLobby.service.js#L46)<br>[`voiceRoomInvite.service.js`](src/services/voiceRoomInvite.service.js) · [`sendInvites`](src/services/voiceRoomInvite.service.js#L4)<br>[`voiceRoomJoinRequest.service.js`](src/services/voiceRoomJoinRequest.service.js) · [`createOrRefreshRequest`](src/services/voiceRoomJoinRequest.service.js#L41), [`getRequestForUser`](src/services/voiceRoomJoinRequest.service.js#L88), [`listPendingForHost`](src/services/voiceRoomJoinRequest.service.js#L96)<br>[`voiceLobbyRedis.js`](src/presence/voiceLobbyRedis.js) · [`rememberLobbyBootstrap`](src/presence/voiceLobbyRedis.js#L10), [`hasLobbyBootstrap`](src/presence/voiceLobbyRedis.js#L33), [`clearLobbyBootstrap`](src/presence/voiceLobbyRedis.js#L54) |
| Quyền truy cập và phiên phòng thoại | `src/services/`, `src/utils/` | [`voiceRoomAccess.service.js`](src/services/voiceRoomAccess.service.js) · [`rememberLobbyBootstrap`](src/services/voiceRoomAccess.service.js#L14), [`assertVoiceRoomAccess`](src/services/voiceRoomAccess.service.js#L65), [`findMeetingForRoom`](src/services/voiceRoomAccess.service.js#L38)<br>[`voiceRoomSession.service.js`](src/services/voiceRoomSession.service.js) · [`onUserJoinRoom`](src/services/voiceRoomSession.service.js#L19), [`finalizeRoomSession`](src/services/voiceRoomSession.service.js#L76), [`finalizeOrphanMeeting`](src/services/voiceRoomSession.service.js#L125)<br>[`voiceSocketRoomGuard.js`](src/utils/voiceSocketRoomGuard.js) · [`createVoiceSocketError`](src/utils/voiceSocketRoomGuard.js#L6), [`resolveTrustedVoiceUserId`](src/utils/voiceSocketRoomGuard.js#L14), [`resolveJoinedRoom`](src/utils/voiceSocketRoomGuard.js#L23) |
| Signaling và truyền media | `src/socket/`, `src/sfu/` | [`voice.namespace.js`](src/socket/voice.namespace.js) · [`registerVoiceNamespace`](src/socket/voice.namespace.js#L92)<br>[`roomManager.js`](src/sfu/roomManager.js) · [`init`](src/sfu/roomManager.js#L18) |
| Phát thông báo từ phòng | `src/services/`, `src/socket/` | [`voiceRoomNotify.service.js`](src/services/voiceRoomNotify.service.js) · [`notifyVoiceRoomInvite`](src/services/voiceRoomNotify.service.js#L30), [`notifyJoinRequestToHost`](src/services/voiceRoomNotify.service.js#L57), [`markJoinRequestNotificationsResolved`](src/services/voiceRoomNotify.service.js#L92)<br>[`voiceBroadcast.js`](src/socket/voiceBroadcast.js) · [`setVoiceNamespace`](src/socket/voiceBroadcast.js#L4), [`broadcastToRoom`](src/socket/voiceBroadcast.js#L8), [`emitToSocketIds`](src/socket/voiceBroadcast.js#L13) |

## HTTP

Ghép tiền tố mount với đường dẫn trong bảng để có URL tại service. Đường dẫn `/` giữ nguyên tiền tố. Cột cuối dẫn tới một số hàm xử lý được gọi trực tiếp từ handler.

### `src/app.js`

Tiền tố mount `/`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [GET `/health`](src/app.js#L19) | [callback tại dòng 19](src/app.js#L19) | — |

### `src/routes/meeting.routes.js`

Tiền tố mount `/api/meetings`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [DELETE `/internal/purge-organization/:organizationId`](src/routes/meeting.routes.js#L7) | [`purgeOrganizationMeetings`](src/controllers/meeting.controller.js#L678) | [`safeErrorMessage`](src/controllers/meeting.controller.js#L22) |
| [POST `/`](src/routes/meeting.routes.js#L16) | [`createMeeting`](src/controllers/meeting.controller.js#L56) | [`createMeeting`](src/services/meeting.service.js#L47), [`validateMeetingCreateInput`](src/utils/meetingAccessPolicy.js#L88), [`isSystemAdminActor`](src/clients/orgMembership.client.js#L11), [`isOrgMember`](src/clients/orgMembership.client.js#L56) |
| [GET `/`](src/routes/meeting.routes.js#L19) | [`getMeetings`](src/controllers/meeting.controller.js#L319) | [`cleanupOrphanActiveMeetings`](src/services/voiceRoomSession.service.js#L164), [`trimUserMeetingHistory`](src/services/meeting.service.js#L344), [`getMeetings`](src/services/meeting.service.js#L317), [`enrichMeetingsWithHostProfiles`](src/services/meeting.service.js#L370), [`clampMeetingListPaging`](src/utils/meetingAccessPolicy.js#L32) |
| [GET `/:meetingId`](src/routes/meeting.routes.js#L22) | [`getMeetingById`](src/controllers/meeting.controller.js#L291) | [`getMeetingById`](src/services/meeting.service.js#L254), [`userCanAccessMeeting`](src/services/meeting.service.js#L9) |
| [GET `/:meetingId/bootstrap`](src/routes/meeting.routes.js#L25) | [`bootstrapMeetingRoom`](src/controllers/meeting.controller.js#L517) | [`bootstrapMeetingRoom`](src/services/meeting.service.js#L274) |
| [POST `/:meetingId/start`](src/routes/meeting.routes.js#L28) | [`startMeeting`](src/controllers/meeting.controller.js#L96) | [`assertMeetingHost`](src/services/meeting.service.js#L19), [`startMeeting`](src/services/meeting.service.js#L97) |
| [POST `/:meetingId/end`](src/routes/meeting.routes.js#L31) | [`endMeeting`](src/controllers/meeting.controller.js#L118) | [`assertCanManageMeeting`](src/services/meeting.service.js#L29), [`endMeeting`](src/services/meeting.service.js#L124) |
| [POST `/:meetingId/participants`](src/routes/meeting.routes.js#L34) | [`addParticipant`](src/controllers/meeting.controller.js#L140) | [`userCanAccessMeeting`](src/services/meeting.service.js#L9), [`addParticipant`](src/services/meeting.service.js#L151), [`resolveSelfJoinAccess`](src/utils/meetingAccessPolicy.js#L78), [`isOrgMember`](src/clients/orgMembership.client.js#L56), [`safeErrorMessage`](src/controllers/meeting.controller.js#L22) |
| [DELETE `/:meetingId/participants/:userId`](src/routes/meeting.routes.js#L37) | [`removeParticipant`](src/controllers/meeting.controller.js#L201) | [`assertCanManageMeeting`](src/services/meeting.service.js#L29), [`removeParticipant`](src/services/meeting.service.js#L194), [`notifyParticipantKicked`](src/services/meetingModerateNotify.js#L15), [`safeErrorMessage`](src/controllers/meeting.controller.js#L22) |
| [POST `/:meetingId/participants/:userId/mute`](src/routes/meeting.routes.js#L40) | [`muteParticipant`](src/controllers/meeting.controller.js#L250) | [`assertCanManageMeeting`](src/services/meeting.service.js#L29), [`muteParticipant`](src/services/meeting.service.js#L223), [`notifyParticipantMuted`](src/services/meetingModerateNotify.js#L42), [`safeErrorMessage`](src/controllers/meeting.controller.js#L22) |

### `src/routes/voice.routes.js`

Tiền tố mount `/api/voice`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [GET `/rooms/:roomId/bootstrap`](src/routes/voice.routes.js#L11) | [`bootstrapRoom`](src/controllers/meeting.controller.js#L539) | [`assertVoiceRoomAccess`](src/services/voiceRoomAccess.service.js#L65), [`rememberLobbyBootstrap`](src/services/voiceRoomAccess.service.js#L14), [`findMeetingForRoom`](src/services/voiceRoomAccess.service.js#L38), [`userInMeeting`](src/services/voiceRoomAccess.service.js#L53), [`addParticipant`](src/services/meeting.service.js#L151) |

### `src/routes/call.routes.js`

Tiền tố mount `/api/voice`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [POST `/calls/initiate`](src/routes/call.routes.js#L6) | [`initiate`](src/controllers/call.controller.js#L15) | [`initiate`](src/services/callSession.service.js#L219), [`userIdFromReq`](src/controllers/call.controller.js#L4), [`safeMessage`](src/controllers/call.controller.js#L8) |
| [GET `/calls/:callId`](src/routes/call.routes.js#L7) | [`getCall`](src/controllers/call.controller.js#L49) | [`getByIdForUser`](src/services/callSession.service.js#L284), [`userIdFromReq`](src/controllers/call.controller.js#L4), [`safeMessage`](src/controllers/call.controller.js#L8) |
| [POST `/calls/:callId/accept`](src/routes/call.routes.js#L8) | [`accept`](src/controllers/call.controller.js#L76) | [`accept`](src/services/callSession.service.js#L305), [`userIdFromReq`](src/controllers/call.controller.js#L4), [`safeMessage`](src/controllers/call.controller.js#L8) |
| [POST `/calls/:callId/reject`](src/routes/call.routes.js#L9) | [`reject`](src/controllers/call.controller.js#L95) | [`reject`](src/services/callSession.service.js#L321), [`userIdFromReq`](src/controllers/call.controller.js#L4), [`safeMessage`](src/controllers/call.controller.js#L8) |
| [POST `/calls/:callId/cancel`](src/routes/call.routes.js#L10) | [`cancel`](src/controllers/call.controller.js#L110) | [`cancel`](src/services/callSession.service.js#L338), [`userIdFromReq`](src/controllers/call.controller.js#L4), [`safeMessage`](src/controllers/call.controller.js#L8) |
| [POST `/calls/:callId/end`](src/routes/call.routes.js#L11) | [`end`](src/controllers/call.controller.js#L125) | [`end`](src/services/callSession.service.js#L355), [`userIdFromReq`](src/controllers/call.controller.js#L4), [`safeMessage`](src/controllers/call.controller.js#L8) |

### `src/routes/voiceRoom.routes.js`

Tiền tố mount `/api/voice/rooms/:roomId`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [POST `/lobby/host`](src/routes/voiceRoom.routes.js#L5) | [`registerHost`](src/controllers/voiceRoom.controller.js#L18) | [`registerHost`](src/services/voiceRoomLobby.service.js#L21), [`rememberLobbyBootstrap`](src/services/voiceRoomAccess.service.js#L14), [`getUserId`](src/controllers/voiceRoom.controller.js#L7), [`safeErrorMessage`](src/controllers/voiceRoom.controller.js#L11) |
| [GET `/lobby`](src/routes/voiceRoom.routes.js#L6) | [`getLobby`](src/controllers/voiceRoom.controller.js#L44) | [`getLobby`](src/services/voiceRoomLobby.service.js#L15), [`getRequestForUser`](src/services/voiceRoomJoinRequest.service.js#L88), [`getUserId`](src/controllers/voiceRoom.controller.js#L7), [`safeErrorMessage`](src/controllers/voiceRoom.controller.js#L11) |
| [POST `/join-requests`](src/routes/voiceRoom.routes.js#L8) | [`createJoinRequest`](src/controllers/voiceRoom.controller.js#L72) | [`createOrRefreshRequest`](src/services/voiceRoomJoinRequest.service.js#L41), [`getLobby`](src/services/voiceRoomLobby.service.js#L15), [`notifyJoinRequestToHost`](src/services/voiceRoomNotify.service.js#L57), [`getUserId`](src/controllers/voiceRoom.controller.js#L7), [`safeErrorMessage`](src/controllers/voiceRoom.controller.js#L11) |
| [GET `/join-requests/me`](src/routes/voiceRoom.routes.js#L9) | [`getMyJoinRequest`](src/controllers/voiceRoom.controller.js#L105) | [`getRequestForUser`](src/services/voiceRoomJoinRequest.service.js#L88), [`getUserId`](src/controllers/voiceRoom.controller.js#L7), [`safeErrorMessage`](src/controllers/voiceRoom.controller.js#L11) |
| [GET `/join-requests`](src/routes/voiceRoom.routes.js#L10) | [`listJoinRequests`](src/controllers/voiceRoom.controller.js#L122) | [`listPendingForHost`](src/services/voiceRoomJoinRequest.service.js#L96), [`getUserId`](src/controllers/voiceRoom.controller.js#L7), [`safeErrorMessage`](src/controllers/voiceRoom.controller.js#L11) |
| [POST `/join-requests/:requestId/approve`](src/routes/voiceRoom.routes.js#L11) | [`approveJoinRequest`](src/controllers/voiceRoom.controller.js#L139) | [`resolveRequest`](src/services/voiceRoomJoinRequest.service.js#L110), [`rememberLobbyBootstrap`](src/services/voiceRoomAccess.service.js#L14), [`markJoinRequestNotificationsResolved`](src/services/voiceRoomNotify.service.js#L92), [`getUserId`](src/controllers/voiceRoom.controller.js#L7), [`safeErrorMessage`](src/controllers/voiceRoom.controller.js#L11) |
| [POST `/join-requests/:requestId/reject`](src/routes/voiceRoom.routes.js#L15) | [`rejectJoinRequest`](src/controllers/voiceRoom.controller.js#L168) | [`resolveRequest`](src/services/voiceRoomJoinRequest.service.js#L110), [`markJoinRequestNotificationsResolved`](src/services/voiceRoomNotify.service.js#L92), [`getUserId`](src/controllers/voiceRoom.controller.js#L7), [`safeErrorMessage`](src/controllers/voiceRoom.controller.js#L11) |
| [POST `/invites`](src/routes/voiceRoom.routes.js#L20) | [`sendInvites`](src/controllers/voiceRoom.controller.js#L196) | [`sendInvites`](src/services/voiceRoomInvite.service.js#L4), [`getUserId`](src/controllers/voiceRoom.controller.js#L7), [`safeErrorMessage`](src/controllers/voiceRoom.controller.js#L11) |

## Sự kiện Socket.IO

### Namespace /voice

| Sự kiện | Vị trí callback | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| `voice:joinRoom` | [callback tại dòng 108](src/socket/voice.namespace.js#L108) | [`assertVoiceRoomAccess`](src/services/voiceRoomAccess.service.js#L65), [`joinRoom`](src/sfu/roomManager.js#L93), [`onUserJoinRoom`](src/services/voiceRoomSession.service.js#L19), [`cancelPendingRoomFinalize`](src/socket/voice.namespace.js#L35) |
| `voice:createTransport` | [callback tại dòng 171](src/socket/voice.namespace.js#L171) | [`createWebRtcTransport`](src/sfu/roomManager.js#L110), [`resolveJoinedRoom`](src/utils/voiceSocketRoomGuard.js#L23) |
| `voice:connectTransport` | [callback tại dòng 186](src/socket/voice.namespace.js#L186) | [`connectTransport`](src/sfu/roomManager.js#L145), [`resolveJoinedRoom`](src/utils/voiceSocketRoomGuard.js#L23) |
| `voice:produce` | [callback tại dòng 201](src/socket/voice.namespace.js#L201) | [`produce`](src/sfu/roomManager.js#L150), [`resolveJoinedRoom`](src/utils/voiceSocketRoomGuard.js#L23) |
| `voice:getProducers` | [callback tại dòng 227](src/socket/voice.namespace.js#L227) | [`getProducersForRoom`](src/sfu/roomManager.js#L246), [`resolveJoinedRoom`](src/utils/voiceSocketRoomGuard.js#L23) |
| `voice:consume` | [callback tại dòng 237](src/socket/voice.namespace.js#L237) | [`consume`](src/sfu/roomManager.js#L184), [`resolveJoinedRoom`](src/utils/voiceSocketRoomGuard.js#L23) |
| `voice:resumeConsumer` | [callback tại dòng 253](src/socket/voice.namespace.js#L253) | [`resumeConsumer`](src/sfu/roomManager.js#L224), [`resolveJoinedRoom`](src/utils/voiceSocketRoomGuard.js#L23) |
| `voice:pauseProducer` | [callback tại dòng 267](src/socket/voice.namespace.js#L267) | [`pauseProducer`](src/sfu/roomManager.js#L236), [`resolveJoinedRoom`](src/utils/voiceSocketRoomGuard.js#L23) |
| `voice:resumeProducer` | [callback tại dòng 281](src/socket/voice.namespace.js#L281) | [`resumeProducer`](src/sfu/roomManager.js#L241), [`resolveJoinedRoom`](src/utils/voiceSocketRoomGuard.js#L23) |
| `voice:endRoomAsHost` | [callback tại dòng 339](src/socket/voice.namespace.js#L339) | [`canActAsRoomHost`](src/services/voiceRoomLobby.service.js#L53), [`closeRoom`](src/sfu/roomManager.js#L333), [`destroyLobby`](src/services/voiceRoomLobby.service.js#L79), [`resolveJoinedRoom`](src/utils/voiceSocketRoomGuard.js#L23), [`isFreePublicLobbyRoom`](src/utils/voiceRoomKind.js#L3) |
| `voice:leaveRoom` | [callback tại dòng 383](src/socket/voice.namespace.js#L383) | — |
| `disconnect` | [callback tại dòng 388](src/socket/voice.namespace.js#L388) | — |

## Tra cứu theo từng tệp

Mỗi dòng mô tả một tệp được theo dõi trong Git. Đường dẫn tính từ thư mục của thành phần. Cột cuối dẫn đến các hàm, khai báo hoặc điểm vào tiêu biểu trong tệp.

### Thư mục

- [`./`](#tep-goc)
- [`scripts/`](#tep-scripts)
- [`src/`](#tep-src)
- [`src/call/`](#tep-src-call)
- [`src/clients/`](#tep-src-clients)
- [`src/config/`](#tep-src-config)
- [`src/controllers/`](#tep-src-controllers)
- [`src/middlewares/`](#tep-src-middlewares)
- [`src/models/`](#tep-src-models)
- [`src/presence/`](#tep-src-presence)
- [`src/routes/`](#tep-src-routes)
- [`src/services/`](#tep-src-services)
- [`src/sfu/`](#tep-src-sfu)
- [`src/socket/`](#tep-src-socket)
- [`src/utils/`](#tep-src-utils)

<a id="tep-goc"></a>

### Tệp ở thư mục gốc

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`.dockerignore`](.dockerignore) | Khai báo tệp và thư mục được loại khỏi Docker build context. | — |
| [`Dockerfile`](Dockerfile) | Định nghĩa image và các bước build hoặc khởi chạy thành phần khi đóng gói bằng Docker. | — |
| [`docker-entrypoint.sh`](docker-entrypoint.sh) | Script shell chạy bước khởi tạo của container trước khi chuyển sang tiến trình ứng dụng. | — |
| [`package-lock.json`](package-lock.json) | Khóa phiên bản dependency npm và cây dependency để tái lập cài đặt. | — |
| [`package.json`](package.json) | Khai báo metadata, dependency npm và các lệnh `start`, `dev`, `test`, `postinstall`. | — |

<a id="tep-scripts"></a>

### `scripts/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`cleanup-stale-active-meetings.js`](scripts/cleanup-stale-active-meetings.js) | Phân tích cú pháp `args`. | [`parseArgs`](scripts/cleanup-stale-active-meetings.js#L20), [`main`](scripts/cleanup-stale-active-meetings.js#L32) |

<a id="tep-src"></a>

### `src/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`app.js`](src/app.js) | Tạo ứng dụng HTTP và gắn router cuộc họp, cuộc gọi và phòng thoại. | [`GET /health`](src/app.js#L19) |
| [`db.js`](src/db.js) | Khai báo dữ liệu cho `db` qua `mongoose`. | [`mongoose`](src/db.js#L7) |
| [`server.js`](src/server.js) | Khởi động HTTP server và Socket.IO signaling, đăng ký namespace voice và khởi tạo MongoDB, Redis, mediasoup. | [`PORT`](src/server.js#L9), [`VOICE_SIGNAL_PATH`](src/server.js#L10), [`DEPENDENCY_RETRY_MS`](src/server.js#L11), [`initDependencies`](src/server.js#L46) |

<a id="tep-src-call"></a>

### `src/call/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`callFsm.js`](src/call/callFsm.js) | Định nghĩa các trạng thái cuộc gọi và quy tắc chuyển trạng thái. | [`applyCallAction`](src/call/callFsm.js#L14), [`normId`](src/call/callFsm.js#L5) |

<a id="tep-src-clients"></a>

### `src/clients/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`orgMembership.client.js`](src/clients/orgMembership.client.js) | Kiểm tra `system admin actor` và xác định `company admin level`. | [`isSystemAdminActor`](src/clients/orgMembership.client.js#L11), [`resolveCompanyAdminLevel`](src/clients/orgMembership.client.js#L48), [`isOrgMember`](src/clients/orgMembership.client.js#L56), [`isOrgMeetingAdmin`](src/clients/orgMembership.client.js#L61) |
| [`realtime.client.js`](src/clients/realtime.client.js) | Phát sự kiện `realtime event`. | [`emitRealtimeEvent`](src/clients/realtime.client.js#L10) |
| [`userService.client.js`](src/clients/userService.client.js) | Lấy `user profile by id internal`. | [`fetchUserProfileByIdInternal`](src/clients/userService.client.js#L3) |

<a id="tep-src-config"></a>

### `src/config/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`mediasoup.config.js`](src/config/mediasoup.config.js) | Phân tích cú pháp `number` và xác định `listen ips`. | [`parseNumber`](src/config/mediasoup.config.js#L3), [`resolveListenIps`](src/config/mediasoup.config.js#L14) |

<a id="tep-src-controllers"></a>

### `src/controllers/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`call.controller.js`](src/controllers/call.controller.js) | Lấy `call`, chấp nhận `call`, từ chối `call`, hủy `call`. | [`initiate`](src/controllers/call.controller.js#L15), [`getCall`](src/controllers/call.controller.js#L49), [`accept`](src/controllers/call.controller.js#L76), [`reject`](src/controllers/call.controller.js#L95), [`cancel`](src/controllers/call.controller.js#L110), [`end`](src/controllers/call.controller.js#L125) |
| [`meeting.controller.js`](src/controllers/meeting.controller.js) | Tạo cuộc họp, khởi động cuộc họp, thêm `participant`, gỡ `participant`. | [`createMeeting`](src/controllers/meeting.controller.js#L56), [`startMeeting`](src/controllers/meeting.controller.js#L96), [`endMeeting`](src/controllers/meeting.controller.js#L118), [`addParticipant`](src/controllers/meeting.controller.js#L140), [`removeParticipant`](src/controllers/meeting.controller.js#L201), [`muteParticipant`](src/controllers/meeting.controller.js#L250), [`getMeetingById`](src/controllers/meeting.controller.js#L291), +4 mục trong tệp |
| [`voiceRoom.controller.js`](src/controllers/voiceRoom.controller.js) | Đăng ký `host`, lấy `lobby`, tạo `join request`, liệt kê `join requests`. | [`registerHost`](src/controllers/voiceRoom.controller.js#L18), [`getLobby`](src/controllers/voiceRoom.controller.js#L44), [`createJoinRequest`](src/controllers/voiceRoom.controller.js#L72), [`getMyJoinRequest`](src/controllers/voiceRoom.controller.js#L105), [`listJoinRequests`](src/controllers/voiceRoom.controller.js#L122), [`approveJoinRequest`](src/controllers/voiceRoom.controller.js#L139), [`rejectJoinRequest`](src/controllers/voiceRoom.controller.js#L168), +1 mục trong tệp |

<a id="tep-src-middlewares"></a>

### `src/middlewares/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`errorHandler.js`](src/middlewares/errorHandler.js) | Cung cấp hàm hỗ trợ cho `error handler` qua `errorHandler`. | [`errorHandler`](src/middlewares/errorHandler.js#L24) |
| [`gatewayUser.js`](src/middlewares/gatewayUser.js) | Khai báo dữ liệu cho `gateway user` qua `gatewayUserFromTrustedHeaders`. | [`gatewayUserFromTrustedHeaders`](src/middlewares/gatewayUser.js#L3) |
| [`sendServiceError.js`](src/middlewares/sendServiceError.js) | Khai báo dữ liệu cho `send service error` qua `sendServiceError`, `sendErrorFromCatch`, `INTERNAL_ERROR_CODE`. | [`sendServiceError`](src/middlewares/sendServiceError.js#L6), [`sendErrorFromCatch`](src/middlewares/sendServiceError.js#L7), [`INTERNAL_ERROR_CODE`](src/middlewares/sendServiceError.js#L8) |

<a id="tep-src-models"></a>

### `src/models/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`CallSession.js`](src/models/CallSession.js) | Định nghĩa model Mongoose `CallSession` với các trường như `callerId`, `calleeId`, `status`, `roomId`, `media`, `startedAt`. | [`CallSession`](src/models/CallSession.js#L28), [`CALL_STATUSES`](src/models/CallSession.js#L3) |
| [`Meeting.js`](src/models/Meeting.js) | Định nghĩa model Mongoose `Meeting` với các trường như `title`, `description`, `hostId`, `serverId`, `organizationId`, `departmentId`. | [`Meeting`](src/models/Meeting.js#L108) |
| [`VoiceRoomJoinRequest.js`](src/models/VoiceRoomJoinRequest.js) | Định nghĩa model Mongoose `VoiceRoomJoinRequest` với các trường như `roomId`, `userId`, `displayName`, `status`, `requestedAt`, `resolvedAt`. | [`VoiceRoomJoinRequest`](src/models/VoiceRoomJoinRequest.js#L47) |
| [`VoiceRoomLobby.js`](src/models/VoiceRoomLobby.js) | Định nghĩa model Mongoose `VoiceRoomLobby` với các trường như `roomId`, `hostUserId`, `joinPolicy`. | [`VoiceRoomLobby`](src/models/VoiceRoomLobby.js#L27) |

<a id="tep-src-presence"></a>

### `src/presence/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`voiceLobbyRedis.js`](src/presence/voiceLobbyRedis.js) | Kiểm tra sự hiện diện của `lobby bootstrap` và xóa `lobby bootstrap`. | [`rememberLobbyBootstrap`](src/presence/voiceLobbyRedis.js#L10), [`hasLobbyBootstrap`](src/presence/voiceLobbyRedis.js#L33), [`clearLobbyBootstrap`](src/presence/voiceLobbyRedis.js#L54) |

<a id="tep-src-routes"></a>

### `src/routes/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`call.routes.js`](src/routes/call.routes.js) | Đăng ký 6 route HTTP cho `call`, gồm `POST /calls/initiate`, `GET /calls/:callId`, `POST /calls/:callId/accept`, `POST /calls/:callId/reject`. Chuyển xử lý tới các handler như `initiate`, `getCall`, `accept`. | [`POST /calls/initiate`](src/routes/call.routes.js#L6), [`GET /calls/:callId`](src/routes/call.routes.js#L7), [`POST /calls/:callId/accept`](src/routes/call.routes.js#L8), [`POST /calls/:callId/reject`](src/routes/call.routes.js#L9), [`POST /calls/:callId/cancel`](src/routes/call.routes.js#L10), [`POST /calls/:callId/end`](src/routes/call.routes.js#L11) |
| [`meeting.routes.js`](src/routes/meeting.routes.js) | Đăng ký 10 route HTTP cho cuộc họp, gồm `DELETE /internal/purge-organization/:organizationId`, `POST /`, `GET /`, `GET /:meetingId`. Chuyển xử lý tới các handler như `purgeOrganizationMeetings`, `createMeeting`, `getMeetings`. | [`DELETE /internal/purge-organization/:organizationId`](src/routes/meeting.routes.js#L7), [`POST /`](src/routes/meeting.routes.js#L16), [`GET /`](src/routes/meeting.routes.js#L19), [`GET /:meetingId`](src/routes/meeting.routes.js#L22), [`GET /:meetingId/bootstrap`](src/routes/meeting.routes.js#L25), [`POST /:meetingId/start`](src/routes/meeting.routes.js#L28), [`POST /:meetingId/end`](src/routes/meeting.routes.js#L31), +3 mục trong tệp |
| [`voice.routes.js`](src/routes/voice.routes.js) | Đăng ký 1 route HTTP cho `voice`, gồm `GET /rooms/:roomId/bootstrap`. Chuyển xử lý tới các handler như `bootstrapRoom`. | [`GET /rooms/:roomId/bootstrap`](src/routes/voice.routes.js#L11) |
| [`voiceRoom.routes.js`](src/routes/voiceRoom.routes.js) | Đăng ký 8 route HTTP cho phòng thoại, gồm `POST /lobby/host`, `GET /lobby`, `POST /join-requests`, `GET /join-requests/me`. Chuyển xử lý tới các handler như `registerHost`, `getLobby`, `createJoinRequest`. | [`POST /lobby/host`](src/routes/voiceRoom.routes.js#L5), [`GET /lobby`](src/routes/voiceRoom.routes.js#L6), [`POST /join-requests`](src/routes/voiceRoom.routes.js#L8), [`GET /join-requests/me`](src/routes/voiceRoom.routes.js#L9), [`GET /join-requests`](src/routes/voiceRoom.routes.js#L10), [`POST /join-requests/:requestId/approve`](src/routes/voiceRoom.routes.js#L11), [`POST /join-requests/:requestId/reject`](src/routes/voiceRoom.routes.js#L15), +1 mục trong tệp |

<a id="tep-src-services"></a>

### `src/services/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`callSession.service.js`](src/services/callSession.service.js) | Tạo và cập nhật phiên cuộc gọi, kiểm tra các chuyển trạng thái và gửi cập nhật liên quan. | [`initiate`](src/services/callSession.service.js#L219), [`accept`](src/services/callSession.service.js#L305), [`reject`](src/services/callSession.service.js#L321), [`cancel`](src/services/callSession.service.js#L338), [`end`](src/services/callSession.service.js#L355), [`getByIdForUser`](src/services/callSession.service.js#L284), [`assertFriendCallRoomAccess`](src/services/callSession.service.js#L381), +3 mục trong tệp |
| [`meeting.service.js`](src/services/meeting.service.js) | Quản lý dữ liệu cuộc họp, tham gia phòng và cập nhật trạng thái cuộc họp. | [`assertCanManageMeeting`](src/services/meeting.service.js#L29), [`assertMeetingHost`](src/services/meeting.service.js#L19) |
| [`meetingModerateNotify.js`](src/services/meetingModerateNotify.js) | Xác định `meeting room id` và thông báo về `participant kicked`. | [`resolveMeetingRoomId`](src/services/meetingModerateNotify.js#L8), [`notifyParticipantKicked`](src/services/meetingModerateNotify.js#L15), [`notifyParticipantMuted`](src/services/meetingModerateNotify.js#L42) |
| [`meetingModeratePolicy.js`](src/services/meetingModeratePolicy.js) | Xác định `participant removal`. | [`resolveParticipantRemoval`](src/services/meetingModeratePolicy.js#L5) |
| [`voiceRoomAccess.service.js`](src/services/voiceRoomAccess.service.js) | Kiểm tra điều kiện của `voice room access` và tìm `meeting for room`. | [`rememberLobbyBootstrap`](src/services/voiceRoomAccess.service.js#L14), [`assertVoiceRoomAccess`](src/services/voiceRoomAccess.service.js#L65), [`findMeetingForRoom`](src/services/voiceRoomAccess.service.js#L38), [`userInMeeting`](src/services/voiceRoomAccess.service.js#L53) |
| [`voiceRoomInvite.service.js`](src/services/voiceRoomInvite.service.js) | Xử lý lời mời tham gia phòng thoại. | [`sendInvites`](src/services/voiceRoomInvite.service.js#L4) |
| [`voiceRoomJoinRequest.service.js`](src/services/voiceRoomJoinRequest.service.js) | Tạo và xử lý yêu cầu xin vào phòng thoại. | [`createOrRefreshRequest`](src/services/voiceRoomJoinRequest.service.js#L41), [`getRequestForUser`](src/services/voiceRoomJoinRequest.service.js#L88), [`listPendingForHost`](src/services/voiceRoomJoinRequest.service.js#L96), [`resolveRequest`](src/services/voiceRoomJoinRequest.service.js#L110), [`isApproved`](src/services/voiceRoomJoinRequest.service.js#L140), [`mapRequest`](src/services/voiceRoomJoinRequest.service.js#L16) |
| [`voiceRoomLobby.service.js`](src/services/voiceRoomLobby.service.js) | Đọc và cập nhật trạng thái lobby của phòng thoại. | [`getLobby`](src/services/voiceRoomLobby.service.js#L15), [`registerHost`](src/services/voiceRoomLobby.service.js#L21), [`isHost`](src/services/voiceRoomLobby.service.js#L46), [`canActAsRoomHost`](src/services/voiceRoomLobby.service.js#L53), [`requiresApproval`](src/services/voiceRoomLobby.service.js#L72), [`destroyLobby`](src/services/voiceRoomLobby.service.js#L79) |
| [`voiceRoomNotify.service.js`](src/services/voiceRoomNotify.service.js) | Thông báo về `voice room invite`, đánh dấu `join request notifications resolved`, tra cứu `user id by email`, gửi `voice room invite email`. | [`notifyVoiceRoomInvite`](src/services/voiceRoomNotify.service.js#L30), [`notifyJoinRequestToHost`](src/services/voiceRoomNotify.service.js#L57), [`markJoinRequestNotificationsResolved`](src/services/voiceRoomNotify.service.js#L92), [`lookupUserIdByEmail`](src/services/voiceRoomNotify.service.js#L115), [`sendVoiceRoomInviteEmail`](src/services/voiceRoomNotify.service.js#L137) |
| [`voiceRoomSession.service.js`](src/services/voiceRoomSession.service.js) | Quản lý vòng đời phiên phòng thoại và hoàn tất phiên khi phòng kết thúc. | [`onUserJoinRoom`](src/services/voiceRoomSession.service.js#L19), [`finalizeRoomSession`](src/services/voiceRoomSession.service.js#L76), [`finalizeOrphanMeeting`](src/services/voiceRoomSession.service.js#L125), [`cleanupOrphanActiveMeetings`](src/services/voiceRoomSession.service.js#L164), [`getActiveMeetingId`](src/services/voiceRoomSession.service.js#L179), [`getActiveSession`](src/services/voiceRoomSession.service.js#L184) |

<a id="tep-src-sfu"></a>

### `src/sfu/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`roomManager.js`](src/sfu/roomManager.js) | Quản lý worker, router mediasoup, phòng, peer, WebRTC transport, producer và consumer. | [`init`](src/sfu/roomManager.js#L18), [`_roomTag`](src/sfu/roomManager.js#L31), [`getOrCreateRoom`](src/sfu/roomManager.js#L35), [`getRoom`](src/sfu/roomManager.js#L60), [`findProducer`](src/sfu/roomManager.js#L64), [`_ensurePeer`](src/sfu/roomManager.js#L76), [`joinRoom`](src/sfu/roomManager.js#L93), +15 mục trong tệp |

<a id="tep-src-socket"></a>

### `src/socket/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`voice.namespace.js`](src/socket/voice.namespace.js) | Nhận sự kiện signaling để vào phòng, kết nối transport, phát hoặc nhận media và kết thúc phiên. | [`registerVoiceNamespace`](src/socket/voice.namespace.js#L92), [`voice:joinRoom`](src/socket/voice.namespace.js#L108), [`voice:createTransport`](src/socket/voice.namespace.js#L171), [`voice:connectTransport`](src/socket/voice.namespace.js#L186), [`voice:produce`](src/socket/voice.namespace.js#L201), [`voice:getProducers`](src/socket/voice.namespace.js#L227), [`voice:consume`](src/socket/voice.namespace.js#L237), +6 mục trong tệp |
| [`voiceBroadcast.js`](src/socket/voiceBroadcast.js) | Đặt `voice namespace` và phát sự kiện `to socket ids`. | [`setVoiceNamespace`](src/socket/voiceBroadcast.js#L4), [`broadcastToRoom`](src/socket/voiceBroadcast.js#L8), [`emitToSocketIds`](src/socket/voiceBroadcast.js#L13) |

<a id="tep-src-utils"></a>

### `src/utils/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`meetingAccessPolicy.js`](src/utils/meetingAccessPolicy.js) | Tạo `meeting error`, tạo `meeting list scope`, xác định `self join access`, xác thực dữ liệu `meeting create input`. | [`createMeetingError`](src/utils/meetingAccessPolicy.js#L25), [`clampMeetingListPaging`](src/utils/meetingAccessPolicy.js#L32), [`buildMeetingListScope`](src/utils/meetingAccessPolicy.js#L47), [`omitMeetingListSensitiveFields`](src/utils/meetingAccessPolicy.js#L58), [`resolveSelfJoinAccess`](src/utils/meetingAccessPolicy.js#L78), [`validateMeetingCreateInput`](src/utils/meetingAccessPolicy.js#L88) |
| [`meetingJoinPolicy.js`](src/utils/meetingJoinPolicy.js) | Kiểm tra điều kiện của `can join meeting`. | [`assertCanJoinMeeting`](src/utils/meetingJoinPolicy.js#L8) |
| [`meetingPersistPolicy.js`](src/utils/meetingPersistPolicy.js) | Cung cấp hàm hỗ trợ cho `meeting persist policy` qua `shouldPersistMeeting`. | [`shouldPersistMeeting`](src/utils/meetingPersistPolicy.js#L6) |
| [`orgVoiceChannelAccess.js`](src/utils/orgVoiceChannelAccess.js) | Kiểm tra điều kiện của `org voice channel access`. | [`assertOrgVoiceChannelAccess`](src/utils/orgVoiceChannelAccess.js#L16) |
| [`voiceErrorResponse.js`](src/utils/voiceErrorResponse.js) | Cung cấp hàm hỗ trợ cho `voice error response` qua `socketErrorMessage`. | [`socketErrorMessage`](src/utils/voiceErrorResponse.js#L15) |
| [`voiceRoomKind.js`](src/utils/voiceRoomKind.js) | Kiểm tra `free public lobby room`. | [`isFreePublicLobbyRoom`](src/utils/voiceRoomKind.js#L3), [`isObjectId`](src/utils/voiceRoomKind.js#L10) |
| [`voiceSocketRoomGuard.js`](src/utils/voiceSocketRoomGuard.js) | Tạo `voice socket error` và xác định `trusted voice user id`. | [`createVoiceSocketError`](src/utils/voiceSocketRoomGuard.js#L6), [`resolveTrustedVoiceUserId`](src/utils/voiceSocketRoomGuard.js#L14), [`resolveJoinedRoom`](src/utils/voiceSocketRoomGuard.js#L23), [`createJoinRateLimiter`](src/utils/voiceSocketRoomGuard.js#L41) |
