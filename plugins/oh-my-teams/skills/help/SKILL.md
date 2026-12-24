---
name: help
description: 단순화된 oh my teams 스킬과 Orca 워크트리 소유권의 사용 시점을 안내한다.
---

# oh my teams 도움말

사용자는 기본 브랜치의 코디네이터와 대화한다. 코디네이터는 작은 작업을 직접 처리하고, 나머지는 `kickoff`로 1차 브랜치에 배정한다. 1차 작업이 크면 2차 브랜치로 나눈다.

| 스킬 | 사용 시점 |
|---|---|
| `kickoff` | 기본 브랜치를 유지하면서 구현을 배정하거나 협업을 시작·재개한다. |
| `consult` | 소유 세션이 advisor, lawyer 또는 auditor 목적의 읽기 전용 서브에이전트를 부를 때 사용한다. |
| `status` | Orca와 Git에서 현재 실행 상태를 확인할 때 사용한다. |
| `close` | 결과를 검증하고 전달하며 자식 워크트리를 회수할 때 사용한다. |
| `disband` | 실패하거나 취소된 작업을 안전하게 중단할 때 사용한다. |
| `fluent-korean` | 한국어 문서와 보고서의 문체를 다듬을 때 사용한다. |
| `storyboard` | 기획서부터 화면 명세·HTML 보드·프로토타입·검수까지 단계와 확인 지점을 지휘한다. |
| `screen-spec` | 기획서를 읽고 근거와 미정 항목을 포함한 화면 명세를 만든다. |
| `screen-board` | DESIGN.md의 토큰으로 HTML 상태 보드를 만든다. |
| `screen-prototype` | 승인한 보드와 명세를 바탕으로 정적 프로토타입을 만든다. |
| `screen-check` | 명세와 보드, 프로토타입을 측정하고 대조한다. |

소유권과 이전 버전의 기록은 [세션 소유권 구조](../../references/architecture.md)를 참고한다.

[작업 흐름](../../references/task-workflow.md)에서 수행 방식과 완료 근거를, [업무 유형별 수행 방식](../../references/work-methods/README.md)에서 유형별 플레이북을 확인한다.

설치나 Orca 연결 상태가 의심되면 [환경 진단](../../references/diagnostics.md)에 따라 점검 항목별로 확인한다. 진단은 상태를 관측해 보고하는 절차이며, 수리는 진단 결과를 확인한 뒤 따로 수행한다.
