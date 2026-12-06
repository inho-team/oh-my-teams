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
