// 文中のファイルのリンクを押したときの行き先（画像と文字のファイルは画面のダイアログ、ほかは OS のアプリ）と、
// 本文に書かれた画像のパスをその場の絵にするかどうか、本文のどこがファイルのパスか。
// marked に依らないので、そのまま読める（md.js は /vendor の marked を読むので、テストからは import できない）

// 画面に絵として出せる画像（サーバーの viewImage と同じ種類）。svg は文字のファイルとして読む
export const IMAGE_EXT = /\.(png|jpe?g|webp|gif)$/i;

// 画面（ダイアログ）で読める文字のファイル。サーバーは中身で見分けるが（fileview.ts の viewFile）、
// 押した瞬間に聞くわけにはいかないので、ここは拡張子で決める。一覧にないもの（Office・PDF・zip など）は OS のアプリで開く
const TEXT_EXT = /\.(md|markdown|txt|csv|tsv|json|jsonc|ya?ml|toml|ini|conf|cfg|log|html?|css|scss|less|sass|js|jsx|mjs|cjs|ts|tsx|vue|svelte|py|rb|go|rs|java|kt|kts|c|h|cc|cpp|hpp|cs|php|sh|bash|zsh|ps1|bat|cmd|sql|xml|svg|tex)$/i;

// 押すと画面のダイアログで開くか。画像と文字のファイルだけがそうで、ほかは OS のアプリで開く
export const shownInDialog = (path) => IMAGE_EXT.test(path) || TEXT_EXT.test(path);

// 文中に書かれたファイルのパス。ワークスペースの決まった置き場所（secretary・agents・system）と、
// 各実行体の家（.claude・.codex・.gemini）、共通の入口のファイル（AGENTS.md・CLAUDE.md・README.md）、Windows の絶対パス。
// 押したときの行き先は拡張子で決まるので、リンクにするのは looksFile を通るものだけ
export const FILE_RE = /(?:[A-Za-z]:[\\/][^\s`'"<>|*?、。，「」（）()]+|(?:secretary|agents|system|\.(?:claude|codex|gemini))\/[^\s`'"<>|*?、。，「」（）()]+|\b(?:AGENTS|CLAUDE|README)\.md)\.?[A-Za-z0-9]*/g;
export const looksFile = (s) => /\.[A-Za-z0-9]{1,8}$/.test(s);

// リンクの title。押したときの行き先を、そのまま言葉にする
export const linkTitle = (path) => (shownInDialog(path) ? "画面で開く" : "アプリで開く");
