# oh my teams

Claude Code와 Codex에서 사용하는 Orca 중심 팀 작업 스킬이다. **워크트리마다 소유 세션 하나**가 목표, 편집, 검증과 전달을 책임진다. advisor·lawyer·auditor는 필요할 때 소유 세션이 호출하는 읽기 전용 전문 서브에이전트다. OMT는 별도의 이사·PM·Worker 조직이나 실행 등록부를 운영하지 않는다.

## 사용

| 스킬 | 동작 |
|---|---|
| `omt-mode` | 업무를 시작·배정·검토·전달·중단한다. 기획서로 화면을 만들거나 한국어 문서를 다듬을 때도 사용한다. |
| `omt-setup` | 실행 환경을 점검하고 업무별 에이전트·모델·추론 강도를 설정한다. |
| `omt-help` | 사용법과 절차 목록, 이전 명령과의 대응을 안내한다. |

`omt-mode`는 요청에 맞는 [절차](plugins/oh-my-teams/references/procedures/)와 [업무 유형 플레이북](plugins/oh-my-teams/references/work-methods/README.md)만 골라 읽는다.

작업은 세 단계로 나눈다. 단계의 조건과 회신 경로는 [코디네이터와 브랜치 단계](plugins/oh-my-teams/references/architecture.md#코디네이터와-브랜치-단계)에 있다.

| 단계 | 맡는 일 |
|---|---|
| 코디네이터 | `main`이나 `master`에 머물며 사용자와 대화하고, 작업을 배정하고, 결과를 통합한다. 작은 작업은 직접 처리한다. 다른 브랜치를 체크아웃하지 않는다. |
| 1차 브랜치 | 기능 구현이나 수정 하나를 자식 워크트리에서 맡는다. |
| 2차 브랜치 | 1차 작업이 클 때 그 일부를 맡고 1차 브랜치로 통합한다. |

검수·확인·조사에는 현재 워크트리를 사용한다. 현재 워크트리의 워커도 배정받은 파일을 수정할 수 있으며, 소유 세션은 편집 범위가 겹치지 않도록 조정한다.

설계·기획에는 Claude를, 수정·검수·확인·조사에는 Codex를 선호한다. Codex를 쓸 수 없거나 별도 관점이 필요하면 Antigravity(Agy)를 고려한다. 소유 세션은 작업마다 에이전트와 모델을 선택하며, 추론 강도는 Medium을 기본으로 난이도와 위험도에 따라 조정한다. 사용자 지정값이 우선한다. Codex, Claude, Antigravity(Agy)의 조합과 대상 Orca 목록 조회, 실행 인자, 배정 근거 작성 방법은 [작업 유형별 모델 선택](plugins/oh-my-teams/references/worker-models/README.md)을 따른다.

작업 소유권, 독립 검토와 회수 기준은 플러그인에 포함된 [세션 소유권 구조](plugins/oh-my-teams/references/architecture.md)에 정리했다. PR/MR 생성 요청만으로 병합 권한을 추정하지 않으며, 결과 전달과 워크트리 정리 상태도 각각 보고한다. Orca 명령은 설치된 버전의 `orca-cli` 가이드를 확인한 뒤 실행한다.

작업 요청, 검토 요청·결과, 상태 보고, 완료 보고와 중단·인계 보고의 여섯 문서는 [YAML 문서 규칙](plugins/oh-my-teams/references/documents/protocol.yaml)을 따른다. 설치 패키지에는 JSON Schema와 YAML 예제를 포함한다. 코드는 검증한 JSON 호환 객체를 처리하며 사용자에게 보여주는 문서는 같은 데이터에서 HTML로 생성한다. 호스트의 `SKILL.md` 진입점과 도구 인자 형식은 유지한다.

3.3.0에서는 [작업 흐름](plugins/oh-my-teams/references/task-workflow.md)에 따라 사용자 요청에서 기준·검사·전달 범위를 구성하고 필요한 검토만 선택한다. 새 작업 요청의 `verification`으로 필수 CI·독립 검토·전달 증거를 정하며, 완료 보고에서는 검사·검토·전달을 최종 소스 커밋에 연결한다. 기존 문서도 계속 읽을 수 있다. 실제 증거와 권한은 소유 세션이 Orca·Git·CI에서 확인한다.

3.4.0에서는 외부 오케스트레이션 도구의 점검 절차 중 OMT 경계에 맞는 것만 지침으로 옮겼다. [환경 진단](plugins/oh-my-teams/references/diagnostics.md)은 고정 점검 ID와 `pass`·`warn`·`fail`·`unknown` 판정으로 Orca·Git·CI 관측을 보고하며 진단과 수리를 분리한다. [작업 흐름](plugins/oh-my-teams/references/task-workflow.md#목표를-다시-대조한다)에는 위임·통합·재개·범위 변경·완료 직전의 목표 재대조를 추가했다. `consult`에는 검토 심각도 기준, 검토 분할과 auditor의 정직성 점검 항목을 추가했다. 런타임, 훅, 모델 라우터와 상태 저장소는 추가하지 않았다.

3.5.0에서는 문서 종류별 [작성 카드](plugins/oh-my-teams/references/documents/cards/)를 설치 패키지에 추가했다. 카드는 JSON Schema와 YAML 문서 규칙에서 생성한 파생 자료이며, 문서 하나를 작성할 때 필요한 필드와 규칙만 담는다. 스키마와 문서 규칙이 계속 정본이고 문서 형식은 바뀌지 않았다. 이 버전의 스킬은 아직 카드를 링크하지 않는다.

3.10.0에서는 작업 유형별 에이전트와 모델을 추천값으로 정리하고, 현재 워크트리에서도 편집 범위를 지정해 워커를 실행할 수 있게 했다.

3.12.0에서는 문서를 작성하는 다섯 스킬이 스키마와 문서 규칙 전체 대신 해당 종류의 작성 카드와 공통 규칙 카드를 링크한다. 문서 형식과 검증 규칙은 바뀌지 않았으며, 병합 전 개발 버전 3.6.0에서 수행한 변경 전후의 호스트 관측은 [읽기 관측](evals/READING_OBSERVATION.md)에 기록했다.

3.13.0에서는 기본 브랜치의 세션을 코디네이터로 정하고, 작업 규모에 따라 1차와 2차 브랜치로 나누는 기준과 회신 경로를 추가했다.

3.14.0에서는 코디네이터가 받은 사용자 승인을 원문으로 전달하고, 하위 세션이 이를 인용하거나 거절하는 [기준](plugins/oh-my-teams/references/approval-relay.md)을 추가했다.

3.15.0에서는 조사·버그 수정·기능·리팩터링·성능 개선의 [유형별 플레이북과 엔지니어링 판단 원칙](plugins/oh-my-teams/references/work-methods/README.md)을 추가하고, 독립 검토가 필요한 변경과 지적을 증명하는 기준을 정했다. 플레이북과 원칙은 MIT 라이선스인 [pstack](https://github.com/cursor/plugins/tree/main/pstack)을 번역하고 줄인 것이다.

4.0.0은 비호환 변경이다. 스킬 12개를 `omt-mode`, `omt-setup`, `omt-help` 세 개로 줄였다. `help`는 `omt-help`가 대신하고, 나머지 스킬의 내용은 내부 절차로 옮겨 `omt-mode`가 불러온다. `/kickoff`나 `/storyboard`처럼 이전 이름으로 직접 호출할 수 없으므로, `omt-mode`에 원하는 일이나 이전 이름을 말한다. 대응표는 [omt-help](plugins/oh-my-teams/skills/omt-help/SKILL.md)에 있다.

4.0.1에서는 스킬 이름을 말하지 않은 업무 요청에서도 호스트가 `omt-mode`를 선택하도록 설명문을 고쳤다. 단순한 사실 질문과 한 단어 수정은 대상이 아니라고 함께 적었다.

## 설치

이 저장소를 로컬 마켓플레이스로 추가하고 플러그인을 설치한다. Claude Code 또는 Codex 중 사용하는 호스트에 해당하는 명령만 실행한다.

```sh
claude plugin marketplace add /absolute/path/to/oh-my-teams
claude plugin install oh-my-teams@oh-my-teams
```

```sh
codex plugin marketplace add /absolute/path/to/oh-my-teams
codex plugin add oh-my-teams@oh-my-teams
```

Orca와 Git을 사용할 수 있어야 한다. 플러그인은 `omt-setup`이 사용자의 허가를 받아 저장하는 `~/.agents/omt-models.md` 외에 사용자 설정 파일을 직접 쓰지 않으며 모델 라우터나 OpenCodex 설치 없이 동작한다. 설치한 플러그인에서 Node.js 22.13 이상이 필요한 기능은 [티켓 CLI](plugins/oh-my-teams/references/tickets.md)다. 설치한 스킬은 새 에이전트 대화에서 사용한다.

## 2.x에서 변경된 점

3.0.0은 의도적인 비호환 변경이다. 기존 `form`, `adjust`, `director`, `pm`, `worker`, `auditor` 역할 스킬과 `teams-org.mjs` CLI를 제거했다. 새 실행은 `.omt` 조직·kickoff·workflow 기록을 읽거나 자동 변환하지 않는다. 과거 기록은 지우지 않으며, 진행 중인 2.x kickoff는 2.x 플러그인으로 종료해야 한다. 이전 구현과 문서는 Git 커밋 `bfd1e8b`에서 확인할 수 있다.

## 개발

```sh
npm ci
npm run format
npm run sync
npm run verify
```

`npm run verify`는 로컬과 GitHub Actions의 Linux·macOS·Windows 검사에서 공통으로 사용하는 진입점이며 린트와 테스트를 실행한다. `npm run quality`는 활성 소스·스킬과 설치 문서, 저장소 README·AGENTS·`docs/`·`evals/`의 링크와 앵커를 검사한다. 진입점과 절차마다 해당 문서와 직접 링크한 파일의 문자 수가 정해진 상한을 넘지 않는지도 확인한다. 설치 문서의 모든 로컬 링크는 플러그인 안에서 해결돼야 한다. `npm test`는 플러그인 폴더만 복사한 설치 구조도 확인한다. `npm run sync`는 `package.json`의 버전을 마켓플레이스와 플러그인 매니페스트에 반영한다. `npm run cards`는 스키마와 문서 규칙에서 작성 카드를 다시 생성한다.

개발 모듈의 책임과 공통 함수 사용법은 [개발 도구와 공통 예제](docs/DEVELOPMENT.md)에 정리했다. 실행 가능한 예제도 `npm test`에서 함께 검사한다.

AI가 이 저장소를 수정할 때에는 [AI 작업 안내](docs/AI_GUIDE.md)에서 읽기 순서, 요청별 수정 위치와 관련 테스트를 찾는다. 현재 구조와 공개 계약, 검증 한계·재현 결과·개선 우선순위는 [프로젝트 분석과 개선 계획](docs/PROJECT_ANALYSIS.md)에 정리했다. 전체 문서와 과거 기록은 [개발 문서 안내](docs/README.md)에서 구분해 찾을 수 있다.

저장소의 문서 변환 도구는 `npm ci` 후 사용할 수 있다. 이 명령은 설치 플러그인의 필수 실행 의존성이 아니다. 출력 경로를 생략하면 표준 출력으로 내보내며, 경로를 지정하면 기존 파일을 덮어쓰지 않는다.

```sh
npm run documents -- check plugins/oh-my-teams/references/documents/status-report.example.yaml
npm run documents -- json plugins/oh-my-teams/references/documents/status-report.example.yaml
npm run documents -- html plugins/oh-my-teams/references/documents/status-report.example.yaml /new/path/status.html
```

검토 결과에는 `--request /path/request.yaml`을 붙여 요청 식별자, 검토 목적과 대상 커밋도 대조할 수 있다. 완료·중단 보고에는 `--task /path/task.yaml`을 붙여 원래 작업과 연결하고, 완료 보고의 수용 기준·필수 검사·전달·정리 조건도 대조한다. 구조 검사만으로 실제 근거의 진위나 실행 성공이 입증되지는 않는다. 자세한 처리 범위는 [개발 도구 안내](docs/DEVELOPMENT.md#내부-문서의-변환과-표시)에 정리했다.

## 라이선스

MIT 라이선스를 따른다. 자세한 내용은 [LICENSE](LICENSE)에 있다.
