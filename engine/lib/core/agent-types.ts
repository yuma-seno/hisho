// エージェントの定義の型：共通の欄（label・pj・purpose・本文・runtime・model・effort）と、実行体だけが読む欄（driverConfig）
export type Agent = {
  name: string;
  label: string;
  pj: string; // PJ ラベル（画面の一覧のまとめ。自由文。空なら未設定）
  purpose: string;
  archive?: "notify"; // 保存庫の新着の知らせを受け取る（agent.md の先頭の archive: notify。ほかの値・書かないは受け取らない）
  body: string;
  runtime: string; // 実行体の名前（書かなければ claude-code）
  model?: string;
  effort?: string;
  tools: string[]; // 使う道具（tools/<名前>/。agent.md の tools 欄。書かなければ既定のもの）
  defError?: string; // 読めなかった（前の定義のまま動かしている）
  driverConfig: unknown; // 実行体だけが読む欄（Claude Code なら settings.json の中身・フォルダがプラグインか）
  procSig: string; // runtime・driverConfig・tools・フォルダの部品の印（変わったら、手すきのときに起こし直す）
};

// 控えに残す定義（session.json。agent.md が壊れても、これで動かす）。settings は、driverConfig ができる前の版の欄（古い控えの読み取りだけ）
export type DefText = { label: string; body: string; pj?: string; purpose?: string; archive?: "notify"; model?: string; effort?: string; runtime?: string; tools?: string[]; driverConfig?: unknown; settings?: Record<string, unknown> };

// 実行体ごとの、定義の読み方。検証と既定値は実行体が持つ
export interface DefReader {
  watched: string[]; // agent.md のほかに、中身が変わったら読み直す定義のファイル名（読めなかったときの「同じ中身か」の印にも使う）
  empty: { driverConfig: unknown; sig: string }; // 秘書の定義がまったくないときの、実行体の欄
  secretaryDefault: { model?: string; effort?: string }; // 秘書が model・effort を書かなかったとき（定義がまったくないとき）の既定
  read(dir: string, meta: Record<string, unknown>): { model?: string; effort?: string; driverConfig: unknown; sig: string }; // 読めなければ Error（理由を文にする）
  restore(dir: string, saved: DefText): { driverConfig: unknown; sig: string }; // 控えから（フォルダの部品は今のものを使う）
  persist(driverConfig: unknown): Partial<DefText>; // 控え（DefText）に足す欄（driverConfig に残す形。driverConfig の中の形だけ）
}

// 読み直しの前後の差（書き込みと知らせは、呼ぶ側がする）
export type AgentDiff = {
  defChanged: string[]; // 指示か label が変わった
  modelChanged: Agent[]; // model か effort が変わった
  procChanged: string[]; // 実行体の設定・フォルダの部品が変わった
  removed: string[]; // しまわれた
  newDefs: { name: string; def: DefText }[]; // 控えに書き直すもの
};
