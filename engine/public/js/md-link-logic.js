// 文中のファイルのリンクを押したときの行き先（画像と文字のファイルは画面のダイアログ、ほかは OS のアプリ）と、
// 本文に書かれた画像のパスをその場の絵にするかどうか、本文のどこがファイルのパスか。
// marked に依らないので、そのまま読める（md.js は /vendor の marked を読むので、テストからは import できない）

// 文の中のリンクのうち、仕事の図のノードを開くもの（回答の見出し）。画面の中の行き先は、この形だけを通す
export const isNodeHref = (href) => /^#\/flow\/[nts]\d+$/.test(href);

// 題名などを [ここ](行き先) の文字にする：括弧などがリンクの形を崩さないように打ち消す
export const linkLabel = (text) => String(text).replace(/\s*\n\s*/g, " ").replace(/[\\[\]`<]/g, "\\$&");

// Markdown に通さずに本文を出す所（引用の頭・検索の抜粋）向け：[文](行き先) を文だけにする
export const unlink = (text) => text.replace(/!?\[((?:\\.|[^\\\]])*)\]\([^)]*\)/g, (_, label) => label.replace(/\\([\\[\]`<])/g, "$1"));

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
