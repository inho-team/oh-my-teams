# 티켓 저장소

같은 호스트에서 한 Git 저장소의 워크트리들은 티켓, 댓글과 연관 파일 기록을 공유한다. CLI는 실행 디렉터리에서 `git rev-parse --path-format=absolute --git-common-dir`로 공용 디렉터리를 찾고 그 아래 `.omt/teams.sqlite`를 연다. 처음 등록하거나 조회할 때 DB를 만들며, 도움말은 Git 저장소 밖에서도 볼 수 있다.

티켓 기능에는 Git과 Node.js 22.13 이상이 필요하다. 설치된 OMT 플러그인에 포함된 `bin/tickets.mjs`를 사용한다. 워크트리 안에서 아래 명령을 실행한다. `OMT_PLUGIN_DIR`에는 설치된 OMT 플러그인의 절대 경로를 지정한다.

```sh
node "$OMT_PLUGIN_DIR/bin/tickets.mjs" --help
node "$OMT_PLUGIN_DIR/bin/tickets.mjs" create "로그 확인" "김진성" "session-a"
node "$OMT_PLUGIN_DIR/bin/tickets.mjs" comment 1 "로그를 확인했습니다." "김진성" "session-a"
node "$OMT_PLUGIN_DIR/bin/tickets.mjs" attach ticket 1 "/tmp/build.log" "김진성" "session-a"
node "$OMT_PLUGIN_DIR/bin/tickets.mjs" attach comment 1 README.md "김진성" "session-a" "$(git rev-parse HEAD)"
node "$OMT_PLUGIN_DIR/bin/tickets.mjs" list
node "$OMT_PLUGIN_DIR/bin/tickets.mjs" show 1
```

등록 명령은 생성된 레코드를 JSON으로 출력한다. 티켓 번호와 댓글 ID는 DB가 각각 부여한다. 위 예제의 `1`은 실제 등록 결과의 `id`로 바꾼다. `list`는 티켓 목록을 출력하며 `show`는 해당 티켓과 댓글, 양쪽에 연결된 파일 기록을 함께 출력한다. 등록할 때 전달한 작성자와 세션 ID를 기록하고, 작성 시각은 CLI가 UTC로 저장한다.

연관 파일은 티켓이나 댓글 한 곳에 속한다. SHA를 전달할 때는 전체 커밋 SHA와 저장소 루트 기준 경로를 사용한다. CLI는 경로와 SHA를 참조로 저장하고 파일 내용이나 Git 객체는 읽거나 복사하지 않는다.
