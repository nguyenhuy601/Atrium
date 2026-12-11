# Tra cứu chức năng ai-project-planning-service

Chạy luồng AI phân tích yêu cầu WHAT và lập kế hoạch HOW. Project-service khởi chạy job và nhận kết quả qua luồng nội bộ.

Các đường dẫn mã nguồn tính từ thư mục của service. Mỗi liên kết đến tên hàm mở đúng vị trí định nghĩa.

Tra cứu [chức năng của từng tệp](#tra-cứu-theo-từng-tệp) theo thư mục và tên tệp.

## Chức năng và mã xử lý

| Chức năng | Thư mục | Tệp và hàm xử lý chính |
| --- | --- | --- |
| Vòng đời planning run, phục hồi và callback | `src/http/controllers/`, `src/run/status/` | [`internalPlanning.controller.js`](src/http/controllers/internalPlanning.controller.js) · [`startRun`](src/http/controllers/internalPlanning.controller.js#L182), [`processRunAsync`](src/http/controllers/internalPlanning.controller.js#L554), [`executeClaimedRun`](src/http/controllers/internalPlanning.controller.js#L564), [`recoverRunsOnStartup`](src/http/controllers/internalPlanning.controller.js#L1088), [`deliverRunCallback`](src/http/controllers/internalPlanning.controller.js#L326)<br>[`runStore.js`](src/run/status/runStore.js) · [`buildActiveKey`](src/run/status/runStore.js#L13), [`isTerminalRunStatus`](src/run/status/runStore.js#L17), [`createQueuedRun`](src/run/status/runStore.js#L80) |
| Điều phối pha WHAT và HOW | `src/control/parent/graph/`, `src/control/what/run/`, `src/control/how/run/` | [`phaseOrchestratorGraph.js`](src/control/parent/graph/phaseOrchestratorGraph.js) · [`routePhase`](src/control/parent/graph/phaseOrchestratorGraph.js#L29), [`buildPhaseOrchestratorGraph`](src/control/parent/graph/phaseOrchestratorGraph.js#L36), [`runPhaseOrchestrator`](src/control/parent/graph/phaseOrchestratorGraph.js#L104)<br>[`runWhatPhaseLangGraph.js`](src/control/what/run/runWhatPhaseLangGraph.js) · [`runWhatPhaseLangGraph`](src/control/what/run/runWhatPhaseLangGraph.js#L19)<br>[`runHowPhaseLangGraph.js`](src/control/how/run/runHowPhaseLangGraph.js) · [`runHowPhaseLangGraph`](src/control/how/run/runHowPhaseLangGraph.js#L16) |
| Hydrate snapshot, bổ sung catalog và tạo corpus | `src/intake/snapshot/`, `src/intake/catalogs/`, `src/context/corpus/` | [`hydrateRunInputFromSnapshot.js`](src/intake/snapshot/hydrateRunInputFromSnapshot.js) · [`hydrateRunInputFromSnapshot`](src/intake/snapshot/hydrateRunInputFromSnapshot.js#L39)<br>[`enrichRunInputWithCatalogs.js`](src/intake/catalogs/enrichRunInputWithCatalogs.js) · [`enrichRunInputWithCatalogs`](src/intake/catalogs/enrichRunInputWithCatalogs.js#L12)<br>[`buildCorpusFromSnapshot.js`](src/context/corpus/buildCorpusFromSnapshot.js) · [`buildCorpusFromSnapshot`](src/context/corpus/buildCorpusFromSnapshot.js#L169) |
| RAG, retrieval và kiểm tra ngữ cảnh | `src/context/assemble/`, `src/context/retrieve/`, `src/context/check/` | [`runRagPipeline.js`](src/context/assemble/runRagPipeline.js) · [`runRagPipeline`](src/context/assemble/runRagPipeline.js#L145)<br>[`retrieveHybrid.js`](src/context/retrieve/retrieveHybrid.js) · [`retrieveHybrid`](src/context/retrieve/retrieveHybrid.js#L13)<br>[`preGenerateContextCheck.js`](src/context/check/preGenerateContextCheck.js) · [`preGenerateContextCheck`](src/context/check/preGenerateContextCheck.js#L17)<br>[`postGenerateOutputCheck.js`](src/context/check/postGenerateOutputCheck.js) · [`postGenerateOutputCheck`](src/context/check/postGenerateOutputCheck.js#L12) |
| WHAT · phân tích mục tiêu, phạm vi và các phần SRS | `src/requirements/shared/derive/`, `src/requirements/shared/graph/`, `src/proposal/reduce/`, `src/proposal/gate-readiness/` | [`runRawSectionDerive.js`](src/requirements/shared/derive/runRawSectionDerive.js) · [`runRawSectionDerive`](src/requirements/shared/derive/runRawSectionDerive.js#L801)<br>[`sectionGraph.js`](src/requirements/shared/graph/sectionGraph.js) · [`buildWhatSectionGraph`](src/requirements/shared/graph/sectionGraph.js#L25), [`runWhatSectionGraph`](src/requirements/shared/graph/sectionGraph.js#L55)<br>[`srsProposalReducer.js`](src/proposal/reduce/srsProposalReducer.js) · [`applyProposalFragment`](src/proposal/reduce/srsProposalReducer.js#L19)<br>[`gate1ReadinessPolicy.js`](src/proposal/gate-readiness/gate1ReadinessPolicy.js) · [`computeGate1Readiness`](src/proposal/gate-readiness/gate1ReadinessPolicy.js#L13) |
| WHAT · yêu cầu chức năng và backlog | `src/requirements/functional-requirements/pipeline/`, `src/requirements/functional-requirements/proposal/`, `src/requirements/functional-requirements/backlog/reconcile/` | [`runFrSemanticTask.js`](src/requirements/functional-requirements/pipeline/runFrSemanticTask.js) · [`runFrSemanticTask`](src/requirements/functional-requirements/pipeline/runFrSemanticTask.js#L461)<br>[`buildFunctionalRequirementProposal.js`](src/requirements/functional-requirements/proposal/buildFunctionalRequirementProposal.js) · [`buildFunctionalRequirementProposal`](src/requirements/functional-requirements/proposal/buildFunctionalRequirementProposal.js#L22)<br>[`reconcileBacklogBaseline.js`](src/requirements/functional-requirements/backlog/reconcile/reconcileBacklogBaseline.js) · [`reconcileBacklogBaseline`](src/requirements/functional-requirements/backlog/reconcile/reconcileBacklogBaseline.js#L75) |
| HOW · WBS và chia chunk | `src/plan/wbs/propose/`, `src/plan/wbs/chunk/` | [`wbsLlmDecompose.js`](src/plan/wbs/propose/wbsLlmDecompose.js) · [`buildWbsLlmPrompt`](src/plan/wbs/propose/wbsLlmDecompose.js#L32), [`decomposeWbsWithLlm`](src/plan/wbs/propose/wbsLlmDecompose.js#L28), [`decomposeWbsWithLlmOnce`](src/plan/wbs/propose/wbsLlmDecompose.js#L24)<br>[`runWbsChunkOrchestrator.js`](src/plan/wbs/chunk/runWbsChunkOrchestrator.js) · [`runWbsChunkOrchestrator`](src/plan/wbs/chunk/runWbsChunkOrchestrator.js#L167)<br>[`executeWbsChunk.js`](src/plan/wbs/chunk/executeWbsChunk.js) · [`executeWbsChunk`](src/plan/wbs/chunk/executeWbsChunk.js#L56) |
| HOW · kiến trúc và phụ thuộc | `src/plan/architecture/`, `src/plan/architecture/propose/`, `src/plan/dependency/synthesize/`, `src/plan/dependency/graph/` | [`architecture.js`](src/plan/architecture/architecture.js) · [`applyArchitectureToContainer`](src/plan/architecture/architecture.js#L4)<br>[`architecturePropose.js`](src/plan/architecture/propose/architecturePropose.js) · [`buildArchitecturePrompt`](src/plan/architecture/propose/architecturePropose.js#L10), [`proposeArchitectureWithLlm`](src/plan/architecture/propose/architecturePropose.js#L71)<br>[`dependency.js`](src/plan/dependency/synthesize/dependency.js) · [`buildHeuristicDependencyEdges`](src/plan/dependency/synthesize/dependency.js#L28), [`buildOrderHint`](src/plan/dependency/synthesize/dependency.js#L43), [`runDependencyEngine`](src/plan/dependency/synthesize/dependency.js#L206)<br>[`dependencyGraph.js`](src/plan/dependency/graph/dependencyGraph.js) · [`buildDependencySecGraph`](src/plan/dependency/graph/dependencyGraph.js#L66), [`runDependencySecGraph`](src/plan/dependency/graph/dependencyGraph.js#L228), [`computeWbsVersion`](src/plan/dependency/graph/dependencyGraph.js#L26) |
| HOW · effort, đường găng, phân công và sprint | `src/plan/effort/graph/`, `src/plan/schedule/critical-path/`, `src/plan/schedule/assign/`, `src/plan/schedule/`, `src/plan/schedule/sprint/graph/` | [`effortRolesGraph.js`](src/plan/effort/graph/effortRolesGraph.js) · [`buildEffortRolesSecGraph`](src/plan/effort/graph/effortRolesGraph.js#L177), [`runEffortRolesSecGraph`](src/plan/effort/graph/effortRolesGraph.js#L263), [`buildEffortRolesSemantic`](src/plan/effort/graph/effortRolesGraph.js#L24)<br>[`sequencingCpm.js`](src/plan/schedule/critical-path/sequencingCpm.js) · [`buildTaskGraph`](src/plan/schedule/critical-path/sequencingCpm.js#L528), [`topologicalLayers`](src/plan/schedule/critical-path/sequencingCpm.js#L331), [`runSequencingCpm`](src/plan/schedule/critical-path/sequencingCpm.js#L542)<br>[`employeeMatching.js`](src/plan/schedule/assign/employeeMatching.js) · [`buildFteFromPlanning`](src/plan/schedule/assign/employeeMatching.js#L406), [`buildCapacityPlan`](src/plan/schedule/assign/employeeMatching.js#L422), [`skillsFromPoolItem`](src/plan/schedule/assign/employeeMatching.js#L28)<br>[`scheduleTool.js`](src/plan/schedule/scheduleTool.js) · [`schedule`](src/plan/schedule/scheduleTool.js#L72)<br>[`sprintGraph.js`](src/plan/schedule/sprint/graph/sprintGraph.js) · [`runSprintSecGraph`](src/plan/schedule/sprint/graph/sprintGraph.js#L459), [`buildSprintSecGraph`](src/plan/schedule/sprint/graph/sprintGraph.js#L161), [`buildSprintSemantic`](src/plan/schedule/sprint/graph/sprintGraph.js#L74) |
| HOW · chất lượng, rủi ro, release và deploy | `src/plan/quality/graph/`, `src/plan/risk/graph/`, `src/plan/release/graph/`, `src/plan/deploy/graph/` | [`qualityGraph.js`](src/plan/quality/graph/qualityGraph.js) · [`buildQualitySecGraph`](src/plan/quality/graph/qualityGraph.js#L462), [`runQualitySecGraph`](src/plan/quality/graph/qualityGraph.js#L521), [`acceptQuality`](src/plan/quality/graph/qualityGraph.js#L362)<br>[`riskGraph.js`](src/plan/risk/graph/riskGraph.js) · [`buildRiskSecGraph`](src/plan/risk/graph/riskGraph.js#L261), [`runRiskSecGraph`](src/plan/risk/graph/riskGraph.js#L316), [`buildRiskSemantic`](src/plan/risk/graph/riskGraph.js#L48)<br>[`releasesGraph.js`](src/plan/release/graph/releasesGraph.js) · [`runReleasesSecGraph`](src/plan/release/graph/releasesGraph.js#L213), [`buildReleasesSemantic`](src/plan/release/graph/releasesGraph.js#L17), [`acceptReleases`](src/plan/release/graph/releasesGraph.js#L91)<br>[`deployGraph.js`](src/plan/deploy/graph/deployGraph.js) · [`buildDeploySecGraph`](src/plan/deploy/graph/deployGraph.js#L151), [`runDeploySecGraph`](src/plan/deploy/graph/deployGraph.js#L204), [`buildDeploySemantic`](src/plan/deploy/graph/deployGraph.js#L32) |
| Hoàn tất kế hoạch và đánh giá khả thi | `src/plan/finalize/`, `src/judgment/feasibility/` | [`finalizePlanNode.js`](src/plan/finalize/finalizePlanNode.js) · [`joinRiskScopes`](src/plan/finalize/finalizePlanNode.js#L27), [`finalizePlanNode`](src/plan/finalize/finalizePlanNode.js#L52), [`sectionRef`](src/plan/finalize/finalizePlanNode.js#L12)<br>[`projectPlan.js`](src/plan/finalize/projectPlan.js) · [`buildExecutionPlanFromContainer`](src/plan/finalize/projectPlan.js#L21), [`buildPlanSummary`](src/plan/finalize/projectPlan.js#L76), [`runProjectPlanEngine`](src/plan/finalize/projectPlan.js#L226)<br>[`buildFeasibilitySignal.js`](src/judgment/feasibility/buildFeasibilitySignal.js) · [`buildFeasibilitySignal`](src/judgment/feasibility/buildFeasibilitySignal.js#L78), [`signalToG13Candidate`](src/judgment/feasibility/buildFeasibilitySignal.js#L111) |
| Feedback, chỉnh sửa và lập lại một phần kế hoạch | `src/revision/feedback/`, `src/revision/human-edit/` | [`feedbackParser.js`](src/revision/feedback/feedbackParser.js) · [`parseFeedback`](src/revision/feedback/feedbackParser.js#L29), [`extractEmployeeIdHint`](src/revision/feedback/feedbackParser.js#L97)<br>[`selectiveReplan.js`](src/revision/feedback/selectiveReplan.js) · [`resolveToolsForImpactScope`](src/revision/feedback/selectiveReplan.js#L33)<br>[`humanEditPipeline.js`](src/revision/human-edit/humanEditPipeline.js) · [`applyChangesToContent`](src/revision/human-edit/humanEditPipeline.js#L29), [`applyHumanEdit`](src/revision/human-edit/humanEditPipeline.js#L75) |
| Thực thi LLM và xử lý queue | `src/llm/runtime/`, `src/llm/cache/`, `src/run/queue/`, `src/run/workers/` | [`ollamaGenerate.js`](src/llm/runtime/ollamaGenerate.js) · [`generateJson`](src/llm/runtime/ollamaGenerate.js#L245), [`generateJsonViaOpenAi`](src/llm/runtime/ollamaGenerate.js#L164), [`extractJsonPayload`](src/llm/runtime/ollamaGenerate.js#L142)<br>[`cachedGenerateJson.js`](src/llm/cache/cachedGenerateJson.js) · [`cachedGenerateJson`](src/llm/cache/cachedGenerateJson.js#L99)<br>[`processLlmJob.js`](src/run/queue/processLlmJob.js) · [`processLlmJob`](src/run/queue/processLlmJob.js#L19)<br>[`llmJobs.worker.js`](src/run/workers/llmJobs.worker.js) · [`runSession`](src/run/workers/llmJobs.worker.js#L128)<br>[`wbsChunk.worker.js`](src/run/workers/wbsChunk.worker.js) · [`runSession`](src/run/workers/wbsChunk.worker.js#L42)<br>[`wbsLlm.worker.js`](src/run/workers/wbsLlm.worker.js) · [`runSession`](src/run/workers/wbsLlm.worker.js#L41) |

## HTTP

Ghép tiền tố mount với đường dẫn trong bảng để có URL tại service. Đường dẫn `/` giữ nguyên tiền tố. Cột cuối dẫn tới một số hàm xử lý được gọi trực tiếp từ handler.

### `src/app.js`

Tiền tố mount `/`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [GET `/health`](src/app.js#L11) | [callback tại dòng 11](src/app.js#L11) | — |

### `src/http/routes/planning.routes.js`

Tiền tố mount `/internal`.

| Phương thức và đường dẫn | Hàm nhận request | Một số hàm được gọi trực tiếp |
| --- | --- | --- |
| [POST `/runs`](src/http/routes/planning.routes.js#L6) | [`startRun`](src/http/controllers/internalPlanning.controller.js#L182) | [`getRunById`](src/run/status/runStore.js#L150), [`assertParentRunAllowed`](src/run/lineage/runLineageContract.js#L30), [`createQueuedRun`](src/run/status/runStore.js#L80), [`normalizeGenerationId`](src/run/lineage/runLineageContract.js#L10), [`toPublicRun`](src/run/status/runStore.js#L256) |
| [GET `/runs/:runId`](src/http/routes/planning.routes.js#L7) | [`getRun`](src/http/controllers/internalPlanning.controller.js#L1127) | [`getRunById`](src/run/status/runStore.js#L150), [`publicRunForExitedProcess`](src/run/status/runStore.js#L234), [`toPublicRun`](src/run/status/runStore.js#L256) |
| [POST `/runs/:runId/cancel`](src/http/routes/planning.routes.js#L8) | [`cancelRun`](src/http/controllers/internalPlanning.controller.js#L1145) | [`cancelRun`](src/run/status/runStore.js#L178), [`clearCheckpointIfTerminal`](src/run/checkpoint/checkpointLifecycle.js#L104), [`emitLifecycle`](src/run/progress/executionObserver.js#L132), [`toPublicRun`](src/run/status/runStore.js#L256) |
| [POST `/runs/:runId/resume`](src/http/routes/planning.routes.js#L9) | [`resumeRun`](src/http/controllers/internalPlanning.controller.js#L1413) | [`getRunById`](src/run/status/runStore.js#L150), [`isInRunHitlKind`](src/control/parent/hitl/hitlInterrupt.js#L38), [`normalizeInRunKind`](src/control/parent/hitl/hitlInterrupt.js#L23), [`loadCheckpoint`](src/run/checkpoint/checkpointStore.js#L62), [`saveCheckpoint`](src/run/checkpoint/checkpointStore.js#L27) |
| [POST `/runs/:runId/feedback`](src/http/routes/planning.routes.js#L10) | [`submitFeedback`](src/http/controllers/internalPlanning.controller.js#L1537) | [`parseFeedback`](src/revision/feedback/feedbackParser.js#L29), [`resolveToolsForImpactScope`](src/revision/feedback/selectiveReplan.js#L33), [`loadCheckpoint`](src/run/checkpoint/checkpointStore.js#L62), [`saveCheckpoint`](src/run/checkpoint/checkpointStore.js#L27), [`normalizeGenerationId`](src/run/lineage/runLineageContract.js#L10) |

## Tra cứu theo từng tệp

Mỗi dòng mô tả một tệp được theo dõi trong Git. Đường dẫn tính từ thư mục của thành phần. Cột cuối dẫn đến các hàm, khai báo hoặc điểm vào tiêu biểu trong tệp.

### Thư mục

- [`./`](#tep-goc)
- [`scripts/`](#tep-scripts)
- [`src/`](#tep-src)
- `src/context/` · [`src/context/assemble/`](#tep-src-context-assemble), [`src/context/check/`](#tep-src-context-check), [`src/context/compile/`](#tep-src-context-compile), [`src/context/corpus/`](#tep-src-context-corpus), [`src/context/evidence/`](#tep-src-context-evidence), [`src/context/retrieve/`](#tep-src-context-retrieve)
- `src/control/` · [`src/control/`](#tep-src-control), [`src/control/how/graph/`](#tep-src-control-how-graph), [`src/control/how/run/`](#tep-src-control-how-run), [`src/control/how/select/`](#tep-src-control-how-select), [`src/control/how/supervisor/`](#tep-src-control-how-supervisor), [`src/control/parent/budget/`](#tep-src-control-parent-budget), [`src/control/parent/checkpointer/`](#tep-src-control-parent-checkpointer), [`src/control/parent/delivery/`](#tep-src-control-parent-delivery), [`src/control/parent/graph/`](#tep-src-control-parent-graph), [`src/control/parent/hitl/`](#tep-src-control-parent-hitl), [`src/control/parent/prepare/`](#tep-src-control-parent-prepare), [`src/control/parent/supervisor/`](#tep-src-control-parent-supervisor), [`src/control/shared/select/`](#tep-src-control-shared-select), [`src/control/shared/tools/`](#tep-src-control-shared-tools), [`src/control/what/graph/`](#tep-src-control-what-graph), [`src/control/what/run/`](#tep-src-control-what-run), [`src/control/what/select/`](#tep-src-control-what-select), [`src/control/what/supervisor/`](#tep-src-control-what-supervisor)
- `src/http/` · [`src/http/clients/`](#tep-src-http-clients), [`src/http/controllers/`](#tep-src-http-controllers), [`src/http/routes/`](#tep-src-http-routes)
- `src/intake/` · [`src/intake/catalogs/`](#tep-src-intake-catalogs), [`src/intake/snapshot/`](#tep-src-intake-snapshot)
- `src/judgment/` · [`src/judgment/completeness/`](#tep-src-judgment-completeness), [`src/judgment/coverage/`](#tep-src-judgment-coverage), [`src/judgment/feasibility/`](#tep-src-judgment-feasibility), [`src/judgment/integrity/`](#tep-src-judgment-integrity)
- `src/llm/` · [`src/llm/cache/`](#tep-src-llm-cache), [`src/llm/runtime/`](#tep-src-llm-runtime)
- `src/plan/` · [`src/plan/architecture/`](#tep-src-plan-architecture), [`src/plan/architecture/accept/`](#tep-src-plan-architecture-accept), [`src/plan/architecture/prepare/`](#tep-src-plan-architecture-prepare), [`src/plan/architecture/propose/`](#tep-src-plan-architecture-propose), [`src/plan/architecture/schema/`](#tep-src-plan-architecture-schema), [`src/plan/dependency/accept/`](#tep-src-plan-dependency-accept), [`src/plan/dependency/graph/`](#tep-src-plan-dependency-graph), [`src/plan/dependency/prepare/`](#tep-src-plan-dependency-prepare), [`src/plan/dependency/propose/`](#tep-src-plan-dependency-propose), [`src/plan/dependency/schema/`](#tep-src-plan-dependency-schema), [`src/plan/dependency/synthesize/`](#tep-src-plan-dependency-synthesize), [`src/plan/deploy/build/`](#tep-src-plan-deploy-build), [`src/plan/deploy/graph/`](#tep-src-plan-deploy-graph), [`src/plan/effort/build/`](#tep-src-plan-effort-build), [`src/plan/effort/graph/`](#tep-src-plan-effort-graph), [`src/plan/finalize/`](#tep-src-plan-finalize), [`src/plan/quality/build/`](#tep-src-plan-quality-build), [`src/plan/quality/graph/`](#tep-src-plan-quality-graph), [`src/plan/quality/prepare/`](#tep-src-plan-quality-prepare), [`src/plan/quality/propose/`](#tep-src-plan-quality-propose), [`src/plan/release/graph/`](#tep-src-plan-release-graph), [`src/plan/release/windows/`](#tep-src-plan-release-windows), [`src/plan/risk/apply/`](#tep-src-plan-risk-apply), [`src/plan/risk/graph/`](#tep-src-plan-risk-graph), [`src/plan/schedule/`](#tep-src-plan-schedule), [`src/plan/schedule/assign/`](#tep-src-plan-schedule-assign), [`src/plan/schedule/assign/policy/`](#tep-src-plan-schedule-assign-policy), [`src/plan/schedule/capacity/`](#tep-src-plan-schedule-capacity), [`src/plan/schedule/critical-path/`](#tep-src-plan-schedule-critical-path), [`src/plan/schedule/dates/`](#tep-src-plan-schedule-dates), [`src/plan/schedule/prepare/`](#tep-src-plan-schedule-prepare), [`src/plan/schedule/sprint/accept/`](#tep-src-plan-schedule-sprint-accept), [`src/plan/schedule/sprint/apply/`](#tep-src-plan-schedule-sprint-apply), [`src/plan/schedule/sprint/graph/`](#tep-src-plan-schedule-sprint-graph), [`src/plan/schedule/sprint/prepare/`](#tep-src-plan-schedule-sprint-prepare), [`src/plan/schedule/sprint/propose/`](#tep-src-plan-schedule-sprint-propose), [`src/plan/schedule/sprint/schema/`](#tep-src-plan-schedule-sprint-schema), [`src/plan/shared/`](#tep-src-plan-shared), [`src/plan/wbs/`](#tep-src-plan-wbs), [`src/plan/wbs/accept/`](#tep-src-plan-wbs-accept), [`src/plan/wbs/chunk/`](#tep-src-plan-wbs-chunk), [`src/plan/wbs/contract/`](#tep-src-plan-wbs-contract), [`src/plan/wbs/prepare/`](#tep-src-plan-wbs-prepare), [`src/plan/wbs/prompt/`](#tep-src-plan-wbs-prompt), [`src/plan/wbs/propose/`](#tep-src-plan-wbs-propose), [`src/plan/wbs/read-stories/`](#tep-src-plan-wbs-read-stories)
- `src/proposal/` · [`src/proposal/foundation/`](#tep-src-proposal-foundation), [`src/proposal/gate-readiness/`](#tep-src-proposal-gate-readiness), [`src/proposal/provenance/`](#tep-src-proposal-provenance), [`src/proposal/reduce/`](#tep-src-proposal-reduce), [`src/proposal/schema/`](#tep-src-proposal-schema)
- `src/requirements/` · [`src/requirements/actors/derive/`](#tep-src-requirements-actors-derive), [`src/requirements/actors/input/`](#tep-src-requirements-actors-input), [`src/requirements/actors/prompt/`](#tep-src-requirements-actors-prompt), [`src/requirements/analysis/`](#tep-src-requirements-analysis), [`src/requirements/business-goals/input/`](#tep-src-requirements-business-goals-input), [`src/requirements/business-goals/prompt/`](#tep-src-requirements-business-goals-prompt), [`src/requirements/business-rules/input/`](#tep-src-requirements-business-rules-input), [`src/requirements/business-rules/prompt/`](#tep-src-requirements-business-rules-prompt), [`src/requirements/data-entities/input/`](#tep-src-requirements-data-entities-input), [`src/requirements/data-entities/prompt/`](#tep-src-requirements-data-entities-prompt), [`src/requirements/functional-requirements/backlog/accept/`](#tep-src-requirements-functional-requirements-backlog-accept), [`src/requirements/functional-requirements/backlog/build/`](#tep-src-requirements-functional-requirements-backlog-build), [`src/requirements/functional-requirements/backlog/reconcile/`](#tep-src-requirements-functional-requirements-backlog-reconcile), [`src/requirements/functional-requirements/epics/`](#tep-src-requirements-functional-requirements-epics), [`src/requirements/functional-requirements/pipeline/`](#tep-src-requirements-functional-requirements-pipeline), [`src/requirements/functional-requirements/progress/`](#tep-src-requirements-functional-requirements-progress), [`src/requirements/functional-requirements/prompt/`](#tep-src-requirements-functional-requirements-prompt), [`src/requirements/functional-requirements/proposal/`](#tep-src-requirements-functional-requirements-proposal), [`src/requirements/functional-requirements/propose/`](#tep-src-requirements-functional-requirements-propose), [`src/requirements/non-functional/input/`](#tep-src-requirements-non-functional-input), [`src/requirements/non-functional/prompt/`](#tep-src-requirements-non-functional-prompt), [`src/requirements/processes/input/`](#tep-src-requirements-processes-input), [`src/requirements/processes/prompt/`](#tep-src-requirements-processes-prompt), [`src/requirements/scope/input/`](#tep-src-requirements-scope-input), [`src/requirements/scope/prompt/`](#tep-src-requirements-scope-prompt), [`src/requirements/shared/accept/`](#tep-src-requirements-shared-accept), [`src/requirements/shared/derive/`](#tep-src-requirements-shared-derive), [`src/requirements/shared/graph/`](#tep-src-requirements-shared-graph), [`src/requirements/shared/input/`](#tep-src-requirements-shared-input), [`src/requirements/shared/registry/`](#tep-src-requirements-shared-registry), [`src/requirements/use-cases/input/`](#tep-src-requirements-use-cases-input), [`src/requirements/use-cases/prompt/`](#tep-src-requirements-use-cases-prompt)
- `src/revision/` · [`src/revision/`](#tep-src-revision), [`src/revision/artifact/`](#tep-src-revision-artifact), [`src/revision/feedback/`](#tep-src-revision-feedback), [`src/revision/fr-pin/`](#tep-src-revision-fr-pin), [`src/revision/human-edit/`](#tep-src-revision-human-edit), [`src/revision/impact/`](#tep-src-revision-impact), [`src/revision/manifest/`](#tep-src-revision-manifest), [`src/revision/wbs-pin/`](#tep-src-revision-wbs-pin)
- `src/run/` · [`src/run/checkpoint/`](#tep-src-run-checkpoint), [`src/run/errors/`](#tep-src-run-errors), [`src/run/lineage/`](#tep-src-run-lineage), [`src/run/progress/`](#tep-src-run-progress), [`src/run/queue/`](#tep-src-run-queue), [`src/run/queue/handlers/`](#tep-src-run-queue-handlers), [`src/run/status/`](#tep-src-run-status), [`src/run/wbs-jobs/`](#tep-src-run-wbs-jobs), [`src/run/workers/`](#tep-src-run-workers)
- `tests/` · [`tests/`](#tep-tests), [`tests/artifacts/`](#tep-tests-artifacts), [`tests/fixtures/`](#tep-tests-fixtures), [`tests/fixtures/candidateConflict/`](#tep-tests-fixtures-candidateconflict), [`tests/fixtures/candidateConflict/baseline/`](#tep-tests-fixtures-candidateconflict-baseline), [`tests/fixtures/g4SemanticParity/`](#tep-tests-fixtures-g4semanticparity), [`tests/lib/`](#tep-tests-lib)

<a id="tep-goc"></a>

### Tệp ở thư mục gốc

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`Dockerfile`](Dockerfile) | Định nghĩa image và các bước build hoặc khởi chạy thành phần khi đóng gói bằng Docker. | — |
| [`REVIEW_GATES.md`](REVIEW_GATES.md) | Tài liệu về các bước duyệt và điều kiện chuyển pha của luồng lập kế hoạch. | — |
| [`package-lock.json`](package-lock.json) | Khóa phiên bản dependency npm và cây dependency để tái lập cài đặt. | — |
| [`package.json`](package.json) | Khai báo metadata, dependency npm và các lệnh `start`, `dev`, `worker:wbs-llm`, `worker:wbs-chunk`, `test`, `postinstall`. | — |

<a id="tep-scripts"></a>

### `scripts/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`check-requires.js`](scripts/check-requires.js) | Liệt kê `js files`, xác định `file`, thu thập `requires`. | [`SERVICE_ROOT`](scripts/check-requires.js#L12), [`SCAN_DIRS`](scripts/check-requires.js#L13), [`ENTRY_FILES`](scripts/check-requires.js#L16), [`RELATIVE_REQUIRE`](scripts/check-requires.js#L23), [`DIRNAME_REQUIRE`](scripts/check-requires.js#L24), [`listJsFiles`](scripts/check-requires.js#L26), [`toServicePath`](scripts/check-requires.js#L39), +3 mục trong tệp |

<a id="tep-src"></a>

### `src/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`app.js`](src/app.js) | Tạo ứng dụng Express và gắn API planning run nội bộ. | [`GET /health`](src/app.js#L11) |
| [`db.js`](src/db.js) | Khai báo dữ liệu cho `db` qua `mongoose`. | [`mongoose`](src/db.js#L6) |
| [`server.js`](src/server.js) | Kết nối MongoDB và Redis, khởi động HTTP server và phục hồi các lượt chạy khi tiến trình khởi động lại. | [`connectDB`](src/server.js#L18), [`connectRedis`](src/server.js#L20), [`recoverRunsOnStartup`](src/server.js#L21), [`app.listen`](src/server.js#L25) |

<a id="tep-src-context-assemble"></a>

### `src/context/assemble/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`admit.js`](src/context/assemble/admit.js) | Lọc dữ liệu theo phạm vi, phiên bản snapshot và trạng thái duyệt trước khi đóng gói ngữ cảnh. | [`versionAllowed`](src/context/assemble/admit.js#L8), [`admitsScope`](src/context/assemble/admit.js#L14), [`splitByAdmission`](src/context/assemble/admit.js#L29) |
| [`assembleContext.js`](src/context/assemble/assembleContext.js) | Tạo `query seeds` và tập hợp `context`. | [`estimateTokens`](src/context/assemble/assembleContext.js#L13), [`buildQuerySeeds`](src/context/assemble/assembleContext.js#L18), [`assembleContext`](src/context/assemble/assembleContext.js#L152) |
| [`bindContextRequest.js`](src/context/assemble/bindContextRequest.js) | Liên kết yêu cầu ngữ cảnh. | [`bindContextRequest`](src/context/assemble/bindContextRequest.js#L24) |
| [`bindRequiredInputs.js`](src/context/assemble/bindRequiredInputs.js) | Liên kết đầu vào bắt buộc và tập hợp `required with citations`. | [`bindRequiredInputs`](src/context/assemble/bindRequiredInputs.js#L75), [`assembleRequiredWithCitations`](src/context/assemble/bindRequiredInputs.js#L200), [`asCrRows`](src/context/assemble/bindRequiredInputs.js#L30) |
| [`contextAssembly.js`](src/context/assemble/contextAssembly.js) | Tập hợp gói ngữ cảnh. | [`assembleContextPackage`](src/context/assemble/contextAssembly.js#L12), [`assembleContextPackageAsync`](src/context/assemble/contextAssembly.js#L31) |
| [`formatRetrievedContext.js`](src/context/assemble/formatRetrievedContext.js) | Định dạng ngữ cảnh đã truy xuất và tạo `what retrieve query`. | [`formatRetrievedContext`](src/context/assemble/formatRetrievedContext.js#L22), [`buildWhatRetrieveQuery`](src/context/assemble/formatRetrievedContext.js#L118) |
| [`howContextQueries.js`](src/context/assemble/howContextQueries.js) | Tạo `how backlog retrieve query`. | [`buildHowBacklogRetrieveQuery`](src/context/assemble/howContextQueries.js#L5), [`buildHowWbsRetrieveQuery`](src/context/assemble/howContextQueries.js#L35) |
| [`howToolContext.js`](src/context/assemble/howToolContext.js) | Tập hợp `how tool context`, tạo `catalog`, kiểm tra `risk blocking dependency edge`, chọn `dependency edges for risk`. | [`assembleHowToolContext`](src/context/assemble/howToolContext.js#L482), [`slimLayer`](src/context/assemble/howToolContext.js#L425), [`contextAllowsWork`](src/context/assemble/howToolContext.js#L437), [`scopeContainerTasksByContext`](src/context/assemble/howToolContext.js#L449), [`layerAllows`](src/context/assemble/howToolContext.js#L561), [`missingSlotsFor`](src/context/assemble/howToolContext.js#L565), [`buildCatalog`](src/context/assemble/howToolContext.js#L154), +3 mục trong tệp |
| [`phaseContextArtifact.js`](src/context/assemble/phaseContextArtifact.js) | Lấy `phase context artifact` và ghi `phase context artifact`. | [`phaseContextKey`](src/context/assemble/phaseContextArtifact.js#L11), [`getPhaseContextArtifact`](src/context/assemble/phaseContextArtifact.js#L31), [`putPhaseContextArtifact`](src/context/assemble/phaseContextArtifact.js#L52), [`artifactEnabled`](src/context/assemble/phaseContextArtifact.js#L23) |
| [`preparePhaseRagContext.js`](src/context/assemble/preparePhaseRagContext.js) | Chuẩn bị `phase rag context`, tập hợp `task context`, chạy `limited agentic retrieve loop`. | [`preparePhaseRagContext`](src/context/assemble/preparePhaseRagContext.js#L80), [`assembleTaskContext`](src/context/assemble/preparePhaseRagContext.js#L346), [`runLimitedAgenticRetrieveLoop`](src/context/assemble/preparePhaseRagContext.js#L515) |
| [`purposeProfiles.js`](src/context/assemble/purposeProfiles.js) | Xác định `purpose profile`. | [`resolvePurposeProfile`](src/context/assemble/purposeProfiles.js#L196) |
| [`ragPipelineSchemas.js`](src/context/assemble/ragPipelineSchemas.js) | Khai báo schema và cấu trúc dữ liệu cho `rag pipeline schemas`. Lấy `rag mode`, phân loại `query intent`, lọc `citations to corpus`, xác thực dữ liệu gói ngữ cảnh. | [`getRagMode`](src/context/assemble/ragPipelineSchemas.js#L51), [`requiresQdrant`](src/context/assemble/ragPipelineSchemas.js#L59), [`classifyQueryIntent`](src/context/assemble/ragPipelineSchemas.js#L69), [`filterCitationsToCorpus`](src/context/assemble/ragPipelineSchemas.js#L107), [`validateContextPackage`](src/context/assemble/ragPipelineSchemas.js#L120) |
| [`ragStatus.js`](src/context/assemble/ragStatus.js) | Suy ra `cp quality`. | [`deriveCpQuality`](src/context/assemble/ragStatus.js#L14), [`assessEvidenceStatus`](src/context/assemble/ragStatus.js#L34) |
| [`runRagPipeline.js`](src/context/assemble/runRagPipeline.js) | Điều phối luồng RAG để chuẩn bị, truy xuất và tập hợp ngữ cảnh cho tác vụ lập kế hoạch. | [`runRagPipeline`](src/context/assemble/runRagPipeline.js#L145), [`runRagPipelineSync`](src/context/assemble/runRagPipeline.js#L257), [`assembleCitations`](src/context/assemble/runRagPipeline.js#L18), [`dispatchRetrieve`](src/context/assemble/runRagPipeline.js#L55) |

<a id="tep-src-context-check"></a>

### `src/context/check/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`postGenerateOutputCheck.js`](src/context/check/postGenerateOutputCheck.js) | Cung cấp hàm hỗ trợ cho `post generate output check` qua `postGenerateOutputCheck`. | [`postGenerateOutputCheck`](src/context/check/postGenerateOutputCheck.js#L12) |
| [`preGenerateContextCheck.js`](src/context/check/preGenerateContextCheck.js) | Cung cấp hàm hỗ trợ cho `pre generate context check` qua `preGenerateContextCheck`. | [`preGenerateContextCheck`](src/context/check/preGenerateContextCheck.js#L17) |

<a id="tep-src-context-compile"></a>

### `src/context/compile/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`canonicalStore.js`](src/context/compile/canonicalStore.js) | Tạo `canonical store`. | [`buildCanonicalStore`](src/context/compile/canonicalStore.js#L160), [`acceptanceUnits`](src/context/compile/canonicalStore.js#L26) |
| [`compileContext.js`](src/context/compile/compileContext.js) | Biên dịch `context`. | [`compileContext`](src/context/compile/compileContext.js#L291), [`estimateTokens`](src/context/compile/compileContext.js#L31) |
| [`hash.js`](src/context/compile/hash.js) | Cung cấp hàm hỗ trợ cho `hash` qua `stableStringify`, `sha256`. | [`stableStringify`](src/context/compile/hash.js#L8), [`sha256`](src/context/compile/hash.js#L21) |
| [`profiles.js`](src/context/compile/profiles.js) | Xác định `profile`. | [`resolveProfile`](src/context/compile/profiles.js#L73) |

<a id="tep-src-context-corpus"></a>

### `src/context/corpus/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`buildCorpusFromSnapshot.js`](src/context/corpus/buildCorpusFromSnapshot.js) | Tạo `corpus from snapshot`, áp dụng `index cap`, tách `acceptance criteria`. | [`buildCorpusFromSnapshot`](src/context/corpus/buildCorpusFromSnapshot.js#L169), [`applyIndexCap`](src/context/corpus/buildCorpusFromSnapshot.js#L96), [`splitAcceptanceCriteria`](src/context/corpus/buildCorpusFromSnapshot.js#L148) |
| [`corpusContentHash.js`](src/context/corpus/corpusContentHash.js) | Tính `corpus content hash`. | [`computeCorpusContentHash`](src/context/corpus/corpusContentHash.js#L24), [`computeDocumentContentHash`](src/context/corpus/corpusContentHash.js#L65), [`computeEmbeddingInputHash`](src/context/corpus/corpusContentHash.js#L79), [`computeIndexCorpusHash`](src/context/corpus/corpusContentHash.js#L88) |
| [`ingestSnapshotToQdrant.js`](src/context/corpus/ingestSnapshotToQdrant.js) | Tiếp nhận dữ liệu `snapshot to qdrant` và kiểm tra `ingest after quality enabled`. | [`ingestSnapshotToQdrant`](src/context/corpus/ingestSnapshotToQdrant.js#L174), [`pointId`](src/context/corpus/ingestSnapshotToQdrant.js#L29), [`canonicalPointId`](src/context/corpus/ingestSnapshotToQdrant.js#L35), [`isIngestAfterQualityEnabled`](src/context/corpus/ingestSnapshotToQdrant.js#L42) |
| [`ragIndexManifest.js`](src/context/corpus/ragIndexManifest.js) | Tạo `memory G7 index store` và xác định `G7 index store`. | [`createMemoryG7IndexStore`](src/context/corpus/ragIndexManifest.js#L28), [`createRedisG7IndexStore`](src/context/corpus/ragIndexManifest.js#L67), [`resolveG7IndexStore`](src/context/corpus/ragIndexManifest.js#L138), [`manifestKey`](src/context/corpus/ragIndexManifest.js#L14), [`vectorKey`](src/context/corpus/ragIndexManifest.js#L22) |

<a id="tep-src-context-evidence"></a>

### `src/context/evidence/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`evidence.js`](src/context/evidence/evidence.js) | Tạo `evidence`, kiểm tra điều kiện của `tool output has evidence`, kiểm tra `evidence enforce enabled`. | [`createEvidence`](src/context/evidence/evidence.js#L30), [`nextEvidenceId`](src/context/evidence/evidence.js#L16), [`assertToolOutputHasEvidence`](src/context/evidence/evidence.js#L70), [`isEvidenceEnforceEnabled`](src/context/evidence/evidence.js#L21), [`_resetEvidenceSeqForTests`](src/context/evidence/evidence.js#L94) |

<a id="tep-src-context-retrieve"></a>

### `src/context/retrieve/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`agenticProgress.js`](src/context/retrieve/agenticProgress.js) | Đánh giá `agentic progress`. | [`evaluateAgenticProgress`](src/context/retrieve/agenticProgress.js#L28), [`spanKey`](src/context/retrieve/agenticProgress.js#L9) |
| [`agenticRetrieveDecision.js`](src/context/retrieve/agenticRetrieveDecision.js) | Phân tích cú pháp `agentic retrieve decision`. | [`parseAgenticRetrieveDecision`](src/context/retrieve/agenticRetrieveDecision.js#L20) |
| [`employeeHistoryIntent.js`](src/context/retrieve/employeeHistoryIntent.js) | Phân loại `history intent`. | [`classifyHistoryIntent`](src/context/retrieve/employeeHistoryIntent.js#L18), [`historyMetadataBoost`](src/context/retrieve/employeeHistoryIntent.js#L62), [`historyIntentForEngine`](src/context/retrieve/employeeHistoryIntent.js#L109) |
| [`provenanceFilters.js`](src/context/retrieve/provenanceFilters.js) | Kiểm tra `excluded from generate` và lọc `docs for generate`. | [`originOf`](src/context/retrieve/provenanceFilters.js#L27), [`approvalOf`](src/context/retrieve/provenanceFilters.js#L54), [`isExcludedFromGenerate`](src/context/retrieve/provenanceFilters.js#L68), [`isAiDraft`](src/context/retrieve/provenanceFilters.js#L77), [`isEligiblePlanningEvidence`](src/context/retrieve/provenanceFilters.js#L46), [`filterDocsForGenerate`](src/context/retrieve/provenanceFilters.js#L86), [`filterDocsForPlanningEvidence`](src/context/retrieve/provenanceFilters.js#L50), +1 mục trong tệp |
| [`qdrantClient.js`](src/context/retrieve/qdrantClient.js) | Tạo `qdrant client`. | [`createQdrantClient`](src/context/retrieve/qdrantClient.js#L21), [`qdrantBaseUrl`](src/context/retrieve/qdrantClient.js#L9), [`collectionName`](src/context/retrieve/qdrantClient.js#L15) |
| [`rankFusion.js`](src/context/retrieve/rankFusion.js) | Cung cấp hàm hỗ trợ cho `rank fusion` qua `reciprocalRankFusion`. | [`reciprocalRankFusion`](src/context/retrieve/rankFusion.js#L6) |
| [`rerankFilter.js`](src/context/retrieve/rerankFilter.js) | Xác định `top k`. | [`rerankAndFilter`](src/context/retrieve/rerankFilter.js#L20), [`resolveTopK`](src/context/retrieve/rerankFilter.js#L10) |
| [`retrieveHybrid.js`](src/context/retrieve/retrieveHybrid.js) | Kết hợp các phương thức truy xuất để tạo tập ứng viên ngữ cảnh. | [`retrieveHybrid`](src/context/retrieve/retrieveHybrid.js#L13) |
| [`retrieveKeyword.js`](src/context/retrieve/retrieveKeyword.js) | Truy xuất `keyword` và chấm điểm `text`. | [`retrieveKeyword`](src/context/retrieve/retrieveKeyword.js#L71), [`scoreText`](src/context/retrieve/retrieveKeyword.js#L49), [`preferredDocTypes`](src/context/retrieve/retrieveKeyword.js#L63) |
| [`retrieveQdrant.js`](src/context/retrieve/retrieveQdrant.js) | Truy xuất `qdrant`. | [`retrieveQdrant`](src/context/retrieve/retrieveQdrant.js#L20) |
| [`retrieveStub.js`](src/context/retrieve/retrieveStub.js) | Truy xuất `stub`. | [`retrieveStub`](src/context/retrieve/retrieveStub.js#L21), [`docText`](src/context/retrieve/retrieveStub.js#L9), [`docSourceId`](src/context/retrieve/retrieveStub.js#L13) |
| [`scopeFilter.js`](src/context/retrieve/scopeFilter.js) | Xác định `scope from snapshot`, lọc `docs by scope`, tạo `retrieve cache key`. | [`resolveScopeFromSnapshot`](src/context/retrieve/scopeFilter.js#L15), [`matchesScope`](src/context/retrieve/scopeFilter.js#L44), [`filterDocsByScope`](src/context/retrieve/scopeFilter.js#L67), [`buildRetrieveCacheKey`](src/context/retrieve/scopeFilter.js#L75), [`buildQdrantMustFilters`](src/context/retrieve/scopeFilter.js#L91) |
| [`tokenize.js`](src/context/retrieve/tokenize.js) | Tách token cho `tokenize`. | [`tokenize`](src/context/retrieve/tokenize.js#L11) |

<a id="tep-src-control"></a>

### `src/control/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`ADR-toolnode-hybrid-a.md`](src/control/ADR-toolnode-hybrid-a.md) | Ghi quyết định kiến trúc về cách phối hợp ToolNode và các node điều phối trong graph. | — |

<a id="tep-src-control-how-graph"></a>

### `src/control/how/graph/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`howPhaseGraph.js`](src/control/how/graph/howPhaseGraph.js) | Tạo `how phase graph`. | [`buildHowPhaseGraph`](src/control/how/graph/howPhaseGraph.js#L256), [`buildHowEmit`](src/control/how/graph/howPhaseGraph.js#L173) |
| [`howPhaseToolNodes.js`](src/control/how/graph/howPhaseToolNodes.js) | Ghi thêm `list`, kiểm tra sự hiện diện của `phase hard tool stop`, tìm `stuck incomplete tool`, hợp nhất `stop reason`. | [`sparseContainerPatch`](src/control/how/graph/howPhaseToolNodes.js#L19), [`appendList`](src/control/how/graph/howPhaseToolNodes.js#L52), [`shouldSkipHowTool`](src/control/how/graph/howPhaseToolNodes.js#L58), [`howToolFailure`](src/control/how/graph/howPhaseToolNodes.js#L88), [`hasPhaseHardToolStop`](src/control/how/graph/howPhaseToolNodes.js#L114), [`findStuckIncompleteTool`](src/control/how/graph/howPhaseToolNodes.js#L146), [`mergeStopReason`](src/control/how/graph/howPhaseToolNodes.js#L41), +1 mục trong tệp |
| [`howProposalNodes.js`](src/control/how/graph/howProposalNodes.js) | Tạo `ctx prompt fragment`. | [`buildCtxPromptFragment`](src/control/how/graph/howProposalNodes.js#L12), [`logHowCtx`](src/control/how/graph/howProposalNodes.js#L33) |
| [`toolExecutionContract.js`](src/control/how/graph/toolExecutionContract.js) | Tạo `tool execution`, kiểm tra `succeeded execution`, tổng hợp `tool executions`, phát hiện `parent result miss`. | [`stableHash`](src/control/how/graph/toolExecutionContract.js#L27), [`newExecutionId`](src/control/how/graph/toolExecutionContract.js#L32), [`createToolExecution`](src/control/how/graph/toolExecutionContract.js#L41), [`isSucceededExecution`](src/control/how/graph/toolExecutionContract.js#L85), [`isFailedExecution`](src/control/how/graph/toolExecutionContract.js#L94), [`isTerminalExecution`](src/control/how/graph/toolExecutionContract.js#L98), [`reduceToolExecutions`](src/control/how/graph/toolExecutionContract.js#L114), +7 mục trong tệp |

<a id="tep-src-control-how-run"></a>

### `src/control/how/run/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`howActivityProgress.js`](src/control/how/run/howActivityProgress.js) | Chạy `with how tool activity` và báo cáo `how tool activity`. | [`runWithHowToolActivity`](src/control/how/run/howActivityProgress.js#L12), [`reportHowToolActivity`](src/control/how/run/howActivityProgress.js#L16), [`runWithActivityHeartbeat`](src/control/how/run/howActivityProgress.js#L45) |
| [`runHowPhaseLangGraph.js`](src/control/how/run/runHowPhaseLangGraph.js) | Chuẩn bị trạng thái HOW và chạy graph tạo kế hoạch. | [`runHowPhaseLangGraph`](src/control/how/run/runHowPhaseLangGraph.js#L16) |
| [`runToolsSequence.js`](src/control/how/run/runToolsSequence.js) | Tạo `tool context`. | [`buildToolContext`](src/control/how/run/runToolsSequence.js#L17), [`buildToolInput`](src/control/how/run/runToolsSequence.js#L73), [`emptyContainer`](src/control/how/run/runToolsSequence.js#L8) |

<a id="tep-src-control-how-select"></a>

### `src/control/how/select/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`computeEligibleHowTools.js`](src/control/how/select/computeEligibleHowTools.js) | Tính `eligible how tools`, kiểm tra `how ready for finalize`, phát hiện `how select deadlock`, kiểm tra sự hiện diện của `wbs leaves in container`. | [`howReactCatalogTools`](src/control/how/select/computeEligibleHowTools.js#L23), [`computeEligibleHowTools`](src/control/how/select/computeEligibleHowTools.js#L147), [`isHowReadyForFinalize`](src/control/how/select/computeEligibleHowTools.js#L212), [`detectHowSelectDeadlock`](src/control/how/select/computeEligibleHowTools.js#L240), [`isHowDeadlockStopReason`](src/control/how/select/computeEligibleHowTools.js#L31), [`hasWbsLeavesInContainer`](src/control/how/select/computeEligibleHowTools.js#L45), [`howSucceededTools`](src/control/how/select/computeEligibleHowTools.js#L92), +3 mục trong tệp |
| [`howToolDag.js`](src/control/how/select/howToolDag.js) | Xác định `how tool or unmet dep` và tạo `how tool layers`. | [`successfulHowTools`](src/control/how/select/howToolDag.js#L38), [`howToolDepsSatisfied`](src/control/how/select/howToolDag.js#L48), [`requiredHowPhaseTools`](src/control/how/select/howToolDag.js#L57), [`resolveHowToolOrUnmetDep`](src/control/how/select/howToolDag.js#L69), [`buildHowToolLayers`](src/control/how/select/howToolDag.js#L101), [`buildHowToolStepLayers`](src/control/how/select/howToolDag.js#L168) |
| [`jobToToolsMap.js`](src/control/how/select/jobToToolsMap.js) | Xác định `steps for tool names`. | [`resolveStepsForToolNames`](src/control/how/select/jobToToolsMap.js#L43) |
| [`resolveHowRerunClosure.js`](src/control/how/select/resolveHowRerunClosure.js) | Xác định `how rerun closure`, chuẩn hóa `force rerun set`, tạo `dependent index`. | [`resolveHowRerunClosure`](src/control/how/select/resolveHowRerunClosure.js#L33), [`normalizeForceRerunSet`](src/control/how/select/resolveHowRerunClosure.js#L78), [`buildDependentIndex`](src/control/how/select/resolveHowRerunClosure.js#L13) |

<a id="tep-src-control-how-supervisor"></a>

### `src/control/how/supervisor/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`howSupervisor.js`](src/control/how/supervisor/howSupervisor.js) | Tham gia `layer` và kiểm tra `done`. | [`architectureInputReady`](src/control/how/supervisor/howSupervisor.js#L47), [`manifestFor`](src/control/how/supervisor/howSupervisor.js#L66), [`nextLayer`](src/control/how/supervisor/howSupervisor.js#L140), [`readyToFinalize`](src/control/how/supervisor/howSupervisor.js#L190), [`joinLayer`](src/control/how/supervisor/howSupervisor.js#L209), [`isDone`](src/control/how/supervisor/howSupervisor.js#L92) |

<a id="tep-src-control-parent-budget"></a>

### `src/control/parent/budget/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`agentBudget.js`](src/control/parent/budget/agentBudget.js) | Xác định `agent budget` và đánh giá `stop condition`. | [`resolveAgentBudget`](src/control/parent/budget/agentBudget.js#L45), [`evaluateStopCondition`](src/control/parent/budget/agentBudget.js#L83) |
| [`jevControl.js`](src/control/parent/budget/jevControl.js) | Kiểm tra `jev control enabled` và đánh giá `jev1 context`. | [`isJevControlEnabled`](src/control/parent/budget/jevControl.js#L7), [`evaluateJev1Context`](src/control/parent/budget/jevControl.js#L16), [`evaluateJev2ModelRoute`](src/control/parent/budget/jevControl.js#L41), [`evaluateJev3Supervisor`](src/control/parent/budget/jevControl.js#L53) |

<a id="tep-src-control-parent-checkpointer"></a>

### `src/control/parent/checkpointer/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`langGraphCheckpointer.js`](src/control/parent/checkpointer/langGraphCheckpointer.js) | Lấy `lang graph checkpointer`, chọn `checkpointer backend`, liên kết `redis saver error handler`. | [`getLangGraphCheckpointer`](src/control/parent/checkpointer/langGraphCheckpointer.js#L239), [`unwrapCheckpointer`](src/control/parent/checkpointer/langGraphCheckpointer.js#L164), [`redisUrlFromEnv`](src/control/parent/checkpointer/langGraphCheckpointer.js#L61), [`probeRedisJsonSupport`](src/control/parent/checkpointer/langGraphCheckpointer.js#L129), [`preferMemory`](src/control/parent/checkpointer/langGraphCheckpointer.js#L120), [`mongoCheckpointTarget`](src/control/parent/checkpointer/langGraphCheckpointer.js#L85), [`selectCheckpointerBackend`](src/control/parent/checkpointer/langGraphCheckpointer.js#L180), +2 mục trong tệp |
| [`mongoLgLock.js`](src/control/parent/checkpointer/mongoLgLock.js) | Kiểm tra khả năng `claim lock`, khóa `claim filter`, tạo `mongo lg lock`. | [`canClaimLock`](src/control/parent/checkpointer/mongoLgLock.js#L14), [`lockClaimFilter`](src/control/parent/checkpointer/mongoLgLock.js#L21), [`threadIdOf`](src/control/parent/checkpointer/mongoLgLock.js#L28), [`createMongoLgLock`](src/control/parent/checkpointer/mongoLgLock.js#L40), [`withMongoLgLock`](src/control/parent/checkpointer/mongoLgLock.js#L109) |

<a id="tep-src-control-parent-delivery"></a>

### `src/control/parent/delivery/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`deliveryDag.js`](src/control/parent/delivery/deliveryDag.js) | Cung cấp hàm hỗ trợ cho `delivery dag` qua `implementedNodes`. | [`implementedNodes`](src/control/parent/delivery/deliveryDag.js#L41) |
| [`deliverySupervisor.js`](src/control/parent/delivery/deliverySupervisor.js) | Kiểm tra `quality conditions` và chạy `delivery`. | [`assessReleaseCriteria`](src/control/parent/delivery/deliverySupervisor.js#L10), [`checkQualityConditions`](src/control/parent/delivery/deliverySupervisor.js#L35), [`nextLayer`](src/control/parent/delivery/deliverySupervisor.js#L71), [`runDelivery`](src/control/parent/delivery/deliverySupervisor.js#L86) |

<a id="tep-src-control-parent-graph"></a>

### `src/control/parent/graph/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`interruptedPhaseState.js`](src/control/parent/graph/interruptedPhaseState.js) | Đọc `interrupt payload`, nạp `phase subgraph shared state`, xác định `orchestrator invoke state`, hợp nhất `shared prefer right`. | [`readInterruptPayload`](src/control/parent/graph/interruptedPhaseState.js#L10), [`loadPhaseSubgraphSharedState`](src/control/parent/graph/interruptedPhaseState.js#L31), [`resolveOrchestratorInvokeState`](src/control/parent/graph/interruptedPhaseState.js#L92), [`mergeSharedPreferRight`](src/control/parent/graph/interruptedPhaseState.js#L55) |
| [`phaseOrchestratorGraph.js`](src/control/parent/graph/phaseOrchestratorGraph.js) | Dựng và chạy LangGraph cấp cha để chọn và điều phối pha WHAT hoặc HOW. | [`routePhase`](src/control/parent/graph/phaseOrchestratorGraph.js#L29), [`buildPhaseOrchestratorGraph`](src/control/parent/graph/phaseOrchestratorGraph.js#L36), [`runPhaseOrchestrator`](src/control/parent/graph/phaseOrchestratorGraph.js#L104), [`resolvePhaseRecursionLimit`](src/control/parent/graph/phaseOrchestratorGraph.js#L89) |
| [`sharedPhaseChannels.js`](src/control/parent/graph/sharedPhaseChannels.js) | Tạo `shared phase annotations`, kiểm tra điều kiện của `shared keys`, ghi thêm `list`, hợp nhất `stop reason`. | [`buildSharedPhaseAnnotations`](src/control/parent/graph/sharedPhaseChannels.js#L143), [`assertSharedKeys`](src/control/parent/graph/sharedPhaseChannels.js#L235), [`spreadInputToShared`](src/control/parent/graph/sharedPhaseChannels.js#L275), [`projectSharedFromState`](src/control/parent/graph/sharedPhaseChannels.js#L289), [`appendList`](src/control/parent/graph/sharedPhaseChannels.js#L93), [`mergeStopReason`](src/control/parent/graph/sharedPhaseChannels.js#L99), [`mergeCurrentToolName`](src/control/parent/graph/sharedPhaseChannels.js#L103), +4 mục trong tệp |

<a id="tep-src-control-parent-hitl"></a>

### `src/control/parent/hitl/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`hitlCheckpointerPolicy.js`](src/control/parent/hitl/hitlCheckpointerPolicy.js) | Kiểm tra điều kiện của `durable checkpointer for in run hitl`. | [`assertDurableCheckpointerForInRunHitl`](src/control/parent/hitl/hitlCheckpointerPolicy.js#L12) |
| [`hitlInterrupt.js`](src/control/parent/hitl/hitlInterrupt.js) | Kiểm tra `hitl interrupt enabled` và chuẩn hóa `in run kind`. | [`isHitlInterruptEnabled`](src/control/parent/hitl/hitlInterrupt.js#L14), [`normalizeInRunKind`](src/control/parent/hitl/hitlInterrupt.js#L23), [`isInRunHitlKind`](src/control/parent/hitl/hitlInterrupt.js#L38), [`awaitInRunHitl`](src/control/parent/hitl/hitlInterrupt.js#L54), [`awaitHumanGate`](src/control/parent/hitl/hitlInterrupt.js#L88) |

<a id="tep-src-control-parent-prepare"></a>

### `src/control/parent/prepare/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`preparePhaseSnapshot.js`](src/control/parent/prepare/preparePhaseSnapshot.js) | Chuẩn bị snapshot của pha. | [`preparePhaseSnapshot`](src/control/parent/prepare/preparePhaseSnapshot.js#L5) |

<a id="tep-src-control-parent-supervisor"></a>

### `src/control/parent/supervisor/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`agentResult.js`](src/control/parent/supervisor/agentResult.js) | Tính mã băm cho `value`, ánh xạ `execution to agent result`, kiểm tra khả năng `reuse result`, kiểm tra `no progress`. | [`hashValue`](src/control/parent/supervisor/agentResult.js#L17), [`mapExecutionToAgentResult`](src/control/parent/supervisor/agentResult.js#L42), [`canReuseResult`](src/control/parent/supervisor/agentResult.js#L151), [`isNoProgress`](src/control/parent/supervisor/agentResult.js#L160), [`shouldRetry`](src/control/parent/supervisor/agentResult.js#L170) |
| [`contextSlice.js`](src/control/parent/supervisor/contextSlice.js) | Tạo `context slice`. | [`specFor`](src/control/parent/supervisor/contextSlice.js#L32), [`buildContextSlice`](src/control/parent/supervisor/contextSlice.js#L42), [`sliceContainsDenied`](src/control/parent/supervisor/contextSlice.js#L54) |
| [`domainRegistry.js`](src/control/parent/supervisor/domainRegistry.js) | Kiểm tra `tool allowed` và kiểm tra điều kiện của `delivery has no approval tools`. | [`toolsFor`](src/control/parent/supervisor/domainRegistry.js#L62), [`masterTools`](src/control/parent/supervisor/domainRegistry.js#L69), [`isToolAllowed`](src/control/parent/supervisor/domainRegistry.js#L73), [`assertDeliveryHasNoApprovalTools`](src/control/parent/supervisor/domainRegistry.js#L77) |
| [`inputManifest.js`](src/control/parent/supervisor/inputManifest.js) | Tạo `input manifest`. | [`buildInputManifest`](src/control/parent/supervisor/inputManifest.js#L7), [`sameManifestIdentity`](src/control/parent/supervisor/inputManifest.js#L41) |
| [`masterSupervisor.js`](src/control/parent/supervisor/masterSupervisor.js) | Xác minh `domain result`. | [`routeDomain`](src/control/parent/supervisor/masterSupervisor.js#L13), [`masterPlan`](src/control/parent/supervisor/masterSupervisor.js#L18), [`masterHasBusinessTool`](src/control/parent/supervisor/masterSupervisor.js#L25), [`verifyDomainResult`](src/control/parent/supervisor/masterSupervisor.js#L35) |

<a id="tep-src-control-shared-select"></a>

### `src/control/shared/select/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`intelligenceRuntime.js`](src/control/shared/select/intelligenceRuntime.js) | Chọn `model`, nạp `skill stub`, tập hợp `prompt stub`, xác thực dữ liệu `structured output`. | [`selectModel`](src/control/shared/select/intelligenceRuntime.js#L11), [`loadSkillStub`](src/control/shared/select/intelligenceRuntime.js#L61), [`assemblePromptStub`](src/control/shared/select/intelligenceRuntime.js#L76), [`validateStructuredOutput`](src/control/shared/select/intelligenceRuntime.js#L87), [`parseToolCalls`](src/control/shared/select/intelligenceRuntime.js#L103), [`runIntelligenceStub`](src/control/shared/select/intelligenceRuntime.js#L146), [`runIntelligence`](src/control/shared/select/intelligenceRuntime.js#L175), +1 mục trong tệp |
| [`toolSelectNodes.js`](src/control/shared/select/toolSelectNodes.js) | Ghi thêm `messages`, ra quyết định cho `tool calls`, lọc `already successful what tool calls`, tạo `select tools node`. | [`appendMessages`](src/control/shared/select/toolSelectNodes.js#L19), [`appendList`](src/control/shared/select/toolSelectNodes.js#L25), [`stateForToolSend`](src/control/shared/select/toolSelectNodes.js#L40), [`describeToolsForPrompt`](src/control/shared/select/toolSelectNodes.js#L80), [`routeAfterSelectTools`](src/control/shared/select/toolSelectNodes.js#L100), [`decideToolCalls`](src/control/shared/select/toolSelectNodes.js#L315), [`decideWhatByEligible`](src/control/shared/select/toolSelectNodes.js#L290), +13 mục trong tệp |

<a id="tep-src-control-shared-tools"></a>

### `src/control/shared/tools/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`phaseGraphOnly.js`](src/control/shared/tools/phaseGraphOnly.js) | Kiểm tra `how sec phase only` và kiểm tra điều kiện của `phase graph only`. | [`isHowSecPhaseOnly`](src/control/shared/tools/phaseGraphOnly.js#L14), [`isWhatSectionPhaseOnly`](src/control/shared/tools/phaseGraphOnly.js#L18), [`assertPhaseGraphOnly`](src/control/shared/tools/phaseGraphOnly.js#L23) |
| [`phasePlainToolNode.js`](src/control/shared/tools/phasePlainToolNode.js) | Liệt kê `plain tool names`, chuẩn hóa `assistant ai message`, tạo `plain tools node`. | [`listPlainToolNames`](src/control/shared/tools/phasePlainToolNode.js#L68), [`normalizeAssistantAiMessage`](src/control/shared/tools/phasePlainToolNode.js#L93), [`partitionToolCallsForHybrid`](src/control/shared/tools/phasePlainToolNode.js#L135), [`toolCallsFromMessage`](src/control/shared/tools/phasePlainToolNode.js#L81), [`buildPlainToolsNode`](src/control/shared/tools/phasePlainToolNode.js#L229), [`buildLcPlainTools`](src/control/shared/tools/phasePlainToolNode.js#L185), [`unwrapToolNodeResult`](src/control/shared/tools/phasePlainToolNode.js#L36) |
| [`phaseToolManifest.js`](src/control/shared/tools/phaseToolManifest.js) | Cung cấp hàm hỗ trợ cho `phase tool manifest` qua `howPhaseToolNames`, `whatPhaseToolNames`, `describePhaseToolsForPrompt`. | [`howPhaseToolNames`](src/control/shared/tools/phaseToolManifest.js#L24), [`whatPhaseToolNames`](src/control/shared/tools/phaseToolManifest.js#L31), [`describePhaseToolsForPrompt`](src/control/shared/tools/phaseToolManifest.js#L41) |
| [`planningToolCatalog.js`](src/control/shared/tools/planningToolCatalog.js) | Lấy `planning tool` và liệt kê `planning tools`. | [`getPlanningTool`](src/control/shared/tools/planningToolCatalog.js#L158), [`listPlanningTools`](src/control/shared/tools/planningToolCatalog.js#L162) |
| [`toolRegistry.js`](src/control/shared/tools/toolRegistry.js) | Lấy `tool`, liệt kê `tools`, xác định `tool`. | [`getTool`](src/control/shared/tools/toolRegistry.js#L15), [`listTools`](src/control/shared/tools/toolRegistry.js#L19), [`resolveTool`](src/control/shared/tools/toolRegistry.js#L27), [`invokeTool`](src/control/shared/tools/toolRegistry.js#L62) |
| [`toolSchemas.js`](src/control/shared/tools/toolSchemas.js) | Khai báo schema và cấu trúc dữ liệu cho `tool schemas`. | [`EmployeeMatchingTool`](src/control/shared/tools/toolSchemas.js#L6), [`EffortTool`](src/control/shared/tools/toolSchemas.js#L30), [`RequirementAnalysisTool`](src/control/shared/tools/toolSchemas.js#L54), [`ScheduleTool`](src/control/shared/tools/toolSchemas.js#L78), [`ArchitectureTool`](src/control/shared/tools/toolSchemas.js#L104), [`RiskTool`](src/control/shared/tools/toolSchemas.js#L128), [`SequencingTool`](src/control/shared/tools/toolSchemas.js#L174), +10 mục trong tệp |
| [`toolSubgraphAdapter.js`](src/control/shared/tools/toolSubgraphAdapter.js) | Tạo `sec shared annotations`, kiểm tra `how sec result incomplete`, xác định `dependency execution status`, lấy `how sec tool subgraph`. | [`buildSecSharedAnnotations`](src/control/shared/tools/toolSubgraphAdapter.js#L20), [`makeApplySharedNode`](src/control/shared/tools/toolSubgraphAdapter.js#L115), [`isHowSecResultIncomplete`](src/control/shared/tools/toolSubgraphAdapter.js#L65), [`resolveDependencyExecutionStatus`](src/control/shared/tools/toolSubgraphAdapter.js#L83), [`buildArchitectureToolSubgraph`](src/control/shared/tools/toolSubgraphAdapter.js#L300), [`getHowSecToolSubgraph`](src/control/shared/tools/toolSubgraphAdapter.js#L437), [`buildWhatSectionToolSubgraph`](src/control/shared/tools/toolSubgraphAdapter.js#L487), +3 mục trong tệp |

<a id="tep-src-control-what-graph"></a>

### `src/control/what/graph/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`analysisEngineNodes.js`](src/control/what/graph/analysisEngineNodes.js) | Đảm bảo có `proposal` và chạy `meta gate node`. | [`ensureProposal`](src/control/what/graph/analysisEngineNodes.js#L13), [`runMetaGateNode`](src/control/what/graph/analysisEngineNodes.js#L37) |
| [`whatPhaseGraph.js`](src/control/what/graph/whatPhaseGraph.js) | Tạo `what phase graph`. | [`buildWhatPhaseGraph`](src/control/what/graph/whatPhaseGraph.js#L290) |
| [`whatPhaseToolNodes.js`](src/control/what/graph/whatPhaseToolNodes.js) | Ghi thêm `list`, hợp nhất `stop reason`, đảm bảo có `proposal`, áp dụng `fr tool to state`. | [`appendList`](src/control/what/graph/whatPhaseToolNodes.js#L18), [`mergeStopReason`](src/control/what/graph/whatPhaseToolNodes.js#L24), [`mergeCurrentToolName`](src/control/what/graph/whatPhaseToolNodes.js#L28), [`mergeSrsProposalPatches`](src/control/what/graph/whatPhaseToolNodes.js#L40), [`mergeEngineResultsById`](src/control/what/graph/whatPhaseToolNodes.js#L76), [`mergeSemanticStatuses`](src/control/what/graph/whatPhaseToolNodes.js#L81), [`sparseContainerPatch`](src/control/what/graph/whatPhaseToolNodes.js#L109), +5 mục trong tệp |

<a id="tep-src-control-what-run"></a>

### `src/control/what/run/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`runWhatPhaseLangGraph.js`](src/control/what/run/runWhatPhaseLangGraph.js) | Chuẩn bị trạng thái WHAT và chạy graph phân tích yêu cầu. | [`runWhatPhaseLangGraph`](src/control/what/run/runWhatPhaseLangGraph.js#L19) |
| [`whatTiming.js`](src/control/what/run/whatTiming.js) | Tạo `what timing`, đánh dấu `stage`, hợp nhất `stage detail`, thu thập `tool wall ms`. | [`emptyStages`](src/control/what/run/whatTiming.js#L9), [`createWhatTiming`](src/control/what/run/whatTiming.js#L45), [`markStage`](src/control/what/run/whatTiming.js#L61), [`mergeStageDetail`](src/control/what/run/whatTiming.js#L81), [`accumulateStage`](src/control/what/run/whatTiming.js#L90), [`sumStageMs`](src/control/what/run/whatTiming.js#L117), [`collectToolWallMs`](src/control/what/run/whatTiming.js#L131), +5 mục trong tệp |

<a id="tep-src-control-what-select"></a>

### `src/control/what/select/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`computeEligibleWhatTools.js`](src/control/what/select/computeEligibleWhatTools.js) | Tính `eligible what tools`, phát hiện `what select deadlock`, kiểm tra `what catalog complete`. | [`whatReactCatalogTools`](src/control/what/select/computeEligibleWhatTools.js#L23), [`computeEligibleWhatTools`](src/control/what/select/computeEligibleWhatTools.js#L70), [`whatToolDepsSatisfied`](src/control/what/select/computeEligibleWhatTools.js#L27), [`dependsOnWhatFr`](src/control/what/select/computeEligibleWhatTools.js#L39), [`detectWhatSelectDeadlock`](src/control/what/select/computeEligibleWhatTools.js#L124), [`isWhatCatalogComplete`](src/control/what/select/computeEligibleWhatTools.js#L60), [`isWhatDeadlockStopReason`](src/control/what/select/computeEligibleWhatTools.js#L47) |
| [`whatToolDag.js`](src/control/what/select/whatToolDag.js) | Tạo `what tool layers`, xác định `what steps for tool names`, liệt kê `what section peer tool names`. | [`buildWhatToolLayers`](src/control/what/select/whatToolDag.js#L50), [`resolveWhatStepsForToolNames`](src/control/what/select/whatToolDag.js#L116), [`listWhatSectionPeerToolNames`](src/control/what/select/whatToolDag.js#L131) |

<a id="tep-src-control-what-supervisor"></a>

### `src/control/what/supervisor/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`whatSupervisor.js`](src/control/what/supervisor/whatSupervisor.js) | Kiểm tra `done` và kiểm tra sự hiện diện của `failed tool`. | [`nextLayer`](src/control/what/supervisor/whatSupervisor.js#L44), [`manifestFor`](src/control/what/supervisor/whatSupervisor.js#L10), [`isDone`](src/control/what/supervisor/whatSupervisor.js#L23), [`hasFailedTool`](src/control/what/supervisor/whatSupervisor.js#L37) |

<a id="tep-src-http-clients"></a>

### `src/http/clients/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`project.client.js`](src/http/clients/project.client.js) | Thông báo về `run accepted`, kiểm tra điều kiện của `callback configured`, yêu cầu `materialize approved plan`, lấy `analysis snapshot hydrate`. | [`notifyRunAccepted`](src/http/clients/project.client.js#L37), [`notifyJobResult`](src/http/clients/project.client.js#L68), [`assertCallbackConfigured`](src/http/clients/project.client.js#L27), [`requestMaterializeApprovedPlan`](src/http/clients/project.client.js#L53), [`fetchAnalysisSnapshotHydrate`](src/http/clients/project.client.js#L93) |

<a id="tep-src-http-controllers"></a>

### `src/http/controllers/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`internalPlanning.controller.js`](src/http/controllers/internalPlanning.controller.js) | Điều phối vòng đời planning run, từ tạo, tiếp tục, hủy và nhận feedback đến phục hồi lượt chạy và gửi callback kết quả. | [`startRun`](src/http/controllers/internalPlanning.controller.js#L182), [`getRun`](src/http/controllers/internalPlanning.controller.js#L1127), [`cancelRun`](src/http/controllers/internalPlanning.controller.js#L1145), [`resumeRun`](src/http/controllers/internalPlanning.controller.js#L1413), [`submitFeedback`](src/http/controllers/internalPlanning.controller.js#L1537), [`processRunAsync`](src/http/controllers/internalPlanning.controller.js#L554), [`validateStartBody`](src/http/controllers/internalPlanning.controller.js#L112), +7 mục trong tệp |

<a id="tep-src-http-routes"></a>

### `src/http/routes/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`planning.routes.js`](src/http/routes/planning.routes.js) | Đăng ký 5 route HTTP cho `planning`, gồm `POST /runs`, `GET /runs/:runId`, `POST /runs/:runId/cancel`, `POST /runs/:runId/resume`. Chuyển xử lý tới các handler như `startRun`, `getRun`, `cancelRun`. | [`POST /runs`](src/http/routes/planning.routes.js#L6), [`GET /runs/:runId`](src/http/routes/planning.routes.js#L7), [`POST /runs/:runId/cancel`](src/http/routes/planning.routes.js#L8), [`POST /runs/:runId/resume`](src/http/routes/planning.routes.js#L9), [`POST /runs/:runId/feedback`](src/http/routes/planning.routes.js#L10) |

<a id="tep-src-intake-catalogs"></a>

### `src/intake/catalogs/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`attachKnowledgeCatalogs.js`](src/intake/catalogs/attachKnowledgeCatalogs.js) | Gắn `knowledge catalogs` và thu thập `run scoped skill names`. | [`attachKnowledgeCatalogs`](src/intake/catalogs/attachKnowledgeCatalogs.js#L95), [`collectRunScopedSkillNames`](src/intake/catalogs/attachKnowledgeCatalogs.js#L32), [`skillNameOf`](src/intake/catalogs/attachKnowledgeCatalogs.js#L17) |
| [`catalogSchemas.js`](src/intake/catalogs/catalogSchemas.js) | Khai báo schema và cấu trúc dữ liệu cho `catalog schemas`. Xác định `metric`, tạo `skill catalog from names`, kiểm tra `metric enforce enabled`, xác thực dữ liệu `skill catalog`. | [`resolveMetric`](src/intake/catalogs/catalogSchemas.js#L353), [`buildSkillCatalogFromNames`](src/intake/catalogs/catalogSchemas.js#L365), [`isMetricEnforceEnabled`](src/intake/catalogs/catalogSchemas.js#L390), [`validateSkillCatalog`](src/intake/catalogs/catalogSchemas.js#L400), [`validateVectorDocument`](src/intake/catalogs/catalogSchemas.js#L457), [`catalogMiss`](src/intake/catalogs/catalogSchemas.js#L480) |
| [`enrichRunInputWithCatalogs.js`](src/intake/catalogs/enrichRunInputWithCatalogs.js) | Bổ sung dữ liệu cho `run input with catalogs`. | [`enrichRunInputWithCatalogs`](src/intake/catalogs/enrichRunInputWithCatalogs.js#L12) |
| [`knowledgeSourceDeps.js`](src/intake/catalogs/knowledgeSourceDeps.js) | Kiểm tra điều kiện của `snapshot bind` và xác thực dữ liệu `G6 canonical envelope`. | [`assertSnapshotBind`](src/intake/catalogs/knowledgeSourceDeps.js#L96), [`fieldsForSource`](src/intake/catalogs/knowledgeSourceDeps.js#L113), [`validateG6CanonicalEnvelope`](src/intake/catalogs/knowledgeSourceDeps.js#L122) |
| [`pickBookedHoursByUserDay.js`](src/intake/catalogs/pickBookedHoursByUserDay.js) | Chọn `booked hours by user day` và kiểm tra `non empty hours map`. | [`pickBookedHoursByUserDay`](src/intake/catalogs/pickBookedHoursByUserDay.js#L21), [`isNonEmptyHoursMap`](src/intake/catalogs/pickBookedHoursByUserDay.js#L7) |

<a id="tep-src-intake-snapshot"></a>

### `src/intake/snapshot/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`assertSnapshotBoundary.js`](src/intake/snapshot/assertSnapshotBoundary.js) | Kiểm tra điều kiện của `snapshot boundary`. | [`assertSnapshotBoundary`](src/intake/snapshot/assertSnapshotBoundary.js#L16) |
| [`hydrateProjection.js`](src/intake/snapshot/hydrateProjection.js) | Chuẩn hóa `projection` và áp dụng `hydrate projection`. | [`normalizeProjection`](src/intake/snapshot/hydrateProjection.js#L14), [`applyHydrateProjection`](src/intake/snapshot/hydrateProjection.js#L73), [`slimIntakeCorpus`](src/intake/snapshot/hydrateProjection.js#L20) |
| [`hydrateRunInputFromSnapshot.js`](src/intake/snapshot/hydrateRunInputFromSnapshot.js) | Nạp dữ liệu cho đầu vào run từ snapshot và kiểm tra sự hiện diện của `hydrate meta`. | [`hydrateRunInputFromSnapshot`](src/intake/snapshot/hydrateRunInputFromSnapshot.js#L39), [`hasHydrateMeta`](src/intake/snapshot/hydrateRunInputFromSnapshot.js#L14) |
| [`hydrateToolDataFromSnapshot.js`](src/intake/snapshot/hydrateToolDataFromSnapshot.js) | Nạp dữ liệu cho `tool data from snapshot`. | [`hydrateToolDataFromSnapshot`](src/intake/snapshot/hydrateToolDataFromSnapshot.js#L17) |
| [`runInputCache.js`](src/intake/snapshot/runInputCache.js) | Lưu cache cho `enabled`, tạo `run input cache key`, lấy `run input cache`, đặt `run input cache`. | [`cacheEnabled`](src/intake/snapshot/runInputCache.js#L10), [`cacheTtlSec`](src/intake/snapshot/runInputCache.js#L15), [`buildRunInputCacheKey`](src/intake/snapshot/runInputCache.js#L29), [`getRunInputCache`](src/intake/snapshot/runInputCache.js#L48), [`setRunInputCache`](src/intake/snapshot/runInputCache.js#L80) |

<a id="tep-src-judgment-completeness"></a>

### `src/judgment/completeness/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`artifactCompleteness.js`](src/judgment/completeness/artifactCompleteness.js) | Chấm điểm `artifact completeness` và tạo báo cáo thiếu sót. | [`envMaxEnrich`](src/judgment/completeness/artifactCompleteness.js#L10), [`scoreArtifactCompleteness`](src/judgment/completeness/artifactCompleteness.js#L21), [`scoreWhatCompleteness`](src/judgment/completeness/artifactCompleteness.js#L39), [`scoreHowCompleteness`](src/judgment/completeness/artifactCompleteness.js#L93), [`requiredWhatTools`](src/judgment/completeness/artifactCompleteness.js#L35), [`successfulWhatTools`](src/judgment/completeness/artifactCompleteness.js#L29), [`buildGapReport`](src/judgment/completeness/artifactCompleteness.js#L149), +2 mục trong tệp |

<a id="tep-src-judgment-coverage"></a>

### `src/judgment/coverage/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`qualityCoverageGate.js`](src/judgment/coverage/qualityCoverageGate.js) | Đánh giá độ bao phủ tiêu chí chất lượng, ánh xạ `quality accept reason`, kiểm tra `executable tc`. | [`evaluateQualityCoverage`](src/judgment/coverage/qualityCoverageGate.js#L57), [`stampQualityCoverageMeta`](src/judgment/coverage/qualityCoverageGate.js#L145), [`mapQualityAcceptReason`](src/judgment/coverage/qualityCoverageGate.js#L168), [`isExecutableTc`](src/judgment/coverage/qualityCoverageGate.js#L17) |
| [`wbsCoverageGate.js`](src/judgment/coverage/wbsCoverageGate.js) | Đánh giá `wbs coverage` và đọc `wbs meta`. | [`evaluateWbsCoverage`](src/judgment/coverage/wbsCoverageGate.js#L37), [`evaluateWbsCoverageFromContainer`](src/judgment/coverage/wbsCoverageGate.js#L112), [`stampWbsCoverageMeta`](src/judgment/coverage/wbsCoverageGate.js#L147), [`readWbsMeta`](src/judgment/coverage/wbsCoverageGate.js#L13) |

<a id="tep-src-judgment-feasibility"></a>

### `src/judgment/feasibility/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`buildFeasibilitySignal.js`](src/judgment/feasibility/buildFeasibilitySignal.js) | Tạo `feasibility signal`. | [`buildFeasibilitySignal`](src/judgment/feasibility/buildFeasibilitySignal.js#L78), [`signalToG13Candidate`](src/judgment/feasibility/buildFeasibilitySignal.js#L111) |
| [`deriveFeasibilityFlags.js`](src/judgment/feasibility/deriveFeasibilityFlags.js) | Suy ra `feasibility flags` và thu thập `capacity conflicts`. | [`deriveFeasibilityFlags`](src/judgment/feasibility/deriveFeasibilityFlags.js#L107), [`collectCapacityConflicts`](src/judgment/feasibility/deriveFeasibilityFlags.js#L13), [`collectOverloadEntries`](src/judgment/feasibility/deriveFeasibilityFlags.js#L37), [`collectUnassigned`](src/judgment/feasibility/deriveFeasibilityFlags.js#L76), [`recommendationCandidates`](src/judgment/feasibility/deriveFeasibilityFlags.js#L27) |
| [`feasibility.js`](src/judgment/feasibility/feasibility.js) | Kiểm tra `feasibility`. | [`checkFeasibility`](src/judgment/feasibility/feasibility.js#L32) |

<a id="tep-src-judgment-integrity"></a>

### `src/judgment/integrity/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`requirementIntegrityGate.js`](src/judgment/integrity/requirementIntegrityGate.js) | Đánh giá `requirement integrity gate`. | [`evaluateRequirementIntegrityGate`](src/judgment/integrity/requirementIntegrityGate.js#L25), [`evaluateConflictAmbiguityGate`](src/judgment/integrity/requirementIntegrityGate.js#L218) |

<a id="tep-src-llm-cache"></a>

### `src/llm/cache/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`artifactHash.js`](src/llm/cache/artifactHash.js) | Tính mã băm cho `artifact input`. | [`canonicalHashJson`](src/llm/cache/artifactHash.js#L28), [`hashArtifactInput`](src/llm/cache/artifactHash.js#L37) |
| [`artifactLock.js`](src/llm/cache/artifactLock.js) | Khóa `key`, nhận quyền xử lý `artifact lock`, giải phóng `artifact lock`. | [`lockKey`](src/llm/cache/artifactLock.js#L26), [`claimArtifactLock`](src/llm/cache/artifactLock.js#L38), [`renewArtifactLock`](src/llm/cache/artifactLock.js#L53), [`releaseArtifactLock`](src/llm/cache/artifactLock.js#L64) |
| [`artifactRedis.js`](src/llm/cache/artifactRedis.js) | Lấy `artifact redis client` và chạy `on artifact redis`. | [`artifactRedisUrl`](src/llm/cache/artifactRedis.js#L10), [`getArtifactRedisClient`](src/llm/cache/artifactRedis.js#L14), [`runOnArtifactRedis`](src/llm/cache/artifactRedis.js#L38), [`resetArtifactRedisForTests`](src/llm/cache/artifactRedis.js#L58) |
| [`artifactStore.js`](src/llm/cache/artifactStore.js) | Lấy `artifact`, ghi `artifact`, kiểm tra `servable artifact`. | [`artifactKey`](src/llm/cache/artifactStore.js#L11), [`getArtifact`](src/llm/cache/artifactStore.js#L27), [`putArtifact`](src/llm/cache/artifactStore.js#L39), [`isServableArtifact`](src/llm/cache/artifactStore.js#L65) |
| [`cachedGenerateJson.js`](src/llm/cache/cachedGenerateJson.js) | Kiểm tra `artifact store enabled`. | [`isArtifactStoreEnabled`](src/llm/cache/cachedGenerateJson.js#L22), [`cachedGenerateJson`](src/llm/cache/cachedGenerateJson.js#L99), [`resetArtifactCacheForTests`](src/llm/cache/cachedGenerateJson.js#L159) |

<a id="tep-src-llm-runtime"></a>

### `src/llm/runtime/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`llmInflightSemaphore.js`](src/llm/runtime/llmInflightSemaphore.js) | Tạo `llm semaphore`, đặt lại `llm semaphores`, đọc `limit`. | [`createLlmSemaphore`](src/llm/runtime/llmInflightSemaphore.js#L26), [`acquireLlmSlot`](src/llm/runtime/llmInflightSemaphore.js#L101), [`resetLlmSemaphores`](src/llm/runtime/llmInflightSemaphore.js#L106), [`readLimit`](src/llm/runtime/llmInflightSemaphore.js#L14), [`readTimeout`](src/llm/runtime/llmInflightSemaphore.js#L20) |
| [`modelOutputBudget.js`](src/llm/runtime/modelOutputBudget.js) | Cung cấp hàm hỗ trợ cho `model output budget` qua `modelOutputCeiling`, `clampOutputTokens`, `rowsPerOutputCall`. | [`modelOutputCeiling`](src/llm/runtime/modelOutputBudget.js#L8), [`clampOutputTokens`](src/llm/runtime/modelOutputBudget.js#L12), [`rowsPerOutputCall`](src/llm/runtime/modelOutputBudget.js#L20), [`sliceByOutputBudget`](src/llm/runtime/modelOutputBudget.js#L26) |
| [`ollamaEmbed.js`](src/llm/runtime/ollamaEmbed.js) | Cung cấp hàm hỗ trợ cho `ollama embed` qua `embedText`, `embedTexts`, `embedModel`. | [`embedText`](src/llm/runtime/ollamaEmbed.js#L55), [`embedTexts`](src/llm/runtime/ollamaEmbed.js#L157), [`embedModel`](src/llm/runtime/ollamaEmbed.js#L21), [`embedVersion`](src/llm/runtime/ollamaEmbed.js#L31) |
| [`ollamaGenerate.js`](src/llm/runtime/ollamaGenerate.js) | Chọn nhà cung cấp LLM, gọi Ollama hoặc OpenAI và trích dữ liệu JSON từ phản hồi mô hình. | [`llmProvider`](src/llm/runtime/ollamaGenerate.js#L31), [`isLlmEnabled`](src/llm/runtime/ollamaGenerate.js#L35), [`ollamaBaseUrl`](src/llm/runtime/ollamaGenerate.js#L41), [`ollamaModel`](src/llm/runtime/ollamaGenerate.js#L47), [`extractJsonPayload`](src/llm/runtime/ollamaGenerate.js#L142), [`buildUsageFromOllama`](src/llm/runtime/ollamaGenerate.js#L227), [`generateJson`](src/llm/runtime/ollamaGenerate.js#L245) |

<a id="tep-src-plan-architecture"></a>

### `src/plan/architecture/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`architecture.js`](src/plan/architecture/architecture.js) | Áp dụng `architecture to container`. | [`applyArchitectureToContainer`](src/plan/architecture/architecture.js#L4) |

<a id="tep-src-plan-architecture-accept"></a>

### `src/plan/architecture/accept/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`architectureAccept.js`](src/plan/architecture/accept/architectureAccept.js) | Chấp nhận `architecture proposal`. | [`acceptArchitectureProposal`](src/plan/architecture/accept/architectureAccept.js#L24), [`toArchitectureEngineResult`](src/plan/architecture/accept/architectureAccept.js#L153) |

<a id="tep-src-plan-architecture-prepare"></a>

### `src/plan/architecture/prepare/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`architectureFacts.js`](src/plan/architecture/prepare/architectureFacts.js) | Tạo `architecture facts`. | [`buildArchitectureFacts`](src/plan/architecture/prepare/architectureFacts.js#L10), [`factsPromptSlice`](src/plan/architecture/prepare/architectureFacts.js#L82) |
| [`architectureSemantic.js`](src/plan/architecture/prepare/architectureSemantic.js) | Tạo `architecture semantic`. | [`buildArchitectureSemantic`](src/plan/architecture/prepare/architectureSemantic.js#L104), [`frBriefFromPack`](src/plan/architecture/prepare/architectureSemantic.js#L8), [`capabilityBriefFromContainer`](src/plan/architecture/prepare/architectureSemantic.js#L38) |

<a id="tep-src-plan-architecture-propose"></a>

### `src/plan/architecture/propose/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`architecturePropose.js`](src/plan/architecture/propose/architecturePropose.js) | Tạo `architecture prompt` và đề xuất `architecture with llm`. | [`buildArchitecturePrompt`](src/plan/architecture/propose/architecturePropose.js#L10), [`proposeArchitectureWithLlm`](src/plan/architecture/propose/architecturePropose.js#L71) |

<a id="tep-src-plan-architecture-schema"></a>

### `src/plan/architecture/schema/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`architectureSchema.js`](src/plan/architecture/schema/architectureSchema.js) | Khai báo schema và cấu trúc dữ liệu cho `architecture schema`. Kiểm tra điều kiện của `architecture propose item` và lấy `missing semantic slots`. | [`clip`](src/plan/architecture/schema/architectureSchema.js#L23), [`assertArchitectureProposeItem`](src/plan/architecture/schema/architectureSchema.js#L31), [`getMissingSemanticSlots`](src/plan/architecture/schema/architectureSchema.js#L41) |

<a id="tep-src-plan-dependency-accept"></a>

### `src/plan/dependency/accept/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`dependencyAccept.js`](src/plan/dependency/accept/dependencyAccept.js) | Chấp nhận `dependency proposal`, tìm `cycle edge keys`, xác định `analysis flags`, kiểm tra `integration gate mapped`. | [`acceptDependencyProposal`](src/plan/dependency/accept/dependencyAccept.js#L477), [`acceptLlmEdge`](src/plan/dependency/accept/dependencyAccept.js#L272), [`toDependencyEngineResult`](src/plan/dependency/accept/dependencyAccept.js#L657), [`findCycleEdgeKeys`](src/plan/dependency/accept/dependencyAccept.js#L115), [`resolveAnalysisFlags`](src/plan/dependency/accept/dependencyAccept.js#L378), [`resolveEdgeEndpoints`](src/plan/dependency/accept/dependencyAccept.js#L187), [`resolveDepTypeFromEdge`](src/plan/dependency/accept/dependencyAccept.js#L201), +1 mục trong tệp |
| [`dependencyValidation.js`](src/plan/dependency/accept/dependencyValidation.js) | Thu thập `edges` và xác định `analysis status`. | [`assessDependencyResult`](src/plan/dependency/accept/dependencyValidation.js#L54), [`collectEdges`](src/plan/dependency/accept/dependencyValidation.js#L24), [`edgeEndpoints`](src/plan/dependency/accept/dependencyValidation.js#L18), [`resolveAnalysisStatus`](src/plan/dependency/accept/dependencyValidation.js#L32) |

<a id="tep-src-plan-dependency-graph"></a>

### `src/plan/dependency/graph/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`dependencyGraph.js`](src/plan/dependency/graph/dependencyGraph.js) | Dựng graph phụ thuộc theo các bước semantic, fact, propose và accept, rồi trả kết quả cùng phần cập nhật container. | [`buildDependencySecGraph`](src/plan/dependency/graph/dependencyGraph.js#L66), [`runDependencySecGraph`](src/plan/dependency/graph/dependencyGraph.js#L228), [`computeWbsVersion`](src/plan/dependency/graph/dependencyGraph.js#L26), [`computeInputHash`](src/plan/dependency/graph/dependencyGraph.js#L36) |

<a id="tep-src-plan-dependency-prepare"></a>

### `src/plan/dependency/prepare/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`dependencyCandidateEngine.js`](src/plan/dependency/prepare/dependencyCandidateEngine.js) | Chạy `dependency candidate tool`, tạo `consumes producer candidates`, tìm `unresolved task ids`. | [`runDependencyCandidateTool`](src/plan/dependency/prepare/dependencyCandidateEngine.js#L330), [`buildConsumesProducerCandidates`](src/plan/dependency/prepare/dependencyCandidateEngine.js#L114), [`buildExplicitCandidates`](src/plan/dependency/prepare/dependencyCandidateEngine.js#L163), [`buildSameAreaCandidates`](src/plan/dependency/prepare/dependencyCandidateEngine.js#L275), [`buildSrsOrderCandidates`](src/plan/dependency/prepare/dependencyCandidateEngine.js#L184), [`findUnresolvedTaskIds`](src/plan/dependency/prepare/dependencyCandidateEngine.js#L305), [`significantTokens`](src/plan/dependency/prepare/dependencyCandidateEngine.js#L55) |
| [`dependencyContextPack.js`](src/plan/dependency/prepare/dependencyContextPack.js) | Tạo `dependency context pack`. | [`buildDependencyContextPack`](src/plan/dependency/prepare/dependencyContextPack.js#L225), [`buildTaskContext`](src/plan/dependency/prepare/dependencyContextPack.js#L61), [`buildRequirementContext`](src/plan/dependency/prepare/dependencyContextPack.js#L107), [`buildTechnicalContext`](src/plan/dependency/prepare/dependencyContextPack.js#L170) |
| [`dependencyFacts.js`](src/plan/dependency/prepare/dependencyFacts.js) | Tạo `dependency facts`. | [`buildDependencyFacts`](src/plan/dependency/prepare/dependencyFacts.js#L34), [`buildDependencyEvidenceCatalog`](src/plan/dependency/prepare/dependencyFacts.js#L106), [`depTypeOf`](src/plan/dependency/prepare/dependencyFacts.js#L9) |
| [`dependencyFromSrs.js`](src/plan/dependency/prepare/dependencyFromSrs.js) | Tạo `dependency edges from srs` và kiểm tra `leaf task`. | [`buildDependencyEdgesFromSrs`](src/plan/dependency/prepare/dependencyFromSrs.js#L46), [`srsEdgesToCandidates`](src/plan/dependency/prepare/dependencyFromSrs.js#L149), [`leafTasks`](src/plan/dependency/prepare/dependencyFromSrs.js#L38), [`isLeafTask`](src/plan/dependency/prepare/dependencyFromSrs.js#L25) |

<a id="tep-src-plan-dependency-propose"></a>

### `src/plan/dependency/propose/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`dependencyPropose.js`](src/plan/dependency/propose/dependencyPropose.js) | Đề xuất `dependency with llm`, tạo `dependency prompt`, đọc `dependency llm payload`. | [`proposeDependencyWithLlm`](src/plan/dependency/propose/dependencyPropose.js#L231), [`proposeDependencyDeterministic`](src/plan/dependency/propose/dependencyPropose.js#L392), [`buildDependencyPrompt`](src/plan/dependency/propose/dependencyPropose.js#L86), [`readDependencyLlmPayload`](src/plan/dependency/propose/dependencyPropose.js#L165), [`factsPromptSlice`](src/plan/dependency/propose/dependencyPropose.js#L48) |
| [`dependencyProposeBudget.js`](src/plan/dependency/propose/dependencyProposeBudget.js) | Xác định `dep prompt char budget`, nhóm `task brief by area`, đóng gói `tasks into prompt chunks`, tạo `dependency propose chunks`. | [`resolveDepPromptCharBudget`](src/plan/dependency/propose/dependencyProposeBudget.js#L18), [`promptCharLength`](src/plan/dependency/propose/dependencyProposeBudget.js#L31), [`groupTaskBriefByArea`](src/plan/dependency/propose/dependencyProposeBudget.js#L44), [`sliceDependencyContext`](src/plan/dependency/propose/dependencyProposeBudget.js#L58), [`packTasksIntoPromptChunks`](src/plan/dependency/propose/dependencyProposeBudget.js#L103), [`buildDependencyProposeChunks`](src/plan/dependency/propose/dependencyProposeBudget.js#L136), [`mergeDependencyLlmChunkResults`](src/plan/dependency/propose/dependencyProposeBudget.js#L246), +1 mục trong tệp |
| [`dependencySemantic.js`](src/plan/dependency/propose/dependencySemantic.js) | Tạo `dependency semantic`, kiểm tra `leaf task level`, ánh xạ `task brief`. | [`buildDependencySemantic`](src/plan/dependency/propose/dependencySemantic.js#L90), [`isLeafTaskLevel`](src/plan/dependency/propose/dependencySemantic.js#L11), [`mapTaskBrief`](src/plan/dependency/propose/dependencySemantic.js#L16), [`semanticPromptSlice`](src/plan/dependency/propose/dependencySemantic.js#L53) |

<a id="tep-src-plan-dependency-schema"></a>

### `src/plan/dependency/schema/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`dependencyAnalysisStatus.js`](src/plan/dependency/schema/dependencyAnalysisStatus.js) | Khai báo dữ liệu cho `dependency analysis status` qua `ANALYSIS_STATUS`, `PROMPT_VERSION`. | [`ANALYSIS_STATUS`](src/plan/dependency/schema/dependencyAnalysisStatus.js#L5), [`PROMPT_VERSION`](src/plan/dependency/schema/dependencyAnalysisStatus.js#L16) |
| [`dependencySchemaV2.js`](src/plan/dependency/schema/dependencySchemaV2.js) | Chuẩn hóa `dependency analysis V2` và phát hiện `cycles`. | [`normalizeDependencyAnalysisV2`](src/plan/dependency/schema/dependencySchemaV2.js#L300), [`projectLegacyEdges`](src/plan/dependency/schema/dependencySchemaV2.js#L88), [`projectOneLegacyEdge`](src/plan/dependency/schema/dependencySchemaV2.js#L35), [`dependenciesFromCandidates`](src/plan/dependency/schema/dependencySchemaV2.js#L389), [`detectCycles`](src/plan/dependency/schema/dependencySchemaV2.js#L101), [`pairKey`](src/plan/dependency/schema/dependencySchemaV2.js#L26) |
| [`dependencyTypeMap.js`](src/plan/dependency/schema/dependencyTypeMap.js) | Chuẩn hóa `dep event` và ánh xạ `events to dep type`. | [`normalizeDepEvent`](src/plan/dependency/schema/dependencyTypeMap.js#L22), [`mapEventsToDepType`](src/plan/dependency/schema/dependencyTypeMap.js#L38), [`eventsFromDepType`](src/plan/dependency/schema/dependencyTypeMap.js#L50) |

<a id="tep-src-plan-dependency-synthesize"></a>

### `src/plan/dependency/synthesize/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`dependency.js`](src/plan/dependency/synthesize/dependency.js) | Tạo `heuristic dependency edges`, chạy `dependency engine`, áp dụng `dependency to container`. | [`buildHeuristicDependencyEdges`](src/plan/dependency/synthesize/dependency.js#L28), [`buildOrderHint`](src/plan/dependency/synthesize/dependency.js#L43), [`runDependencyEngine`](src/plan/dependency/synthesize/dependency.js#L206), [`runDependencyEngineAsync`](src/plan/dependency/synthesize/dependency.js#L73), [`applyDependencyToContainer`](src/plan/dependency/synthesize/dependency.js#L275), [`edgeKey`](src/plan/dependency/synthesize/dependency.js#L20) |
| [`dependencyLlm.js`](src/plan/dependency/synthesize/dependencyLlm.js) | Bổ sung dữ liệu cho `dependency with llm` và chuẩn hóa `llm edges`. | [`synthesizeDependencyWithLlm`](src/plan/dependency/synthesize/dependencyLlm.js#L45), [`enrichDependencyWithLlm`](src/plan/dependency/synthesize/dependencyLlm.js#L149), [`normalizeLlmEdges`](src/plan/dependency/synthesize/dependencyLlm.js#L125) |

<a id="tep-src-plan-deploy-build"></a>

### `src/plan/deploy/build/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`deployPlan.js`](src/plan/deploy/build/deployPlan.js) | Chạy `deploy plan engine`, áp dụng `deploy plan to container`, kiểm tra `deploy plan structurally ok`, kiểm tra điều kiện của `deploy plan is plan only`. | [`runDeployPlanEngine`](src/plan/deploy/build/deployPlan.js#L150), [`applyDeployPlanToContainer`](src/plan/deploy/build/deployPlan.js#L236), [`isDeployPlanStructurallyOk`](src/plan/deploy/build/deployPlan.js#L245), [`assertDeployPlanIsPlanOnly`](src/plan/deploy/build/deployPlan.js#L262), [`buildEnvMatrix`](src/plan/deploy/build/deployPlan.js#L60), [`resolveReleaseMode`](src/plan/deploy/build/deployPlan.js#L77) |

<a id="tep-src-plan-deploy-graph"></a>

### `src/plan/deploy/graph/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`deployGraph.js`](src/plan/deploy/graph/deployGraph.js) | Tạo `deploy sec graph`, chạy `deploy sec graph`, chấp nhận `deploy`. | [`buildDeploySecGraph`](src/plan/deploy/graph/deployGraph.js#L151), [`runDeploySecGraph`](src/plan/deploy/graph/deployGraph.js#L204), [`buildDeploySemantic`](src/plan/deploy/graph/deployGraph.js#L32), [`acceptDeploy`](src/plan/deploy/graph/deployGraph.js#L104) |

<a id="tep-src-plan-effort-build"></a>

### `src/plan/effort/build/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`effort.js`](src/plan/effort/build/effort.js) | Chạy `effort engine` và áp dụng `effort to container`. | [`clampEffortHours`](src/plan/effort/build/effort.js#L44), [`clampRequiredLevel`](src/plan/effort/build/effort.js#L50), [`complexityForTask`](src/plan/effort/build/effort.js#L62), [`areaFactor`](src/plan/effort/build/effort.js#L76), [`scopeFactor`](src/plan/effort/build/effort.js#L87), [`phaseForTask`](src/plan/effort/build/effort.js#L127), [`qualityPlanDerivedQaHours`](src/plan/effort/build/effort.js#L146), +2 mục trong tệp |
| [`roleSkill.js`](src/plan/effort/build/roleSkill.js) | Chuẩn hóa `skill entry`, loại trùng `skills`, tạo `planning skills`, chạy `role skill planning`. | [`normalizeSkillEntry`](src/plan/effort/build/roleSkill.js#L43), [`dedupeSkills`](src/plan/effort/build/roleSkill.js#L60), [`buildPlanningSkills`](src/plan/effort/build/roleSkill.js#L81), [`buildPlanningRoles`](src/plan/effort/build/roleSkill.js#L110), [`rolesFromArea`](src/plan/effort/build/roleSkill.js#L104), [`runRoleSkillPlanning`](src/plan/effort/build/roleSkill.js#L164), [`applyRoleSkillToContainer`](src/plan/effort/build/roleSkill.js#L185) |

<a id="tep-src-plan-effort-graph"></a>

### `src/plan/effort/graph/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`effortRolesGraph.js`](src/plan/effort/graph/effortRolesGraph.js) | Tạo `effort roles sec graph` và chạy `effort roles sec graph`. | [`buildEffortRolesSecGraph`](src/plan/effort/graph/effortRolesGraph.js#L177), [`runEffortRolesSecGraph`](src/plan/effort/graph/effortRolesGraph.js#L263), [`buildEffortRolesSemantic`](src/plan/effort/graph/effortRolesGraph.js#L24) |

<a id="tep-src-plan-finalize"></a>

### `src/plan/finalize/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`finalizePlanNode.js`](src/plan/finalize/finalizePlanNode.js) | Tham gia `risk scopes` và hoàn tất `plan node`. | [`joinRiskScopes`](src/plan/finalize/finalizePlanNode.js#L27), [`finalizePlanNode`](src/plan/finalize/finalizePlanNode.js#L52), [`sectionRef`](src/plan/finalize/finalizePlanNode.js#L12) |
| [`projectPlan.js`](src/plan/finalize/projectPlan.js) | Tạo `execution plan from container`, chạy `project plan engine`, áp dụng `project plan to container`. | [`buildExecutionPlanFromContainer`](src/plan/finalize/projectPlan.js#L21), [`buildPlanSummary`](src/plan/finalize/projectPlan.js#L76), [`runProjectPlanEngine`](src/plan/finalize/projectPlan.js#L226), [`applyProjectPlanToContainer`](src/plan/finalize/projectPlan.js#L244), [`toDateKey`](src/plan/finalize/projectPlan.js#L10) |
| [`projectPlanTool.js`](src/plan/finalize/projectPlanTool.js) | Cung cấp hàm hỗ trợ cho `project plan tool` qua `projectPlan`. | [`projectPlan`](src/plan/finalize/projectPlanTool.js#L12) |

<a id="tep-src-plan-quality-build"></a>

### `src/plan/quality/build/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`qualityPlan.js`](src/plan/quality/build/qualityPlan.js) | Chạy `quality plan engine`, áp dụng `quality plan to container`, kiểm tra `quality plan structurally ok`, kiểm tra sự hiện diện của `required levels`. | [`runQualityPlanEngine`](src/plan/quality/build/qualityPlan.js#L163), [`applyQualityPlanToContainer`](src/plan/quality/build/qualityPlan.js#L340), [`isQualityPlanStructurallyOk`](src/plan/quality/build/qualityPlan.js#L353), [`hasRequiredLevels`](src/plan/quality/build/qualityPlan.js#L153), [`buildDefaultLevels`](src/plan/quality/build/qualityPlan.js#L113) |

<a id="tep-src-plan-quality-graph"></a>

### `src/plan/quality/graph/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`qualityGraph.js`](src/plan/quality/graph/qualityGraph.js) | Tạo `quality sec graph`, chạy `quality sec graph`, chấp nhận `quality`, xác định `quality llm timeout ms`. | [`buildQualitySecGraph`](src/plan/quality/graph/qualityGraph.js#L462), [`runQualitySecGraph`](src/plan/quality/graph/qualityGraph.js#L521), [`acceptQuality`](src/plan/quality/graph/qualityGraph.js#L362), [`resolveQualityLlmTimeoutMs`](src/plan/quality/graph/qualityGraph.js#L25), [`resolveQualityToolTimeoutMs`](src/plan/quality/graph/qualityGraph.js#L29), [`resolveQualitySliceConcurrency`](src/plan/quality/graph/qualityGraph.js#L33), [`qualitySliceBudgetMs`](src/plan/quality/graph/qualityGraph.js#L39), +1 mục trong tệp |

<a id="tep-src-plan-quality-prepare"></a>

### `src/plan/quality/prepare/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`qualityContext.js`](src/plan/quality/prepare/qualityContext.js) | Tạo `quality semantic`. | [`buildQualitySemantic`](src/plan/quality/prepare/qualityContext.js#L163), [`sliceQualitySources`](src/plan/quality/prepare/qualityContext.js#L137) |

<a id="tep-src-plan-quality-propose"></a>

### `src/plan/quality/propose/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`qualityPropose.js`](src/plan/quality/propose/qualityPropose.js) | Đọc `quality llm cases`. | [`readQualityLlmCases`](src/plan/quality/propose/qualityPropose.js#L27) |

<a id="tep-src-plan-release-graph"></a>

### `src/plan/release/graph/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`releasesGraph.js`](src/plan/release/graph/releasesGraph.js) | Chạy `releases sec graph`, tạo `releases semantic`, chấp nhận `releases`. | [`runReleasesSecGraph`](src/plan/release/graph/releasesGraph.js#L213), [`buildReleasesSemantic`](src/plan/release/graph/releasesGraph.js#L17), [`acceptReleases`](src/plan/release/graph/releasesGraph.js#L91) |

<a id="tep-src-plan-release-windows"></a>

### `src/plan/release/windows/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`sprintReleasePlan.js`](src/plan/release/windows/sprintReleasePlan.js) | Thêm `days`, tạo `sprint windows`, áp dụng `schedule plan to container`, chuẩn hóa `milestones`. | [`toDateKey`](src/plan/release/windows/sprintReleasePlan.js#L13), [`addDays`](src/plan/release/windows/sprintReleasePlan.js#L24), [`buildSprintWindows`](src/plan/release/windows/sprintReleasePlan.js#L68), [`buildSchedulePlan`](src/plan/release/windows/sprintReleasePlan.js#L322), [`applySchedulePlanToContainer`](src/plan/release/windows/sprintReleasePlan.js#L446), [`normalizeMilestones`](src/plan/release/windows/sprintReleasePlan.js#L291), [`resolveTeamFteCount`](src/plan/release/windows/sprintReleasePlan.js#L47), +6 mục trong tệp |

<a id="tep-src-plan-risk-apply"></a>

### `src/plan/risk/apply/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`risk.js`](src/plan/risk/apply/risk.js) | Áp dụng `risk to container` và chấm điểm `from pi`. | [`applyRiskToContainer`](src/plan/risk/apply/risk.js#L22), [`bandFromScore`](src/plan/risk/apply/risk.js#L10), [`scoreFromPi`](src/plan/risk/apply/risk.js#L6) |

<a id="tep-src-plan-risk-graph"></a>

### `src/plan/risk/graph/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`riskGraph.js`](src/plan/risk/graph/riskGraph.js) | Tạo `risk sec graph`, chạy `risk sec graph`, đề xuất `risk`, chấp nhận `risk`. | [`buildRiskSecGraph`](src/plan/risk/graph/riskGraph.js#L261), [`runRiskSecGraph`](src/plan/risk/graph/riskGraph.js#L316), [`buildRiskSemantic`](src/plan/risk/graph/riskGraph.js#L48), [`buildRiskFacts`](src/plan/risk/graph/riskGraph.js#L106), [`proposeRisk`](src/plan/risk/graph/riskGraph.js#L114), [`acceptRisk`](src/plan/risk/graph/riskGraph.js#L149) |

<a id="tep-src-plan-schedule"></a>

### `src/plan/schedule/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`scheduleTool.js`](src/plan/schedule/scheduleTool.js) | Lập lịch `schedule tool`. | [`schedule`](src/plan/schedule/scheduleTool.js#L72) |

<a id="tep-src-plan-schedule-assign"></a>

### `src/plan/schedule/assign/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`assignment.js`](src/plan/schedule/assign/assignment.js) | Chuẩn hóa `assignment`, phân công `planning leaves`, xác thực dữ liệu `assignments against shortlist`, áp dụng `assignment to container`. | [`shortlistMapFromRecommendations`](src/plan/schedule/assign/assignment.js#L34), [`normalizeAssignment`](src/plan/schedule/assign/assignment.js#L55), [`greedyAssignFromShortlists`](src/plan/schedule/assign/assignment.js#L524), [`assignPlanningLeaves`](src/plan/schedule/assign/assignment.js#L336), [`assignOpenLeavesFromRolePool`](src/plan/schedule/assign/assignment.js#L449), [`knownPoolAvailableHours`](src/plan/schedule/assign/assignment.js#L159), [`personMatchesTaskRole`](src/plan/schedule/assign/assignment.js#L185), +7 mục trong tệp |
| [`assignmentCriteria.js`](src/plan/schedule/assign/assignmentCriteria.js) | Lấy `capacity ineligible reasons`, kiểm tra `assignable candidate`, đánh giá `capacity for assignment`, tạo `soft context`. | [`getCapacityIneligibleReasons`](src/plan/schedule/assign/assignmentCriteria.js#L27), [`isAssignableCandidate`](src/plan/schedule/assign/assignmentCriteria.js#L32), [`baselineAvailableHours`](src/plan/schedule/assign/assignmentCriteria.js#L41), [`evaluateCapacityForAssignment`](src/plan/schedule/assign/assignmentCriteria.js#L49), [`buildSoftContext`](src/plan/schedule/assign/assignmentCriteria.js#L389), [`scoreSoft`](src/plan/schedule/assign/assignmentCriteria.js#L420), [`evaluateHard`](src/plan/schedule/assign/assignmentCriteria.js#L454), +11 mục trong tệp |
| [`assignmentPolicyResolve.js`](src/plan/schedule/assign/assignmentPolicyResolve.js) | Xác định `assignment policy`, kiểm tra `assignment policy V1 enabled`, nạp `defaults json`. | [`resolveAssignmentPolicy`](src/plan/schedule/assign/assignmentPolicyResolve.js#L88), [`isAssignmentPolicyV1Enabled`](src/plan/schedule/assign/assignmentPolicyResolve.js#L27), [`deepMergePolicyLayers`](src/plan/schedule/assign/assignmentPolicyResolve.js#L31), [`loadDefaultsJson`](src/plan/schedule/assign/assignmentPolicyResolve.js#L14), [`envFlag`](src/plan/schedule/assign/assignmentPolicyResolve.js#L21) |
| [`employeeMatching.js`](src/plan/schedule/assign/employeeMatching.js) | Tạo `fte from planning`, chuẩn hóa `pool items for matching`, kiểm tra `at project cap`, xác định `booked hours by user day`. | [`buildFteFromPlanning`](src/plan/schedule/assign/employeeMatching.js#L406), [`buildCapacityPlan`](src/plan/schedule/assign/employeeMatching.js#L422), [`skillsFromPoolItem`](src/plan/schedule/assign/employeeMatching.js#L28), [`normalizePoolItemsForMatching`](src/plan/schedule/assign/employeeMatching.js#L168), [`historyOverlapBonus`](src/plan/schedule/assign/employeeMatching.js#L241), [`isAtProjectCap`](src/plan/schedule/assign/employeeMatching.js#L293), [`availableCapacityHours`](src/plan/schedule/assign/employeeMatching.js#L299), +9 mục trong tệp |
| [`employeeMatchingTool.js`](src/plan/schedule/assign/employeeMatchingTool.js) | Cung cấp hàm hỗ trợ cho `employee matching tool` qua `employeeMatching`. | [`employeeMatching`](src/plan/schedule/assign/employeeMatchingTool.js#L13) |
| [`featureOwnerAssign.js`](src/plan/schedule/assign/featureOwnerAssign.js) | Phân công `feature owners`. | [`assignFeatureOwners`](src/plan/schedule/assign/featureOwnerAssign.js#L12) |
| [`matchingCapacitySim.js`](src/plan/schedule/assign/matchingCapacitySim.js) | Cung cấp hàm hỗ trợ cho `matching capacity sim` qua `simulateTaskCapacity`, `reserveHours`, `toDateKey`. | [`simulateTaskCapacity`](src/plan/schedule/assign/matchingCapacitySim.js#L47), [`reserveHours`](src/plan/schedule/assign/matchingCapacitySim.js#L122), [`toDateKey`](src/plan/schedule/assign/matchingCapacitySim.js#L9), [`bookedForUserDay`](src/plan/schedule/assign/matchingCapacitySim.js#L36) |
| [`matchingFit.js`](src/plan/schedule/assign/matchingFit.js) | Tính `fit score`. | [`computeFitScore`](src/plan/schedule/assign/matchingFit.js#L215), [`computePolicyRankScore`](src/plan/schedule/assign/matchingFit.js#L249), [`roleFitContribution`](src/plan/schedule/assign/matchingFit.js#L120), [`criticalSkillBonus`](src/plan/schedule/assign/matchingFit.js#L133), [`domainFitContribution`](src/plan/schedule/assign/matchingFit.js#L149), [`seniorityFitContribution`](src/plan/schedule/assign/matchingFit.js#L167), [`areaAffinityContribution`](src/plan/schedule/assign/matchingFit.js#L182), +3 mục trong tệp |

<a id="tep-src-plan-schedule-assign-policy"></a>

### `src/plan/schedule/assign/policy/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`assignmentPolicy.defaults.json`](src/plan/schedule/assign/policy/assignmentPolicy.defaults.json) | Khai báo dữ liệu cấu hình `assignment policy defaults`. | — |
| [`assignmentPolicy.schema.js`](src/plan/schedule/assign/policy/assignmentPolicy.schema.js) | Khai báo schema và cấu trúc dữ liệu cho `assignment policy`. Chuẩn hóa `assignment policy` và áp dụng `rank weights fallback`. | [`normalizeAssignmentPolicy`](src/plan/schedule/assign/policy/assignmentPolicy.schema.js#L61), [`applyRankWeightsFallback`](src/plan/schedule/assign/policy/assignmentPolicy.schema.js#L135), [`sumWeights`](src/plan/schedule/assign/policy/assignmentPolicy.schema.js#L51), [`clamp01`](src/plan/schedule/assign/policy/assignmentPolicy.schema.js#L30), [`asBool`](src/plan/schedule/assign/policy/assignmentPolicy.schema.js#L42) |

<a id="tep-src-plan-schedule-capacity"></a>

### `src/plan/schedule/capacity/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`scheduleCapacity.js`](src/plan/schedule/capacity/scheduleCapacity.js) | Kiểm tra `leaf task for schedule`, xác định `schedule project start`, đóng gói `schedule capacity`, chạy `schedule capacity`. | [`isLeafTaskForSchedule`](src/plan/schedule/capacity/scheduleCapacity.js#L114), [`toDateKey`](src/plan/schedule/capacity/scheduleCapacity.js#L16), [`resolveScheduleProjectStart`](src/plan/schedule/capacity/scheduleCapacity.js#L28), [`padUnassignedLeafAssignments`](src/plan/schedule/capacity/scheduleCapacity.js#L43), [`effortHoursForSchedule`](src/plan/schedule/capacity/scheduleCapacity.js#L69), [`packScheduleCapacity`](src/plan/schedule/capacity/scheduleCapacity.js#L167), [`longestCalendarPath`](src/plan/schedule/capacity/scheduleCapacity.js#L387), +7 mục trong tệp |
| [`scheduleFloatLeveling.js`](src/plan/schedule/capacity/scheduleFloatLeveling.js) | Thêm `days`. | [`levelScheduleAroundCriticalPath`](src/plan/schedule/capacity/scheduleFloatLeveling.js#L42), [`floatDaysFromHours`](src/plan/schedule/capacity/scheduleFloatLeveling.js#L25), [`addDays`](src/plan/schedule/capacity/scheduleFloatLeveling.js#L18), [`toDateKey`](src/plan/schedule/capacity/scheduleFloatLeveling.js#L7) |

<a id="tep-src-plan-schedule-critical-path"></a>

### `src/plan/schedule/critical-path/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`sequencingCpm.js`](src/plan/schedule/critical-path/sequencingCpm.js) | Tạo `task graph`, chạy `sequencing cpm`, áp dụng `sequencing cpm to container`, chuẩn hóa `dependency links`. | [`buildTaskGraph`](src/plan/schedule/critical-path/sequencingCpm.js#L528), [`topologicalLayers`](src/plan/schedule/critical-path/sequencingCpm.js#L331), [`runSequencingCpm`](src/plan/schedule/critical-path/sequencingCpm.js#L542), [`applySequencingCpmToContainer`](src/plan/schedule/critical-path/sequencingCpm.js#L711), [`forwardPass`](src/plan/schedule/critical-path/sequencingCpm.js#L369), [`backwardPass`](src/plan/schedule/critical-path/sequencingCpm.js#L384), [`normalizeDependencyLinks`](src/plan/schedule/critical-path/sequencingCpm.js#L31) |
| [`sequencingTool.js`](src/plan/schedule/critical-path/sequencingTool.js) | Cung cấp hàm hỗ trợ cho `sequencing tool` qua `sequencing`. | [`sequencing`](src/plan/schedule/critical-path/sequencingTool.js#L13) |

<a id="tep-src-plan-schedule-dates"></a>

### `src/plan/schedule/dates/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`taskScheduleText.js`](src/plan/schedule/dates/taskScheduleText.js) | Chấp nhận `timing texts`, gắn `task timing texts`, tạo `time text from fact`. | [`acceptTimingTexts`](src/plan/schedule/dates/taskScheduleText.js#L84), [`attachTaskTimingTexts`](src/plan/schedule/dates/taskScheduleText.js#L117), [`buildTimeTextFromFact`](src/plan/schedule/dates/taskScheduleText.js#L31), [`timingsFromFacts`](src/plan/schedule/dates/taskScheduleText.js#L62) |
| [`taskScheduleTiming.js`](src/plan/schedule/dates/taskScheduleTiming.js) | Tạo `task timing facts`. | [`buildTaskTimingFacts`](src/plan/schedule/dates/taskScheduleTiming.js#L103), [`predecessorIds`](src/plan/schedule/dates/taskScheduleTiming.js#L25) |
| [`wbsContainerDateRollup.js`](src/plan/schedule/dates/wbsContainerDateRollup.js) | Kiểm tra `container level` và thu thập `descendant leaf ids`. | [`isContainerLevel`](src/plan/schedule/dates/wbsContainerDateRollup.js#L26), [`isLeafLevel`](src/plan/schedule/dates/wbsContainerDateRollup.js#L30), [`collectDescendantLeafIds`](src/plan/schedule/dates/wbsContainerDateRollup.js#L61), [`spanFromLeafIds`](src/plan/schedule/dates/wbsContainerDateRollup.js#L81), [`rollupContainerDatesIntoTaskDates`](src/plan/schedule/dates/wbsContainerDateRollup.js#L101) |

<a id="tep-src-plan-schedule-prepare"></a>

### `src/plan/schedule/prepare/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`validateScheduleInputs.js`](src/plan/schedule/prepare/validateScheduleInputs.js) | Xác thực dữ liệu `schedule inputs` và chọn ngày bắt đầu. | [`validateScheduleInputs`](src/plan/schedule/prepare/validateScheduleInputs.js#L21), [`pickStartDate`](src/plan/schedule/prepare/validateScheduleInputs.js#L7) |

<a id="tep-src-plan-schedule-sprint-accept"></a>

### `src/plan/schedule/sprint/accept/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`expandSprintAssignment.js`](src/plan/schedule/sprint/accept/expandSprintAssignment.js) | Mở rộng `sprint assignment`. | [`expandSprintAssignment`](src/plan/schedule/sprint/accept/expandSprintAssignment.js#L79), [`pbiChildIds`](src/plan/schedule/sprint/accept/expandSprintAssignment.js#L14), [`pbiEffortHours`](src/plan/schedule/sprint/accept/expandSprintAssignment.js#L20), [`goalTextFromGoals`](src/plan/schedule/sprint/accept/expandSprintAssignment.js#L29), [`summaryFromTasks`](src/plan/schedule/sprint/accept/expandSprintAssignment.js#L47) |
| [`sprintAccept.js`](src/plan/schedule/sprint/accept/sprintAccept.js) | Chấp nhận `sprint` và hoàn tất `sprint plan`. | [`acceptSprint`](src/plan/schedule/sprint/accept/sprintAccept.js#L125), [`finalizeSprintPlan`](src/plan/schedule/sprint/accept/sprintAccept.js#L35) |
| [`sprintAllocateFromPbis.js`](src/plan/schedule/sprint/accept/sprintAllocateFromPbis.js) | Phân bổ `from pbis` và áp dụng `allocation to schedule plan`. | [`allocateFromPbis`](src/plan/schedule/sprint/accept/sprintAllocateFromPbis.js#L84), [`applyAllocationToSchedulePlan`](src/plan/schedule/sprint/accept/sprintAllocateFromPbis.js#L239), [`recalcSprintAllocation`](src/plan/schedule/sprint/accept/sprintAllocateFromPbis.js#L298), [`pbiEffortHours`](src/plan/schedule/sprint/accept/sprintAllocateFromPbis.js#L19), [`pbiChildIds`](src/plan/schedule/sprint/accept/sprintAllocateFromPbis.js#L28), [`priorityRank`](src/plan/schedule/sprint/accept/sprintAllocateFromPbis.js#L34) |
| [`validateSprintAllocation.js`](src/plan/schedule/sprint/accept/validateSprintAllocation.js) | Xác thực dữ liệu `sprint allocation`. | [`validateSprintAllocation`](src/plan/schedule/sprint/accept/validateSprintAllocation.js#L30) |

<a id="tep-src-plan-schedule-sprint-apply"></a>

### `src/plan/schedule/sprint/apply/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`enrichScheduleWithSprintPlanning.js`](src/plan/schedule/sprint/apply/enrichScheduleWithSprintPlanning.js) | Bổ sung dữ liệu cho `schedule with sprint planning`, tạo mã băm đầu vào, loại bỏ `heuristic sprint assignments`. | [`enrichScheduleWithSprintPlanning`](src/plan/schedule/sprint/apply/enrichScheduleWithSprintPlanning.js#L75), [`createInputHash`](src/plan/schedule/sprint/apply/enrichScheduleWithSprintPlanning.js#L9), [`stripHeuristicSprintAssignments`](src/plan/schedule/sprint/apply/enrichScheduleWithSprintPlanning.js#L21) |

<a id="tep-src-plan-schedule-sprint-graph"></a>

### `src/plan/schedule/sprint/graph/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`sprintGraph.js`](src/plan/schedule/sprint/graph/sprintGraph.js) | Chạy `sprint sec graph` và tạo `sprint sec graph`. | [`runSprintSecGraph`](src/plan/schedule/sprint/graph/sprintGraph.js#L459), [`buildSprintSecGraph`](src/plan/schedule/sprint/graph/sprintGraph.js#L161), [`buildSprintSemantic`](src/plan/schedule/sprint/graph/sprintGraph.js#L74) |

<a id="tep-src-plan-schedule-sprint-prepare"></a>

### `src/plan/schedule/sprint/prepare/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`packSprintRepairContext.js`](src/plan/schedule/sprint/prepare/packSprintRepairContext.js) | Đóng gói `sprint repair context`. | [`packSprintRepairContext`](src/plan/schedule/sprint/prepare/packSprintRepairContext.js#L17) |
| [`sprintFacts.js`](src/plan/schedule/sprint/prepare/sprintFacts.js) | Tạo `sprint facts` và xác định `dependency evidence`. | [`buildSprintFacts`](src/plan/schedule/sprint/prepare/sprintFacts.js#L262), [`buildLlmSprintFacts`](src/plan/schedule/sprint/prepare/sprintFacts.js#L463), [`feasibilityFromStoredDates`](src/plan/schedule/sprint/prepare/sprintFacts.js#L232), [`confirmationFor`](src/plan/schedule/sprint/prepare/sprintFacts.js#L248), [`resolveDependencyEvidence`](src/plan/schedule/sprint/prepare/sprintFacts.js#L156), [`resolveCapacityEvidence`](src/plan/schedule/sprint/prepare/sprintFacts.js#L210) |

<a id="tep-src-plan-schedule-sprint-propose"></a>

### `src/plan/schedule/sprint/propose/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`sprintPropose.js`](src/plan/schedule/sprint/propose/sprintPropose.js) | Đề xuất `sprint allocation`. | [`proposeSprintAllocation`](src/plan/schedule/sprint/propose/sprintPropose.js#L38), [`proposeSprint`](src/plan/schedule/sprint/propose/sprintPropose.js#L74), [`slimSemanticForPrompt`](src/plan/schedule/sprint/propose/sprintPropose.js#L27) |
| [`sprintRetryBudget.js`](src/plan/schedule/sprint/propose/sprintRetryBudget.js) | Sao chép `budget`, kiểm tra khả năng `call api`, đánh dấu `validation repair`. | [`defaultRetryBudget`](src/plan/schedule/sprint/propose/sprintRetryBudget.js#L5), [`cloneBudget`](src/plan/schedule/sprint/propose/sprintRetryBudget.js#L27), [`pastDeadline`](src/plan/schedule/sprint/propose/sprintRetryBudget.js#L31), [`beginApiCall`](src/plan/schedule/sprint/propose/sprintRetryBudget.js#L35), [`canCallApi`](src/plan/schedule/sprint/propose/sprintRetryBudget.js#L41), [`canValidationRepair`](src/plan/schedule/sprint/propose/sprintRetryBudget.js#L46), [`markValidationRepair`](src/plan/schedule/sprint/propose/sprintRetryBudget.js#L52), +2 mục trong tệp |

<a id="tep-src-plan-schedule-sprint-schema"></a>

### `src/plan/schedule/sprint/schema/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`sprintSchema.js`](src/plan/schedule/sprint/schema/sprintSchema.js) | Khai báo schema và cấu trúc dữ liệu cho `sprint schema`. | [`REASON_CODES`](src/plan/schedule/sprint/schema/sprintSchema.js#L5), [`FEASIBILITY`](src/plan/schedule/sprint/schema/sprintSchema.js#L29), [`EXECUTION_STATUS`](src/plan/schedule/sprint/schema/sprintSchema.js#L36), [`VALIDATION_STATUS`](src/plan/schedule/sprint/schema/sprintSchema.js#L44), [`GOAL_SOURCE`](src/plan/schedule/sprint/schema/sprintSchema.js#L50), [`LLM_SHAPE`](src/plan/schedule/sprint/schema/sprintSchema.js#L59) |

<a id="tep-src-plan-shared"></a>

### `src/plan/shared/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`buildPlanningHints.js`](src/plan/shared/buildPlanningHints.js) | Tạo `planning hints`, liệt kê `fr rows`, tách `acceptance criteria`. | [`buildPlanningHints`](src/plan/shared/buildPlanningHints.js#L110), [`listFrRows`](src/plan/shared/buildPlanningHints.js#L6), [`listUseCases`](src/plan/shared/buildPlanningHints.js#L13), [`splitAcceptanceCriteria`](src/plan/shared/buildPlanningHints.js#L27) |
| [`howSecAttemptTimeout.js`](src/plan/shared/howSecAttemptTimeout.js) | Xác định `how sec attempt timeout ms`. | [`resolveHowSecAttemptTimeoutMs`](src/plan/shared/howSecAttemptTimeout.js#L6) |
| [`howSemanticLlm.js`](src/plan/shared/howSemanticLlm.js) | Đóng gói `brief`. | [`invokeHowSemanticLlm`](src/plan/shared/howSemanticLlm.js#L122), [`packBrief`](src/plan/shared/howSemanticLlm.js#L78), [`requirementBriefRow`](src/plan/shared/howSemanticLlm.js#L52), [`acceptanceLines`](src/plan/shared/howSemanticLlm.js#L21), [`leafTaskBrief`](src/plan/shared/howSemanticLlm.js#L104), [`clip`](src/plan/shared/howSemanticLlm.js#L15) |
| [`howSemanticLlmFlags.js`](src/plan/shared/howSemanticLlmFlags.js) | Phân tích cú pháp `tri state`, kiểm tra `how semantic master on`, xác định `how semantic llm flags`. | [`parseTriState`](src/plan/shared/howSemanticLlmFlags.js#L33), [`isHowSemanticMasterOn`](src/plan/shared/howSemanticLlmFlags.js#L41), [`isHowSemanticSectionLlmOn`](src/plan/shared/howSemanticLlmFlags.js#L52), [`resolveHowSemanticLlmFlags`](src/plan/shared/howSemanticLlmFlags.js#L61) |
| [`mergePlanningContainers.js`](src/plan/shared/mergePlanningContainers.js) | Kiểm tra `empty planning atomic` và hợp nhất `parallel tool containers`. | [`isEmptyPlanningAtomic`](src/plan/shared/mergePlanningContainers.js#L33), [`deepMergeValue`](src/plan/shared/mergePlanningContainers.js#L64), [`deepMergePlanningContainers`](src/plan/shared/mergePlanningContainers.js#L99), [`mergeParallelToolContainers`](src/plan/shared/mergePlanningContainers.js#L128) |
| [`roleKey.js`](src/plan/shared/roleKey.js) | Chuẩn hóa mã vai trò, kiểm tra `known project role`, xác định `allowed project role key`. | [`normalizeRoleKey`](src/plan/shared/roleKey.js#L12), [`canonicalizeProjectRoleKey`](src/plan/shared/roleKey.js#L19), [`isKnownProjectRole`](src/plan/shared/roleKey.js#L39), [`resolveAllowedProjectRoleKey`](src/plan/shared/roleKey.js#L55), [`roleEnumHintFromAllowList`](src/plan/shared/roleKey.js#L77) |

<a id="tep-src-plan-wbs"></a>

### `src/plan/wbs/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`wbsTool.js`](src/plan/wbs/wbsTool.js) | Cung cấp hàm hỗ trợ cho `wbs tool` qua `wbs`. | [`wbs`](src/plan/wbs/wbsTool.js#L15) |

<a id="tep-src-plan-wbs-accept"></a>

### `src/plan/wbs/accept/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`wbsDecompositionQuality.js`](src/plan/wbs/accept/wbsDecompositionQuality.js) | Định dạng `repair feedback`. | [`assessInputReadiness`](src/plan/wbs/accept/wbsDecompositionQuality.js#L125), [`assessDecompositionQuality`](src/plan/wbs/accept/wbsDecompositionQuality.js#L155), [`formatRepairFeedback`](src/plan/wbs/accept/wbsDecompositionQuality.js#L286), [`sourceNeedsServerWork`](src/plan/wbs/accept/wbsDecompositionQuality.js#L115), [`sourceCorpus`](src/plan/wbs/accept/wbsDecompositionQuality.js#L85) |

<a id="tep-src-plan-wbs-chunk"></a>

### `src/plan/wbs/chunk/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`WbsWorkUnit.model.js`](src/plan/wbs/chunk/WbsWorkUnit.model.js) | Định nghĩa model Mongoose `WbsWorkUnit` với các trường như `workUnitId`, `runId`, `generationId`, `type`, `status`, `attempt`. | [`WbsWorkUnit`](src/plan/wbs/chunk/WbsWorkUnit.model.js#L41) |
| [`executeWbsChunk.js`](src/plan/wbs/chunk/executeWbsChunk.js) | Thực thi `wbs chunk`. | [`executeWbsChunk`](src/plan/wbs/chunk/executeWbsChunk.js#L56) |
| [`processWbsChunk.js`](src/plan/wbs/chunk/processWbsChunk.js) | Xử lý `wbs chunk`. | [`processWbsChunk`](src/plan/wbs/chunk/processWbsChunk.js#L16) |
| [`resumeWbsWave.js`](src/plan/wbs/chunk/resumeWbsWave.js) | Tiếp tục `wbs wave`, nhận dữ liệu từ `early resume`, xác định `chunk checkpointer`. | [`resumeWbsWave`](src/plan/wbs/chunk/resumeWbsWave.js#L63), [`maybeResumeWbsWaveAfterChunk`](src/plan/wbs/chunk/resumeWbsWave.js#L142), [`bufferEarlyResume`](src/plan/wbs/chunk/resumeWbsWave.js#L23), [`consumeEarlyResume`](src/plan/wbs/chunk/resumeWbsWave.js#L29), [`resolveChunkCheckpointer`](src/plan/wbs/chunk/resumeWbsWave.js#L37) |
| [`runWbsChunkOrchestrator.js`](src/plan/wbs/chunk/runWbsChunkOrchestrator.js) | Điều phối chia WBS thành chunk, chạy các đợt xử lý và tổng hợp kết quả. | [`runWbsChunkOrchestrator`](src/plan/wbs/chunk/runWbsChunkOrchestrator.js#L167), [`waitUntilChunkWaveSettled`](src/plan/wbs/chunk/runWbsChunkOrchestrator.js#L75), [`isolateChunkInvokeConfig`](src/plan/wbs/chunk/runWbsChunkOrchestrator.js#L55), [`shouldDrainWorkers`](src/plan/wbs/chunk/runWbsChunkOrchestrator.js#L297), [`enrichFanInState`](src/plan/wbs/chunk/runWbsChunkOrchestrator.js#L121), [`invokeChunkGraph`](src/plan/wbs/chunk/runWbsChunkOrchestrator.js#L347), [`resumeAfterFanIn`](src/plan/wbs/chunk/runWbsChunkOrchestrator.js#L321), +1 mục trong tệp |
| [`wbsChunkContract.js`](src/plan/wbs/chunk/wbsChunkContract.js) | Kiểm tra `wbs chunk orchestrator enabled`, xác định `wbs chunk transport`, tạo `wbs chunk queue message`. | [`isWbsChunkOrchestratorEnabled`](src/plan/wbs/chunk/wbsChunkContract.js#L32), [`resolveWbsChunkTransport`](src/plan/wbs/chunk/wbsChunkContract.js#L37), [`isWbsChunkMemoryStore`](src/plan/wbs/chunk/wbsChunkContract.js#L42), [`resolveWbsChunkQueueName`](src/plan/wbs/chunk/wbsChunkContract.js#L46), [`resolveWbsChunkDlqName`](src/plan/wbs/chunk/wbsChunkContract.js#L50), [`resolveWbsChunkConcurrency`](src/plan/wbs/chunk/wbsChunkContract.js#L54), [`resolveWbsChunkPrefetch`](src/plan/wbs/chunk/wbsChunkContract.js#L60), +5 mục trong tệp |
| [`wbsChunkDispatcher.js`](src/plan/wbs/chunk/wbsChunkDispatcher.js) | Gửi `wbs chunk`. | [`dispatchWbsChunk`](src/plan/wbs/chunk/wbsChunkDispatcher.js#L21), [`chunkIdempotencyKey`](src/plan/wbs/chunk/wbsChunkDispatcher.js#L13) |
| [`wbsChunkGraph.js`](src/plan/wbs/chunk/wbsChunkGraph.js) | Tạo `wbs chunk graph`. | [`buildWbsChunkGraph`](src/plan/wbs/chunk/wbsChunkGraph.js#L197) |
| [`wbsChunkPublisher.js`](src/plan/wbs/chunk/wbsChunkPublisher.js) | Phát `wbs chunk`, liệt kê `memory messages`, đóng `wbs chunk publisher`. | [`publishWbsChunk`](src/plan/wbs/chunk/wbsChunkPublisher.js#L65), [`publishWbsChunkDeadLetter`](src/plan/wbs/chunk/wbsChunkPublisher.js#L81), [`listMemoryMessages`](src/plan/wbs/chunk/wbsChunkPublisher.js#L21), [`listMemoryDlq`](src/plan/wbs/chunk/wbsChunkPublisher.js#L25), [`resetWbsChunkPublisherForTests`](src/plan/wbs/chunk/wbsChunkPublisher.js#L29), [`closeWbsChunkPublisher`](src/plan/wbs/chunk/wbsChunkPublisher.js#L96) |
| [`wbsChunkReconcile.js`](src/plan/wbs/chunk/wbsChunkReconcile.js) | Đối soát `wbs chunks`. | [`reconcileWbsChunks`](src/plan/wbs/chunk/wbsChunkReconcile.js#L23) |
| [`wbsWaveNodes.js`](src/plan/wbs/chunk/wbsWaveNodes.js) | Tóm tắt `units`, thu thập `wbs results`, kiểm tra `wave settled`. | [`waveThreadId`](src/plan/wbs/chunk/wbsWaveNodes.js#L10), [`summarizeUnits`](src/plan/wbs/chunk/wbsWaveNodes.js#L14), [`collectWbsResults`](src/plan/wbs/chunk/wbsWaveNodes.js#L32), [`isWaveSettled`](src/plan/wbs/chunk/wbsWaveNodes.js#L37), [`shouldUseDurableAwait`](src/plan/wbs/chunk/wbsWaveNodes.js#L41) |
| [`wbsWorkUnitStore.js`](src/plan/wbs/chunk/wbsWorkUnitStore.js) | Tạo `work unit`, lấy `work unit`, liệt kê `work units by run`, đánh dấu `queued`. | [`resetWbsWorkUnitsForTests`](src/plan/wbs/chunk/wbsWorkUnitStore.js#L16), [`createWorkUnit`](src/plan/wbs/chunk/wbsWorkUnitStore.js#L69), [`getWorkUnit`](src/plan/wbs/chunk/wbsWorkUnitStore.js#L119), [`listWorkUnitsByRun`](src/plan/wbs/chunk/wbsWorkUnitStore.js#L128), [`markQueued`](src/plan/wbs/chunk/wbsWorkUnitStore.js#L170), [`claimWorkUnit`](src/plan/wbs/chunk/wbsWorkUnitStore.js#L196), [`markSucceeded`](src/plan/wbs/chunk/wbsWorkUnitStore.js#L237), +2 mục trong tệp |

<a id="tep-src-plan-wbs-contract"></a>

### `src/plan/wbs/contract/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`howWbsLlmContract.js`](src/plan/wbs/contract/howWbsLlmContract.js) | Kiểm tra `how wbs llm flag on`, xác định `wbs llm max leaves per fr`, lập kế hoạch cho `wbs call slices`. | [`isHowWbsLlmFlagOn`](src/plan/wbs/contract/howWbsLlmContract.js#L47), [`resolveWbsLlmMaxLeavesPerFr`](src/plan/wbs/contract/howWbsLlmContract.js#L59), [`resolveWbsLlmMaxOutputTokens`](src/plan/wbs/contract/howWbsLlmContract.js#L66), [`resolveWbsFrPerCall`](src/plan/wbs/contract/howWbsLlmContract.js#L79), [`resolveWbsLlmNumPredict`](src/plan/wbs/contract/howWbsLlmContract.js#L99), [`resolveWbsLlmNumCtx`](src/plan/wbs/contract/howWbsLlmContract.js#L111), [`resolveWbsLlmTimeoutMs`](src/plan/wbs/contract/howWbsLlmContract.js#L117), +8 mục trong tệp |
| [`howWbsLlmQueueContract.js`](src/plan/wbs/contract/howWbsLlmQueueContract.js) | Kiểm tra `how wbs llm queue enabled` và xác định `wbs llm queue name`. | [`isHowWbsLlmQueueEnabled`](src/plan/wbs/contract/howWbsLlmQueueContract.js#L27), [`resolveWbsLlmQueueName`](src/plan/wbs/contract/howWbsLlmQueueContract.js#L31), [`resolveWbsLlmJobTimeoutMs`](src/plan/wbs/contract/howWbsLlmQueueContract.js#L38), [`resolveWbsLlmJobPollMs`](src/plan/wbs/contract/howWbsLlmQueueContract.js#L45), [`isWbsLlmJobMemoryStore`](src/plan/wbs/contract/howWbsLlmQueueContract.js#L52) |

<a id="tep-src-plan-wbs-prepare"></a>

### `src/plan/wbs/prepare/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`wbsSemantic.js`](src/plan/wbs/prepare/wbsSemantic.js) | Tạo `wbs semantic from stories`. | [`buildWbsSemanticFromStories`](src/plan/wbs/prepare/wbsSemantic.js#L26) |

<a id="tep-src-plan-wbs-prompt"></a>

### `src/plan/wbs/prompt/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`buildWbsChunkSemantic.js`](src/plan/wbs/prompt/buildWbsChunkSemantic.js) | Xác định `chunk scope`, lọc `stories for chunk fr`, trích xuất `fr requirement`, loại trùng `evidence`. | [`estimateWbsPromptTokens`](src/plan/wbs/prompt/buildWbsChunkSemantic.js#L37), [`resolveChunkScope`](src/plan/wbs/prompt/buildWbsChunkSemantic.js#L59), [`filterStoriesForChunkFr`](src/plan/wbs/prompt/buildWbsChunkSemantic.js#L86), [`extractFrRequirement`](src/plan/wbs/prompt/buildWbsChunkSemantic.js#L246), [`resolveSharedContext`](src/plan/wbs/prompt/buildWbsChunkSemantic.js#L326), [`dedupeEvidence`](src/plan/wbs/prompt/buildWbsChunkSemantic.js#L367), [`buildWbsChunkSemantic`](src/plan/wbs/prompt/buildWbsChunkSemantic.js#L390), +3 mục trong tệp |

<a id="tep-src-plan-wbs-propose"></a>

### `src/plan/wbs/propose/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`wbs.js`](src/plan/wbs/propose/wbs.js) | Làm sạch `wbs meta`, kiểm tra `wbs waiting external`, chạy `wbs engine`, áp dụng `wbs to container`. | [`sanitizeWbsMeta`](src/plan/wbs/propose/wbs.js#L51), [`wbsDecompositionError`](src/plan/wbs/propose/wbs.js#L81), [`isWbsWaitingExternal`](src/plan/wbs/propose/wbs.js#L73), [`waitingExternalResult`](src/plan/wbs/propose/wbs.js#L91), [`runWbsEngine`](src/plan/wbs/propose/wbs.js#L142), [`runWbsEngineAsync`](src/plan/wbs/propose/wbs.js#L173), [`applyWbsToContainer`](src/plan/wbs/propose/wbs.js#L317) |
| [`wbsAgileNaming.js`](src/plan/wbs/propose/wbsAgileNaming.js) | Chuẩn hóa `name key`, loại bỏ `area prefix`, kiểm tra sự hiện diện của `area prefix`, xác định `feature display name`. | [`normalizeNameKey`](src/plan/wbs/propose/wbsAgileNaming.js#L72), [`namesEqual`](src/plan/wbs/propose/wbsAgileNaming.js#L79), [`stripAreaPrefix`](src/plan/wbs/propose/wbsAgileNaming.js#L85), [`hasAreaPrefix`](src/plan/wbs/propose/wbsAgileNaming.js#L95), [`looksLikeTechnicalLeafTitle`](src/plan/wbs/propose/wbsAgileNaming.js#L99), [`resolveFeatureDisplayName`](src/plan/wbs/propose/wbsAgileNaming.js#L110), [`resolveStoryDisplayName`](src/plan/wbs/propose/wbsAgileNaming.js#L135), +6 mục trong tệp |
| [`wbsLlmDecompose.js`](src/plan/wbs/propose/wbsLlmDecompose.js) | Tạo `wbs llm prompt` và kiểm tra `how wbs llm enabled`. | [`buildWbsLlmPrompt`](src/plan/wbs/propose/wbsLlmDecompose.js#L32), [`decomposeWbsWithLlm`](src/plan/wbs/propose/wbsLlmDecompose.js#L28), [`decomposeWbsWithLlmOnce`](src/plan/wbs/propose/wbsLlmDecompose.js#L24), [`isHowWbsLlmEnabled`](src/plan/wbs/propose/wbsLlmDecompose.js#L16), [`warnFallback`](src/plan/wbs/propose/wbsLlmDecompose.js#L20) |
| [`wbsProposeLlm.js`](src/plan/wbs/propose/wbsProposeLlm.js) | Đề xuất `wbs tasks with llm`, chấp nhận `wbs story tasks`, thu thập `fr units`, kiểm tra điều kiện của `story task coverage`. | [`proposeWbsTasksWithLlm`](src/plan/wbs/propose/wbsProposeLlm.js#L1452), [`acceptWbsStoryTasks`](src/plan/wbs/propose/wbsProposeLlm.js#L608), [`collectFrUnits`](src/plan/wbs/propose/wbsProposeLlm.js#L498), [`placeLeavesOnFrAnchors`](src/plan/wbs/propose/wbsProposeLlm.js#L1131), [`assertStoryTaskCoverage`](src/plan/wbs/propose/wbsProposeLlm.js#L868), [`reportUnitTaskPresence`](src/plan/wbs/propose/wbsProposeLlm.js#L851), [`reportStoryTaskPresence`](src/plan/wbs/propose/wbsProposeLlm.js#L864), +20 mục trong tệp |

<a id="tep-src-plan-wbs-read-stories"></a>

### `src/plan/wbs/read-stories/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`backlogMap.js`](src/plan/wbs/read-stories/backlogMap.js) | Chạy `backlog map engine`, áp dụng `backlog to container`, kiểm tra `customer requirement id`. | [`runBacklogMapEngine`](src/plan/wbs/read-stories/backlogMap.js#L81), [`backlogNodesAsTasks`](src/plan/wbs/read-stories/backlogMap.js#L109), [`applyBacklogToContainer`](src/plan/wbs/read-stories/backlogMap.js#L161), [`isCustomerRequirementId`](src/plan/wbs/read-stories/backlogMap.js#L27), [`isCustomerRequirementUcId`](src/plan/wbs/read-stories/backlogMap.js#L37), [`isExcludedFromWbsDecomposition`](src/plan/wbs/read-stories/backlogMap.js#L45) |
| [`backlogMapTool.js`](src/plan/wbs/read-stories/backlogMapTool.js) | Cung cấp hàm hỗ trợ cho `backlog map tool` qua `backlogMap`. | [`backlogMap`](src/plan/wbs/read-stories/backlogMapTool.js#L8) |
| [`backlogStructureMap.js`](src/plan/wbs/read-stories/backlogStructureMap.js) | Xác định `approved backlog structure`, ánh xạ `approved structure to backlog`, chạy `backlog structure map`. | [`resolveApprovedBacklogStructure`](src/plan/wbs/read-stories/backlogStructureMap.js#L27), [`mapApprovedStructureToBacklog`](src/plan/wbs/read-stories/backlogStructureMap.js#L51), [`runBacklogStructureMap`](src/plan/wbs/read-stories/backlogStructureMap.js#L199) |
| [`storyAcContract.js`](src/plan/wbs/read-stories/storyAcContract.js) | Trích xuất `fr ac lines`, tạo `fr ac index`, xác thực dữ liệu `story ac contract`, lọc `stories by ac contract`. | [`extractFrAcLines`](src/plan/wbs/read-stories/storyAcContract.js#L32), [`buildFrAcIndex`](src/plan/wbs/read-stories/storyAcContract.js#L60), [`allowlistForFrIds`](src/plan/wbs/read-stories/storyAcContract.js#L82), [`acRefResolves`](src/plan/wbs/read-stories/storyAcContract.js#L101), [`validateStoryAcContract`](src/plan/wbs/read-stories/storyAcContract.js#L121), [`filterStoriesByAcContract`](src/plan/wbs/read-stories/storyAcContract.js#L168), [`storyHasAcRefsShape`](src/plan/wbs/read-stories/storyAcContract.js#L198) |
| [`wbsStorySot.js`](src/plan/wbs/read-stories/wbsStorySot.js) | Xác định `wbs stories from sot` và thu thập `story fr ids`. | [`resolveWbsStoriesFromSot`](src/plan/wbs/read-stories/wbsStorySot.js#L39), [`storiesToWbsUnits`](src/plan/wbs/read-stories/wbsStorySot.js#L180), [`collectStoryFrIds`](src/plan/wbs/read-stories/wbsStorySot.js#L196), [`storiesToPromptPayload`](src/plan/wbs/read-stories/wbsStorySot.js#L213) |

<a id="tep-src-proposal-foundation"></a>

### `src/proposal/foundation/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`foundation.js`](src/proposal/foundation/foundation.js) | Tạo `foundation understanding` và áp dụng `foundation to proposal`. | [`buildFoundationUnderstanding`](src/proposal/foundation/foundation.js#L12), [`applyFoundationToProposal`](src/proposal/foundation/foundation.js#L51) |

<a id="tep-src-proposal-gate-readiness"></a>

### `src/proposal/gate-readiness/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`completeness.js`](src/proposal/gate-readiness/completeness.js) | Tính `completeness` và áp dụng `completeness`. | [`computeCompleteness`](src/proposal/gate-readiness/completeness.js#L8), [`applyCompleteness`](src/proposal/gate-readiness/completeness.js#L43) |
| [`crossSynthesis.js`](src/proposal/gate-readiness/crossSynthesis.js) | Chạy `cross checks`, tạo `synthesis result`, áp dụng `cross and synthesis`. | [`runCrossChecks`](src/proposal/gate-readiness/crossSynthesis.js#L8), [`buildSynthesisResult`](src/proposal/gate-readiness/crossSynthesis.js#L23), [`applyCrossAndSynthesis`](src/proposal/gate-readiness/crossSynthesis.js#L34) |
| [`gate1ReadinessPolicy.js`](src/proposal/gate-readiness/gate1ReadinessPolicy.js) | Tính `gate1 readiness`. | [`computeGate1Readiness`](src/proposal/gate-readiness/gate1ReadinessPolicy.js#L13) |
| [`metaGate.js`](src/proposal/gate-readiness/metaGate.js) | Chạy `meta gate` và tạo `gate decision`. | [`runMetaGate`](src/proposal/gate-readiness/metaGate.js#L65), [`buildGateDecision`](src/proposal/gate-readiness/metaGate.js#L24) |
| [`sectionReviewStatus.js`](src/proposal/gate-readiness/sectionReviewStatus.js) | Tính `section review`. | [`computeSectionReview`](src/proposal/gate-readiness/sectionReviewStatus.js#L14), [`computeAllSectionReviews`](src/proposal/gate-readiness/sectionReviewStatus.js#L79) |

<a id="tep-src-proposal-provenance"></a>

### `src/proposal/provenance/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`evidence.js`](src/proposal/provenance/evidence.js) | Tạo `evidence pack` và xác định `proposal evidence`. | [`buildEvidencePack`](src/proposal/provenance/evidence.js#L9), [`resolveProposalEvidence`](src/proposal/provenance/evidence.js#L40) |

<a id="tep-src-proposal-reduce"></a>

### `src/proposal/reduce/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`logicalId.js`](src/proposal/reduce/logicalId.js) | Cung cấp hàm hỗ trợ cho `logical id` qua `toLogicalId`, `frLogicalId`. | [`toLogicalId`](src/proposal/reduce/logicalId.js#L5), [`frLogicalId`](src/proposal/reduce/logicalId.js#L15) |
| [`srsProposalReducer.js`](src/proposal/reduce/srsProposalReducer.js) | Áp dụng `proposal fragment`. | [`applyProposalFragment`](src/proposal/reduce/srsProposalReducer.js#L19) |

<a id="tep-src-proposal-schema"></a>

### `src/proposal/schema/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`analysisEngineRegistry.js`](src/proposal/schema/analysisEngineRegistry.js) | Liệt kê `registry engines`, lấy `registry entry`, kiểm tra điều kiện của `registry complete`, tạo `dependency map`. | [`listRegistryEngines`](src/proposal/schema/analysisEngineRegistry.js#L105), [`getRegistryEntry`](src/proposal/schema/analysisEngineRegistry.js#L109), [`assertRegistryComplete`](src/proposal/schema/analysisEngineRegistry.js#L113), [`buildDependencyMap`](src/proposal/schema/analysisEngineRegistry.js#L134), [`topologicalLayers`](src/proposal/schema/analysisEngineRegistry.js#L147) |
| [`analysisSections.js`](src/proposal/schema/analysisSections.js) | Kiểm tra `analysis section`. | [`isAnalysisSection`](src/proposal/schema/analysisSections.js#L55), [`isLegacySection`](src/proposal/schema/analysisSections.js#L59) |
| [`evidenceRefs.js`](src/proposal/schema/evidenceRefs.js) | Chuẩn hóa `source ref`, xác định `derived lineage`, kiểm tra sự hiện diện của `evidence or derivation`. | [`normalizeSourceRef`](src/proposal/schema/evidenceRefs.js#L9), [`normalizeSourceRefs`](src/proposal/schema/evidenceRefs.js#L36), [`resolveDerivedLineage`](src/proposal/schema/evidenceRefs.js#L46), [`hasEvidenceOrDerivation`](src/proposal/schema/evidenceRefs.js#L70) |
| [`proposalItem.js`](src/proposal/schema/proposalItem.js) | Chuẩn hóa `origin`, kiểm tra điều kiện của `br derived fr invariant`, kiểm tra `proposal item shape`. | [`normalizeOrigin`](src/proposal/schema/proposalItem.js#L26), [`normalizeProposalItem`](src/proposal/schema/proposalItem.js#L43), [`assertBrDerivedFrInvariant`](src/proposal/schema/proposalItem.js#L127), [`isProposalItemShape`](src/proposal/schema/proposalItem.js#L149) |
| [`srsProposalSchema.js`](src/proposal/schema/srsProposalSchema.js) | Khai báo schema và cấu trúc dữ liệu cho `srs proposal schema`. Tạo `empty srs proposal` và kiểm tra `srs proposal`. | [`createEmptySrsProposal`](src/proposal/schema/srsProposalSchema.js#L18), [`emptySection`](src/proposal/schema/srsProposalSchema.js#L14), [`isSrsProposal`](src/proposal/schema/srsProposalSchema.js#L64) |

<a id="tep-src-requirements-actors-derive"></a>

### `src/requirements/actors/derive/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`actorsFromRaw.js`](src/requirements/actors/derive/actorsFromRaw.js) | Tạo `actors from raw`. | [`buildActorsFromRaw`](src/requirements/actors/derive/actorsFromRaw.js#L28), [`buildScopeFromRaw`](src/requirements/actors/derive/actorsFromRaw.js#L76) |

<a id="tep-src-requirements-actors-input"></a>

### `src/requirements/actors/input/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`buildActorsDeriveInput.js`](src/requirements/actors/input/buildActorsDeriveInput.js) | Tạo `actors derive input`. | [`buildActorsDeriveInput`](src/requirements/actors/input/buildActorsDeriveInput.js#L8) |

<a id="tep-src-requirements-actors-prompt"></a>

### `src/requirements/actors/prompt/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`actorsDeriveInstruction.js`](src/requirements/actors/prompt/actorsDeriveInstruction.js) | Định nghĩa prompt hoặc chỉ dẫn dùng khi xử lý `actors derive instruction`. | [`ACTORS_DERIVE_INSTRUCTION`](src/requirements/actors/prompt/actorsDeriveInstruction.js#L1) |

<a id="tep-src-requirements-analysis"></a>

### `src/requirements/analysis/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`hierarchy.js`](src/requirements/analysis/hierarchy.js) | Suy ra `proposal names`, tạo `heuristic feature proposals`, chạy `hierarchy engine`, áp dụng `hierarchy to container`. | [`deriveProposalNames`](src/requirements/analysis/hierarchy.js#L32), [`buildHeuristicFeatureProposals`](src/requirements/analysis/hierarchy.js#L179), [`buildHeuristicRequirementProposals`](src/requirements/analysis/hierarchy.js#L201), [`buildModuleSlices`](src/requirements/analysis/hierarchy.js#L71), [`buildFeatureSlices`](src/requirements/analysis/hierarchy.js#L122), [`runHierarchyEngine`](src/requirements/analysis/hierarchy.js#L243), [`applyHierarchyToContainer`](src/requirements/analysis/hierarchy.js#L268) |
| [`hierarchyTool.js`](src/requirements/analysis/hierarchyTool.js) | Cung cấp hàm hỗ trợ cho `hierarchy tool` qua `hierarchy`. | [`hierarchy`](src/requirements/analysis/hierarchyTool.js#L4) |
| [`insights.js`](src/requirements/analysis/insights.js) | Chạy `insights engine` và áp dụng `insights to container`. | [`runInsightsEngine`](src/requirements/analysis/insights.js#L5), [`applyInsightsToContainer`](src/requirements/analysis/insights.js#L75) |
| [`insightsTool.js`](src/requirements/analysis/insightsTool.js) | Cung cấp hàm hỗ trợ cho `insights tool` qua `insights`. | [`insights`](src/requirements/analysis/insightsTool.js#L4) |
| [`requirementAnalysisTool.js`](src/requirements/analysis/requirementAnalysisTool.js) | Liệt kê `frs`, tạo `hierarchy relationships`, chấm điểm `completeness`. | [`requirementAnalysis`](src/requirements/analysis/requirementAnalysisTool.js#L215), [`listFrs`](src/requirements/analysis/requirementAnalysisTool.js#L41), [`buildHierarchyRelationships`](src/requirements/analysis/requirementAnalysisTool.js#L106), [`buildDependencyRelationships`](src/requirements/analysis/requirementAnalysisTool.js#L140), [`scoreCompleteness`](src/requirements/analysis/requirementAnalysisTool.js#L187) |
| [`requirementGaps.js`](src/requirements/analysis/requirementGaps.js) | Tính `coverage`, tạo `gaps`, chạy `requirement gaps engine`, áp dụng `gap to container`. | [`computeCoverage`](src/requirements/analysis/requirementGaps.js#L62), [`buildGaps`](src/requirements/analysis/requirementGaps.js#L98), [`runRequirementGapsEngine`](src/requirements/analysis/requirementGaps.js#L171), [`applyGapToContainer`](src/requirements/analysis/requirementGaps.js#L190), [`applyDataSectionToContainer`](src/requirements/analysis/requirementGaps.js#L212), [`listFrRows`](src/requirements/analysis/requirementGaps.js#L20) |

<a id="tep-src-requirements-business-goals-input"></a>

### `src/requirements/business-goals/input/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`buildBgDeriveInput.js`](src/requirements/business-goals/input/buildBgDeriveInput.js) | Tạo `bg derive input` và chọn `fr for bg`. | [`buildBgDeriveInput`](src/requirements/business-goals/input/buildBgDeriveInput.js#L224), [`profileBgDeriveInput`](src/requirements/business-goals/input/buildBgDeriveInput.js#L324), [`buildDeterministicBgGoalsFromBrq`](src/requirements/business-goals/input/buildBgDeriveInput.js#L355), [`slimFrForBg`](src/requirements/business-goals/input/buildBgDeriveInput.js#L29), [`slimBrqForBg`](src/requirements/business-goals/input/buildBgDeriveInput.js#L39), [`selectFrForBg`](src/requirements/business-goals/input/buildBgDeriveInput.js#L104), [`buildBusinessThemes`](src/requirements/business-goals/input/buildBgDeriveInput.js#L59) |

<a id="tep-src-requirements-business-goals-prompt"></a>

### `src/requirements/business-goals/prompt/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`bgDeriveInstruction.js`](src/requirements/business-goals/prompt/bgDeriveInstruction.js) | Định nghĩa prompt hoặc chỉ dẫn dùng khi xử lý `bg derive instruction`. | [`BG_DERIVE_INSTRUCTION`](src/requirements/business-goals/prompt/bgDeriveInstruction.js#L1) |

<a id="tep-src-requirements-business-rules-input"></a>

### `src/requirements/business-rules/input/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`buildBrDeriveInput.js`](src/requirements/business-rules/input/buildBrDeriveInput.js) | Tạo `br derive input`. | [`buildBrDeriveInput`](src/requirements/business-rules/input/buildBrDeriveInput.js#L4) |

<a id="tep-src-requirements-business-rules-prompt"></a>

### `src/requirements/business-rules/prompt/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`brDeriveInstruction.js`](src/requirements/business-rules/prompt/brDeriveInstruction.js) | Định nghĩa prompt hoặc chỉ dẫn dùng khi xử lý `br derive instruction`. | [`BR_DERIVE_INSTRUCTION`](src/requirements/business-rules/prompt/brDeriveInstruction.js#L1) |

<a id="tep-src-requirements-data-entities-input"></a>

### `src/requirements/data-entities/input/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`buildDataDeriveInput.js`](src/requirements/data-entities/input/buildDataDeriveInput.js) | Tạo `data derive input`. | [`buildDataDeriveInput`](src/requirements/data-entities/input/buildDataDeriveInput.js#L8) |

<a id="tep-src-requirements-data-entities-prompt"></a>

### `src/requirements/data-entities/prompt/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`dataDeriveInstruction.js`](src/requirements/data-entities/prompt/dataDeriveInstruction.js) | Định nghĩa prompt hoặc chỉ dẫn dùng khi xử lý `data derive instruction`. | [`DATA_DERIVE_INSTRUCTION`](src/requirements/data-entities/prompt/dataDeriveInstruction.js#L1) |

<a id="tep-src-requirements-functional-requirements-backlog-accept"></a>

### `src/requirements/functional-requirements/backlog/accept/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`acceptBacklogCandidates.js`](src/requirements/functional-requirements/backlog/accept/acceptBacklogCandidates.js) | Chấp nhận `backlog candidates` và kiểm tra sự hiện diện của `classification`. | [`acceptBacklogCandidates`](src/requirements/functional-requirements/backlog/accept/acceptBacklogCandidates.js#L36), [`hasClassification`](src/requirements/functional-requirements/backlog/accept/acceptBacklogCandidates.js#L12) |
| [`acceptBacklogStructure.js`](src/requirements/functional-requirements/backlog/accept/acceptBacklogStructure.js) | Chấp nhận `backlog structure`. | [`acceptBacklogStructure`](src/requirements/functional-requirements/backlog/accept/acceptBacklogStructure.js#L8) |
| [`backlogCoverage.js`](src/requirements/functional-requirements/backlog/accept/backlogCoverage.js) | Tính `structural coverage`, hợp nhất `llm coverage proposals`, áp dụng `gate1 coverage`, đếm `sot covered`. | [`computeStructuralCoverage`](src/requirements/functional-requirements/backlog/accept/backlogCoverage.js#L18), [`mergeLlmCoverageProposals`](src/requirements/functional-requirements/backlog/accept/backlogCoverage.js#L87), [`applyGate1Coverage`](src/requirements/functional-requirements/backlog/accept/backlogCoverage.js#L121), [`countSotCovered`](src/requirements/functional-requirements/backlog/accept/backlogCoverage.js#L155) |

<a id="tep-src-requirements-functional-requirements-backlog-build"></a>

### `src/requirements/functional-requirements/backlog/build/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`backlogIdentity.js`](src/requirements/functional-requirements/backlog/build/backlogIdentity.js) | Kiểm tra `epic id` và tạo `fr story index`. | [`mintEpicId`](src/requirements/functional-requirements/backlog/build/backlogIdentity.js#L12), [`mintFeatureId`](src/requirements/functional-requirements/backlog/build/backlogIdentity.js#L16), [`mintStoryId`](src/requirements/functional-requirements/backlog/build/backlogIdentity.js#L20), [`isEpicId`](src/requirements/functional-requirements/backlog/build/backlogIdentity.js#L24), [`isFeatureId`](src/requirements/functional-requirements/backlog/build/backlogIdentity.js#L28), [`isStoryId`](src/requirements/functional-requirements/backlog/build/backlogIdentity.js#L32), [`buildFrStoryIndex`](src/requirements/functional-requirements/backlog/build/backlogIdentity.js#L41), +2 mục trong tệp |
| [`backlogProposeFromSources.js`](src/requirements/functional-requirements/backlog/build/backlogProposeFromSources.js) | Tạo dữ liệu thực cho `candidates from epic catalog` và tạo `heuristic candidates`. | [`materializeCandidatesFromEpicCatalog`](src/requirements/functional-requirements/backlog/build/backlogProposeFromSources.js#L34), [`buildHeuristicCandidates`](src/requirements/functional-requirements/backlog/build/backlogProposeFromSources.js#L226), [`backlogProposeFromSources`](src/requirements/functional-requirements/backlog/build/backlogProposeFromSources.js#L232) |
| [`buildBacklogStructureFromFr.js`](src/requirements/functional-requirements/backlog/build/buildBacklogStructureFromFr.js) | Tạo `backlog structure from fr` và áp dụng `epic catalog ids`. | [`buildBacklogStructureFromFr`](src/requirements/functional-requirements/backlog/build/buildBacklogStructureFromFr.js#L67), [`applyEpicCatalogIds`](src/requirements/functional-requirements/backlog/build/buildBacklogStructureFromFr.js#L13) |
| [`constants.js`](src/requirements/functional-requirements/backlog/build/constants.js) | Kiểm tra `backlog structure shape version`. | [`isBacklogStructureShapeVersion`](src/requirements/functional-requirements/backlog/build/constants.js#L33) |
| [`resolveBacklogParents.js`](src/requirements/functional-requirements/backlog/build/resolveBacklogParents.js) | Xác định `backlog parents`. | [`resolveBacklogParents`](src/requirements/functional-requirements/backlog/build/resolveBacklogParents.js#L5) |
| [`runBacklogStructurePipeline.js`](src/requirements/functional-requirements/backlog/build/runBacklogStructurePipeline.js) | Chạy `backlog structure pipeline`. | [`runBacklogStructurePipeline`](src/requirements/functional-requirements/backlog/build/runBacklogStructurePipeline.js#L45) |

<a id="tep-src-requirements-functional-requirements-backlog-reconcile"></a>

### `src/requirements/functional-requirements/backlog/reconcile/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`applyReconcileDecisions.js`](src/requirements/functional-requirements/backlog/reconcile/applyReconcileDecisions.js) | Áp dụng `reconcile decisions`. | [`applyReconcileDecisions`](src/requirements/functional-requirements/backlog/reconcile/applyReconcileDecisions.js#L9) |
| [`draftRevision.js`](src/requirements/functional-requirements/backlog/reconcile/draftRevision.js) | Kiểm tra điều kiện của phiên bản bản nháp. | [`assertDraftRevision`](src/requirements/functional-requirements/backlog/reconcile/draftRevision.js#L5), [`nextDraftRevision`](src/requirements/functional-requirements/backlog/reconcile/draftRevision.js#L40) |
| [`proposalOperationStore.js`](src/requirements/functional-requirements/backlog/reconcile/proposalOperationStore.js) | Tính mã băm cho `input`, tạo `operation key`, lấy `operation`, xóa `all operations`. | [`hashInput`](src/requirements/functional-requirements/backlog/reconcile/proposalOperationStore.js#L19), [`buildOperationKey`](src/requirements/functional-requirements/backlog/reconcile/proposalOperationStore.js#L28), [`getOperation`](src/requirements/functional-requirements/backlog/reconcile/proposalOperationStore.js#L37), [`beginOrReplay`](src/requirements/functional-requirements/backlog/reconcile/proposalOperationStore.js#L46), [`commitOperation`](src/requirements/functional-requirements/backlog/reconcile/proposalOperationStore.js#L93), [`clearAllOperations`](src/requirements/functional-requirements/backlog/reconcile/proposalOperationStore.js#L111), [`listOperationKeys`](src/requirements/functional-requirements/backlog/reconcile/proposalOperationStore.js#L115), +1 mục trong tệp |
| [`reconcileBacklogBaseline.js`](src/requirements/functional-requirements/backlog/reconcile/reconcileBacklogBaseline.js) | Đối soát `backlog baseline`, áp dụng `identity review resolutions`, chấm điểm `match`. | [`reconcileBacklogBaseline`](src/requirements/functional-requirements/backlog/reconcile/reconcileBacklogBaseline.js#L75), [`applyIdentityReviewResolutions`](src/requirements/functional-requirements/backlog/reconcile/reconcileBacklogBaseline.js#L163), [`scoreMatch`](src/requirements/functional-requirements/backlog/reconcile/reconcileBacklogBaseline.js#L32), [`behaviorKey`](src/requirements/functional-requirements/backlog/reconcile/reconcileBacklogBaseline.js#L22) |

<a id="tep-src-requirements-functional-requirements-epics"></a>

### `src/requirements/functional-requirements/epics/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`assignFrEpicsLlm.js`](src/requirements/functional-requirements/epics/assignFrEpicsLlm.js) | Tạo `assign fr epics prompt`, chấp nhận `assign fr epics`, phân công `fr epics with llm`. | [`buildAssignFrEpicsPrompt`](src/requirements/functional-requirements/epics/assignFrEpicsLlm.js#L34), [`acceptAssignFrEpics`](src/requirements/functional-requirements/epics/assignFrEpicsLlm.js#L52), [`assignFrEpicsWithLlm`](src/requirements/functional-requirements/epics/assignFrEpicsLlm.js#L135) |
| [`frEpicCatalog.js`](src/requirements/functional-requirements/epics/frEpicCatalog.js) | Chuẩn hóa `epic name key`, loại bỏ `chunk id prefix`, hoàn tất `epic ids after chunk reconcile`, đối soát `epics across chunks`. | [`normalizeEpicNameKey`](src/requirements/functional-requirements/epics/frEpicCatalog.js#L46), [`stripChunkIdPrefix`](src/requirements/functional-requirements/epics/frEpicCatalog.js#L23), [`epicDisplayName`](src/requirements/functional-requirements/epics/frEpicCatalog.js#L33), [`finalizeEpicIdsAfterChunkReconcile`](src/requirements/functional-requirements/epics/frEpicCatalog.js#L64), [`reconcileEpicsAcrossChunks`](src/requirements/functional-requirements/epics/frEpicCatalog.js#L123), [`frItemsHaveEpicMap`](src/requirements/functional-requirements/epics/frEpicCatalog.js#L204) |

<a id="tep-src-requirements-functional-requirements-pipeline"></a>

### `src/requirements/functional-requirements/pipeline/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`frProposeFailure.js`](src/requirements/functional-requirements/pipeline/frProposeFailure.js) | Cung cấp hàm hỗ trợ cho `fr propose failure` qua `frProposeFailure`. | [`frProposeFailure`](src/requirements/functional-requirements/pipeline/frProposeFailure.js#L6) |
| [`frSectionHooks.js`](src/requirements/functional-requirements/pipeline/frSectionHooks.js) | Tạo `lite fr understanding`, chạy `fr section derive`, bổ sung dữ liệu cho `with requirement analysis`. | [`buildLiteFrUnderstanding`](src/requirements/functional-requirements/pipeline/frSectionHooks.js#L19), [`runFrSectionDerive`](src/requirements/functional-requirements/pipeline/frSectionHooks.js#L70), [`enrichWithRequirementAnalysis`](src/requirements/functional-requirements/pipeline/frSectionHooks.js#L56) |
| [`runFrSemanticTask.js`](src/requirements/functional-requirements/pipeline/runFrSemanticTask.js) | Chạy tác vụ semantic cho yêu cầu chức năng và gom kết quả cho pipeline WHAT. | [`runFrSemanticTask`](src/requirements/functional-requirements/pipeline/runFrSemanticTask.js#L461), [`prepareFrSnapshotForPipeline`](src/requirements/functional-requirements/pipeline/runFrSemanticTask.js#L56), [`finalizeFrSemanticFromPipeline`](src/requirements/functional-requirements/pipeline/runFrSemanticTask.js#L364), [`attachDerivedBacklogStructure`](src/requirements/functional-requirements/pipeline/runFrSemanticTask.js#L250), [`failClosedProposedFr`](src/requirements/functional-requirements/pipeline/runFrSemanticTask.js#L21) |
| [`whatFrTool.js`](src/requirements/functional-requirements/pipeline/whatFrTool.js) | Cung cấp hàm hỗ trợ cho `what fr tool` qua `whatFr`. | [`whatFr`](src/requirements/functional-requirements/pipeline/whatFrTool.js#L6) |

<a id="tep-src-requirements-functional-requirements-progress"></a>

### `src/requirements/functional-requirements/progress/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`pipelineProgress.js`](src/requirements/functional-requirements/progress/pipelineProgress.js) | Tạo `gate preview` và phát `gate preview`. | [`substepMeta`](src/requirements/functional-requirements/progress/pipelineProgress.js#L48), [`buildGatePreview`](src/requirements/functional-requirements/progress/pipelineProgress.js#L119), [`publishGatePreview`](src/requirements/functional-requirements/progress/pipelineProgress.js#L267) |

<a id="tep-src-requirements-functional-requirements-prompt"></a>

### `src/requirements/functional-requirements/prompt/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`hierarchyPromptRules.js`](src/requirements/functional-requirements/prompt/hierarchyPromptRules.js) | Định nghĩa prompt hoặc chỉ dẫn dùng khi xử lý `hierarchy prompt rules`. | [`HIERARCHY_PROMPT_RULES`](src/requirements/functional-requirements/prompt/hierarchyPromptRules.js#L6) |

<a id="tep-src-requirements-functional-requirements-proposal"></a>

### `src/requirements/functional-requirements/proposal/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`buildFunctionalRequirementProposal.js`](src/requirements/functional-requirements/proposal/buildFunctionalRequirementProposal.js) | Tạo `functional requirement proposal` và ánh xạ `requirement status`. | [`buildFunctionalRequirementProposal`](src/requirements/functional-requirements/proposal/buildFunctionalRequirementProposal.js#L22), [`mapRequirementStatus`](src/requirements/functional-requirements/proposal/buildFunctionalRequirementProposal.js#L12) |
| [`proposalItem.js`](src/requirements/functional-requirements/proposal/proposalItem.js) | Chuẩn hóa `origin`, kiểm tra điều kiện của `br derived fr invariant`, tạo `engine result`. | [`normalizeOrigin`](src/requirements/functional-requirements/proposal/proposalItem.js#L14), [`normalizeProposalItem`](src/requirements/functional-requirements/proposal/proposalItem.js#L24), [`assertBrDerivedFrInvariant`](src/requirements/functional-requirements/proposal/proposalItem.js#L74), [`createEngineResult`](src/requirements/functional-requirements/proposal/proposalItem.js#L91), [`assertEngineResultShape`](src/requirements/functional-requirements/proposal/proposalItem.js#L125), [`assertNoSrsDraftInEngineResult`](src/requirements/functional-requirements/proposal/proposalItem.js#L134) |
| [`validateFunctionalRequirements.js`](src/requirements/functional-requirements/proposal/validateFunctionalRequirements.js) | Xác thực dữ liệu `functional requirements`. | [`validateFunctionalRequirements`](src/requirements/functional-requirements/proposal/validateFunctionalRequirements.js#L9) |

<a id="tep-src-requirements-functional-requirements-propose"></a>

### `src/requirements/functional-requirements/propose/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`frFromCrContract.js`](src/requirements/functional-requirements/propose/frFromCrContract.js) | Kiểm tra `what fr from cr flag on` và xác định `fr from cr chunk`. | [`isWhatFrFromCrFlagOn`](src/requirements/functional-requirements/propose/frFromCrContract.js#L27), [`resolveFrFromCrChunk`](src/requirements/functional-requirements/propose/frFromCrContract.js#L41), [`resolveFrFromCrConcurrency`](src/requirements/functional-requirements/propose/frFromCrContract.js#L46), [`resolveFrFromCrMaxCr`](src/requirements/functional-requirements/propose/frFromCrContract.js#L50), [`resolveFrFromCrNumCtx`](src/requirements/functional-requirements/propose/frFromCrContract.js#L54), [`resolveFrFromCrTimeoutMs`](src/requirements/functional-requirements/propose/frFromCrContract.js#L60), [`resolveFrFromCrNumPredict`](src/requirements/functional-requirements/propose/frFromCrContract.js#L85), +1 mục trong tệp |
| [`frProposeFromCrLlm.js`](src/requirements/functional-requirements/propose/frProposeFromCrLlm.js) | Kiểm tra `customer requirement id`, liệt kê `customer raw intake`, tạo `fr from cr prompt`, chấp nhận `fr from cr`. | [`isCustomerRequirementId`](src/requirements/functional-requirements/propose/frProposeFromCrLlm.js#L42), [`isProposedFrId`](src/requirements/functional-requirements/propose/frProposeFromCrLlm.js#L65), [`listCustomerRawIntake`](src/requirements/functional-requirements/propose/frProposeFromCrLlm.js#L155), [`buildFrFromCrPrompt`](src/requirements/functional-requirements/propose/frProposeFromCrLlm.js#L166), [`acceptFrFromCr`](src/requirements/functional-requirements/propose/frProposeFromCrLlm.js#L265), [`proposeFrFromCrWithLlm`](src/requirements/functional-requirements/propose/frProposeFromCrLlm.js#L477), [`overlayAnalyzedFr`](src/requirements/functional-requirements/propose/frProposeFromCrLlm.js#L747), +2 mục trong tệp |

<a id="tep-src-requirements-non-functional-input"></a>

### `src/requirements/non-functional/input/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`buildNfrDeriveInput.js`](src/requirements/non-functional/input/buildNfrDeriveInput.js) | Tạo `nfr derive input`. | [`buildNfrDeriveInput`](src/requirements/non-functional/input/buildNfrDeriveInput.js#L4) |

<a id="tep-src-requirements-non-functional-prompt"></a>

### `src/requirements/non-functional/prompt/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`nfrDeriveInstruction.js`](src/requirements/non-functional/prompt/nfrDeriveInstruction.js) | Định nghĩa prompt hoặc chỉ dẫn dùng khi xử lý `nfr derive instruction`. | [`NFR_DERIVE_INSTRUCTION`](src/requirements/non-functional/prompt/nfrDeriveInstruction.js#L1) |

<a id="tep-src-requirements-processes-input"></a>

### `src/requirements/processes/input/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`buildBpmDeriveInput.js`](src/requirements/processes/input/buildBpmDeriveInput.js) | Tạo `bpm derive input`. | [`buildBpmDeriveInput`](src/requirements/processes/input/buildBpmDeriveInput.js#L4) |

<a id="tep-src-requirements-processes-prompt"></a>

### `src/requirements/processes/prompt/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`bpmDeriveInstruction.js`](src/requirements/processes/prompt/bpmDeriveInstruction.js) | Định nghĩa prompt hoặc chỉ dẫn dùng khi xử lý `bpm derive instruction`. | [`BPM_DERIVE_INSTRUCTION`](src/requirements/processes/prompt/bpmDeriveInstruction.js#L1) |

<a id="tep-src-requirements-scope-input"></a>

### `src/requirements/scope/input/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`buildScopeDeriveInput.js`](src/requirements/scope/input/buildScopeDeriveInput.js) | Tạo `scope derive input`. | [`buildScopeDeriveInput`](src/requirements/scope/input/buildScopeDeriveInput.js#L4) |

<a id="tep-src-requirements-scope-prompt"></a>

### `src/requirements/scope/prompt/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`scopeDeriveInstruction.js`](src/requirements/scope/prompt/scopeDeriveInstruction.js) | Định nghĩa prompt hoặc chỉ dẫn dùng khi xử lý `scope derive instruction`. | [`SCOPE_DERIVE_INSTRUCTION`](src/requirements/scope/prompt/scopeDeriveInstruction.js#L1) |

<a id="tep-src-requirements-shared-accept"></a>

### `src/requirements/shared/accept/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`sectionDeriveQuality.js`](src/requirements/shared/accept/sectionDeriveQuality.js) | Lọc `data entities`, tạo `deterministic entities`, áp dụng `section derive quality`. | [`filterDataEntities`](src/requirements/shared/accept/sectionDeriveQuality.js#L82), [`filterInterfaces`](src/requirements/shared/accept/sectionDeriveQuality.js#L98), [`buildDeterministicEntities`](src/requirements/shared/accept/sectionDeriveQuality.js#L161), [`buildDeterministicInterfaces`](src/requirements/shared/accept/sectionDeriveQuality.js#L117), [`buildDeterministicUseCases`](src/requirements/shared/accept/sectionDeriveQuality.js#L311), [`buildDeterministicProcesses`](src/requirements/shared/accept/sectionDeriveQuality.js#L364), [`topUpUseCasesFromFrBehaviors`](src/requirements/shared/accept/sectionDeriveQuality.js#L278), +3 mục trong tệp |
| [`stampProvenance.js`](src/requirements/shared/accept/stampProvenance.js) | Cung cấp hàm hỗ trợ cho `stamp provenance` qua `stampProposalItem`, `stampExtracted`, `stampHeuristic`. | [`stampProposalItem`](src/requirements/shared/accept/stampProvenance.js#L26), [`stampExtracted`](src/requirements/shared/accept/stampProvenance.js#L60), [`stampHeuristic`](src/requirements/shared/accept/stampProvenance.js#L69), [`stampAiSynthesis`](src/requirements/shared/accept/stampProvenance.js#L78), [`stampDerived`](src/requirements/shared/accept/stampProvenance.js#L87) |

<a id="tep-src-requirements-shared-derive"></a>

### `src/requirements/shared/derive/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`applyRawSectionDerive.js`](src/requirements/shared/derive/applyRawSectionDerive.js) | Áp dụng `raw section derive` và hợp nhất `section derive result`. | [`applyRawSectionDerive`](src/requirements/shared/derive/applyRawSectionDerive.js#L175), [`mergeSectionDeriveResult`](src/requirements/shared/derive/applyRawSectionDerive.js#L29) |
| [`runRawSectionDerive.js`](src/requirements/shared/derive/runRawSectionDerive.js) | Chuẩn bị `section derive`, đề xuất `section json`, chấp nhận `section derive`, chạy `raw section derive`. | [`prepareSectionDerive`](src/requirements/shared/derive/runRawSectionDerive.js#L337), [`proposeSectionJson`](src/requirements/shared/derive/runRawSectionDerive.js#L594), [`acceptSectionDerive`](src/requirements/shared/derive/runRawSectionDerive.js#L644), [`runRawSectionDerive`](src/requirements/shared/derive/runRawSectionDerive.js#L801), [`runAllRawSectionDerives`](src/requirements/shared/derive/runRawSectionDerive.js#L810), [`buildDerivePrompt`](src/requirements/shared/derive/runRawSectionDerive.js#L178), [`mapRowToItem`](src/requirements/shared/derive/runRawSectionDerive.js#L247), +10 mục trong tệp |
| [`semanticRuntime.js`](src/requirements/shared/derive/semanticRuntime.js) | Cung cấp hàm hỗ trợ cho `semantic runtime` qua `invokeSemanticRuntime`. | [`invokeSemanticRuntime`](src/requirements/shared/derive/semanticRuntime.js#L18) |

<a id="tep-src-requirements-shared-graph"></a>

### `src/requirements/shared/graph/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`sectionGraph.js`](src/requirements/shared/graph/sectionGraph.js) | Tạo `what section graph` và chạy `what section graph`. | [`buildWhatSectionGraph`](src/requirements/shared/graph/sectionGraph.js#L25), [`runWhatSectionGraph`](src/requirements/shared/graph/sectionGraph.js#L55) |

<a id="tep-src-requirements-shared-input"></a>

### `src/requirements/shared/input/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`buildRawDeriveInput.js`](src/requirements/shared/input/buildRawDeriveInput.js) | Tạo `raw derive input`. | [`buildRawDeriveInput`](src/requirements/shared/input/buildRawDeriveInput.js#L171), [`slimFr`](src/requirements/shared/input/buildRawDeriveInput.js#L31), [`slimBrq`](src/requirements/shared/input/buildRawDeriveInput.js#L44), [`overviewSlice`](src/requirements/shared/input/buildRawDeriveInput.js#L67), [`slimRequirementUnderstanding`](src/requirements/shared/input/buildRawDeriveInput.js#L92), [`slimEvidenceRefs`](src/requirements/shared/input/buildRawDeriveInput.js#L133) |
| [`buildSectionDeriveInputs.js`](src/requirements/shared/input/buildSectionDeriveInputs.js) | Tạo `derive input for section`. | [`buildDeriveInputForSection`](src/requirements/shared/input/buildSectionDeriveInputs.js#L26) |
| [`buildSemanticDeriveContext.js`](src/requirements/shared/input/buildSemanticDeriveContext.js) | Chuẩn hóa `derive locale` và tạo `semantic derive context`. | [`takeFrFull`](src/requirements/shared/input/buildSemanticDeriveContext.js#L53), [`takeBrqFull`](src/requirements/shared/input/buildSemanticDeriveContext.js#L87), [`takeRequirementUnderstanding`](src/requirements/shared/input/buildSemanticDeriveContext.js#L123), [`takeEvidenceRefs`](src/requirements/shared/input/buildSemanticDeriveContext.js#L155), [`normalizeDeriveLocale`](src/requirements/shared/input/buildSemanticDeriveContext.js#L175), [`languageInstruction`](src/requirements/shared/input/buildSemanticDeriveContext.js#L187), [`toDerivePromptPayload`](src/requirements/shared/input/buildSemanticDeriveContext.js#L213), +1 mục trong tệp |
| [`sectionInputContract.js`](src/requirements/shared/input/sectionInputContract.js) | Tạo `section input` và xác định `fr list for understanding`. | [`buildSectionInput`](src/requirements/shared/input/sectionInputContract.js#L60), [`frSectionToPackRows`](src/requirements/shared/input/sectionInputContract.js#L217), [`nfrSectionToPackRows`](src/requirements/shared/input/sectionInputContract.js#L246), [`resolveFrListForUnderstanding`](src/requirements/shared/input/sectionInputContract.js#L260) |
| [`sectionInputHelpers.js`](src/requirements/shared/input/sectionInputHelpers.js) | Cung cấp hàm hỗ trợ cho `section input helpers` qua `overviewBits`, `takeNfrRows`, `uniqueModules`. | [`overviewBits`](src/requirements/shared/input/sectionInputHelpers.js#L17), [`takeNfrRows`](src/requirements/shared/input/sectionInputHelpers.js#L32), [`uniqueModules`](src/requirements/shared/input/sectionInputHelpers.js#L43), [`withSemantic`](src/requirements/shared/input/sectionInputHelpers.js#L57) |

<a id="tep-src-requirements-shared-registry"></a>

### `src/requirements/shared/registry/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`rawSectionDerivePolicy.js`](src/requirements/shared/registry/rawSectionDerivePolicy.js) | Kiểm tra `raw section derive enabled`, lấy `active llm derive sections`, kiểm tra sự hiện diện của `raw derive source`. | [`isRawSectionDeriveEnabled`](src/requirements/shared/registry/rawSectionDerivePolicy.js#L54), [`getActiveLlmDeriveSections`](src/requirements/shared/registry/rawSectionDerivePolicy.js#L75), [`getActiveDeterministicRawSections`](src/requirements/shared/registry/rawSectionDerivePolicy.js#L84), [`isLlmDeriveSectionLocked`](src/requirements/shared/registry/rawSectionDerivePolicy.js#L96), [`isDeterministicRawSectionLocked`](src/requirements/shared/registry/rawSectionDerivePolicy.js#L106), [`isCustomerRawIntakePack`](src/requirements/shared/registry/rawSectionDerivePolicy.js#L116), [`hasRawDeriveSource`](src/requirements/shared/registry/rawSectionDerivePolicy.js#L155), +4 mục trong tệp |
| [`sectionCatalog.js`](src/requirements/shared/registry/sectionCatalog.js) | Khai báo dữ liệu cho `section catalog` qua `WHAT_SECTION_TOOLS`, `WHAT_FR_TOOL`, `WHAT_TOOL_BY_ENGINE`. | [`WHAT_SECTION_TOOLS`](src/requirements/shared/registry/sectionCatalog.js#L9), [`WHAT_FR_TOOL`](src/requirements/shared/registry/sectionCatalog.js#L17), [`WHAT_TOOL_BY_ENGINE`](src/requirements/shared/registry/sectionCatalog.js#L19) |
| [`sectionDeriveRegistry.js`](src/requirements/shared/registry/sectionDeriveRegistry.js) | Xác định `section max tokens`. | [`resolveSectionMaxTokens`](src/requirements/shared/registry/sectionDeriveRegistry.js#L97), [`resolveSectionTimeoutMs`](src/requirements/shared/registry/sectionDeriveRegistry.js#L114), [`resolveDeriveNumCtx`](src/requirements/shared/registry/sectionDeriveRegistry.js#L125) |
| [`semanticTaskRegistry.js`](src/requirements/shared/registry/semanticTaskRegistry.js) | Liệt kê `semantic tasks`, lấy `semantic task`, xác định `task policy`. | [`listSemanticTasks`](src/requirements/shared/registry/semanticTaskRegistry.js#L342), [`getSemanticTask`](src/requirements/shared/registry/semanticTaskRegistry.js#L346), [`resolveTaskPolicy`](src/requirements/shared/registry/semanticTaskRegistry.js#L355), [`requiredContractFields`](src/requirements/shared/registry/semanticTaskRegistry.js#L383) |

<a id="tep-src-requirements-use-cases-input"></a>

### `src/requirements/use-cases/input/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`buildUcDeriveInput.js`](src/requirements/use-cases/input/buildUcDeriveInput.js) | Tạo `uc derive input`. | [`buildUcDeriveInput`](src/requirements/use-cases/input/buildUcDeriveInput.js#L4) |

<a id="tep-src-requirements-use-cases-prompt"></a>

### `src/requirements/use-cases/prompt/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`ucDeriveInstruction.js`](src/requirements/use-cases/prompt/ucDeriveInstruction.js) | Định nghĩa prompt hoặc chỉ dẫn dùng khi xử lý `uc derive instruction`. | [`UC_DERIVE_INSTRUCTION`](src/requirements/use-cases/prompt/ucDeriveInstruction.js#L1) |

<a id="tep-src-revision"></a>

### `src/revision/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`index.js`](src/revision/index.js) | Tập hợp các export từ `./artifact/revisionIds`, `./artifact/artifactRevision`, `./human-edit/changeEvent`, `./impact/impactAssessment`, `./manifest/planManifest`. | — |

<a id="tep-src-revision-artifact"></a>

### `src/revision/artifact/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`artifactRevision.js`](src/revision/artifact/artifactRevision.js) | Tạo `artifact revision`, trích xuất `wbs content`, ghi thêm `artifact revision`, lấy `current revision id`. | [`buildArtifactRevision`](src/revision/artifact/artifactRevision.js#L29), [`extractWbsContent`](src/revision/artifact/artifactRevision.js#L67), [`extractFrContent`](src/revision/artifact/artifactRevision.js#L139), [`appendArtifactRevision`](src/revision/artifact/artifactRevision.js#L92), [`appendRequirementsArtifactRevision`](src/revision/artifact/artifactRevision.js#L177), [`getCurrentRevisionId`](src/revision/artifact/artifactRevision.js#L118), [`getCurrentRequirementsRevisionId`](src/revision/artifact/artifactRevision.js#L202), +2 mục trong tệp |
| [`revisionIds.js`](src/revision/artifact/revisionIds.js) | Tính mã băm cho `revision content`. | [`stableStringify`](src/revision/artifact/revisionIds.js#L8), [`hashRevisionContent`](src/revision/artifact/revisionIds.js#L19), [`newRevisionId`](src/revision/artifact/revisionIds.js#L24), [`newEventId`](src/revision/artifact/revisionIds.js#L30), [`newImpactId`](src/revision/artifact/revisionIds.js#L36), [`newRequestId`](src/revision/artifact/revisionIds.js#L42) |

<a id="tep-src-revision-feedback"></a>

### `src/revision/feedback/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`feedbackParser.js`](src/revision/feedback/feedbackParser.js) | Phân tích cú pháp `feedback` và trích xuất `employee id hint`. | [`parseFeedback`](src/revision/feedback/feedbackParser.js#L29), [`extractEmployeeIdHint`](src/revision/feedback/feedbackParser.js#L97) |
| [`selectiveReplan.js`](src/revision/feedback/selectiveReplan.js) | Xác định `tools for impact scope`. | [`resolveToolsForImpactScope`](src/revision/feedback/selectiveReplan.js#L33) |

<a id="tep-src-revision-fr-pin"></a>

### `src/revision/fr-pin/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`frCheckpoint.js`](src/revision/fr-pin/frCheckpoint.js) | Lấy `fr baseline revision id`. | [`getFrBaselineRevisionId`](src/revision/fr-pin/frCheckpoint.js#L16), [`stampFrRevisionAfterTool`](src/revision/fr-pin/frCheckpoint.js#L26), [`pinFrBaseline`](src/revision/fr-pin/frCheckpoint.js#L67) |

<a id="tep-src-revision-human-edit"></a>

### `src/revision/human-edit/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`changeEvent.js`](src/revision/human-edit/changeEvent.js) | Kiểm tra điều kiện của `base revision`, tạo `change event`, ghi thêm `change event`. | [`assertBaseRevision`](src/revision/human-edit/changeEvent.js#L22), [`buildChangeEvent`](src/revision/human-edit/changeEvent.js#L44), [`appendChangeEvent`](src/revision/human-edit/changeEvent.js#L74) |
| [`humanEditPipeline.js`](src/revision/human-edit/humanEditPipeline.js) | Áp dụng `changes to content`. | [`applyChangesToContent`](src/revision/human-edit/humanEditPipeline.js#L29), [`applyHumanEdit`](src/revision/human-edit/humanEditPipeline.js#L75) |

<a id="tep-src-revision-impact"></a>

### `src/revision/impact/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`impactAssessment.js`](src/revision/impact/impactAssessment.js) | Phân loại `field change` và áp dụng `impact stale flags`. | [`classifyFieldChange`](src/revision/impact/impactAssessment.js#L44), [`assessHumanEditImpact`](src/revision/impact/impactAssessment.js#L145), [`applyImpactStaleFlags`](src/revision/impact/impactAssessment.js#L198) |

<a id="tep-src-revision-manifest"></a>

### `src/revision/manifest/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`planManifest.js`](src/revision/manifest/planManifest.js) | Bổ sung dữ liệu cho `plan manifest with revisions`, tạo `approval record`, kiểm tra điều kiện của `manifest matches current`. | [`enrichPlanManifestWithRevisions`](src/revision/manifest/planManifest.js#L14), [`buildApprovalRecord`](src/revision/manifest/planManifest.js#L38), [`assertManifestMatchesCurrent`](src/revision/manifest/planManifest.js#L58), [`shouldApplyToolResultToCurrent`](src/revision/manifest/planManifest.js#L95) |

<a id="tep-src-revision-wbs-pin"></a>

### `src/revision/wbs-pin/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`wbsCheckpoint.js`](src/revision/wbs-pin/wbsCheckpoint.js) | Kiểm tra `wbs checkpoint enabled`, lấy `wbs baseline revision id`, áp dụng `wbs confirm resume`. | [`isWbsCheckpointEnabled`](src/revision/wbs-pin/wbsCheckpoint.js#L19), [`getWbsBaselineRevisionId`](src/revision/wbs-pin/wbsCheckpoint.js#L26), [`needsWbsConfirm`](src/revision/wbs-pin/wbsCheckpoint.js#L36), [`stampWbsRevisionAfterTool`](src/revision/wbs-pin/wbsCheckpoint.js#L53), [`pinWbsBaseline`](src/revision/wbs-pin/wbsCheckpoint.js#L93), [`applyWbsConfirmResume`](src/revision/wbs-pin/wbsCheckpoint.js#L124) |

<a id="tep-src-run-checkpoint"></a>

### `src/run/checkpoint/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`agentStateSchema.js`](src/run/checkpoint/agentStateSchema.js) | Khai báo schema và cấu trúc dữ liệu cho `agent state schema`. Chuẩn hóa `agent state` và tạo `initial agent fields`. | [`normalizeAgentState`](src/run/checkpoint/agentStateSchema.js#L148), [`buildInitialAgentFields`](src/run/checkpoint/agentStateSchema.js#L279) |
| [`checkpointLifecycle.js`](src/run/checkpoint/checkpointLifecycle.js) | Phân loại `checkpoint lifecycle`, xóa `checkpoint if terminal`, kiểm tra sự hiện diện của `valid resume cursor`. | [`classifyCheckpointLifecycle`](src/run/checkpoint/checkpointLifecycle.js#L73), [`clearCheckpointIfTerminal`](src/run/checkpoint/checkpointLifecycle.js#L104), [`hasValidResumeCursor`](src/run/checkpoint/checkpointLifecycle.js#L40), [`keepTerminalForDebug`](src/run/checkpoint/checkpointLifecycle.js#L22) |
| [`checkpointStore.js`](src/run/checkpoint/checkpointStore.js) | Lưu `checkpoint`, nạp `checkpoint`, xóa `checkpoint`, kiểm tra điều kiện của `checkpoint for resume`. | [`saveCheckpoint`](src/run/checkpoint/checkpointStore.js#L27), [`loadCheckpoint`](src/run/checkpoint/checkpointStore.js#L62), [`deleteCheckpoint`](src/run/checkpoint/checkpointStore.js#L104), [`assertCheckpointForResume`](src/run/checkpoint/checkpointStore.js#L124), [`setRedisClientForTests`](src/run/checkpoint/checkpointStore.js#L13) |
| [`generationHealthContract.js`](src/run/checkpoint/generationHealthContract.js) | Chuẩn hóa `generation health`, hợp nhất `generation health`, tạo `generation health from meta`. | [`normalizeGenerationHealth`](src/run/checkpoint/generationHealthContract.js#L20), [`mergeGenerationHealth`](src/run/checkpoint/generationHealthContract.js#L40), [`buildGenerationHealthFromMeta`](src/run/checkpoint/generationHealthContract.js#L64) |
| [`redisKeys.js`](src/run/checkpoint/redisKeys.js) | Cung cấp hàm hỗ trợ cho `redis keys` qua `checkpointKey`. | [`checkpointKey`](src/run/checkpoint/redisKeys.js#L5) |

<a id="tep-src-run-errors"></a>

### `src/run/errors/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`serializeAgentPhaseError.js`](src/run/errors/serializeAgentPhaseError.js) | Tuần tự hóa `agent phase error`. | [`serializeAgentPhaseError`](src/run/errors/serializeAgentPhaseError.js#L19), [`slimThrown`](src/run/errors/serializeAgentPhaseError.js#L9) |
| [`transientSocketError.js`](src/run/errors/transientSocketError.js) | Kiểm tra `transient socket error`. | [`isTransientSocketError`](src/run/errors/transientSocketError.js#L16) |

<a id="tep-src-run-lineage"></a>

### `src/run/lineage/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`loopStateContract.js`](src/run/lineage/loopStateContract.js) | Ghi thêm `history event`, tạo `loop1 child history`, kiểm tra sự hiện diện của `loop1 child triad`. | [`appendHistoryEvent`](src/run/lineage/loopStateContract.js#L30), [`buildLoop1ChildHistory`](src/run/lineage/loopStateContract.js#L44), [`buildLoop2ReplanHistory`](src/run/lineage/loopStateContract.js#L57), [`hasLoop1ChildTriad`](src/run/lineage/loopStateContract.js#L68) |
| [`runLineageContract.js`](src/run/lineage/runLineageContract.js) | Chuẩn hóa `generation id`, kiểm tra điều kiện của `parent run allowed`, xác định `parent hint`. | [`normalizeGenerationId`](src/run/lineage/runLineageContract.js#L10), [`normalizeParentRunId`](src/run/lineage/runLineageContract.js#L19), [`assertParentRunAllowed`](src/run/lineage/runLineageContract.js#L30), [`resolveParentHint`](src/run/lineage/runLineageContract.js#L81) |

<a id="tep-src-run-progress"></a>

### `src/run/progress/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`activityLog.js`](src/run/progress/activityLog.js) | Tạo `activity log entry`, ghi thêm `activity log`, liệt kê `requirement ids from state`. | [`activityLogSignature`](src/run/progress/activityLog.js#L60), [`buildActivityLogEntry`](src/run/progress/activityLog.js#L137), [`buildParallelAnalyzingEntry`](src/run/progress/activityLog.js#L175), [`buildActivityLogEntriesForProgress`](src/run/progress/activityLog.js#L249), [`shouldAppendActivityLog`](src/run/progress/activityLog.js#L189), [`appendActivityLog`](src/run/progress/activityLog.js#L200), [`toPublicActivityLog`](src/run/progress/activityLog.js#L218), +2 mục trong tệp |
| [`executionEvents.js`](src/run/progress/executionEvents.js) | Tạo `execution event`, ghi thêm `execution events`, suy ra `agent states from events`, chuẩn hóa `event type`. | [`buildExecutionEvent`](src/run/progress/executionEvents.js#L137), [`executionEventFromActivity`](src/run/progress/executionEvents.js#L186), [`shouldAppendExecutionEvent`](src/run/progress/executionEvents.js#L96), [`appendExecutionEvents`](src/run/progress/executionEvents.js#L233), [`toPublicExecutionEvents`](src/run/progress/executionEvents.js#L245), [`deriveAgentStatesFromEvents`](src/run/progress/executionEvents.js#L287), [`eventSignature`](src/run/progress/executionEvents.js#L82), +1 mục trong tệp |
| [`executionInterrupted.js`](src/run/progress/executionInterrupted.js) | Tạo `execution interrupted error`. | [`buildExecutionInterruptedError`](src/run/progress/executionInterrupted.js#L7) |
| [`executionObserver.js`](src/run/progress/executionObserver.js) | Phát sự kiện `execution observer` và lưu `events`. | [`emit`](src/run/progress/executionObserver.js#L114), [`emitFromActivity`](src/run/progress/executionObserver.js#L125), [`emitLifecycle`](src/run/progress/executionObserver.js#L132), [`persistEvents`](src/run/progress/executionObserver.js#L46) |
| [`mapPipelineProgressEvent.js`](src/run/progress/mapPipelineProgressEvent.js) | Ánh xạ `pipeline progress event`. | [`mapPipelineProgressEvent`](src/run/progress/mapPipelineProgressEvent.js#L15) |
| [`progressStateReducer.js`](src/run/progress/progressStateReducer.js) | Tổng hợp `progress state` và lấy `stale progress event total`. | [`reduceProgressState`](src/run/progress/progressStateReducer.js#L67), [`snapshotProgress`](src/run/progress/progressStateReducer.js#L28), [`getStaleProgressEventTotal`](src/run/progress/progressStateReducer.js#L16), [`resetStaleProgressEventTotalForTests`](src/run/progress/progressStateReducer.js#L20) |

<a id="tep-src-run-queue"></a>

### `src/run/queue/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`LlmJob.model.js`](src/run/queue/LlmJob.model.js) | Định nghĩa model Mongoose `LlmJob` với các trường như `jobId`, `runId`, `snapshotId`, `stepId`, `jobType`, `phase`. | [`LlmJob`](src/run/queue/LlmJob.model.js#L48) |
| [`enqueueLlmJob.js`](src/run/queue/enqueueLlmJob.js) | Đưa vào hàng đợi `llm job`. | [`enqueueLlmJob`](src/run/queue/enqueueLlmJob.js#L15), [`enqueueLlmJobBatch`](src/run/queue/enqueueLlmJob.js#L67) |
| [`llmJobContract.js`](src/run/queue/llmJobContract.js) | Kiểm tra `llm jobs enabled`, xác định `llm jobs transport`, tạo `llm job queue message`. | [`isLlmJobsEnabled`](src/run/queue/llmJobContract.js#L58), [`isLlmJobsInline`](src/run/queue/llmJobContract.js#L62), [`isLlmJobsWbsEnabled`](src/run/queue/llmJobContract.js#L70), [`resolveLlmJobsTransport`](src/run/queue/llmJobContract.js#L77), [`isLlmJobsMemoryStore`](src/run/queue/llmJobContract.js#L82), [`resolveLlmJobsQueueName`](src/run/queue/llmJobContract.js#L86), [`resolveLlmJobsDlqName`](src/run/queue/llmJobContract.js#L90), +9 mục trong tệp |
| [`llmJobPublisher.js`](src/run/queue/llmJobPublisher.js) | Phát `llm job` và liệt kê `memory messages`. | [`publishLlmJob`](src/run/queue/llmJobPublisher.js#L69), [`publishLlmJobDlq`](src/run/queue/llmJobPublisher.js#L81), [`listMemoryMessages`](src/run/queue/llmJobPublisher.js#L21), [`listMemoryDlq`](src/run/queue/llmJobPublisher.js#L25), [`resetLlmJobPublisherForTests`](src/run/queue/llmJobPublisher.js#L29), [`drainMemoryMessages`](src/run/queue/llmJobPublisher.js#L34) |
| [`llmJobStore.js`](src/run/queue/llmJobStore.js) | Tạo `llm job`, lấy `llm job`, liệt kê `llm jobs by ids`, tìm `by key`. | [`resetLlmJobsForTests`](src/run/queue/llmJobStore.js#L19), [`createLlmJob`](src/run/queue/llmJobStore.js#L74), [`getLlmJob`](src/run/queue/llmJobStore.js#L140), [`listLlmJobsByIds`](src/run/queue/llmJobStore.js#L149), [`findByKey`](src/run/queue/llmJobStore.js#L62), [`markQueued`](src/run/queue/llmJobStore.js#L178), [`markPublishFailed`](src/run/queue/llmJobStore.js#L185), +5 mục trong tệp |
| [`persistContextPackage.js`](src/run/queue/persistContextPackage.js) | Lưu gói ngữ cảnh và nạp gói ngữ cảnh. | [`persistContextPackage`](src/run/queue/persistContextPackage.js#L20), [`loadContextPackage`](src/run/queue/persistContextPackage.js#L30), [`resetContextPackagesForTests`](src/run/queue/persistContextPackage.js#L11) |
| [`processLlmJob.js`](src/run/queue/processLlmJob.js) | Xử lý một job LLM từ hàng đợi theo handler tương ứng và ghi kết quả job. | [`processLlmJob`](src/run/queue/processLlmJob.js#L19) |
| [`validateLlmResult.js`](src/run/queue/validateLlmResult.js) | Xác thực dữ liệu `llm result` và thu thập `source ids`. | [`validateLlmResult`](src/run/queue/validateLlmResult.js#L5), [`collectSourceIds`](src/run/queue/validateLlmResult.js#L21) |

<a id="tep-src-run-queue-handlers"></a>

### `src/run/queue/handlers/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`echoStub.js`](src/run/queue/handlers/echoStub.js) | Xử lý `echo stub`. | [`handleEchoStub`](src/run/queue/handlers/echoStub.js#L5) |
| [`howDependency.js`](src/run/queue/handlers/howDependency.js) | Xử lý `how dependency`. | [`handleHowDependency`](src/run/queue/handlers/howDependency.js#L3) |
| [`howQuality.js`](src/run/queue/handlers/howQuality.js) | Xử lý `how quality`. | [`handleHowQuality`](src/run/queue/handlers/howQuality.js#L3) |
| [`howRisk.js`](src/run/queue/handlers/howRisk.js) | Xử lý `how risk`. | [`handleHowRisk`](src/run/queue/handlers/howRisk.js#L3) |
| [`index.js`](src/run/queue/handlers/index.js) | Lấy `handler`. | [`getHandler`](src/run/queue/handlers/index.js#L25) |
| [`wbsChunk.js`](src/run/queue/handlers/wbsChunk.js) | Xử lý `wbs chunk`. | [`handleWbsChunk`](src/run/queue/handlers/wbsChunk.js#L7) |
| [`whatFrSemantic.js`](src/run/queue/handlers/whatFrSemantic.js) | Xử lý `what fr semantic` và chạy `fr semantic from job`. | [`handleWhatFrSemantic`](src/run/queue/handlers/whatFrSemantic.js#L60), [`handleWhatFrConflict`](src/run/queue/handlers/whatFrSemantic.js#L65), [`handleWhatFrSynthesis`](src/run/queue/handlers/whatFrSemantic.js#L70), [`runFrSemanticFromJob`](src/run/queue/handlers/whatFrSemantic.js#L8) |
| [`whatSectionDerive.js`](src/run/queue/handlers/whatSectionDerive.js) | Xử lý `what section derive`. | [`handleWhatSectionDerive`](src/run/queue/handlers/whatSectionDerive.js#L7) |

<a id="tep-src-run-status"></a>

### `src/run/status/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`PlanningRun.model.js`](src/run/status/PlanningRun.model.js) | Định nghĩa model Mongoose `PlanningRun` với các trường như `projectId`, `packId`, `organizationId`, `snapshotId`, `parentRunId`, `generationId`. | [`PlanningRun`](src/run/status/PlanningRun.model.js#L126), [`RUN_STATUSES`](src/run/status/PlanningRun.model.js#L3) |
| [`runStatusDerive.js`](src/run/status/runStatusDerive.js) | Suy ra `compute status`. | [`deriveComputeStatus`](src/run/status/runStatusDerive.js#L6), [`deriveCallbackStatus`](src/run/status/runStatusDerive.js#L19), [`deriveStage`](src/run/status/runStatusDerive.js#L32) |
| [`runStore.js`](src/run/status/runStore.js) | Tạo `active key`, kiểm tra `terminal run status`, tạo run trong hàng đợi, tìm `by idempotency key`. | [`buildActiveKey`](src/run/status/runStore.js#L13), [`isTerminalRunStatus`](src/run/status/runStore.js#L17), [`createQueuedRun`](src/run/status/runStore.js#L80), [`findByIdempotencyKey`](src/run/status/runStore.js#L60), [`findActiveRun`](src/run/status/runStore.js#L72), [`getRunById`](src/run/status/runStore.js#L150), [`transitionStatus`](src/run/status/runStore.js#L154), +4 mục trong tệp |

<a id="tep-src-run-wbs-jobs"></a>

### `src/run/wbs-jobs/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`WbsLlmJob.model.js`](src/run/wbs-jobs/WbsLlmJob.model.js) | Định nghĩa model Mongoose `WbsLlmJob` với các trường như `runId`, `generationId`, `idempotencyKey`, `status`, `input`, `result`. | [`WbsLlmJob`](src/run/wbs-jobs/WbsLlmJob.model.js#L33) |
| [`processWbsLlmJob.js`](src/run/wbs-jobs/processWbsLlmJob.js) | Xử lý `wbs llm job`. | [`processWbsLlmJob`](src/run/wbs-jobs/processWbsLlmJob.js#L13) |
| [`wbsLlmJobService.js`](src/run/wbs-jobs/wbsLlmJobService.js) | Tạo `idempotency key`, tạo `job`, lấy `job`, nhận quyền xử lý `job`. | [`buildIdempotencyKey`](src/run/wbs-jobs/wbsLlmJobService.js#L37), [`createJob`](src/run/wbs-jobs/wbsLlmJobService.js#L44), [`getJob`](src/run/wbs-jobs/wbsLlmJobService.js#L123), [`claimJob`](src/run/wbs-jobs/wbsLlmJobService.js#L134), [`completeJob`](src/run/wbs-jobs/wbsLlmJobService.js#L184), [`failJob`](src/run/wbs-jobs/wbsLlmJobService.js#L211), [`waitForJob`](src/run/wbs-jobs/wbsLlmJobService.js#L243), +2 mục trong tệp |

<a id="tep-src-run-workers"></a>

### `src/run/workers/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`llmJobs.worker.js`](src/run/workers/llmJobs.worker.js) | Chạy `session`. | [`runSession`](src/run/workers/llmJobs.worker.js#L128) |
| [`wbsChunk.worker.js`](src/run/workers/wbsChunk.worker.js) | Chạy `session`. | [`runSession`](src/run/workers/wbsChunk.worker.js#L42) |
| [`wbsLlm.worker.js`](src/run/workers/wbsLlm.worker.js) | Chạy `session`. | [`runSession`](src/run/workers/wbsLlm.worker.js#L41) |
| [`workerScale.js`](src/run/workers/workerScale.js) | Xác định `worker scale`, lập kế hoạch cho `worker count`, chạy `scaled pool`. | [`resolveWorkerScale`](src/run/workers/workerScale.js#L9), [`planWorkerCount`](src/run/workers/workerScale.js#L19), [`planListenerCount`](src/run/workers/workerScale.js#L29), [`runScaledPool`](src/run/workers/workerScale.js#L41) |

<a id="tep-tests"></a>

### `tests/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`activityLog.test.js`](tests/activityLog.test.js) | Kiểm thử `activity log`. Ca kiểm thử gồm `activityLog`, `builds analyzing entry from activity + tools`, `dedupes identical signatures`. | [`activityLog`](tests/activityLog.test.js#L15), [`builds analyzing entry from activity + tools`](tests/activityLog.test.js#L16), [`dedupes identical signatures`](tests/activityLog.test.js#L42) |
| [`sprintTaskAllocation.test.js`](tests/sprintTaskAllocation.test.js) | Kiểm thử `sprint task allocation`. Ca kiểm thử gồm `sprint task allocation`, `sends existing tasks and business goals, and does not ask the model to write a goal`, `places tasks, copies the business goal, and rolls effort up to the release`. | [`sprint task allocation`](tests/sprintTaskAllocation.test.js#L48), [`sends existing tasks and business goals, and does not ask the model to write a goal`](tests/sprintTaskAllocation.test.js#L49), [`places tasks, copies the business goal, and rolls effort up to the release`](tests/sprintTaskAllocation.test.js#L66) |

<a id="tep-tests-artifacts"></a>

### `tests/artifacts/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`memoryRedis.js`](tests/artifacts/memoryRedis.js) | Tạo `memory redis`. | [`createMemoryRedis`](tests/artifacts/memoryRedis.js#L5) |

<a id="tep-tests-fixtures"></a>

### `tests/fixtures/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`sprintScheduleFixture.js`](tests/fixtures/sprintScheduleFixture.js) | Tạo dữ liệu mẫu `sprint schedule fixture` cho kiểm thử. | [`sprintFixture`](tests/fixtures/sprintScheduleFixture.js#L9), [`envLlmOff`](tests/fixtures/sprintScheduleFixture.js#L157), [`envLlmOn`](tests/fixtures/sprintScheduleFixture.js#L167), [`mockGenerateJson`](tests/fixtures/sprintScheduleFixture.js#L179), [`deepClone`](tests/fixtures/sprintScheduleFixture.js#L5) |
| [`vaiTroRoleFixture.js`](tests/fixtures/vaiTroRoleFixture.js) | Tạo dữ liệu mẫu `vai tro role fixture` cho kiểm thử. | [`buildMonolithicFrPack`](tests/fixtures/vaiTroRoleFixture.js#L49), [`buildGoldenSixFrPack`](tests/fixtures/vaiTroRoleFixture.js#L69), [`planningEnvFromProcess`](tests/fixtures/vaiTroRoleFixture.js#L124) |

<a id="tep-tests-fixtures-candidateconflict"></a>

### `tests/fixtures/candidateConflict/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`signals-status-shared.json`](tests/fixtures/candidateConflict/signals-status-shared.json) | Dữ liệu mẫu cho ca kiểm thử `signals status shared`. | — |

<a id="tep-tests-fixtures-candidateconflict-baseline"></a>

### `tests/fixtures/candidateConflict/baseline/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`after.json`](tests/fixtures/candidateConflict/baseline/after.json) | Dữ liệu mẫu cho ca kiểm thử `after`. | — |
| [`before.json`](tests/fixtures/candidateConflict/baseline/before.json) | Dữ liệu mẫu cho ca kiểm thử `before`. | — |

<a id="tep-tests-fixtures-g4semanticparity"></a>

### `tests/fixtures/g4SemanticParity/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`case-001-attendance.json`](tests/fixtures/g4SemanticParity/case-001-attendance.json) | Dữ liệu mẫu cho ca kiểm thử `case 001 attendance`. | — |
| [`case-002-leave.json`](tests/fixtures/g4SemanticParity/case-002-leave.json) | Dữ liệu mẫu cho ca kiểm thử `case 002 leave`. | — |
| [`case-003-reporting.json`](tests/fixtures/g4SemanticParity/case-003-reporting.json) | Dữ liệu mẫu cho ca kiểm thử `case 003 reporting`. | — |

<a id="tep-tests-lib"></a>

### `tests/lib/`

| Tệp | Chức năng của tệp | Hàm, khai báo hoặc điểm vào |
| --- | --- | --- |
| [`vaiTroCoverageScore.js`](tests/lib/vaiTroCoverageScore.js) | Chấm điểm `coverage`. | [`scoreCoverage`](tests/lib/vaiTroCoverageScore.js#L17), [`scoreFrPack`](tests/lib/vaiTroCoverageScore.js#L34) |
