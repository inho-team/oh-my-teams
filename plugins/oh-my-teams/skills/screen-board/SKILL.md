---
name: screen-board
description: 화면 명세와 OMD DESIGN.md를 기준으로 빌드 없이 열리는 HTML 상태 보드를 만든다.
---

원문: Highstand storyboard-to-screen 0.3.2와 figmatutor2 storyboard-to-screen 0.1.0.
출처: [기준 커밋과 MIT 고지](../../references/storyboard/NOTICE.md).

# screen-board

[보드 형식](../../references/storyboard/formats.md#보드)과 [OMD 분기](../../references/storyboard/omd.md)를 읽는다. 명세의 꼭 확인 절이나 선행 답이 없으면 소유 세션에 확인한다. 답이 기록되어 있으면 다시 묻지 않는다. 기준 크기와 명세 요소 → DESIGN.md 컴포넌트 매핑을 확인하고, 빈 매핑이나 토큰 부족은 그리기 전에 올린다. 단독 실행에서는 본인이 소유 세션일 때만 사용자에게 묻는다.

[변환기](../../references/storyboard/tokens-css.mjs)로 토큰을 만들고, shared `design/components.css`와 `board/index.html`을 작성한다. `<meta charset="utf-8">`를 넣고 토큰과 컴포넌트 CSS를 불러온다. [레이아웃 함정](../../references/storyboard/prototype-rules.md#레이아웃)을 대조한다. 공통 행 다음에 화면당 한 행을 두고 기본·빈·에러·로딩·정의된 팝업/토스트·메모를 순서대로 표시한다. 고정 기기 크기를 쓰고 열마다 화면·상태 이름을 표시한다. 공통 팝업 본체는 한 번 만들고 호출 상태를 해당 행에서 가리킨다.

미정의는 메모 카드, 해당 없음은 좁은 칸으로 표시한다. 메모에는 질문 그룹·번호·한 줄·페이지와 받은 기획 답을 기록한다. 미해결 카드에만 `data-pending`을 써서 집합을 대조할 수 있게 한다. 프레임에 `data-screen`, `data-state`, 요소에 `data-spec`을 넣는다. 제품 스타일에 토큰을 적용하고 원문 문구의 `⏎`만 `<br>`로 바꾼다.

`board/notes.md`에 토큰·치수·팝업·결정 근거를 넘긴다. 상태 누락, 표식, 문구 및 CSS 위반을 검사한다. 워커는 design/과 board/만 편집하고 질문은 Orca `ask`로 올린다. 결과 SHA를 보고하되 독립 확인과 확인 지점 2는 소유 세션에 맡긴다.
