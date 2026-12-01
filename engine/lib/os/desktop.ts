// デスクトップ（OS の見た目まわり）の違い。OS ごとの分かれ道はここに集める。何も import しない。

// 既定のアプリで開く命令（画面は既定のブラウザ、フォルダはエクスプローラー・Finder）。
// ログは文字のファイルとして開く（.log に結び付いたアプリがない PC でも開くように。Windows はメモ帳、Mac はテキストエディット）
export function openArgs(target: string, text = false, platform: string = process.platform): [string, string[]] {
  if (platform === "win32") return text ? ["notepad.exe", [target]] : ["cmd", ["/c", "start", "", target]];
  if (platform === "darwin") return ["open", text ? ["-t", target] : [target]];
  return ["xdg-open", [target]];
}

// トレイのアイコンの形式（Windows は .ico、ほかは PNG）
export const trayIconFormat = (platform: string = process.platform): "ico" | "png" => (platform === "win32" ? "ico" : "png");
