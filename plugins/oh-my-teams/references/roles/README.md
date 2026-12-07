# 역할 배정

[역할 목록](catalog.json)의 ID로 역할을 선택한다. 각 항목의 호출 조건, 입력, 점검, 결과와 권한 경계를 읽고 요청을 구성한다. advisor, lawyer, auditor, code-reviewer는 support 전용이다. 기존 세 검토 목적은 검토 문서의 `purpose`를 유지한다. 다른 역할은 프로필을 실행 명세에 담으며 기존 통신 양식의 열거값은 그대로 사용한다.

```sh
node "<설치 플러그인>/references/roles/resolve.mjs" --list
node "<설치 플러그인>/references/roles/resolve.mjs" qa-engineer worker "$assignment" "$request" > "$spec"
```

입력은 임시 디렉터리의 배정 JSON과 일반 텍스트 또는 YAML 요청이다. JSON의 `source`와 `target`에는 Orca의 전체 워크트리 ID를, `base`에는 고정한 전체 Git SHA를 넣는다. `paths`는 worker가 소유하는 저장소 상대 경로 배열이다. support는 두 ID가 같으며 배열이 비어 있어야 한다. worker는 현재 워크트리 또는 같은 저장소의 자식 워크트리를 대상으로 하며 구체적인 편집 경로가 필요하다.

실행 전에 소유자가 Orca에서 실행 위치를 확인하고 Git에서 대상 HEAD를 대조한다. 자식 워크트리를 사용하는 경우 부모 관계를 확인한다. 현재 워크트리를 공유할 때는 편집 경로가 겹치지 않도록 배정한다. 컴파일러는 배정 입력을 검증하고 프로필을 포함한 명세를 표준 출력으로 반환한다. 호스트 상태 확인과 쓰기 범위 준수는 실행을 시작하는 소유자와 배정받은 세션의 책임이다. 종료 코드가 0인 경우에만 출력 파일을 Orca의 `orca orchestration worker-start --spec-file`에 그대로 전달한다. 에이전트와 실행 인자는 [작업 유형별 모델 선택](../worker-models/README.md)에 따라 정한다. support는 호스트가 제공하는 읽기 전용 호출에도 같은 명세를 사용할 수 있다.

코드 검토, 게임 레벨 블록아웃, 3D 에셋 검수의 참고 자료는 [Google 코드 리뷰 가이드](https://google.github.io/eng-practices/review/reviewer/), [Epic 레벨 블록아웃 안내](https://dev.epicgames.com/documentation/en-us/unreal-engine/designer-01-project-setup-and-level-blockout-in-unreal-engine), [Tripo Studio](https://www.tripo3d.ai/)에서 확인할 수 있다.
