---
name: omt-help
description: oh my teams의 사용법, 업무 유형과 절차 목록, 이전 버전 명령의 대응 관계를 안내한다.
---

# 도움말

사용자는 기본 브랜치의 코디네이터와 대화한다. 코디네이터는 작은 작업을 직접 처리하고, 나머지는 하위 브랜치의 세션에 배정한다. 사용자가 알고 싶은 항목만 짧게 답하고, 실제 작업 요청이면 `omt-mode`로 진행한다.

| 명령 | 사용 시점 |
|---|---|
| `omt-mode` | 업무를 시작·배정·검토·전달·중단하거나 화면을 만들고 문서를 다듬는다. |
| `omt-setup` | 실행 환경을 점검하거나 업무별 모델을 설정한다. |
| `omt-help` | 사용법을 확인한다. |

`omt-mode`에는 원하는 일을 그대로 말하면 된다. 예를 들어 "로그인 오류를 고쳐 줘", "지금 작업 상태를 보여 줘", "이 PR을 검토해 줘", "기획서로 화면을 만들어 줘"처럼 요청한다.

## 업무 유형

조사, 버그 수정, 기능, 리팩터링, 성능 개선의 플레이북이 있다. 고르는 기준과 필요한 근거는 [업무 유형별 수행 방식](../../references/work-methods/README.md)에 있다.

## 3.x 명령을 사용했다면

이전 명령의 내용은 `omt-mode`의 절차로 옮겼다. 명령 이름을 요청에 그대로 써도 된다. 예를 들어 `kickoff`는 "omt-mode로 kickoff 진행해 줘"라고 요청한다.

| 이전 명령 | 현재 |
|---|---|
| `kickoff`, `consult`, `status`, `close`, `disband` | `omt-mode`의 같은 이름 절차 |
| `storyboard`, `screen-spec`, `screen-board`, `screen-prototype`, `screen-check` | `omt-mode`의 같은 이름 절차 |
| `fluent-korean` | `omt-mode`의 한국어 문체 |
| `help` | `omt-help` |

실행 환경이 의심되면 `omt-setup`으로 점검한다.
