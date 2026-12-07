# storyboard 원본과 MIT 라이선스

두 원본의 라이선스 전문을 함께 보관한다.

| 원본 | 기준 커밋 · 버전 | 옮긴 규칙·파일과 변경 |
|---|---|---|
| [Highstand/storyboard-to-screen](https://github.com/Highstand/storyboard-to-screen) · [MIT](LICENSE-storyboard-to-screen-highstand) | 5a084aed598b80680abc84870897bc8e0be8de06 · 0.3.2 | commands/storyboard-to-screen.md → storyboard, skills/screen-spec → screen-spec, skills/screen-design → screen-board·screen-prototype, skills/design-check → screen-check. 확인 지점·질문·원문 추적을 유지하고 HTML·OMD·Orca 절차로 옮겼다. |
| [figmatutor2/storyboard-to-screen](https://github.com/figmatutor2/storyboard-to-screen) · [MIT](LICENSE-storyboard-to-screen-figmatutor2) | f88144d93347d9e0474e5bafda4b5e065a86cecc · 0.1.0 | storyboard-to-screen/commands/storyboard-to-screen.md와 skills/{storyboard-to-screen-spec,screen-design,prototype-spec-review} → 신규 스킬 및 공통 참조. export-css-vars.js의 변수 규칙과 measure.js의 측정 항목을 tokens-css.mjs 및 page-audit.js에 반영했다. |

보드, CSS, 검수는 Figma 대신 HTML 문서와 DESIGN.md를 사용한다. 미정 동작은 빗금으로 표시한다. ONDAY 평가용 PDF는 패키지에 포함하지 않는다.
