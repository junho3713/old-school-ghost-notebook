# 구교사 괴담 수첩

- Node.js 22 이상으로 작업합니다. 게임 실행과 테스트에 npm 패키지 설치는 필요 없습니다.
- 첫 실행 때 `node build.cjs`와 `node server.cjs`를 차례로 실행합니다. Codex가 브라우저에서 확인할 때는 `http://localhost:3000/?muted=1`을 열어 효과음과 배경음을 끈 채 테스트합니다.
- `index.html`은 `node build.cjs`로 생성됩니다. 화면은 `page.html`, `style.css`, `client.js`에서 수정합니다.
- 서버는 최초 요청 시 `web-build.cjs`로 웹 파일을 만들어 보관합니다. 소스가 바뀌면 서버를 다시 시작합니다. 공개판은 `node build.cjs --pages`로 `web-pages/`에 생성합니다. 모델, 코드, 오디오가 분리되어 있어 `index.html`만 올리면 실행되지 않습니다. README의 배포 절차를 따릅니다.
- 협동 판정과 이동은 `server.cjs`, `rules.js`, `world.js`를 확인합니다. 밤별 단서는 `mystery.js`, 3D 연출은 `render.js`와 `mystery-art.js`에 있습니다.
- Blender 원본을 수정했다면 README의 내보내기 명령으로 `school-props.js`도 갱신합니다.
- 패치 뒤 `node build.cjs`와 변경에 맞는 `test/` 검사를 실행합니다. `node --test`는 협동 HTTP 플레이까지 포함합니다. 빠른 확인은 `node --test test/verify-investigation.cjs test/verify-rules.cjs test/verify-quiet-preview.cjs`로 실행합니다.
