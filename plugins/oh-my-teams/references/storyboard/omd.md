# OMD와 DESIGN.md

② 전에 `omd --version`, `omd doctor`와 실행할 에이전트 채널의 스킬 가용성을 확인한다. OMD가 없으면 설치 경로를 안내하고 보드 전에 멈춘다. 사용자 설정을 쓰거나 설치를 대신 실행하지 않는다.

- DESIGN.md와 `.omd/system/{manifest,graph}.json`이 있고 `omd design-md validate DESIGN.md`가 통과하면 graph 모드를 쓴다.
- DESIGN.md만 있으면 독립 문서 모드를 쓴다. 결박이 무효면 소유 세션이 0-D에서 사용할 디자인 시스템을 확인한다. 독립 문서 사용을 확정하면 오류를 notes에 남긴다.
- DESIGN.md가 없으면 0-D에서 결정한다. 소유 세션은 `omd:init`의 카탈로그 질의 도구가 출력한 JSON을 `node <번들>/select-reference.mjs`의 표준 입력으로 넘긴다. 1순위를 자동으로 선택하고 ID·근거·품질은 `progress.md`에만 적는다. 방향을 교정하려면 나중에 `omd:remember`를 사용할 수 있다고 안내한다.
- 레퍼런스는 inspired 방식의 참고 자료다. 후보가 없으면 맥락과 카탈로그 오류를 확인하고 품질에 제약이 있으면 `omd:init`의 재검증 절차를 따른다. 자동 선택과 정확한 DESIGN.md 초안 승인은 별도다. 설정 파일을 쓰는 shim 단계는 생략한다.

`node <번들>/tokens-css.mjs <프로젝트 루트> <결과 폴더>/design graph` 또는 마지막 인자 `standalone`을 쓴다. graph 모드의 검증은 실행 전에 한다. 독립 문서 모드에는 foundations·typography-assets에서 눈으로 확인한 `design/tokens.source.json`을 마련한다.

```json
{
  "tokens": {
    "color/text": { "$value": "#1d2430", "line": 21 },
    "font/body": { "$value": "system-ui", "line": 28 }
  }
}
```

객체 값은 필드별로 펼친다. `{color/text}` 같은 참조는 CSS var로 유지한다. support가 독립 문서의 줄·값을 원본과 대조한다. migrate의 후보 graph를 권위 원본으로 쓰지 않는다. 생성된 CSS를 직접 수정하지 않는다. 검수는 머리의 DESIGN.md 및 사용한 graph 또는 독립 토큰 파일의 SHA-256을 대조하며, 차이는 고칠 것으로 분류한다.

명세 요소를 components-states에 매핑한다. 빈 매핑이나 필요한 토큰이 없다면 그리기 전에 1-S로 올린다. 추가 승인 시 소유 세션이 `omd:remember` → `omd:learn`을 수행하며 사용자가 OMD 승인을 직접 한다. 반영 후 토큰을 다시 만든다. 비워 두기로 했으면 보드 메모·프로토타입 빗금과 보류 표에 기록하며 명세에 새 질문을 만들지 않는다. 대체 승인 시 지정한 컴포넌트와 근거를 notes에 남긴다.

②·③은 `omd:apply`로 토큰·컴포넌트 규칙을 적용한다. support와 검수는 `omd:designer-review`, 필요 시 `omd:slop-audit`, `omd:feel`, `hangul` 감사 기준을 사용한다. support는 보고를 회신으로 전달한다. 원문 카피를 유지하며 오탈자 의심은 질문으로 보내고 한국어 타이포그래피만 적용한다.

검수에서 `omd check render <HTML> --json`, `omd check contrast <HTML> --json`을 두 HTML에 각각 실행한다. OMD 2.0.6의 출력은 파일별 결과 배열이다. 원시 출력과 종료 상태를 남긴다. 실행할 수 없는 검사는 미확인 범위에 적는다. 브라우저 CSSOM은 길이의 0을 `0px`로 정규화하므로 측정 모듈은 0을 픽셀 위반에서 제외한다. 선언된 변수의 집합은 스코프와 조건별 적용까지 증명하지 않으므로 실제 상태의 계산값과 함께 확인한다.
