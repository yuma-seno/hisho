// codex 自身の会話の控え（`~/.codex/sessions/<年>/<月>/<日>/rollout-*.jsonl`）から、実際に走ったモデルを読む。
// `codex exec --json` のイベントには実モデルが無く（thread.started は thread_id だけ、turn.completed は usage だけ）、
// 控えの turn_context にだけ残る。控えの形はまだ実機で確かめていない（docs/codex-verification.md の確認 4）ので、
// 読めないときは空を返し、呼び側は要求したモデルのまま動く。
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// たどる深さ（`<sessions>/<年>/<月>/<日>/<ファイル>`）。日付フォルダの作りが版で変わっても届くよう、1 段余分に取る
const DEPTH = 5;

// thread_id で控えを探し、最後の turn_context の model を返す。控えが無い・読めない・欄が無いときは ""。
// resume で同じスレッドの控えが増えることがあるので、名前（rollout-<日時>-<thread_id>.jsonl）の新しい順に見る
export function modelInRollout(sessions: string, threadId: string): string {
  const files = rolloutFiles(sessions, threadId, DEPTH, []).sort();
  for (let i = files.length - 1; i >= 0; i--) {
    const model = lastTurnContextModel(files[i]);
    if (model) return model;
  }
  return "";
}

// 同じ探し方で、利用枠（rate limits）を読む。読むのは最後の event_msg/token_count の payload.rate_limits
// （実測: codex-cli 0.177.4、docs/codex-verification.md の確認 7。`codex exec --json` の出来事には乗らない）。無ければ null
export function rateLimitsInRollout(sessions: string, threadId: string): any | null {
  const files = rolloutFiles(sessions, threadId, DEPTH, []).sort();
  for (let i = files.length - 1; i >= 0; i--) {
    const rl = lastTokenCountRateLimits(files[i]);
    if (rl) return rl;
  }
  return null;
}

function rolloutFiles(dir: string, id: string, depth: number, out: string[]): string[] {
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch {
    return out; // 控えがまだ無い（codex が書かない版なら、ここで毎回終わる）
  }
  for (const name of names) {
    const path = join(dir, name);
    if (name.includes(id) && name.endsWith(".jsonl")) out.push(path);
    else if (depth > 1) {
      let isDir = false;
      try {
        isDir = statSync(path).isDirectory();
      } catch {}
      if (isDir) rolloutFiles(path, id, depth - 1, out);
    }
  }
  return out;
}

// JSONL を後ろから見て、最初に見つかった turn_context のモデル。行は
// {"timestamp":"…","type":"turn_context","payload":{"cwd":…,"model":"…"}} の形（未確認）
function lastTurnContextModel(path: string): string {
  let text = "";
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return "";
  }
  const lines = text.split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    if (!lines[i].includes("turn_context")) continue;
    let o: any;
    try {
      o = JSON.parse(lines[i]);
    } catch {
      continue;
    }
    if (o?.type !== "turn_context") continue;
    // 欄が payload の下か行の直下かは未確認（確認 4 で控える）。どちらでも読めるようにしておく
    const model = o.payload?.model ?? o.model;
    if (typeof model === "string" && model) return model;
  }
  return "";
}

// JSONL を後ろから見て、最初に見つかった event_msg/token_count の payload.rate_limits。実測の行は
// {"timestamp":"…","type":"event_msg","payload":{"type":"token_count","info":{…},"rate_limits":{…}}} の形
function lastTokenCountRateLimits(path: string): any | null {
  let text = "";
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return null;
  }
  const lines = text.split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    if (!lines[i].includes("token_count")) continue;
    let o: any;
    try {
      o = JSON.parse(lines[i]);
    } catch {
      continue;
    }
    if (o?.type !== "event_msg" || o.payload?.type !== "token_count") continue;
    const rl = o.payload.rate_limits;
    if (rl && typeof rl === "object") return rl;
  }
  return null;
}
