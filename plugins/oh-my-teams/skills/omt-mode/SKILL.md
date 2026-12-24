---
name: omt-mode
description: 개발 업무를 처리하거나 다른 세션에 맡기는 모든 요청에서 작업 전에 먼저 호출한다. 버그를 고치거나 기능을 만들거나 리팩터링·성능 개선·원인 조사를 할 때, 다른 세션·에이전트·워크트리에 작업을 맡기거나 이어받을 때, 진행 상태를 묻거나 코드·PR을 검토·병합·중단할 때, 기획서로 화면을 만들 때, PR 본문·보고서·문서의 한국어를 쓰거나 다듬을 때 해당한다. 계획이나 순서만 묻는 요청에도 사용한다. 단순한 사실 질문이나 한 단어 수정에는 사용하지 않는다.
---

# 업무 처리

oh my teams의 모든 업무를 여기서 시작한다. 아래에서 필요한 문서만 골라 읽는다. 모든 링크를 한꺼번에 읽지 않는다.

## 시작할 때 정한다

1. **역할:** 기본 브랜치의 세션은 코디네이터이며 사용자와 대화한다. 작업을 배정받은 세션은 상위 세션에 묻고 회신한다. 기준은 [세션 소유권 구조](../../references/architecture.md)에 있다.
2. **목표:** 사용자가 얻으려는 결과와 이를 확인할 방법을 정한다. 이미 받은 결정과 허가를 다시 묻지 않는다.
3. **업무 유형:** 조사·버그 수정·기능·리팩터링·성능 개선이면 [선택표](../../references/work-methods/README.md)에서 하나를 골라 해당 플레이북을 따른다.

## 절차를 고른다

| 상황 | 읽을 절차 |
|---|---|
| 구현이나 수정을 시작·배정·재개한다. | [kickoff](../../references/procedures/kickoff.md) |
| 설계 선택지를 비교하거나 독립 검토를 받는다. | [consult](../../references/procedures/consult.md) |
| 세션·워크트리·CI의 상태를 확인한다. | [status](../../references/procedures/status.md) |
| 결과를 검증하고 전달한 뒤 워크트리를 회수한다. | [close](../../references/procedures/close.md) |
| 작업을 중단하거나 실패한 결과를 보존한다. | [disband](../../references/procedures/disband.md) |
| 기획서로 명세·보드·프로토타입·검수까지 진행한다. | [storyboard](../../references/procedures/storyboard.md) |
| 화면 작업의 한 단계만 수행한다. | [명세](../../references/procedures/screen-spec.md), [보드](../../references/procedures/screen-board.md), [프로토타입](../../references/procedures/screen-prototype.md), [검수](../../references/procedures/screen-check.md) |
| 한국어 문서·PR 본문·긴 보고를 작성하거나 다듬는다. | [한국어 문체](../../references/fluent-korean/README.md) |

맞는 절차가 없는 짧은 질문이나 작은 수정은 절차 없이 바로 처리하고 결과를 확인한다.

## 항상 지킨다

- 병합, 외부 전송, 삭제와 범위 변경은 [승인 전달과 인용](../../references/approval-relay.md)에 따라 사용자의 허가를 확인한다.
- 완료는 실제 결과로 확인한다. 실행하지 못한 검사와 확인하지 못한 점을 함께 보고한다.
- 현재 세션이 서 있는 워크트리를 스스로 삭제하지 않는다.
