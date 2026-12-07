---
name: storyboard
description: 기획서 PDF·이미지를 화면 명세, HTML 상태 보드, 프로토타입, 검수로 이어서 작업할 때 소유 세션이 단계와 확인 지점을 지휘한다.
---

원문: Highstand storyboard-to-screen 0.3.2와 figmatutor2 storyboard-to-screen 0.1.0.
출처: [기준 커밋과 MIT 고지](../../references/storyboard/NOTICE.md).

# storyboard

기획서 경로·범위·모드(전체, 자가 점검 명세까지, 자가 점검 보드까지)를 확인한다. [형식](../../references/storyboard/formats.md)에 따라 원본 SHA-256과 결과 폴더를 기록하고 [확인 지점](../../references/storyboard/checkpoints.md)을 적용한다. 같은 폴더가 있으면 0을 먼저 처리한다. 재개 시 원본 해시, 파일, 고정 SHA와 기존 답을 대조한다.

[역할 배정](../../references/roles/README.md)에 따라 현재 워크트리 ID와 기준 SHA, 담당 경로를 고정하고 역할 명세를 컴파일해 `orca orchestration worker-start --spec-file`로 순서대로 배정한다. 현재 워크트리를 기본으로 하며 별도 전달 브랜치가 필요하면 [kickoff](../kickoff/SKILL.md)를 따른다.

| 단계 | 제작 역할과 추천 에이전트 | 편집 범위 | 독립 확인 |
|---|---|---|---|
| [① 명세](../screen-spec/SKILL.md) | product-planner · Claude planning | spec.md | auditor가 원본 전 페이지·번호·질문을 대조한다. |
| [② 보드](../screen-board/SKILL.md) | ui-designer · Claude planning | design/, board/ | ux-designer가 흐름·4종 상태·실패 복구·디자인 시스템을 확인한다. |
| [③ 프로토타입](../screen-prototype/SKILL.md) | ui-designer · Codex implementation | prototype/ | ④에서 확인한다. |
| [④ 검수](../screen-check/SKILL.md) | qa-engineer · Codex routine 또는 implementation | check/ | auditor가 근거·방법·고정 SHA를 확인한다. |

앞 단계 파일과 제작 커밋이 있어야 다음 단계를 배정한다. 읽기 전용 support는 [consult](../consult/SKILL.md)에 따라 제작 실행과 다른 ID에서 고정 SHA를 읽는다. 원문 회신을 보존하고 수정 커밋을 다시 확인받는다. 독립 실행이 불가능하면 이유를 적는다. 자가 점검 범위를 넘는 단계는 건너뛴다. 선택한 범위의 ② 전에 [OMD](../../references/storyboard/omd.md)를 점검한다. 초기화 레퍼런스는 추천 1순위를 자동 선택해 근거를 진행 파일에만 적는다. 이후 방향 교정은 `omd:remember`를 안내한다. ②·④ 뒤에는 사용자에게 각각 2·3을 반드시 묻는다.

진행 파일과 결정 기록은 소유 세션이 쓴다. 3에서 수정하기로 한 대상은 원 제작 역할에 다시 배정하고, 별도 qa-engineer 실행이 같은 항목을 재측정한다. 질문을 재분류할 때 원래 번호와 꼭 확인 7건 상한을 유지하고 같은 번호의 모든 표시를 갱신한다. [서버 정리](../../references/storyboard/preview-server.md)를 확인한다. 만든 파일 표, 가장 급한 질문 최대 3개, 미확인 범위를 보고한다.
