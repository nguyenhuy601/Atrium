# Tra cứu chức năng report-etl-worker

Tiến trình ETL độc lập cho triển khai tách riêng, dùng chung consumer và warehouse của report-service.

Các đường dẫn mã nguồn tính từ thư mục của worker. Mỗi liên kết đến tên hàm mở đúng vị trí định nghĩa.

Tra cứu [chức năng của từng tệp](#tra-cứu-theo-từng-tệp) theo thư mục và tên tệp.

## Chức năng và mã xử lý

| Chức năng | Thư mục | Tệp và hàm xử lý chính |
| --- | --- | --- |
| Khởi động và dừng tiến trình | `src/`, `../report-service/src/workers/` | [`worker.js`](src/worker.js)<br>[`analyticsEtlConsumer.js`](../report-service/src/workers/analyticsEtlConsumer.js) · [`runAnalyticsEtlConsumerLoop`](../report-service/src/workers/analyticsEtlConsumer.js#L93), [`stopAnalyticsEtlConsumer`](../report-service/src/workers/analyticsEtlConsumer.js#L103) |
| Nhận và xử lý sự kiện phân tích | `../report-service/src/workers/`, `../report-service/src/services/` | [`analyticsEtlConsumer.js`](../report-service/src/workers/analyticsEtlConsumer.js) · [`startAnalyticsEtlConsumer`](../report-service/src/workers/analyticsEtlConsumer.js#L53), [`processMessage`](../report-service/src/workers/analyticsEtlConsumer.js#L42)<br>[`userPerformance.warehouse.js`](../report-service/src/services/userPerformance.warehouse.js) · [`ingestAnalyticsEnvelope`](../report-service/src/services/userPerformance.warehouse.js#L214), [`rebuildRollupFromFacts`](../report-service/src/services/userPerformance.warehouse.js#L247) |
| Lưu fact và rollup | `../report-service/src/models/` | [`AnalyticsFact.js`](../report-service/src/models/AnalyticsFact.js)<br>[`UserPerformanceRollup.js`](../report-service/src/models/UserPerformanceRollup.js) |

Điểm vào là [src/worker.js](src/worker.js). Chi tiết về API đọc kết quả nằm trong [tài liệu report-service](../report-service/FUNCTION_MAP.md).

## Tra cứu theo từng tệp

Mỗi dòng mô tả một tệp được theo dõi trong Git. Đường dẫn tính từ thư mục của thành phần. Cột cuối dẫn đến các hàm, khai báo hoặc điểm vào tiêu biểu trong tệp.

### Thư mục

- [`./`](#tep-goc)
- [`src/`](#tep-src)

<a id="tep-goc"></a>

### Tệp ở thư mục gốc

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`package.json`](package.json) | Khai báo metadata, dependency npm và các lệnh `start`, `dev`, `postinstall`. | — |

<a id="tep-src"></a>

### `src/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`worker.js`](src/worker.js) | Chạy độc lập consumer ETL của report-service để nhận sự kiện analytics. Khi có SIGTERM, dừng consumer trước khi thoát. | [`runAnalyticsEtlConsumerLoop`](src/worker.js#L31), [`process.on(SIGTERM)`](src/worker.js#L34) |
