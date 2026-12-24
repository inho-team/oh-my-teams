---
name: screen-prototype
description: 승인된 HTML 상태 보드와 화면 명세로 눌러볼 수 있는 모바일 HTML 프로토타입을 만든다.
---

원문: Highstand storyboard-to-screen 0.3.2와 figmatutor2 storyboard-to-screen 0.1.0.
출처: [기준 커밋과 MIT 고지](../../references/storyboard/NOTICE.md).

# screen-prototype

명세, [넘김 파일](../../references/storyboard/formats.md#프로토타입), 공통 CSS와 확인 지점 2의 진행 답을 읽는다. 승인이 없으면 시작하지 않는다. 단독 실행에서도 소유 세션만 확인을 받는다. 워커는 Orca `ask`를 쓴다.

`prototype/index.html`에 `<meta charset="utf-8">`를 넣고 화면마다 `section`과 해시 경로를 둔다. 모바일 화면 한 개만 보인다. 명세의 입력 → 목적지 표를 따라 구현하고 상태 열기 해시를 별도로 제공한다. 보드의 토큰·컴포넌트를 재사용하고 공통 CSS 수정은 올려 보낸다. 보이는 문구는 원문을 보존하고 `⏎`만 줄바꿈으로 표현한다. 이미지와 예시 데이터는 출처와 제약을 확인한다.

[동작·빗금 규칙](../../references/storyboard/prototype-rules.md)을 적용한다. 미정 동작·예시·지연을 임의로 채우지 않는다. [서버 규칙](../../references/storyboard/preview-server.md)에 따라 화면 이동·뒤로가기·팝업·키보드와 상태 해시를 직접 확인하고 임시 목적지와 막다른 화면을 찾는다. 소유 경로는 prototype/이다. notes에 흐름·빗금·예시 데이터·상태 해시를 남기고 커밋 SHA와 서버 정리 결과를 보고한다.
