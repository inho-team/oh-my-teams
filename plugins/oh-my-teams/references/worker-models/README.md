# 작업 유형별 모델 선택

kickoff와 Orca consult에서 새 감독 워커를 시작할 때 소유 세션이 에이전트와 실행 대상을 정한다. 설계·기획에는 Claude를, 수정·검수·확인·조사에는 Codex를 선호한다. Codex를 쓸 수 없거나 별도 관점이 필요하면 Agy를 고려한다. 현재 워크트리와 자식 워크트리에 같은 선호를 적용한다. 요청의 주된 결과를 기준으로 `planning`(계획·설계), `implementation`(구현·수정), `routine`(정형 처리·반복 점검) 중 하나를 선택한다. 유형을 정할 근거가 부족하면 `unclassified`를 사용한다. 역할 프로필과 편집 권한은 기존 배정 절차에서 정한다.

아래 모델은 추천값이다. 소유 세션은 작업에 맞는 다른 모델을 선택할 수 있다. 추론 강도는 `medium`을 기본으로 사용하고, 소유 세션은 난이도와 위험도에 따라 `low`나 `high`로 조정할 수 있다. 사용자가 지정한 에이전트·모델·강도는 우선한다.

배정하기 전에 `~/.agents/omt-models.md`가 있으면 읽는다. 요청에서 사용자가 지정한 값, 이 파일의 해당 업무 줄, 아래 추천값의 순서로 적용한다. 한 줄의 모델과 강도는 그 줄의 에이전트에만 적용한다. 사용자가 다른 에이전트를 지정하면 그 줄을 쓰지 않고 추천값에서 시작한다. 파일의 `review` 줄은 consult의 독립 검토에 사용하며, 해석기에는 `--task routine`과 그 줄의 `--model`·`--effort`를 전달한다. `review` 줄이 없으면 `routine`의 설정을 따른다. 파일은 [omt-setup](../../skills/omt-setup/SKILL.md)으로 만들거나 바꾼다.

| Orca 에이전트 ID | planning | implementation | routine |
|---|---|---|---|
| `codex` | `gpt-6.2-astra` | `gpt-6.2-sol` | `gpt-6.1-terra` |
| `claude` | `claude-opus-5-5` | `claude-sonnet-5-5` | `claude-haiku-5-5` |
| `antigravity` (Agy) | `gemini-4-neon` | `gemini-4-carbon` | `gemini-4-hydrogen` |

1. 사용자 지정과 소유 세션의 선택을 `--model`과 `--effort`로 전달한다. 강도만 지정하면 추천 모델과 조합한다. 적용할 모델이 없으면 모델을 먼저 정한다.
2. 모델을 지정하지 않으면 표의 추천 모델을 사용한다. 대상 맥북의 사용자 지침이 적용되는 미분류 Codex 배정에는 `--local-mac-codex`로 `gpt-6.2-sol`을 추천한다.
3. 강도를 지정하지 않으면 모델 목록에서 `medium` 지원 여부를 확인한다. 지원하면 `--effort medium`을, 지원하지 않으면 `--model`만 전달하여 Orca에서 해당 모델의 기본 강도를 사용한다.
4. 추천 모델이 없거나 목록에서 확인되지 않으면 에이전트의 호스트 기본값을 사용하고 이유를 남긴다. 사용자나 소유 세션이 지정한 값이 지원되지 않거나 목록을 확인할 수 없으면 해석기가 오류를 반환한다. 소유 세션은 이유를 확인해 배정을 다시 판단한다.

## 조회와 실행

실행할 에이전트와 **같은 대상 호스트 및 워크트리**에서 `agent models`를 조회한다. 아래의 `worktree`에는 확인한 전체 선택자를, `plugin`에는 설치 플러그인의 경로를, `spec`에는 원래 요청 또는 역할 컴파일러의 성공 출력 경로를 지정한다. 아래는 로컬 Codex 구현 배정 예제다.

```sh
catalog=$(orca agent models --environment local --worktree "$worktree" --agent codex --json) || catalog=
printf '%s' "$catalog" |
  node "$plugin/references/worker-models/resolve.mjs" --agent codex --task implementation
```

원격 배정에서는 `agent models`의 `--environment`와 `orca orchestration worker-start`의 `--on`에 같은 대상 서버를 지정하고 같은 워크트리 선택자를 사용한다. SSH·WSL 워크트리도 실제 실행 위치가 반영되는 정확한 선택자로 조회한다. 목록 명령이 실패하면 해석기에 빈 입력을 전달하고 위의 자동 기본값 또는 명시값 중단 규칙을 적용한다.

해석기는 Orca 응답 JSON을 표준 입력으로 받아 `source`와 `args`, 확인 가능한 `origin`, 일부 또는 모든 값을 호스트 기본값으로 맡긴 경우 `reason`을 JSON으로 반환한다. 종료 코드 0과 정상 JSON을 확인한 뒤 `args`의 각 원소를 개별 인자로 전달한다. 명시값 오류는 종료 코드 1과 표준 오류로 전달한다. 미분류이면서 모델 후보가 없으면 목록 조회를 생략하고 표준 입력을 `/dev/null`로 연결할 수 있다.

예를 들어 위 해석 결과가 `["--model","gpt-6.2-sol","--effort","medium"]`이면 다음과 같이 실행한다.

```sh
orca orchestration worker-start --environment local --worktree "$worktree" \
  --agent codex --model gpt-6.2-sol --effort medium --spec-file "$spec" --json
```

배정 근거에는 에이전트, 워크트리, 선택 유형, 실제 전달한 모델·강도 인자, 목록 출처 또는 기본값을 택한 이유를 남긴다. 실행 결과의 세션·터미널을 Orca에서 대조한다. 모델 목록은 실행 가능 여부의 사전 근거이며, 실제 시작 결과는 Orca 실행 응답과 세션에서 확인한다.
