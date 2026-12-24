# 오너에게 보이기 전 OMD 프로젝트 검사

`omd design-md prepare-review`가 만든 검토 폴더의 `DESIGN.md`에 `omd design-md validate <파일>`을 실행한다. 출력 상태가 pass여야 한다. OMD 2.0.6은 단어 하나로 된 과업을 인정하지 않을 수 있으므로 `missing-primary-task`이면 근거가 있는 구체적인 과업으로 고친다.

프로젝트 설치 적합성은 별도로 검사한다. 설치된 OMD 패키지의 `scripts/validate-project-design-system.cjs`를 찾은 뒤, OS 임시 디렉터리에 검토용 프로젝트 사본을 구성해 다음 순서로 실행한다.

1. 준비된 `DESIGN.md`를 루트에 복사한다. `candidate-graph.json`은 임시 `.omd/system/graph.json`에, `provenance.json`과 `coverage.json`은 임시 `.omd/system/`에 그대로 복사한다. 검사기가 Core 분기를 조회할 수 있도록 이 사본에만 내용이 `{}`인 `.omd/system/manifest.json`을 둔다. 해시나 승인 영수증을 만들어 넣지 않는다.
2. 근거로 인용한 프로젝트 파일을 같은 상대 경로로 사본에 복사한다. 경로와 앵커는 원본 파일에서 확인한다. 캔디데이트가 제공한 `DESIGN.md` 및 sidecar는 이미 배치된 파일을 쓴다.
3. 사본의 빈 실행 디렉터리에 `design-system-decision.json`을 둔다. 신규 프로젝트에서는 다음 값을 쓴다. 기존 디자인 시스템을 교체하는 경우 `strategy`는 `refresh`다.

   ```json
   { "strategy": "establish", "implementation_owner": "main-agent", "root_design_md_write_allowed": true, "required_system_authority": "core-v2-project-system" }
   ```

4. `node <OMD>/scripts/validate-project-design-system.cjs <사본 루트> <사본 실행 디렉터리>`를 실행하고 실행 디렉터리의 `system/proof.json`을 읽는다. `computed_checks.portable_core_structure`와 그 밖의 권위 결박을 제외한 계산 결과를 확인하고, `provenance-evidence-unresolvable`·`coverage-group-evidence-unresolvable`을 해결한다. 2.0.6의 `anchor-heading-pair-invalid`가 로케일 때문에 발생하면 초안 graph의 projection 로케일을 영문으로 바꾸고 다시 생성한다. 제품 카피의 언어는 유지한다.
5. 이 임시 검사에서는 manifest·서명·결박 관련 진단이 발생한다. 검사 결과가 없는 항목은 미확인으로 적는다. 후보의 내용이나 증거를 수정하면 초안과 검토 요청을 다시 만든다. 승인 제시에는 검토 폴더의 정확한 산출물을 쓰고, 실제 적용은 OMD의 소유자 승인·컴파일·채택 절차로 진행한다.

프로젝트 검사기 버전이 다르거나 제공되지 않으면 지원되는 호출과 새 검사 입력을 확인한다. 이 사본과 검사용 파일은 프로젝트에 설치하지 않는다.
