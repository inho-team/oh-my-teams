---
name: screen-check
description: 화면 명세, HTML 상태 보드, 프로토타입을 대조하고 토큰·문구·기능을 측정해 검수 보고서를 만든다.
---

원문: Highstand storyboard-to-screen 0.3.2와 figmatutor2 storyboard-to-screen 0.1.0.
출처: [기준 커밋과 MIT 고지](../../references/storyboard/NOTICE.md).

# screen-check

제작 실행과 다른 실행에서 고정 SHA를 읽는다. [보고 형식](../../references/storyboard/formats.md#검수), [OMD](../../references/storyboard/omd.md), [동작 기준](../../references/storyboard/prototype-rules.md), [서버 규칙](../../references/storyboard/preview-server.md)을 읽는다. 보드만 검수한다는 답이 있으면 프로토타입 항목을 건너뛴 근거를 적는다.

1. [측정 모듈](../../references/storyboard/page-audit.js)을 브라우저에서 실행한다. `await document.fonts.ready` 뒤 `auditPage(document, { fontFamilies: [...] })`를 호출하고 입력·출력·상태별 측정값을 `check/measure.json`에 보존한다. 명세와 두 구현의 화면·요소·미해결 번호 집합을 대조하고 상태별 캡처를 같은 크기로 `check/shots/`에 둔다.
2. 숨긴 UI를 제외하고 상태별로 보이는 글자를 원문과 문자 단위로 비교한다. 같은 치수·배치·색·글꼴을 비교하며 `구현값 (기준값)`으로 기록한다. 해시와 OMD 렌더·대비 검사도 확인한다. 접근할 수 없는 스타일시트나 도구 실패는 미확인으로 적는다.
3. 정의된 인터랙션을 눌러 확인하고 막다른 이동, 두 번 누르기, 포커스 이동·복귀·가두기, Esc, 대기 중 뒤로가기, Enter, `naturalWidth > 0`을 검사한다. 미정 자리는 상자와 번호를 확인하고 임시 동작은 고칠 것·중간으로 올린다.
4. 각 항목에 구분·심각도·방법·대상·증거·개선 순서를 적는다. 검수 중 원본·명세·구현·DESIGN.md를 고치지 않는다. 결과와 SHA, 서버 종료, 미확인 범위를 소유 세션에 보고한다. 소유 세션만 확인 지점 3을 처리한다.
