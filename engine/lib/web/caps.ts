// 実行体の能力の申告（core/ports.ts の RuntimeCapabilities。#290）を、画面が並べるだけの形にする。
// 画面（public/js）は軸の名前も値の意味も知らないので、短い札も、未達の理由の見出しも、ここで作る（test/vocab.test.ts の規約）
import type { CapabilityAxis, RuntimeDriver } from "../core/ports.ts";

type Decl = Pick<RuntimeDriver, "capabilities">;

const AXES: CapabilityAxis[] = ["model", "subagents", "permission", "usage"];
const AXIS_LABEL: Record<CapabilityAxis, string> = { model: "モデル", subagents: "サブエージェント", permission: "許可", usage: "使用量" };

// 一覧の行に載せる申告（値と、画面がそのまま並べる短い札）。最上位の軸の札は空で、何も足さない。
// 登録の無い実行体（もう無い実行体の会話）も何も足さない（「壊れている」とは出さない）
export function capsOf(drv: Decl | undefined) {
  const c = drv?.capabilities;
  return {
    model: c?.model ?? "actual",
    subagents: c?.subagents ?? "separated",
    permission: c?.permission ?? "interactive",
    usage: c?.usage ?? { tokens: true, cost: true },
    marks: {
      model: c?.model === "requested" ? "（指定）" : "", // 実モデルではなく、要求した値
      subagents: c?.subagents === "unseparated" ? "子の発言を本体と分けられない" : "",
      permission: c?.permission === "preapproved" ? "許可：事前設定" : "",
    },
  };
}

// 設定画面の「実行体」の欄：登録された実行体ごとに、最上位でない軸の理由（gaps）を軸の順に並べる。
// by は閉じる側（cli＝実行体の制約、hisho＝こちらの未実装）。画面はこれをそのまま出す（どちらが閉じる側かを見分けられる）
export function runtimesWire(drivers: (Decl & Pick<RuntimeDriver, "id" | "label">)[]) {
  return drivers.map((d) => ({
    id: d.id,
    label: d.label, // 画面に出す表示名（"Claude Code"）。画面は id ではなくこれを出す（test/vocab.test.ts の規約）
    gaps: AXES.flatMap((axis) => {
      const gap = d.capabilities.gaps?.[axis];
      return gap ? [{ axis, label: AXIS_LABEL[axis], by: gap.by, text: gap.text }] : [];
    }),
  }));
}

// 使用量の内訳の重み（金額の見積もりか、トークン数か）。行に出ている実行体の申告だけで決める。
// 混ざるとき（と、申告の分からない実行体だけのとき）は両方に触れる文にする。片方に寄せると、もう片方の行の重みを取り違える
export function weightNoteOf(runtimes: string[], drv: (id: string) => Decl | undefined): string {
  const known = runtimes.map(drv).filter((d): d is Decl => !!d);
  const cost = known.filter((d) => d.capabilities.usage.cost).length;
  if (!known.length || (cost > 0 && cost < known.length)) return "金額を出す実行体は金額の見積もり、出さない実行体はトークン数で重み付け";
  return cost ? "金額の見積もり" : "トークン数で重み付け";
}

// 利用枠（5 時間・週間）を報告できる会話が動いているか（canReport）で、空の枠に出す文を決める。
// 報告できる実行体が 1 つも動いていないとき、空の枠を「まだ取れていません」「起動し直したあとから溜まります」と出すと、溜まらないものを待たせることになる
// （3 実行体とも usage の口を持つ。Codex は控え（rollout）の token_count から読む。実行体ごとの有無は usage.runtimes の reports）
export const quotaNoteOf = (canReport: boolean): string =>
  canReport ? "" : "利用枠（5 時間・週間）を報告する実行体が動いていない。推移はトークン数だけで出している（報告する実行体が動き出せば、その線が増える）";

// 実行体ごとの利用枠が空のときの文（#329。画面はこれをそのまま出す。design の「利用枠が出ないとき、画面に出す文」）。
// 取れているときは空。読もうとして取れなかったとき（error）は、実行体が言った理由をそのまま出す
// reports は session.ts の 3 つ：yes（枠を返す）・notyet（hisho がまだ読んでいない）・never（その実行体に取る経路が無い）
export function usageNoteOf(r: { windows: { usedPercent: number | null }[]; reports: "yes" | "notyet" | "never"; error?: string }): string {
  if (r.windows.some((w) => w.usedPercent != null)) return r.error ? `${r.error}（前に取った値）` : "";
  if (r.reports === "notyet") return "利用枠はまだ取っていない（hisho の未実装）";
  if (r.reports === "never") return "この実行体には利用枠を取る経路がない";
  return r.error || "利用枠の情報がありません";
}
