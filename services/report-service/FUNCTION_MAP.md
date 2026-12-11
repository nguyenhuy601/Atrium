# Tra cứu chức năng report-service

Phục vụ dashboard tổng hợp, báo cáo hiệu suất và gợi ý ước lượng dựa trên dữ liệu phân tích.

Các đường dẫn mã nguồn tính từ thư mục của service. Mỗi liên kết đến tên hàm mở đúng vị trí định nghĩa.

Tra cứu [chức năng của từng tệp](#tra-cứu-theo-từng-tệp) theo thư mục và tên tệp.

## Chức năng và mã xử lý

| Chức năng | Thư mục | Tệp và hàm xử lý chính |
| --- | --- | --- |
| Đọc, làm mới và tổng hợp dashboard | `src/services/` | [`dashboardReadModel.redis.js`](src/services/dashboardReadModel.redis.js) · [`getDashboardSummary`](src/services/dashboardReadModel.redis.js#L72), [`saveSnapshot`](src/services/dashboardReadModel.redis.js#L77), [`applyTaskFact`](src/services/dashboardReadModel.redis.js#L95)<br>[`dashboardSnapshotRefresh.service.js`](src/services/dashboardSnapshotRefresh.service.js) · [`refreshDashboardSnapshot`](src/services/dashboardSnapshotRefresh.service.js#L108)<br>[`dashboardSummary.merge.js`](src/services/dashboardSummary.merge.js) · [`mergeOrgDashboardStats`](src/services/dashboardSummary.merge.js#L37) |
| Cập nhật dashboard từ sự kiện | `src/workers/` | [`dashboardProjectionConsumer.js`](src/workers/dashboardProjectionConsumer.js) · [`runDashboardProjectionConsumerLoop`](src/workers/dashboardProjectionConsumer.js#L143), [`processMessage`](src/workers/dashboardProjectionConsumer.js#L55) |
| Báo cáo hiệu suất, gợi ý ước lượng và rollup | `src/services/`, `src/models/` | [`userPerformance.warehouse.js`](src/services/userPerformance.warehouse.js) · [`getUserPerformance`](src/services/userPerformance.warehouse.js#L97), [`listUserPerformance`](src/services/userPerformance.warehouse.js#L121), [`getEstimateHints`](src/services/userPerformance.warehouse.js#L154), [`rebuildRollupFromFacts`](src/services/userPerformance.warehouse.js#L247)<br>[`UserPerformanceRollup.js`](src/models/UserPerformanceRollup.js) |
| ETL sự kiện phân tích | `src/workers/`, `src/services/`, `src/models/` | [`analyticsEtlConsumer.js`](src/workers/analyticsEtlConsumer.js) · [`runAnalyticsEtlConsumerLoop`](src/workers/analyticsEtlConsumer.js#L93), [`processMessage`](src/workers/analyticsEtlConsumer.js#L42)<br>[`userPerformance.warehouse.js`](src/services/userPerformance.warehouse.js) · [`ingestAnalyticsEnvelope`](src/services/userPerformance.warehouse.js#L214)<br>[`AnalyticsFact.js`](src/models/AnalyticsFact.js) |

## HTTP

Ghép tiền tố mount với đường dẫn trong bảng để có URL tại service. Đường dẫn `/` giữ nguyên tiền tố. Cột cuối dẫn tới một số hàm xử lý được gọi trực tiếp từ handler.

### `src/app.js`

Tiền tố mount `/`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [GET `/health`](src/app.js#L17) | [callback tại dòng 17](src/app.js#L17) | — |
| [GET `/api/reports/v1/status`](src/app.js#L29) | [callback tại dòng 29](src/app.js#L29) | — |

### `src/routes/report.routes.js`

Tiền tố mount `/api/reports/v1`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [GET `/dashboard/me`](src/routes/report.routes.js#L7) | [`getMyDashboard`](src/controllers/report.controller.js#L69) | [`loadDashboardWithRefresh`](src/controllers/report.controller.js#L40) |
| [GET `/performance`](src/routes/report.routes.js#L8) | [`listPerformance`](src/controllers/report.controller.js#L112) | [`listUserPerformance`](src/services/userPerformance.warehouse.js#L121) |
| [GET `/performance/users/:userId`](src/routes/report.routes.js#L9) | [`getUserPerformanceReport`](src/controllers/report.controller.js#L134) | [`getUserPerformance`](src/services/userPerformance.warehouse.js#L97) |
| [GET `/performance/estimate-hints`](src/routes/report.routes.js#L15) | [`getEstimateHintsReport`](src/controllers/report.controller.js#L159) | [`getEstimateHints`](src/services/userPerformance.warehouse.js#L154) |

### `src/routes/internalReport.routes.js`

Tiền tố mount `/internal/reports/v1`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [GET `/dashboard/:userId`](src/routes/internalReport.routes.js#L6) | [`getInternalDashboard`](src/controllers/report.controller.js#L86) | [`loadDashboardWithRefresh`](src/controllers/report.controller.js#L40) |
| [PUT `/dashboard/:userId`](src/routes/internalReport.routes.js#L7) | [`putInternalDashboard`](src/controllers/report.controller.js#L99) | [`saveSnapshot`](src/services/dashboardReadModel.redis.js#L77) |
| [PUT `/performance/users/:userId`](src/routes/internalReport.routes.js#L8) | [`putInternalPerformance`](src/controllers/report.controller.js#L183) | [`upsertRollup`](src/services/userPerformance.warehouse.js#L22) |

## Tra cứu theo từng tệp

Mỗi dòng mô tả một tệp được theo dõi trong Git. Đường dẫn tính từ thư mục của thành phần. Cột cuối dẫn đến các hàm, khai báo hoặc điểm vào tiêu biểu trong tệp.

### Thư mục

- [`./`](#tep-goc)
- [`src/`](#tep-src)
- [`src/controllers/`](#tep-src-controllers)
- [`src/db/`](#tep-src-db)
- [`src/models/`](#tep-src-models)
- [`src/routes/`](#tep-src-routes)
- [`src/services/`](#tep-src-services)
- [`src/workers/`](#tep-src-workers)

<a id="tep-goc"></a>

### Tệp ở thư mục gốc

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`Dockerfile`](Dockerfile) | Định nghĩa image và các bước build hoặc khởi chạy thành phần khi đóng gói bằng Docker. | — |
| [`README.md`](README.md) | Mô tả cách dùng report-service và triển khai các consumer báo cáo. | — |
| [`package.json`](package.json) | Khai báo metadata, dependency npm và các lệnh `start`, `dev`, `test`, `postinstall`. | — |

<a id="tep-src"></a>

### `src/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`app.js`](src/app.js) | Tạo ứng dụng Express và gắn endpoint dashboard, hiệu suất, trạng thái báo cáo và router nội bộ. | [`GET /health`](src/app.js#L17), [`GET /api/reports/v1/status`](src/app.js#L29) |
| [`server.js`](src/server.js) | Khởi động HTTP server và các consumer analytics hoặc dashboard theo cấu hình. | [`PORT`](src/server.js#L14) |

<a id="tep-src-controllers"></a>

### `src/controllers/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`report.controller.js`](src/controllers/report.controller.js) | Nhận request dashboard, làm mới dữ liệu, báo cáo hiệu suất và gợi ý ước lượng. | [`requireGatewayUser`](src/controllers/report.controller.js#L18), [`getMyDashboard`](src/controllers/report.controller.js#L69), [`getInternalDashboard`](src/controllers/report.controller.js#L86), [`putInternalDashboard`](src/controllers/report.controller.js#L99), [`listPerformance`](src/controllers/report.controller.js#L112), [`getUserPerformanceReport`](src/controllers/report.controller.js#L134), [`getEstimateHintsReport`](src/controllers/report.controller.js#L159), +2 mục trong tệp |

<a id="tep-src-db"></a>

### `src/db/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`analyticsDb.js`](src/db/analyticsDb.js) | Kết nối `analytics db` và kiểm tra `analytics db ready`. | [`connectAnalyticsDb`](src/db/analyticsDb.js#L10), [`isAnalyticsDbReady`](src/db/analyticsDb.js#L36) |

<a id="tep-src-models"></a>

### `src/models/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`AnalyticsFact.js`](src/models/AnalyticsFact.js) | Định nghĩa model Mongoose `AnalyticsFact` với các trường như `eventId`, `type`, `organizationId`, `projectId`, `occurredAt`, `payload`. | [`AnalyticsFact`](src/models/AnalyticsFact.js#L22) |
| [`UserPerformanceRollup.js`](src/models/UserPerformanceRollup.js) | Định nghĩa model Mongoose `UserPerformanceRollup` với các trường như `organizationId`, `userId`, `windowDays`, `asOf`, `sampleSize`, `velocity`. | [`UserPerformanceRollup`](src/models/UserPerformanceRollup.js#L42) |

<a id="tep-src-routes"></a>

### `src/routes/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`internalReport.routes.js`](src/routes/internalReport.routes.js) | Đăng ký 3 route HTTP cho `internal report`, gồm `GET /dashboard/:userId`, `PUT /dashboard/:userId`, `PUT /performance/users/:userId`. Chuyển xử lý tới các handler như `getInternalDashboard`, `putInternalDashboard`, `putInternalPerformance`. | [`GET /dashboard/:userId`](src/routes/internalReport.routes.js#L6), [`PUT /dashboard/:userId`](src/routes/internalReport.routes.js#L7), [`PUT /performance/users/:userId`](src/routes/internalReport.routes.js#L8) |
| [`report.routes.js`](src/routes/report.routes.js) | Đăng ký 4 route HTTP cho `report`, gồm `GET /dashboard/me`, `GET /performance`, `GET /performance/users/:userId`, `GET /performance/estimate-hints`. Chuyển xử lý tới các handler như `getMyDashboard`, `listPerformance`, `getUserPerformanceReport`. | [`GET /dashboard/me`](src/routes/report.routes.js#L7), [`GET /performance`](src/routes/report.routes.js#L8), [`GET /performance/users/:userId`](src/routes/report.routes.js#L9), [`GET /performance/estimate-hints`](src/routes/report.routes.js#L15) |

<a id="tep-src-services"></a>

### `src/services/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`coalesce.js`](src/services/coalesce.js) | Gộp yêu cầu trùng `coalesce`. | [`coalesce`](src/services/coalesce.js#L10), [`inFlightCount`](src/services/coalesce.js#L27) |
| [`dashboardReadModel.redis.js`](src/services/dashboardReadModel.redis.js) | Đọc và lưu dashboard read model, theo dõi sự kiện đã xử lý và áp dụng fact công việc. | [`getDashboardSummary`](src/services/dashboardReadModel.redis.js#L72), [`saveSnapshot`](src/services/dashboardReadModel.redis.js#L77), [`applyTaskFact`](src/services/dashboardReadModel.redis.js#L95), [`readRaw`](src/services/dashboardReadModel.redis.js#L21), [`clearMemoryStore`](src/services/dashboardReadModel.redis.js#L117) |
| [`dashboardReadModel.store.js`](src/services/dashboardReadModel.store.js) | Kiểm tra `dashboard summary stale`, lấy `dashboard rm max age sec`, sao chép `summary`, tạo hoặc cập nhật tóm tắt dashboard. | [`emptyDashboardSummary`](src/services/dashboardReadModel.store.js#L23), [`isDashboardSummaryStale`](src/services/dashboardReadModel.store.js#L16), [`getDashboardRmMaxAgeSec`](src/services/dashboardReadModel.store.js#L10), [`cloneSummary`](src/services/dashboardReadModel.store.js#L58), [`upsertDashboardSummary`](src/services/dashboardReadModel.store.js#L75), [`applyTaskFactPatch`](src/services/dashboardReadModel.store.js#L106), [`toPublicDashboardSummary`](src/services/dashboardReadModel.store.js#L128) |
| [`dashboardSnapshotRefresh.service.js`](src/services/dashboardSnapshotRefresh.service.js) | Lấy dữ liệu nguồn từ các service rồi dựng và lưu bản tổng hợp dashboard của người dùng. | [`refreshDashboardSnapshot`](src/services/dashboardSnapshotRefresh.service.js#L108) |
| [`dashboardSummary.merge.js`](src/services/dashboardSummary.merge.js) | Gộp thống kê của các tổ chức và danh sách công việc quá hạn cho dashboard. | [`mergeOrgDashboardStats`](src/services/dashboardSummary.merge.js#L37), [`mergeOverdueItems`](src/services/dashboardSummary.merge.js#L8), [`numOrZero`](src/services/dashboardSummary.merge.js#L1) |
| [`userPerformance.warehouse.js`](src/services/userPerformance.warehouse.js) | Tiếp nhận fact phân tích, dựng rollup hiệu suất và phục vụ truy vấn hiệu suất hoặc gợi ý ước lượng. | [`upsertRollup`](src/services/userPerformance.warehouse.js#L22), [`getRollupFromWarehouse`](src/services/userPerformance.warehouse.js#L44), [`listRollupsFromWarehouse`](src/services/userPerformance.warehouse.js#L54), [`getUserPerformance`](src/services/userPerformance.warehouse.js#L97), [`listUserPerformance`](src/services/userPerformance.warehouse.js#L121), [`getEstimateHints`](src/services/userPerformance.warehouse.js#L154), [`ingestAnalyticsEnvelope`](src/services/userPerformance.warehouse.js#L214), +1 mục trong tệp |

<a id="tep-src-workers"></a>

### `src/workers/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`analyticsEtlConsumer.js`](src/workers/analyticsEtlConsumer.js) | Nhận sự kiện phân tích từ hàng đợi, chuyển vào warehouse và đưa lỗi xử lý vào hàng đợi lỗi. | [`runAnalyticsEtlConsumerLoop`](src/workers/analyticsEtlConsumer.js#L93), [`stopAnalyticsEtlConsumer`](src/workers/analyticsEtlConsumer.js#L103), [`isConsumerEnabled`](src/workers/analyticsEtlConsumer.js#L23), [`processMessage`](src/workers/analyticsEtlConsumer.js#L42) |
| [`dashboardProjectionConsumer.js`](src/workers/dashboardProjectionConsumer.js) | Nhận sự kiện thay đổi và lên lịch cập nhật dashboard read model theo người dùng. | [`isConsumerEnabled`](src/workers/dashboardProjectionConsumer.js#L23), [`processMessage`](src/workers/dashboardProjectionConsumer.js#L55), [`scheduleRefresh`](src/workers/dashboardProjectionConsumer.js#L28), [`runDashboardProjectionConsumerLoop`](src/workers/dashboardProjectionConsumer.js#L143), [`stopDashboardProjectionConsumer`](src/workers/dashboardProjectionConsumer.js#L153) |
