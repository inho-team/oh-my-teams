# 작업 유형별 모델 선택

kickoff에서 새 감독 워커를 시작할 때 Orca 에이전트와 실행 대상을 먼저 확정한다. 요청의 주된 결과를 기준으로 `planning`(계획·설계), `implementation`(구현·수정), `routine`(정형 처리·반복 점검) 중 하나를 선택한다. 유형을 정할 근거가 부족하면 `unclassified`를 사용한다. 역할 프로필과 편집 권한은 기존 배정 절차에서 정한다.

| Orca 에이전트 ID | planning | implementation | routine |
|---|---|---|---|
| `codex` | `gpt-6.2-astra` / `medium` | `gpt-6.2-sol` / `high` | `gpt-6.1-terra` / `medium` |
| `claude` | `claude-opus-5-5` / `medium` | `claude-sonnet-5-5` / `high` | `claude-haiku-5-5` / `medium` |
| `antigravity` (Agy) | `gemini-4-neon` / `medium` | `gemini-4-carbon` / `high` | `gemini-4-hydrogen` / `medium` |

1. 사용자가 모델과 강도를 모두 지정하면 해당 조합을 확인한다. 모델만 지정하면 `--model`만 전달하여 Orca가 그 모델의 기본 강도를 사용하게 한다. 강도만 지정하면 작업 유형의 모델과 조합한다. 적용할 모델이 없으면 모델 지정을 요청한다.
2. 사용자 지정값이 없으면 표의 조합을 확인한다. 대상 맥북의 사용자 지침이 적용되는 미분류 Codex 배정에는 `--local-mac-codex`를 지정해 `gpt-6.2-sol`과 `low`를 확인한다.
3. 적용할 조합이 없거나 자동 조합을 목록에서 확인할 수 없으면 두 플래그를 생략하여 선택한 에이전트의 호스트 기본값을 사용한다. 자동 조합을 확인할 수 없었던 이유를 소유자에게 알린다. 명시한 값이 지원되지 않거나 목록을 확인할 수 없으면 실행을 중단하고 이유를 알린다.

## 조회와 실행

실행할 에이전트와 **같은 대상 호스트 및 워크트리**에서 `agent models`를 조회한다. 아래의 `worktree`에는 확인한 전체 선택자를, `plugin`에는 설치 플러그인의 경로를, `spec`에는 원래 요청 또는 역할 컴파일러의 성공 출력 경로를 지정한다. 아래는 로컬 Codex 구현 배정 예제다.

```sh
catalog=$(orca agent models --environment local --worktree "$worktree" --agent codex --json) || catalog=
printf '%s' "$catalog" |
  node "$plugin/references/worker-models/resolve.mjs" --agent codex --task implementation
```

원격 배정에서는 `agent models`의 `--environment`와 `orca orchestration worker-start`의 `--on`에 같은 대상 서버를 지정하고 같은 워크트리 선택자를 사용한다. SSH·WSL 워크트리도 실제 실행 위치가 반영되는 정확한 선택자로 조회한다. 목록 명령이 실패하면 해석기에 빈 입력을 전달하고 위의 자동 기본값 또는 명시값 중단 규칙을 적용한다.

해석기는 Orca 응답 JSON을 표준 입력으로 받아 `source`와 `args`, 확인 가능한 `origin`, 기본값을 사용한 경우 `reason`을 JSON으로 반환한다. 종료 코드 0과 정상 JSON을 확인한 뒤 `args`의 각 원소를 개별 인자로 전달한다. 명시값 오류는 종료 코드 1과 표준 오류로 전달한다. 미분류이면서 모델 후보가 없으면 목록 조회를 생략하고 표준 입력을 `/dev/null`로 연결할 수 있다.

예를 들어 위 해석 결과가 `["--model","gpt-6.2-sol","--effort","high"]`이면 다음과 같이 실행한다.

```sh
orca orchestration worker-start --environment local --worktree "$worktree" \
  --agent codex --model gpt-6.2-sol --effort high --spec-file "$spec" --json
```

배정 근거에는 에이전트, 워크트리, 선택 유형, 실제 전달한 모델·강도 인자, 목록 출처 또는 기본값을 택한 이유를 남긴다. 실행 결과의 세션·터미널을 Orca에서 대조한다. 모델 목록은 실행 가능 여부의 사전 근거이며, 실제 시작 결과는 Orca 실행 응답과 세션에서 확인한다.
