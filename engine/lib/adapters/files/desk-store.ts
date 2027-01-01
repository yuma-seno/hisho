// 机の置き場（ファイル）：agents/secretary/desk/ の todo.json・chat.jsonl・changes.jsonl・chat-read.json・tickets/<番号>.json（チケットは過去の記録。読むだけ）。核（core/desk.ts）は DeskStore の形だけを知る
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, readSync, renameSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import type { ChatLine, DeskStore, TodoFile } from "../../core/ports.ts";
import { DESK_VERSION, type Change, type Ticket } from "../../core/desk-types.ts";
import { classify, copyAside } from "../../core/form.ts";

const CHAT_READ_VERSION = 1; // chat-read.json の形の番号（今のコードが読み書きできる最大）

const stampOf = () => new Date().toISOString().replace(/[-:]/g, "").replace(/\..*/, "");
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);

export function fileDeskStore(dir: string, log: (s: string) => void = () => {}): DeskStore {
  const todoFile = join(dir, "todo.json");
  const changesFile = join(dir, "changes.jsonl");
  const doneFile = join(dir, "done-v3.json");
  const chatFile = join(dir, "chat.jsonl");
  const chatReadFile = join(dir, "chat-read.json");
  const ticketsDir = join(dir, "tickets");
  mkdirSync(dir, { recursive: true });
  const notes: string[] = [];
  const unread: string[] = []; // 読むこと自体ができなかったファイル（OneDrive などの未ダウンロードの可能性）。机はこの間、読み取り専用で起きる
  const unreadNotes = new Map<string, string>(); // notes に入れた「読めなかった」の文（読み直すときに消す）
  let chatReadNewer = false; // 新しい版が書いた chat-read.json を読んだ：この版は書き換えない

  // 読めなかったファイルを unread に載せ、notes にも入れる（notes は起動のときに秘書へ届く）。
  // 読めなかったものは「無い」とも「壊れている」とも決めない：空として扱い、脇へ退けも上書きもしない
  const markUnread = (name: string, e: unknown) => {
    const msg = `${name} を読めなかった（OneDrive などの未ダウンロードのファイルかもしれない。読めるようになるまで、机は読み取り専用で、空から始める）: ${e instanceof Error ? e.message : e}`;
    log(`机：${msg}`);
    // 同じファイルを何度読もうとしても（TODO ごとの記録の読み直しなど）、知らせは 1 つにする。
    // 増やすと、読めるようになったあとに古い知らせが残る（forgetUnread が消せるのは名前ごとに 1 つ）
    const prev = unreadNotes.get(name);
    if (prev !== undefined) {
      const i = notes.indexOf(prev);
      if (i >= 0) notes.splice(i, 1);
    }
    notes.push(msg);
    unreadNotes.set(name, msg);
    if (!unread.includes(name)) unread.push(name);
  };
  // ファイルを文字として読む。無い（ENOENT）なら null を返すだけ、読めないなら unread に載せて null。
  // existsSync で先に見ない：クラウドのプレースホルダーは「無い」と「読めない」の区別が付かないことがあり、
  // 読めなかったものを「無い」として空から始めると、そのあとの保存で中身を失う
  const readText = (path: string, name = basename(path)): string | null => {
    try {
      return readFileSync(path, "utf8");
    } catch (e) {
      if ((e as NodeJS.ErrnoException)?.code !== "ENOENT") markUnread(name, e);
      return null;
    }
  };

  // 1 行追記する。ファイルが空でなく、最後の 1 バイトが改行でなければ、先に改行を書く（途中で切れた行のあとに追記しても、次の行がその行に繋がって失われない）
  const appendLine = (path: string, line: unknown) => {
    let lead = "";
    if (existsSync(path)) {
      const size = statSync(path).size;
      if (size > 0) {
        const fd = openSync(path, "r");
        try {
          const b = Buffer.alloc(1);
          readSync(fd, b, 0, 1, size - 1);
          if (b[0] !== 0x0a) lead = "\n";
        } finally {
          closeSync(fd);
        }
      }
    }
    appendFileSync(path, lead + JSON.stringify(line) + "\n");
  };

  const write = (path: string, data: unknown) => {
    writeFileSync(path + ".tmp", JSON.stringify(data, null, 1));
    renameSync(path + ".tmp", path);
  };
  // 壊れたファイルは消さずに脇へ退ける（<名前>.broken-<時刻>）。退けた先の名前を返す
  const setAside = (path: string) => {
    const to = `${path}.broken-${stampOf()}`;
    try {
      renameSync(path, to);
      return to;
    } catch (e) {
      log(`壊れたファイルを退けられなかった: ${path}（${e}）`);
      return path;
    }
  };

  return {
    notes,
    unread,
    // 読み直す前に、読めなかった記録を捨てる（notes の「読めなかった」も消す）
    forgetUnread() {
      for (const msg of unreadNotes.values()) {
        const i = notes.indexOf(msg);
        if (i >= 0) notes.splice(i, 1);
      }
      unreadNotes.clear();
      unread.length = 0;
    },
    loadTodos() {
      const text = readText(todoFile, "todo.json");
      if (text === null) return null; // 無い（初めて）か、読めなかった（unread に載っている）
      try {
        const t = JSON.parse(text);
        if (!isObj(t)) throw new Error("オブジェクトでない");
        if (classify(t.version, DESK_VERSION) === "newer") return t as TodoFile; // 新しい版の形は、形を確かめずに机へ渡す（退けると、読み取り専用にならず、次の保存で書き換えてしまう）
        if (t.nodes !== undefined && !Array.isArray(t.nodes)) throw new Error("nodes が配列でない");
        if (t.items !== undefined && !Array.isArray(t.items)) throw new Error("items が配列でない"); // 空として読むと、次の保存で中身を控えなしに上書きする
        return t as TodoFile;
      } catch (e) {
        const to = setAside(todoFile);
        const msg = `todo.json が壊れていた（${e instanceof Error ? e.message : e}）。${to} に退けて、TODO は空から始めた`;
        log(`机：${msg}`);
        notes.push(msg);
        return null;
      }
    },
    saveTodos: (f) => write(todoFile, f),
    appendChange: (c) => appendLine(changesFile, c),
    appendChat: (l: ChatLine) => appendLine(chatFile, l),
    loadChat() {
      const lines: ChatLine[] = [];
      const broken: string[] = [];
      const text = readText(chatFile, "chat.jsonl");
      if (text !== null)
        for (const l of text.split("\n")) {
          if (!l.trim()) continue;
          try {
            const v = JSON.parse(l);
            if (v && typeof v === "object" && (v.k === "msg" || v.k === "tag")) lines.push(v);
            else broken.push(l);
          } catch {
            broken.push(l);
          }
        }
      return { lines, broken };
    },
    loadChanges(todo) {
      const out: Change[] = [];
      let unreadable = 0; // 全件を読むときだけ数える（絞るときは、行を解かないので数えられない）
      const key = todo === undefined ? "" : JSON.stringify(todo); // 絞るときは、行に TODO の ID が入るものだけ解く（全行を解かない）
      const text = readText(changesFile, "changes.jsonl");
      if (text !== null)
        for (const l of text.split("\n"))
          if (l.trim() && (!key || l.includes(key)))
            try {
              const c = JSON.parse(l) as Change;
              if (todo === undefined || c.todo === todo) out.push(c);
            } catch {
              unreadable++;
            }
      if (todo === undefined && unreadable) {
        const msg = `changes.jsonl に読めない行が ${unreadable} 件あった（その行だけ飛ばした。ほかの行は読めている）`;
        log(`机：${msg}`);
        notes.push(msg);
      }
      return out;
    },
    loadChatRead(aside = true) {
      const text = readText(chatReadFile, "chat-read.json");
      if (text === null) return null; // 無い（初めて）か、読めなかった（unread に載っている。退けない）
      try {
        const r = JSON.parse(text);
        if (!isObj(r)) throw new Error("オブジェクトでない");
        if (classify(r.version, CHAT_READ_VERSION) === "newer") {
          // 新しい版が書いたもの：形が分からないので、退けも書き換えもしない。id が読めれば、それを今の位置として使う
          chatReadNewer = true;
          const msg = `chat-read.json が新しい版の形（version ${JSON.stringify(r.version)}）だった。この版は version ${CHAT_READ_VERSION} までしか読めないので、チャットの既読の位置を書き換えない（エンジンを新しい版へ上げるまで、既読の位置は保存されない）`;
          log(`机：${msg}`);
          notes.push(msg);
          return typeof r.id === "string" ? r.id : null;
        }
        if (typeof r.id !== "string") throw new Error("id（文字）がない");
        return r.id;
      } catch (e) {
        log(`机：chat-read.json が壊れていた（${e instanceof Error ? e.message : e}）。${aside ? `${setAside(chatReadFile)} に退けた` : "読み取り専用なので、そのまま置いた"}`);
        return null;
      }
    },
    saveChatRead: (id) => {
      if (!chatReadNewer) write(chatReadFile, { version: CHAT_READ_VERSION, id });
    },
    loadTickets(aside = true) {
      const tickets: Ticket[] = [];
      let names: string[];
      try {
        names = readdirSync(ticketsDir);
      } catch (e) {
        if ((e as NodeJS.ErrnoException)?.code !== "ENOENT") markUnread("tickets/", e); // 退けない（読めなかっただけ）
        return tickets;
      }
      for (const f of names) {
        const m = /^(\d+)\.json$/.exec(f);
        if (!m) continue;
        const path = join(ticketsDir, f);
        const text = readText(path, `tickets/${f}`);
        if (text === null) continue; // 読めなかった（unread に載っている。退けない）
        try {
          const t = JSON.parse(text);
          if (!isObj(t) || !Number.isInteger(t.id) || !Array.isArray(t.posts)) throw new Error("チケットの形でない");
          tickets.push(t as unknown as Ticket);
        } catch (e) {
          log(`机：チケットのファイルが壊れていた: ${f}（${e instanceof Error ? e.message : e}）。${aside ? `${setAside(path)} に退けた` : "読み取り専用なので、そのまま置いた"}`);
        }
      }
      return tickets;
    },
    saveDone: (done) => write(doneFile, done),
    loadDone() {
      const text = readText(doneFile, "done-v3.json");
      if (text === null) return { items: [], works: [] };
      try {
        const d = JSON.parse(text);
        return { items: Array.isArray(d?.items) ? d.items : [], works: Array.isArray(d?.works) ? d.works : [] };
      } catch (e) {
        log(`机：done-v3.json が壊れていて読めない（${(e as Error).message}）`);
        return { items: [], works: [] };
      }
    },
    backup(tag) {
      const out = copyAside(todoFile, tag);
      return out && basename(out);
    },
  };
}
