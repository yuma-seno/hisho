// t225 B：リマインドの見回り・道具・表の検査の変異試験。守る動きを 1 か所ずつ壊し、関わる試験が落ちるかを確かめる。
//   MUT_DRY=1 bun dev/mutate/mutate.ts dev/mutate/cases/t225-b.ts   （壊す場所が 1 か所に決まるかだけ）
//   bun dev/mutate/mutate.ts dev/mutate/cases/t225-b.ts [ラベルの絞り込み]
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });
const P = "engine/lib/remind/patrol.ts";
const O = "engine/lib/remind/ops.ts";
const S = "engine/lib/remind/store.ts";
const K = "engine/lib/core/tools.ts";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine", "package.json", "bunfig.toml"],
  tests: (w: string) => ["remind/rule.test.ts", "remind/store.test.ts", "remind/offdays.test.ts", "remind/ops.test.ts", "remind/patrol.test.ts", "tools.test.ts"].map((f) => T(w, f)),
  killMs: 60000,
  mutations: [
    // 区切りの分（業務時間は 15 の倍数、それ以外は 0 分）
    m(P, "区切り：業務時間も 0 分だけ", "isWorkHours(now, isOff) ? 15 : 60", "isWorkHours(now, isOff) ? 60 : 60"),
    m(P, "区切り：業務時間外も 15 の倍数", "isWorkHours(now, isOff) ? 15 : 60", "isWorkHours(now, isOff) ? 15 : 15"),
    m(P, "業務時間：8 時から", "d.getUTCHours() >= 9", "d.getUTCHours() >= 8"),
    m(P, "業務時間：18 時も含む", "d.getUTCHours() < 18", "d.getUTCHours() <= 18"),
    m(P, "業務時間：土日・休みも業務時間", "!(isWeekend(ymd) || isYearEnd(ymd) || isOff(ymd)) &&", "true &&"),
    m(P, "業務時間：ユーザーの休みを見ない", "isWeekend(ymd) || isYearEnd(ymd) || isOff(ymd)", "isWeekend(ymd) || isYearEnd(ymd)"),
    m(P, "間隔の規則：区切りでなくても出す", "if (dueAt !== undefined && dueAt > now) return [];", ""),
    m(P, "間隔の規則でないものも区切りまで待つ", "const dueAt = isInterval(r) ? ceilBoundary(parseAt(r.at)!, isOff) : undefined;", "const dueAt = ceilBoundary(parseAt(r.at)!, isOff);"),
    // 来たものだけ・鳴ったものは出さない
    m(P, "来ていないものも出す", "<= now).sort", "<= Infinity).sort"),
    m(P, "鳴ったものも出す", "if (r.firedAt) return null;", ""),
    m(P, "くり返しの数え直しをしない（at のまま）", "return at === null ? null : { ...r, at };", "return r;"),
    // 渡し中・二重に出さない
    m(P, "渡し中も出す", ".filter((r) => !skip(r))", ".filter((r) => true)"),
    m(P, "渡し中を覚えない", "rs.forEach((r) => inflight.set(r.id, r.at));", ""),
    m(P, "渡し終わっても忘れない", "rs.forEach((r) => inflight.delete(r.id));", ""),
    m(P, "渡し中の判定をしない", "(r) => inflight.has(r.id) || waiting(r.id) || owed.some(", "(r) => false || waiting(r.id) || owed.some("),
    m(P, "書けていないものも出す", "|| owed.some((o) => o.entries.some((e) => e.id === r.id && e.at === r.at))", ""),
    // 鳴った印は ok のときだけ・同じ ID と at だけ
    m(P, "ok でなくても鳴った印を書く", "if (ok) settle(", "if (true) settle("),
    m(P, "ID が違うものにも印を書く", "data.items.find((x) => x.id === e.id)", "data.items.find((x) => true)"),
    m(P, "at が変わっていても印を書く", "(r.every ? occurrence(r, isOff) : r.at) === e.at", "true"),
    m(P, "鳴った印のあと、また鳴った印を付ける（鳴ったものを除かない）", "return !!r && !r.firedAt &&", "return !!r &&"),
    m(P, "書けなかった印を覚えない", "owed.push({ entries, ms });", ""),
    m(P, "書き直しで書けなくても捨てる", "if (r !== null) owed.push(o);", ""),
    m(P, "書けないことを知らせない", 'alert("write", true,', 'alert("write-x", false,'),
    m(P, "書けるようになっても知らせを下げない", "if (!owed.length) alert(", "if (false) alert("),
    m(P, "くり返しに鳴った印（firedAt）を付ける", "if (r.every) return { ...r, at: nextAt(r, now, isOff) ?? r.at, lastFiredAt: iso };", ""),
    // 表が読めないとき
    m(P, "表が読めないことを知らせない", 'alert("table", true,', 'alert("table-x", false,'),
    m(P, "表が読めるようになっても知らせを下げない", 'alert("table", false,', 'alert("table-x", false,'),
    m(P, "読めないのを 1 回で知らせる（一時的なものも）", "++transient < 3", "++transient < 1"),
    m(P, "読めないとき、何もせず戻らない", "直すまで、何も鳴らさない`);\n      return;", "直すまで、何も鳴らさない`);"),
    // 宛先がいないもの
    m(P, "一覧が読めない間にも消す", "if (!d.has(SECRETARY)) return [];", ""),
    m(P, "消す知らせが ok でなくても消す", "if (!ok) return;\n        const cur", "const cur"),
    m(P, "宛先がいるものも消す", "!r.firedAt && !d.has(destOf(r)) && !inflight.has(r.id)", "!r.firedAt && !inflight.has(r.id)"),
    // 宛先・範囲（道具）
    m(K, "秘書以外が、ほかの宛先に足せる", 'if (!withDesk && a.to !== undefined && a.to !== self) throw new Error("自分宛てのリマインドだけ足せる（to は要らない）");', ""),
    m(K, "to を省くと秘書宛てになる", "to: a.to ?? self,", 'to: a.to ?? "secretary",'),
    m(K, "秘書以外が、ほかの宛先の一覧を見られる", "to: withDesk ? a.to : self }", "to: a.to }"),
    m(K, "秘書以外が、ほかの宛先のものを消せる", "ctx.remind.rm(a.id, withDesk ? undefined : self)", "ctx.remind.rm(a.id, undefined)"),
    m(K, "休みの日の道具が、秘書以外にも出る", "return withDesk ? [...base, ...deskTools(ctx)] : base;", "return [...base, ...deskTools(ctx)];"),
    m(O, "消すとき、宛先の絞りを見ない", "(to === undefined || destOf(r) === to)", "true"),
    m(O, "一覧で、宛先の絞りを見ない", "(a.to === undefined || destOf(r) === a.to)", "true"),
    m(O, "エージェントをしまったとき、全部の宛先を消す", "const rows = data.items.filter((r) => destOf(r) === agent);", "const rows = data.items;"),
    m(O, "エージェントをしまったとき、消すものが無くても書く", "next: rows.length ? { ...data,", "next: true ? { ...data,"),
    // 書き込みの検査（不正なら何も保存しない）
    m(O, "宛先の名前を確かめない", "if (!AGENT_NAME.test(a.to)) throw", "if (false) throw"),
    m(O, "at と every の両方・どちらも無いを断らない", "if ((a.at === undefined) === (a.every === undefined)) throw", "if (false) throw"),
    m(O, "文が空でも通す", "if (!text) throw", "if (false) throw"),
    m(O, "規則が読めなくても通す", "if (typeof rule === \"string\") throw new Error(rule);", ""),
    m(O, "次の回が無くても通す", "if (!first) throw", "if (false) throw"),
    m(O, "時刻の検査をしない", "if (!c.ok) throw new Error(c.why);", ""),
    m(O, "読めない表にも書く（足す・消す）", "const { data, error } = loadChecked(env.file, undefined, env.clock);\n  if (error) throw new Error(`${basename(env.file)} が読めない：${error}。直すか、消してから`);\n  const r = fn(data);", "const { data } = loadChecked(env.file, undefined, env.clock);\n  const r = fn(data);"),
    m(O, "変えないときも書く", "if (r.next === data) return r.out;", ""),
    m(O, "休みの日の日付を確かめない", "if (parseAt(`${date} 00:00`) === null) throw", "if (false) throw"),
    m(O, "無い休みを外そうとしても通す", "if (!rows.some((r) => r.date === date)) throw", "if (false) throw"),
    m(O, "読めない休みの表にも書く", "} catch (e) {\n    throw new Error(`${basename(env.offFile)} が読めない：${why(e)}`);", "} catch (e) {\n    return [];"),
    // 表の検査（1 件の誤りで全体を読めない扱い）
    m(S, "知らない欄を通す（項目）", 'if (!ITEM_KEYS.includes(k)) bad(k, "知らない欄");', ""),
    m(S, "知らない欄を通す（一番上）", 'if (k !== "next" && k !== "items") errors.push', 'if (false) errors.push'),
    m(S, "重なる ID を通す", 'else if (seen.has(r.id)) bad("id", "ほかの項目と重なっている");', ""),
    m(S, "宛先の名前を確かめない（表）", "if (r.to !== undefined && !(typeof r.to === \"string\" && AGENT_NAME.test(r.to))) bad(", "if (false) bad("),
    m(S, "next が ID の最大以下でも通す", "(top.next as number) <= top0", "(top.next as number) < 0"),
    m(S, "くり返しに firedAt を通す", 'if (r.firedAt !== undefined) bad("firedAt", "くり返しには付けられない', 'if (false) bad("firedAt", "くり返しには付けられない'),
    m(S, "時刻の形を確かめない（表）", 'if (parseAt(r.at) === null) bad("at"', 'if (false) bad("at"'),
    m(S, "ファイルが無いのを異常にする", 'if (e?.code === "ENOENT") break;', ""),
    m(S, "JSON が壊れていても空にして通す", "return { data: empty, error: why(e) };\n  }\n  const v", "return { data: empty };\n  }\n  const v"),
    m(S, "鳴ってから 7 日たったものを捨てない", "!r.firedAt || now - Date.parse(r.firedAt) <= KEEP_MS", "true"),
    m(S, "ID を使い回す（next を進めない）", "next: data.next + 1, items:", "next: data.next, items:"),
  ],
};
