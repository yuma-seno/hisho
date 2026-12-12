#236 facts gathered (main @ f540695, base branch atomaton/issue-234 @ 61af6b1):
- judgment口: engine/lib/boot/executables.ts findExecutables(env?, platform?) -> Executable[] {id,label,ok,path|message}; ids: claude-code|antigravity|codex. executableLines(list) for display.
- init: engine/lib/boot/init.ts. init() = init(o: InitOptions) does placement; initCommand(argv) parses flags (flags Set for boolean --x, valueOf Set for valued). Existing flags: --port, --workspace, --no-autostart. die() on usage error.
- template layers: layersFor(platform) = ["common", RUNTIME, `${RUNTIME}-<platform>`]; RUNTIME const = "claude-code" (init.ts:46). secretary/agent.md comes from common layer (engine/template/common/secretary/agent.md.tmpl), front-matter: label/purpose/model/effort/tools, no runtime key.
- placement rule: writeNew uses flag "wx" (never overwrites). InitResult {placed, differs, lines}.
- runtime reading: engine/lib/app/agents.ts DEFAULT_RUNTIME="claude-code"; front-matter `runtime:` parsed in readOne; unregistered runtime throws at engine start.
- adapters secretaryDefault unchanged (per constraint).
- tests: engine/test/init.test.ts (27 pass), engine/test/executables.test.ts (PR #240). Full check command in .github/atomaton/config.yaml checks.test: bun test --isolate with --path-ignore-patterns for ws-guard/ws-hold/websocket/fileview/installer — green on baseline. NOTE: plain `bun test --isolate` without those exclusions has 24 pre-existing failures (ws-guard browser tests) — use the config's command.
- Test injection pattern: InitOptions already takes env, platform, files for tests.
