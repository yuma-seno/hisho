// 画面でファイルを開くときの「読めなかった」（lib/core/fileview.ts）の試験。
// あって stat もできるが読めないファイル（OneDrive などの未ダウンロードのプレースホルダー）を「見つからない」と言わない。
// fs は差し替えた偽物で、純粋な関数を直接呼ぶ（本物の fs を使う試験は fileview.test.ts）
import { describe, expect, test } from "bun:test";
import { isSecretPath, viewFile, type Deps } from "../lib/core/fileview.ts";

const enc = (s: string) => new TextEncoder().encode(s);
const deps = (o: { stat?: boolean; read?: boolean; statCode?: string } = {}): Deps => ({
  root: "/ws",
  realpath: async (p) => p,
  stat: async () => {
    if (o.stat === false || o.statCode) throw Object.assign(new Error(o.statCode ?? "ENOENT"), { code: o.statCode ?? "ENOENT" });
    return { isFile: () => true, size: 6, mtimeMs: 1 };
  },
  readFile: async () => {
    if (o.read === false) throw new Error("EIO: I/O error");
    return enc("あいう");
  },
});

describe("画面でファイルを開く", () => {
  test("stat ができて read が失敗したら「読めなかった」（未ダウンロードの可能性）。「見つからない」とは言わない", async () => {
    const r = await viewFile("note.md", deps({ read: false }));
    expect("err" in r && r.why).toBe("unread");
    expect("err" in r && r.err).toContain("読めなかった");
    expect("err" in r && r.err).toContain("未ダウンロード");
    expect("err" in r && r.err).not.toContain("見つからない");
  });

  test("stat が失敗したら、今までどおり「見つからない」", async () => {
    const r = await viewFile("note.md", deps({ stat: false }));
    expect("err" in r && r.why).toBe("not-found");
    expect("err" in r && r.err).toContain("見つからない");
  });

  test("stat 自体が ENOENT 以外で失敗したら（未ダウンロードで stat が通らない）、こちらも「読めなかった」", async () => {
    const r = await viewFile("note.md", deps({ statCode: "EIO" }));
    expect("err" in r && r.why).toBe("unread");
    expect("err" in r && r.err).toContain("未ダウンロード");
  });

  test("読めれば、今までどおり文字を返す", async () => {
    const r = await viewFile("note.md", deps());
    expect("text" in r && r.text).toBe("あいう");
  });

  test("秘密の置き場所は、読める・読めないに関わらず断る（守りは変えない）", async () => {
    for (const o of [{}, { read: false }]) {
      const r = await viewFile(".env", deps(o));
      expect("err" in r && r.why).toBe("secret");
    }
    expect(isSecretPath("/home/u/.ssh/id_rsa")).toBe(true);
    expect(isSecretPath("/ws/notes.md")).toBe(false);
  });
});
