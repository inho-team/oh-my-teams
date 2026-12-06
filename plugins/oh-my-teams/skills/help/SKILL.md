---
name: help
description: 단순화된 oh my teams 스킬과 Orca 워크트리 소유권의 사용 시점을 안내한다.
---

# oh my teams 도움말

`main`이나 `master`에서는 작업을 배정하고 결과를 검토한다. 구현은 `kickoff`로 별도 브랜치에 배정한다. 이미 배정된 작업은 해당 Orca 워크트리에서 소유 세션이 이어 간다.

| 스킬 | 사용 시점 |
|---|---|
| `kickoff` | 기본 브랜치를 유지하면서 구현을 배정하거나 협업을 시작·재개한다. |
| `consult` | 소유 세션이 advisor, lawyer 또는 auditor 목적의 읽기 전용 서브에이전트를 부를 때 사용한다. |
| `status` | Orca와 Git에서 현재 실행 상태를 확인할 때 사용한다. |
| `close` | 결과를 검증하고 전달하며 자식 워크트리를 회수할 때 사용한다. |
| `disband` | 실패하거나 취소된 작업을 안전하게 중단할 때 사용한다. |
| `fluent-korean` | 한국어 문서와 보고서의 문체를 다듬을 때 사용한다. |

자세한 소유권과 검토 규칙은 [세션 소유권 구조](../../references/architecture.md)에 있다. 2.x의 조직과 kickoff 기록은 자동으로 3.x 실행에 이어 붙이지 않는다.

[작업 흐름](../../references/task-workflow.md)에서 수행 방식과 완료 근거를 확인한다. 읽기 전용 검토는 직접 하거나 필요한 검토만 맡긴다.

설치나 Orca 연결 상태가 의심되면 [환경 진단](../../references/diagnostics.md)에 따라 점검 항목별로 확인한다. 진단은 상태를 관측해 보고하는 절차이며, 수리는 진단 결과를 확인한 뒤 따로 수행한다.
