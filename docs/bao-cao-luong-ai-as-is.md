# Luồng trí tuệ nhân tạo

Chat đề xuất diễn giải yêu cầu và work package. Engine ghép SRS đề xuất. Chỉ sau khi người duyệt, bản đó mới thành baseline.

## Mục lục

- [Sơ đồ tổng](#sơ-đồ-tổng)
- [Nguồn, xử lý, kết quả](#nguồn-xử-lý-kết-quả)
- [Chuyển phase](#chuyển-phase) — vào phân tích, Planning, Phase 2, Phase 3, Phase 4
  - [Phân tích yêu cầu — chi tiết](#phân-tích-yêu-cầu--chi-tiết)
  - [Lập kế hoạch giao hàng](#lập-kế-hoạch-giao-hàng)
- [Nút và form](#nút-và-form)
- [Cấu hình hiện tại](#cấu-hình-hiện-tại)
- [Khi nào · Ai](#khi-nào--ai)
- [Sơ đồ](#sơ-đồ) — chat/embedding, giao diện
- [Chỗ LLM đọc và viết](#chỗ-llm-đọc-và-viết)
- [Không gian ứng -dụng khác](#không-gian-ứng-dụng-khác)
- [Ví dụ yêu cầu — đăng ký học phần](#ví-dụ-yêu-cầu--đăng-ký-học-phần)



## Sơ đồ tổng

```mermaid
flowchart TD
  start["Tạo dự án bằng AI · chọn nguồn"]
  law["Chuẩn hóa FR · luật"]
  emb["Truy hồi ngữ nghĩa · Embedding · Ollama"]
  chat["Diễn giải / mâu thuẫn / tóm tắt hiểu yêu cầu · Chat · Alibaba"]
  asm["SRS đề xuất · engine ghép"]
  g1["Gate 1: BA → PO"]
  srs["SRS baseline"]
  wbs["WBS từ Epic và Story đã duyệt · Chat · Alibaba"]
  rest["Phụ thuộc, kiểm thử, rủi ro, effort, lịch và sprint"]
  g2["Gate 2: PM → PO"]
  plan["Baseline kế hoạch"]
  next["Development / board · không LLM"]

  start --> law --> emb --> chat --> asm --> g1
  g1 -->|Duyệt| srs --> wbs --> rest --> g2
  g1 -->|Từ chối| chat
  g2 -->|Duyệt| plan --> next
  g2 -->|Từ chối| wbs
```



Chat = Alibaba DashScope. Embedding / truy hồi = Ollama. Tab Duyệt = Gate 1 / Gate 2 (không Data Gate). Workbook Excel là đường lập kế hoạch riêng — xem mục dưới.

## Nguồn, xử lý, kết quả

**Giai đoạn 1 (WHAT)** bắt đầu từ thông tin dự án (tên, mục tiêu, phạm vi, người dùng dự kiến), đề bài của khách hàng và các dòng đặc tả đã nhập. Khi BA khởi chạy, hệ thống lưu phiên bản dữ liệu của lần chạy vào snapshot. Bảng [đầu vào từng bước phân tích](#phân-tích-yêu-cầu--chi-tiết) ghi rõ phần nào đọc trường nào.

**Giai đoạn 2 (HOW)** bắt đầu từ SRS và backlog được duyệt tại Gate 1. Backlog cung cấp Epic, Story và mã FR liên kết. SRS cung cấp mô tả chức năng, tiêu chí chấp nhận, use case, quy tắc nghiệp vụ và yêu cầu chất lượng. Bước xếp lịch còn đọc lịch làm việc và dữ liệu nhân sự. Xem [đầu vào từng bước lập kế hoạch](#lập-kế-hoạch-giao-hàng).

### Hai đường lập kế hoạch

**Bằng AI** (tab Theo dõi), sau SRS baseline. WBS đọc Epic, Story và FR đã duyệt để đề xuất task. Phụ thuộc, rủi ro, kiểm thử và effort đọc các trường tương ứng từ SRS hoặc kết quả của bước trước. Bước lịch tính năng lực và đường găng, rồi dùng kết quả này để đề xuất Story vào sprint. PM và PO duyệt kết quả ở Gate 2.

**Workbook Excel:** PM tải workbook, điền, nhập. Cột phải điền và cột để trống nằm ở [Workbook Excel](#workbook-excel). Gợi ý là luật, người nhận mới ghi. Không chat.

### Tự kiểm

- SRS đề xuất lấy chữ từ snapshot lần này, không từ dự án khác.
- Ollama mã hóa văn bản để tìm đoạn liên quan. Hệ thống ghép SRS và kế hoạch từ các kết quả đã có.
- Workbook là luật và người duyệt, không phải chat.

Chi tiết cột Excel, chuyển Phase 2–4, và từng nút nằm ở [Chuyển phase](#chuyển-phase) và [Nút và form](#nút-và-form).

## Chuyển phase

Ai đóng dấu từng cổng nằm ở [Khi nào · Ai](#khi-nào--ai). Cách Alibaba đọc và viết nằm ở [Nguồn, xử lý, kết quả](#nguồn-xử-lý-kết-quả).

### Vào phân tích

```mermaid
flowchart TD
  start["Tạo dự án"]
  mode{"Cách phân tích"}
  imp["BA import workbook"]
  draft["Bản nháp FR / UC"]
  gateImp["BA rồi Tech nếu có rồi PO"]
  cut["Cắt SRS"]
  ai["Phân tích yêu cầu"]
  srs["SRS baseline"]

  start --> mode
  mode -->|Soạn tay| imp --> draft --> gateImp --> cut
  mode -->|AI| ai --> srs
```



**Soạn tay.** BA viết workbook phân tích và có thể kèm file khách. Import ra bản nháp. Đúng cột chưa phải đúng nghiệp vụ.

**AI.** BA bấm khởi chạy. Hệ thống đọc từng loại dòng yêu cầu để đề xuất các phần SRS tương ứng.

### Phân tích yêu cầu

```mermaid
flowchart TD
  wizard["Tạo dự án bằng AI, chọn nguồn · Không LLM"]
  step1["1. Tiếp nhận tài liệu · Không LLM"]
  step2["2. Chuẩn hóa FR · Không LLM · luật"]
  step3a["3a. Truy hồi ngữ nghĩa · Embedding · Ollama"]
  step3b["3b. Diễn giải và mâu thuẫn · Chat · Alibaba"]
  step4["4. Tóm tắt hiểu yêu cầu · Chat · Alibaba"]
  sections["Mục tiêu, phạm vi, tác nhân, quy tắc, NFR, use case, quy trình và dữ liệu"]
  asm["SRS đề xuất · engine ghép"]
  step5["5. Gate 1: BA → PO · Không LLM · người duyệt"]
  step6["6. SRS baseline · Không LLM"]
  reject1["Từ chối → tóm tắt lại hiểu yêu cầu · Chat · Alibaba"]

  wizard --> step1 --> step2 --> step3a --> step3b --> step4 --> asm --> step5
  step1 --> sections --> asm
  step5 -->|Duyệt| step6
  step5 -->|Từ chối| reject1 --> step4
```



Pipeline không dừng chờ Data Gate (`pauseAtDataGate` bị bỏ qua). Tab Duyệt chỉ Gate 1 / Gate 2 — không còn chế độ Pass/Reject Data Gate.

### Phân tích yêu cầu — chi tiết

FR là yêu cầu chức năng. NFR là yêu cầu phi chức năng. SRS là bản đặc tả yêu cầu phần mềm.

| Bước | Dữ liệu đầu vào cụ thể | Kết quả |
| --- | --- | --- |
| Tiếp nhận | Tên, mục tiêu, phạm vi và nhóm người dùng dự kiến của dự án. Từ đề bài hoặc workbook đã nhập, đọc các dòng yêu cầu khách hàng, FR, NFR, luật nghiệp vụ, tác nhân, luồng sử dụng và tài liệu tham chiếu nếu có. | Snapshot của lần chạy |
| Chuẩn hóa FR | Mã yêu cầu, mã đề bài nghiệp vụ liên quan, mô tả hành vi, module hoặc phạm vi chức năng, tác nhân, ưu tiên, điều kiện chấp nhận và ghi chú/ràng buộc của khách hàng nếu có. Với nguồn đã có FR, đọc các dòng FR tương ứng. | FR để phân tích và các tín hiệu trích từ từng dòng |
| Truy hồi ngữ nghĩa | Nội dung đề bài, mô tả FR, tiêu chí chấp nhận, các đoạn dẫn chứng và các mục SRS có trong snapshot như NFR và use case. Kho truy hồi còn có thể chứa định nghĩa kỹ năng, chỉ số và lịch sử vai trò để lọc theo mục đích từng lượt. | Các đoạn văn liên quan kèm mã nguồn |
| Diễn giải và rà mâu thuẫn | Mã FR, tên, mô tả hành vi, module, tác nhân và tiêu chí chấp nhận. Kèm tín hiệu đã trích từ các dòng FR và đoạn dẫn chứng được chọn cho các FR đang xét. | Diễn giải, chỗ mơ hồ, quan hệ và mâu thuẫn cần rà |
| Tổng hợp hiểu yêu cầu | Các diễn giải theo mã FR, tín hiệu và quan hệ giữa FR, chỗ mơ hồ, mâu thuẫn và mã dẫn chứng từ bước trước. | Năng lực, câu hỏi mở và khoảng trống yêu cầu |
| Ghép SRS và backlog đề xuất | Các mục mục tiêu, phạm vi, tác nhân, quy tắc, FR, NFR, use case, quy trình và thực thể dữ liệu từ bảng dưới. Phần backlog dùng FR đã phân tích, định danh Epic và liên kết Story với FR. | SRS và backlog đề xuất |
| Gate 1 | SRS và backlog đề xuất, các mục còn thiếu hoặc mâu thuẫn cần xem xét, và quyết định của BA rồi PO. | SRS baseline và backlog đã duyệt dùng cho HOW |

| Phần trong SRS | Dữ liệu phần đó đọc |
| --- | --- |
| Mục tiêu nghiệp vụ | Mục tiêu dự án, vấn đề cần giải quyết, kết quả hoặc lợi ích mong muốn, mô tả phạm vi, mã và tiêu đề đề bài nghiệp vụ, cùng các FR và dẫn chứng được chọn. |
| Phạm vi | Tên và mục tiêu dự án, mô tả phạm vi tổng thể, các mục trong và ngoài phạm vi đã khai, mã và mô tả FR liên quan. |
| Tác nhân | Nhóm người dùng dự kiến, tên tác nhân ở từng FR và mã FR tương ứng. |
| Quy tắc nghiệp vụ | Các dòng quy tắc đã nhập nếu có, điều kiện hoặc giới hạn nêu trong đề bài, mô tả FR, tiêu chí chấp nhận và dẫn chứng liên quan. |
| Yêu cầu chức năng (FR) | Mô tả hành vi, mã yêu cầu và đề bài nghiệp vụ liên quan, tác nhân, module, mức ưu tiên, điều kiện chấp nhận, ghi chú và ràng buộc của khách hàng. |
| Yêu cầu phi chức năng (NFR) | Mã NFR, thuộc tính chất lượng, mô tả yêu cầu, ngưỡng cần đạt, mức ưu tiên, nền tảng và phạm vi dự án. |
| Use case | Dòng use case đã nhập nếu có, tác nhân, hành vi, tiêu chí chấp nhận từ FR và mô tả luồng hoặc ngoại lệ trong nguồn. Bước này chờ kết quả FR. |
| Quy trình nghiệp vụ | Dòng quy trình đã nhập nếu có, mô tả trình tự nghiệp vụ, người thực hiện, điều kiện và các bước chuyển trong đề bài hoặc dẫn chứng. |
| Thực thể dữ liệu | Tên, mục tiêu, phạm vi dự án, module từ FR, các đối tượng dữ liệu và thao tác được nhắc trong mô tả FR, tiêu chí chấp nhận hoặc dẫn chứng. Bước này chờ kết quả FR. |

### Bước 3 — embedding và chat

```mermaid
flowchart TD
  snap["Mô tả FR, tiêu chí chấp nhận và đoạn dẫn chứng"] --> emb["Embedding · Ollama"]
  emb --> store["Kho vector"]
  store --> ret["Lấy đoạn liên quan"]
  fr["Mã FR, hành vi, tác nhân, tiêu chí chấp nhận và tín hiệu đã trích"] --> batch["Các FR đang xét và đoạn dẫn chứng được chọn"]
  ret --> batch
  batch --> long{"Prompt quá dài?"}
  long -->|Có| skip["Bỏ lượt · đánh dấu thiếu · không bịa"]
  long -->|Không| chat["Chat · Alibaba"]
  chat --> out["Diễn giải + mâu thuẫn"]
```





### Gate 1 và Import Set

```mermaid
flowchart TD
  srsDraft["SRS đề xuất"] --> ba["BA"]
  ba -->|Duyệt| po["PO"]
  po -->|Duyệt| base["SRS baseline"]
  po -->|Từ chối + phản hồi| rewrite["Tóm tắt lại hiểu yêu cầu · Chat · Alibaba"]
  rewrite --> asm["Engine ghép lại SRS"]
  asm --> srsDraft

  art["Import Set / Approval hub"] --> ba2["BA"]
  ba2 --> tech{"Có Tech?"}
  tech -->|Có| t["Tech"] --> po2["PO"]
  tech -->|Không| po2
```



Nếu ngữ cảnh còn sau từ chối Gate 1: tóm tắt lại hiểu yêu cầu rồi engine ghép lại SRS, không chuẩn hóa FR từ đầu.

### Sang Planning

```mermaid
flowchart TD
  srs["SRS baseline"]
  branch{"Đường"}
  seed["PM tải Excel seed"]
  fill["Điền cột lá WBS"]
  gEx["Duyệt workbook"]
  ai["Lập kế hoạch giao hàng"]
  base["Baseline kế hoạch"]

  srs --> branch
  branch -->|Excel| seed --> fill --> gEx --> base
  branch -->|AI| ai --> base
```



Duyệt Gate 2 là baseline kế hoạch. Sang Development là bước chuyển phase sau.

### Lập kế hoạch giao hàng

```mermaid
flowchart TD
  approved["SRS và backlog đã duyệt ở Gate 1"] --> wbs["WBS · đề xuất task bằng LLM"]
  wbs --> dep["Phụ thuộc"]
  wbs --> quality["Kế hoạch kiểm thử"]
  wbs --> risk["Rủi ro từ yêu cầu"]
  dep --> riskdep["Rủi ro từ phụ thuộc"]
  quality --> effort["Effort"]
  riskdep --> effort
  effort --> sched["Phân bổ, năng lực và đường găng"]
  dep --> sched
  sched --> sprint["Đề xuất Story vào sprint"]
  sprint --> plan["Tổng hợp kế hoạch"]
  risk --> plan
  plan --> gate2["Gate 2 · PM → PO"]
```

| Bước | Dữ liệu đầu vào cụ thể | Kết quả |
| --- | --- | --- |
| WBS | Epic và Story đã duyệt (mã, tên, liên kết cha và mã FR). Với FR liên quan, đọc tên, mô tả hành vi, tiêu chí chấp nhận, quy tắc nghiệp vụ, ràng buộc kỹ thuật, tích hợp và thực thể dữ liệu có trong nguồn. | Task và subtask theo Story |
| Phụ thuộc | Mã và tên task lá, mô tả, đầu ra, vùng việc, mã FR nguồn, các quan hệ `dependsOn` đã có và nội dung FR được các task dẫn chiếu. | Cặp task trước/sau và căn cứ phụ thuộc |
| Kiểm thử | Mô tả và tiêu chí chấp nhận của FR, use case và các luồng của chúng, nội dung quy tắc nghiệp vụ, chỉ tiêu NFR, mô tả giao diện/API và tên môi trường kiểm thử nếu có. | Đề xuất phạm vi và hạng mục kiểm thử |
| Rủi ro | Mã, tên và mô tả FR, năng lực có độ phức tạp cao, khoảng trống đã phát hiện, tín hiệu kiến trúc nếu có, các cạnh phụ thuộc và quan hệ chặn giữa task. | Danh sách rủi ro, xác suất và mức ảnh hưởng |
| Effort | Mã, tên, vùng việc, vai trò gợi ý và số giờ hiện có của từng task/subtask lá. Kèm danh mục vai trò được phép, tổng giờ WBS theo vai trò, số liệu lịch sử và trần effort nếu có. Bước này chạy sau kiểm thử và rủi ro phụ thuộc. | Số giờ ước lượng và vai trò cho từng task lá |
| Phân bổ và tính lịch | Task lá, vai trò/kỹ năng cần, số giờ ước lượng và cạnh phụ thuộc. Kèm danh sách nhân sự, vai trò, kỹ năng, giờ đã đặt, giờ họp, ngày bắt đầu, hạn dự án, lịch làm việc và ngày nghỉ. | Người phù hợp, năng lực, mốc thực hiện và đường găng |
| Xếp Story vào sprint | Mã Story, độ ưu tiên, danh sách task con và giờ ước lượng, cạnh phụ thuộc, mốc đường găng, ngày bắt đầu/kết thúc và sức chứa từng sprint, cùng các xung đột năng lực đã phát hiện. | Đề xuất Story vào sprint |
| Tổng hợp và Gate 2 | Cây WBS, cạnh phụ thuộc, rủi ro, kế hoạch kiểm thử, effort, đề xuất nhân sự, lịch, sức chứa và Story theo sprint. PM rồi PO xem bản kế hoạch và ghi quyết định. | Kế hoạch đề xuất, sau khi duyệt thành baseline kế hoạch |

WBS, phụ thuộc, rủi ro, kiểm thử, effort và đề xuất Story vào sprint có bước gọi LLM. Phép tính năng lực, lịch, đường găng và tổng hợp kết quả do hệ thống thực hiện.

### Workbook Excel

```mermaid
flowchart LR
  seed["PM tải seed từ phân tích"] --> fill["Điền WBS / resource / schedule"]
  fill --> imp["Import"]
  imp --> rev["Duyệt: PM → Tech nếu có → PO"]
  rev --> task["Sinh Task từ WBS leaf"]
  task --> dev["Development"]
```



Gợi ý ngày / người lúc import là luật. Kanban và Sprint sau khi đã có baseline và chuyển phase; AI không kéo thẻ.

PM tải Excel đã seed từ phân tích. Ô đã seed thì giữ. Không tải Excel thì PM sửa artifact trên tab Planning sau khi đã có dữ liệu import hoặc seed. Không có nút đổ AI vào mọi tab.

Trên dòng lá WBS:

- PM phải điền, không gợi ý: Role Key, số giờ, ngày bắt đầu. Trống số giờ thì không tính hạn và không xếp người. Role Key phải trùng vai trên sheet vai.
- Để trống để được gợi ý, hoặc tự điền: ngày kết thúc, email người làm, tên người làm. Gợi ý là luật: ngày làm việc = làm tròn lên số giờ chia 8, bỏ thứ Bảy và Chủ nhật; người cùng vai, ưu tiên chức danh, CV đã xác minh, vai đã làm, rồi người còn đủ giờ. Điền ngày đúng hoặc muộn hơn thì giữ; điền sớm hơn thì gợi ý sửa. Email lạ hoặc không đủ giờ thì gợi ý người khác, không tự thay. PM nhận gợi ý thì mới ghi.



### Sang Phase 2

Từ đây đến Phase 4 không gọi model.

```mermaid
flowchart TD
  base["Baseline kế hoạch"]
  meth["PM chọn Scrum / Kanban / Waterfall"]
  man["Thủ công: bảng xem trước · PM gửi PO"]
  auto["Tự động: dòng lá thành thẻ backlog"]
  board["Development · Dev kéo thẻ"]

  base --> meth
  meth --> man --> board
  meth --> auto --> board
```



Cách làm việc không nằm trong tên sheet Excel. Thủ công: dự án vẫn ở lập kế hoạch cho đến khi PO duyệt bảng xem trước. PO yêu cầu sửa thì PM sửa rồi gửi lại. Tự động: dòng lá đã duyệt thành thẻ. Dòng cha không thành thẻ. Người trên thẻ lấy từ dòng WBS. Danh sách và Timeline đọc cùng các thẻ đó.

### Phase 3

```mermaid
flowchart TD
  qa["Thẻ ở cột QA"]
  tc["Gắn test case theo use case hoặc nhập tay"]
  res{"Kết quả"}
  done["Confirm Done"]
  back["Về cột cần làm lại"]

  qa --> tc --> res
  res -->|Pass hết| done
  res -->|Fail| back --> qa
```





### Phase 4

```mermaid
flowchart TD
  cl["Checklist bàn giao"]
  po["PO nghiệm thu"]
  close["Đóng dự án"]

  cl --> po --> close
```



Không có pipeline xây dựng và phát hành trong ứng dụng.

## Nút và form


| Chỗ                                                                            | Người bấm            | LLM                                                       |
| ------------------------------------------------------------------------------ | -------------------- | --------------------------------------------------------- |
| Wizard tạo dự án bằng AI, chọn nguồn                                           | BA / người tạo       | Không. Chọn file chưa gọi chat                            |
| Khởi chạy phân tích (tab Theo dõi hoặc panel phân tích)                        | BA                   | Có. Chat Alibaba đọc các trường theo từng phần SRS                   |
| Tab Duyệt, Gate 1 và Gate 2                                                    | BA rồi PO; PM rồi PO | Không. Người duyệt                                        |
| Khởi chạy lại kế hoạch                                                         | PM                   | Có. Xem các bước dùng LLM trong phần lập kế hoạch             |
| Gợi ý artifact từ phân tích (modal, người chọn rồi xác nhận)                   | PM                   | Không chat Alibaba. Seed từ phân tích, người nhận mới ghi |
| Quản trị, import nhân sự Excel, trang chủ, tài liệu, trang cá nhân, ô tìm kiếm | —                    | Không form LLM                                            |




## Cấu hình hiện tại

Theo `.env` repo (deploy Swarm lấy từ đây): chat = **Alibaba DashScope** (`LLM_PROVIDER=openai_compatible`, model `qwen-plus-2025-07-28`). Embedding / truy hồi = **Ollama** (`qwen3-embedding:0.6b`). `AI_PLANNING_LLM=1`, `HOW_WBS_LLM=1`. Điều phối phân tích và lập kế hoạch = **LangGraph** (`AGENT_CORE_F2=1`); các bước nghiệp vụ không đổi. Nếu stack chưa cập nhật theo `.env`, runtime container có thể khác — kiểm tra biến trên service khi Swarm đang chạy.

## Khi nào · Ai

Hai đường lập kế hoạch: bằng AI (tab Theo dõi) và workbook Excel. Cách xử lý từng đường nằm ở [Nguồn, xử lý, kết quả](#nguồn-xử-lý-kết-quả).


| Vai          | Việc                                                                                                              |
| ------------ | ----------------------------------------------------------------------------------------------------------------- |
| **BA**       | Khởi chạy phân tích; gửi / duyệt Gate 1 trên tab Duyệt                                                            |
| **PO**       | Chốt Gate 1 (SRS); chốt Gate 2 sau PM                                                                             |
| **PM**       | Chủ trì kế hoạch; xác nhận Gate 2 trước PO; chủ trì workbook Planning                                             |
| **Tech**     | Không trong chuỗi duyệt AI trên tab Duyệt. Ở Import Set / workbook: BA → [Tech] → PO hoặc PM → [Tech] → PO nếu có |
| **Dev / QA** | Sau baseline kế hoạch; Phase 2–4 không gọi LLM                                                                    |


Mỗi cổng duyệt dùng tài khoản khác nhau (đổi tài khoản giữa các lần đóng dấu).

## Sơ đồ

**Nhãn:** *Không LLM* = luật hoặc người duyệt. *Embedding · Ollama* = vector / truy hồi. *Chat · Alibaba* = sinh câu qua DashScope (che email và số điện thoại Việt Nam trước khi gửi, khôi phục sau).

### Chat Alibaba và embedding Ollama

```mermaid
flowchart TD
  chat["Prompt chat"] --> mask["Che email và số điện thoại Việt Nam"]
  mask --> ali["Alibaba DashScope · qwen-plus-2025-07-28"]
  ali --> restore["Khôi phục sau câu trả lời"]
  embed["Truy hồi ngữ nghĩa"] --> oll["Embedding · Ollama · qwen3-embedding:0.6b"]
  oll --> store["Kho vector · nội bộ"]
```



Tên, kỹ năng, nội dung yêu cầu vẫn gửi Alibaba. API key chỉ trên máy chủ. Mỗi lần gắn một snapshot tài liệu.

### Thao tác trên giao diện

Nút không chọn nhà cung cấp. Tab Duyệt: Gate 1 hoặc Gate 2. Data Gate không còn là chế độ duyệt trên tab này (legacy; Monitor có thể còn chữ cũ).

```mermaid
flowchart LR
  createAi["Tạo bằng AI"]
  wizSource["Chọn nguồn"]
  wizAnalysis["Bước phân tích"]
  monitor["Tab Theo dõi"]
  review["Tab Duyệt"]
  whatBtn["Khởi chạy phân tích"]
  howBtn["Khởi chạy lại kế hoạch"]
  gate1Btn["Gate 1: BA → PO"]
  gate2Btn["Gate 2: PM → PO"]

  createAi --> wizSource --> wizAnalysis
  wizAnalysis --> whatBtn --> monitor
  whatBtn --> review
  gate1Btn --> review
  howBtn --> monitor
  gate2Btn --> review
```



Trình duyệt không gọi LLM. Nút khởi chạy nằm ở không gian Dự án.

### Cần nhớ

1. Chat và embedding: [Cấu hình hiện tại](#cấu-hình-hiện-tại), [Chat Alibaba và embedding Ollama](#chat-alibaba-và-embedding-ollama).
2. Điều phối LangGraph: [Cấu hình hiện tại](#cấu-hình-hiện-tại).
3. Cách che email và số điện thoại: [Chat Alibaba và embedding Ollama](#chat-alibaba-và-embedding-ollama).
4. Đầu vào từng bước lập kế hoạch: [Lập kế hoạch giao hàng](#lập-kế-hoạch-giao-hàng).
5. Gate 1: [Phân tích yêu cầu](#phân-tích-yêu-cầu). Gate 2: [Lập kế hoạch giao hàng](#lập-kế-hoạch-giao-hàng). Đổi tài khoản: [Khi nào · Ai](#khi-nào--ai).
6. Data Gate: [Phân tích yêu cầu](#phân-tích-yêu-cầu).
7. Baseline kế hoạch rồi sang Development: [Sang Planning](#sang-planning), [Sang Phase 2](#sang-phase-2).
8. Phase 3 và Phase 4: [Phase 3](#phase-3), [Phase 4](#phase-4). Workbook Excel: [Workbook Excel](#workbook-excel).



## Chỗ LLM đọc và viết

- **WHAT.** Các lượt phân tích FR đọc mã, mô tả hành vi, tác nhân, tiêu chí chấp nhận và dẫn chứng được chọn. Lượt tổng hợp đọc diễn giải theo mã FR, quan hệ, chỗ mơ hồ và mâu thuẫn. Các phần SRS còn lại đọc những trường tương ứng trong [bảng đầu vào phân tích](#phân-tích-yêu-cầu--chi-tiết).
- **HOW.** WBS đọc Epic, Story và FR. Các lượt đề xuất phụ thuộc, rủi ro, kiểm thử, effort và sprint đọc từng nhóm trường trong [bảng đầu vào lập kế hoạch](#lập-kế-hoạch-giao-hàng).
- **Embedding Ollama.** Đọc văn bản từ các dòng yêu cầu, tiêu chí chấp nhận và dẫn chứng trong snapshot để tạo vector truy hồi.

## Không gian ứng dụng khác

- Quản trị: không LLM. Import nhân sự Excel: không LLM.
- Không gian làm việc (trang chủ, tài liệu): không form LLM.
- Giao tiếp: không form LLM.
- Trang cá nhân: không form LLM.



## Ví dụ yêu cầu — đăng ký học phần

Đây là **ví dụ yêu cầu khách** để hình dung luồng (không phải dữ liệu đang chạy trên hệ thống). Thứ tự: tạo dự án bằng AI → phân tích → Gate 1 → lập kế hoạch → Gate 2. Workbook Excel là đường riêng.

### Bộ đề

> Trường Đại học X cần hệ thống **đăng ký học phần trực tuyến**. Mỗi sinh viên thuộc một khoa (mã SV, họ tên, email). Mỗi học kỳ, phòng đào tạo mở lớp học phần; mỗi lớp thuộc một học phần (mã, tên, số tín chỉ), do một giảng viên dạy, có sĩ số tối đa và lịch học. Một số học phần yêu cầu học phần tiên quyết.
>
> Sinh viên chỉ đăng ký trong thời gian mở đăng ký; không trùng lịch; tối đa 25 tín chỉ/học kỳ; không đăng ký lớp đã đủ sĩ số. Đăng ký thành công gửi email xác nhận. Sinh viên được hủy trước khi hết đợt. Phòng đào tạo xem danh sách sinh viên từng lớp.
>
> **NFR trong ví dụ:** một sinh viên đăng ký ≤ 5 giây (điều kiện bình thường); email ≤ 1 phút. Yêu cầu 500 người cùng lúc là NFR hiệu năng riêng — không thuộc phạm vi chứng minh của luồng AI phân tích / lập kế hoạch.

### Dữ liệu đi qua hai giai đoạn

1. **WHAT.** FR đăng ký học phần đọc tác nhân **Sinh viên**, hành vi **đăng ký vào lớp học phần** và các điều kiện **đang mở đăng ký, còn chỗ, không trùng lịch, tối đa 25 tín chỉ**. Phần NFR đọc chỉ tiêu **đăng ký ≤ 5 giây** và **email xác nhận ≤ 1 phút**. Phần dữ liệu đọc các đối tượng **Sinh viên**, **Học phần** và **Lớp học phần**, cùng các thuộc tính như **mã SV**, **số tín chỉ**, **sĩ số tối đa** và **lịch học**.
2. **HOW.** Nếu Story **Đăng ký học phần** đã được duyệt và liên kết với FR trên, WBS nhận tên Story, mô tả FR và các điều kiện chấp nhận để đề xuất các task như **kiểm tra trùng lịch** và **lưu kết quả đăng ký**. Kiểm thử đọc điều kiện **lớp đã đủ sĩ số** và chỉ tiêu **≤ 5 giây**. Xếp lịch đọc **giờ ước lượng của các task**, **cạnh phụ thuộc giữa task**, **ngày làm việc** và **số giờ nhân sự còn khả dụng**. Các giá trị về nhân sự và lịch đến từ dữ liệu lập kế hoạch của dự án.



### Sơ đồ

```mermaid
flowchart TD
  de["Đề đăng ký học phần · Không LLM"]
  wiz["Chọn nguồn · Không LLM"]
  what["BA khởi chạy phân tích"]
  rule["Chuẩn hóa FR · luật"]
  emb["Truy hồi · Embedding · Ollama"]
  llm1["Diễn giải / mâu thuẫn / tóm tắt hiểu yêu cầu · Chat · Alibaba"]
  asm["SRS đề xuất · engine ghép"]
  g1["Gate 1: BA → PO"]
  srs["SRS baseline"]
  how["PM khởi chạy lập kế hoạch"]
  wbs["WBS từ Epic và Story đã duyệt · Chat · Alibaba"]
  rest["Phụ thuộc, kiểm thử, rủi ro, effort, lịch và sprint"]
  g2["Gate 2: PM → PO"]
  ready["Baseline kế hoạch"]
  next["Bước tiếp: Development / board · Không LLM"]
  rej["Từ chối Gate 1 → tóm tắt lại hiểu yêu cầu · Chat · Alibaba"]

  de --> wiz --> what --> rule --> emb --> llm1 --> asm --> g1
  g1 -->|Duyệt| srs --> how --> wbs --> rest --> g2
  g1 -->|Từ chối| rej --> llm1
  g2 -->|Duyệt| ready --> next
  g2 -->|Từ chối| wbs
```




| #   | Khi nào                | Ai       | Ở đâu    | Hệ thống                                                   | Chạy bằng          |
| --- | ---------------------- | -------- | -------- | ---------------------------------------------------------- | ------------------ |
| 1   | Sau tạo dự án AI       | BA       | Wizard   | Snapshot đề                                                | Không LLM          |
| 2   | Khởi chạy phân tích    | BA       | Theo dõi | Chuẩn hóa FR                                               | Luật               |
| 3   | Phân tích              | Hệ thống | Nền      | Vector + đoạn liên quan                                    | Embedding · Ollama |
| 4   | Phân tích              | Hệ thống | Nền      | Diễn giải, mâu thuẫn, bản hiểu yêu cầu. SRS do engine ghép | Chat · Alibaba     |
| 5   | Có đề xuất             | BA → PO  | Duyệt    | Gate 1                                                     | Người duyệt        |
| 6   | PO duyệt               | —        | —        | SRS baseline                                               | Không LLM          |
| 7   | Khởi chạy lập kế hoạch | PM       | Theo dõi | WBS                                                        | Chat · Alibaba     |
| 8   | Lập kế hoạch           | Hệ thống | Nền      | Phụ thuộc, kiểm thử, rủi ro, effort, lịch và sprint         | Chat và tính toán  |
| 9   | Có kế hoạch            | PM → PO  | Duyệt    | Gate 2                                                     | Người duyệt        |
| 10  | Sau baseline kế hoạch  | Dev / QA | Board    | Kéo thẻ, TC, Confirm Done                                  | Không LLM          |


PO từ chối Gate 1 (thiếu ngoại lệ “lớp đầy”) → BA khởi chạy lại phân tích; ngữ cảnh còn thì tóm tắt lại hiểu yêu cầu rồi engine ghép lại SRS, không tách FR từ đầu.
