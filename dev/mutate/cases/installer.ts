// 新しい入れ方（install/setup.ts・update.cjs・install.ps1・install.sh）の変異試験。守る動きを 1 か所ずつ壊して、試験が落ちるかを見る。
//   必須の 4 つ：--to は名前が完全に一致するものだけ／悪い版は入れない／鍵（update.lock）／PATH への書き方。
//   ほか：sha512 の照合・bun install の使い方・依存の確かめ・展開の見回し・置き場所・機械の見分け・bun.lock の読み。
// 表記だけのもの（出力の文言・案内）は壊さない。
//   bun dev/mutate/mutate.ts dev/mutate/cases/installer.ts
import { join, resolve } from "node:path";

const SU = "install/setup.ts";
const UP = "install/update.cjs";
const ST = "install/stage.cjs";
const PS = "install/install.ps1";
const SH = "install/install.sh";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });
const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine", "install", "base", "package.json", "bunfig.toml", "bun.lock"],
  tests: (w: string) => [T(w, "setup.test.ts"), T(w, "update-cmd.test.ts"), T(w, "stage.test.ts"), T(w, "installer.test.ts")],
  killMs: 90000,
  mutations: [
    // 1 --to は名前が完全に一致するものだけ
    m(
      UP,
      "1：--to が前方一致の版（0.2.0-abcd1234）も使う",
      'if (stage.isComplete(nodePath.join(stage.versionsDir(home), p.version), undefined, undefined, sd)) {',
      'const pre = fs.existsSync(stage.versionsDir(home)) ? fs.readdirSync(stage.versionsDir(home)).find((n) => n.startsWith(p.version)) : undefined;\n    if (pre && stage.isComplete(nodePath.join(stage.versionsDir(home), pre), undefined, undefined, sd)) {\n      p.version = pre;',
    ),
    m(UP, "1：ハッシュ付きの名前が手元に無くても落としに行く", 'if (p.version.includes("-")) {', "if (false) {"),
    m(UP, "1：手元にあっても落として入れ直す（完全一致を見ない）", "if (stage.isComplete(nodePath.join(stage.versionsDir(home), p.version), undefined, undefined, sd)) {", "if (false) {"),
    m(UP, "1：向け直しても悪い版の控えから外さない", "stage.removeBadVersion(home, p.version, sd);", "void 0;"),
    m(UP, "1：最新へ上げるときに --only-newer を付けない", 'p.kind === "latest" ? ["--only-newer"] : []', "[]"),
    m(UP, "1：--to の入れ直しにも --only-newer を付ける", 'p.kind === "latest" ? ["--only-newer"] : []', '["--only-newer"]'),
    // 2 悪い版は入れない・新しくなければ入れない
    m(SU, "2：悪い版でも入れる", "if (cur && !release.isNewer(version, cur, bad)) {", "if (false) {"),
    m(SU, "2：同じ版でも入れ直す（<= を < に）", "release.compareVersion(version, cur) <= 0", "release.compareVersion(version, cur) < 0"),
    m(SU, "2：--only-newer を見ない", "if (o.onlyNewer) {\n      const cur", "if (false) {\n      const cur"),
    m(SU, "2：明示で入れても悪い版の控えから外さない", "    if (!o.onlyNewer) {\n      try {\n        stage.removeBadVersion", "    if (false) {\n      try {\n        stage.removeBadVersion"),
    m(SU, "2：向け直す前に悪い版の控えから外す（向け直しに失敗しても外れる）", "    stage.flipCurrent(home, name, c.sd);\n", "    try {\n      stage.removeBadVersion(home, name, c.sd);\n    } catch {}\n    stage.flipCurrent(home, name, c.sd);\n"),
    // 3 鍵
    m(ST, "3：生きた入れ役の鍵があっても止めない", 'if (s.state === "live") throw new Error(', 'if (false) throw new Error('),
    m(ST, "3：鍵を wx で作らない（あっても上書きする）", 'c.fs.writeFileSync(f, String(c.pid), { flag: "wx" });', 'c.fs.writeFileSync(f, String(c.pid), { flag: "w" });'),
    m(ST, "3：外すとき持ち主を見ない（他人の鍵も消す）", 'if (c.fs.readFileSync(f, "utf8").trim() === String(c.pid)) c.fs.rmSync(f, { force: true });', 'c.fs.rmSync(f, { force: true });'),
    m(ST, "3：死んだ pid の鍵を取り直さない", 'if (s.state === "dead") {', "if (false) {"),
    m(UP, "3：--to の手元の向け直しで、鍵を取らない（入れ役が動いていても向け直す）", "unlock = stage.acquireLock(home, sd);", "unlock = () => {};"),
    m(ST, "3：生きた鍵があっても作りかけ（.tmp-*）を消す", 'if (lockState(home, deps).state !== "live") sweep(vdir, names, [".tmp-"], -1);', 'if (true) sweep(vdir, names, [".tmp-"], -1);'),
    // 4 PATH への書き方（install.ps1）
    m(PS, "4：Path を ExpandString でなく String で書く（%変数% が展開されたまま固まる）", "-Type ExpandString", "-Type String"),
    m(PS, "4：既にあっても足す（重ねて足す）", "if (-not $has) {", "if ($true) {"),
    m(PS, "4：先頭でなく末尾に足す", "$new = $bin + ';' + $raw", "$new = $raw + ';' + $bin"),
    m(PS, "4：既にあるかを %変数% を展開せずに比べる", "if ([Environment]::ExpandEnvironmentVariables($e.Trim()).TrimEnd('\\') -ieq $want) { $has = $true }", "if ($e.Trim().TrimEnd('\\') -ieq $want) { $has = $true }"),
    m(PS, "4：元の Path の値を展開して読む（%変数% が書き込まれる）", "'DoNotExpandEnvironmentNames'", "'None'"),
    // sha512
    m(SU, "bun の sha512 が違っても入れる", "if (got !== lock.integrity) throw", "if (false) throw"),
    m(PS, "ps1：bun の sha512 を照合しない", "return ($got -ceq $Want)", "return $true"),
    m(SH, "sh：bun の sha512 を照合しない", '    [ "$hi_got" = "$hi_want" ]\n    return', "    true\n    return"),
    m(SH, "sh：openssl が無い道の sha512 を照合しない", '[ "$hi_got" = "$hi_exp" ]', "true"),
    // 404 の文（呼び出し側で分ける）・tar の失敗・PATH を変えても窓へ知らせない
    m(PS, "ps1：404 の文を hisho.tar.gz 以外（bun など）にも「まだ版が出ていない」にする", "$NotFound = 'not found'", "$NotFound = 'no version has been published yet'"),
    m(SH, "sh：404 の文を hisho.tar.gz 以外（bun など）にも「まだ版が出ていない」にする", '"${3:-not found} ($1)"', '"${3:-no version has been published yet} ($1)"'),
    m(PS, "ps1：tar が失敗しても進む", "if ($LASTEXITCODE -ne 0) { throw \"hisho: cannot extract $What", "if ($false) { throw \"hisho: cannot extract $What"),
    m(PS, "ps1：窓への知らせを、PATH を変えなかったときも送る", "if (Add-HishoPath) { Send-HishoEnvironmentChange }", "Add-HishoPath | Out-Null; Send-HishoEnvironmentChange"),
    m(SU, "--bun の版を見ない（古い bun でも置く）", "if (given && versionOfBun(c, given) === lock.version) {", "if (given) {"),
    // bun install・依存
    m(SU, "bun install：lock を凍結しない", '"--frozen-lockfile", ', ""),
    m(SU, "bun install：optional も入れる（Claude Code 本体の包みが入る）", '"--omit=optional", ', ""),
    m(SU, "bun install：スクリプトを動かす", '"--ignore-scripts", ', ""),
    m(SU, "依存がそろっていなくても入れる", "if (lacking.length) throw", "if (false) throw"),
    // 展開の見回し
    m(SU, "展開した中のリンクを見ない", "if (st.isSymbolicLink()) throw", "if (false) throw"),
    m(SU, "repository を読めなくても、入口を書けなかったと知らせない", 'else c.warn("入口を書けなかった：package.json の repository を読めない");', ""),
    m(SU, "tar.gz の中身が足りなくても入れる", "if (missing.length) throw", "if (false) throw"),
    // 置き場所
    m(SU, "同じ版で中身が違っても、揃った写しを退ける", "if (stage.isComplete(plain, version, undefined, c.sd) || stage.liveMarkers(plain, stage.ctx(c.sd)).length) dest = hashed;", "if (false) dest = hashed;"),
    m(SU, "使用中の写しを退ける", "|| stage.liveMarkers(plain, stage.ctx(c.sd)).length) dest = hashed;", ") dest = hashed;"),
    m(SU, "揃った同じ中身があっても作り直す", "let dest = [plain, hashed].find((p) => stage.isComplete(p, version, hash, c.sd));", "let dest: string | undefined = undefined;"),
    m(SU, "npm の時代の控え（source.json）を消さない", 'stage.rmQuiet(fs, nodePath.join(home, "source.json"));', ""),
    m(SU, "入れたあと、古い版を 3 つ残す", "{ keep: 2, protect: [name] }", "{ keep: 3, protect: [name] }"),
    // 機械の見分け・bun.lock の読み
    m(SU, "Mac：Rosetta の下の x64 を x64 のままにする", 'if (r.stdout.trim() === "1") arch = "aarch64";', "void 0;"),
    m(SU, "Linux：musl を ldd の標準エラーから見ない", "musl = /musl/i.test(r.stdout + r.stderr);", "musl = /musl/i.test(r.stdout);"),
    m(SU, "Linux：ldd が無いときの /lib/ld-musl-* を見ない", 'musl = c.fs.readdirSync("/lib").some((n) => n.startsWith("ld-musl-"));', "musl = false;"),
    m(SU, "Windows：32 ビットの下の本当の機械（PROCESSOR_ARCHITEW6432）を先に見ない", "c.env.PROCESSOR_ARCHITEW6432 || c.env.PROCESSOR_ARCHITECTURE", "c.env.PROCESSOR_ARCHITECTURE || c.env.PROCESSOR_ARCHITEW6432"),
    m(SU, "bun.lock：対象名の行を前方一致でなく部分一致で拾う", "if (!t.startsWith(head)) continue;", "if (!t.includes(`@oven/bun-${target}`)) continue;"),
    m(PS, "ps1：32 ビットの下の本当の機械を先に見ない", "$a = $env:PROCESSOR_ARCHITEW6432", "$a = $env:PROCESSOR_ARCHITECTURE"),
    m(SH, "sh：Rosetta の下の x64 を x64 のままにする", '[ "$hi_arch" = x64 ] && [ "$(sysctl', 'false && [ "$(sysctl'),
    m(SH, "sh：ldd が musl と言っても glibc とする", "if ldd --version 2>&1 </dev/null | grep -qi musl; then hi_musl=-musl; fi", ":"),
  ],
};
