# 역할 배정 컴파일러 QA

검사 시작 전에 깨끗한 `feat/omt-role-qa` 워크트리의 HEAD가 배정 기준인 `2afa052a298d907e7f249760b555439d665e3e6f`와 일치함을 확인했다. macOS arm64, Node v26.13.1, npm 11.20.0에서 실행했다.

- `npm ci`는 종료 코드 0으로 완료되었으며 패키지 53개를 설치했다.
- `npm run format`, `npm run sync`, `npm run lint`는 종료 코드 0으로 완료되었다. `npm test`는 260개 테스트를 모두 통과했다.
- `node --test tests/package-contract.test.mjs`는 9개 테스트를 모두 통과했다. 실패와 건너뛴 테스트는 각각 0개였다.
- 임시 디렉터리에 복사한 설치본에서 `qa-engineer worker`는 종료 코드 0을 반환했다. 표준 출력에 역할, 고정 SHA, 소유 경로, 프로필, 편집 권한과 요청 본문이 포함되었으며 표준 오류는 비어 있었다.
- 같은 배정으로 `advisor`, `lawyer`, `auditor`, `code-reviewer`를 각각 `worker` 모드로 실행했다. 모두 종료 코드 1을 반환했고, 표준 출력은 비었으며 표준 오류에는 `OMT role assignment: Role does not allow this mode`가 표시되었다.

## 재현 절차

기준 SHA를 체크아웃한 저장소 루트에서 실행한다.

```sh
qa_tmp=$(mktemp -d)
cp -R plugins/oh-my-teams "$qa_tmp/plugin"
printf '%s\n' '{"source":"qa::/tmp/feature","target":"qa::/tmp/feature-qa","base":"2afa052a298d907e7f249760b555439d665e3e6f","paths":["evals/omt-role-delegation-qa.md"]}' > "$qa_tmp/assignment.json"
printf '%s\n' 'Record the independent smoke test.' > "$qa_tmp/request.txt"
cd "$qa_tmp"
for qa_role in qa-engineer advisor lawyer auditor code-reviewer; do
  node plugin/references/roles/resolve.mjs "$qa_role" worker assignment.json request.txt > "$qa_role.out" 2> "$qa_role.err"
  printf '%s: exit=%s\n' "$qa_role" "$?"
  cat "$qa_role.out" "$qa_role.err"
done
```

스모크 테스트는 가상 워크트리 ID로 컴파일러의 입력 검증과 명세 출력을 확인했다. 실제 Orca 워커 실행, 워크트리의 자식 관계와 쓰기 권한 강제, Jenkins의 Linux·macOS 검사는 이 보고서의 검증 범위에 포함되지 않는다.

## 기능 소유 세션의 Orca 관측

기능 소유 세션 `c0d4926a-c0a3-425b-968b-6d48a569aba2`에 Run `run_14409563b2c3`을 바인딩했다. 해당 세션에서 설치 복사본의 컴파일러를 실행하고 출력 명세 전체를 Orca에 전달했다. 두 실행은 Codex GPT-6.2 Sol Low를 사용했다.

| 역할과 모드 | Task | Dispatch | 기능 세션에 도착한 메시지 |
| --- | --- | --- | --- |
| `qa-engineer worker` | `task_6c39d703e19c` | `ctx_f15268511481` | `msg_0d21155cee56` |
| `auditor support` | `task_3b4f55f3d77a` | `ctx_0509017ec106` | `msg_6d5c5c41cf3d` |

두 `worker_done`이 각각 기능 채팅을 깨웠으며 Run 받은편지함의 읽음 기록과 일치했다. Orca 생성 영수증에서 `omt-role-qa` 인스턴스 `ad45365d-26e2-43d1-982f-23ffdc1bdac2`가 `omt-role-delegation` 인스턴스 `0557a5ab-d974-4c4f-a2c7-ce30428b12dd`의 자식이고 기준 SHA가 일치함을 확인했다. QA 커밋 `d8a68a614db9c6b0732eaa4b6342808c63376230`은 배정된 보고서 한 파일만 수정했으며 기능 브랜치에 통합했다. 감사 워커는 기능 워크트리에서 같은 SHA를 읽고 변경 없이 회신했다. 쓰기 범위는 배정 규칙으로 검증했으며 호스트의 파일시스템 격리를 검증한 결과는 없다.
