# #639 implementation notes (tests pushed first)
- new install/ffmpeg.ts (node std only), used by setup.ts and tools/render/src/video.ts. Key `${platform}-${arch}`; win32-arm64 -> win32-x64. setup: take real arch from detectTarget (Rosetta).
- Build={version,url,sha256,pack:"gz"|"zip"}; cache <home>/ffmpeg/<version>/ffmpeg(.exe); tmp file + rename. zip: parse with zlib (no unzip/tar). download timeout (AbortSignal).
- video home: realpath of package root; if <home>/versions/<v> with .complete -> <home>, else stage.hishoHome(env).
- Machine adds arch, home, download, speak(text,voice,file,proxy), ffmpegBuilds?. setup Deps adds ffmpegBuilds?. Run ffmpeg after install succeeds; failure => warn.
- uninstall.cjs deleteCopies removes <home>/ffmpeg.
- bun add node-edge-tts@1.2.12 exact; check SSML escaping of text in the library, and error/timeout behaviour.
- sha256 for eugeneware assets: /tmp/atomaton-workspace/ffres/gh.json ; martin: URL + .sha256
- docs: usage.md:65, customize.md:75, dev/design.md:59, explainer-video SKILL.md/NOTICE.md
- PR body must then drop the "Tests only" line, include real run on linux + manual steps for Win/mac/musl.
