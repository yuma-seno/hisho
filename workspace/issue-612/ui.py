def sub(p, a, b, n=1):
    s = open(p).read()
    assert s.count(a) == n, (p, a, s.count(a))
    open(p, 'w').write(s.replace(a, b))
p='public/js/views/flow-words.js'
sub(p, '''export const who = (x) => {
  if (!x.who) return "";
  if (x.kind === "wait") return `<span class="fl-ext">${esc(x.who)}</span>`;
  return `${avatar(x.who === "秘書" ? SECRETARY : x.who, x.who, "xs")}<span>${esc(x.who)}</span>`;
};
''', '''// 担当・相手の札。色は、待っている相手と AI を分ける
const nameTag = (name, kind) => `<span class="fl-tag${kind === "wait" || kind === "ai" ? ` k-${kind}` : ""}" title="${esc(name)}">${esc(name)}</span>`;
export const who = (x) => (x.who ? nameTag(x.who, x.kind) : "");
// 親の箱の札：済んでいない中の作業の担当を、同じ名前は 1 回ずつ。待っている相手が先
export function owners(M, x) {
  const open = M.leavesOf(x).filter((l) => !l.doneAt && l.who);
  const kinds = new Map([...open.filter((l) => l.kind === "wait"), ...open.filter((l) => l.kind !== "wait")].reverse().map((l) => [l.who, l.kind]));
  return [...kinds].reverse().map(([name, kind]) => nameTag(name, kind)).join("");
}
''')
s=open(p).read()
s=s.replace('import { avatar, dayKey, esc, isDue, SECRETARY } from "../util.js";','import { dayKey, esc, isDue } from "../util.js";')
# 名前ごとに 1 件。同じ名前は wait を優先して、出た順に並べる
a=s.index('  const open = M.leavesOf(x)'); b=s.index('}\n', s.index('return [...kinds]'))
s=s[:a]+'''  const open = M.leavesOf(x).filter((l) => !l.doneAt && l.who);
  const names = new Map();
  for (const l of [...open.filter((l) => l.kind === "wait"), ...open.filter((l) => l.kind !== "wait")]) if (!names.has(l.who)) names.set(l.who, l.kind);
  return [...names].map(([name, kind]) => nameTag(name, kind)).join("");
'''+s[b:]
open(p,'w').write(s)
p='public/js/views/flow.js'
sub(p, 'line, stateLabel, who }', 'line, owners, stateLabel, who }')
sub(p, '`<div class="fl-note">${esc(line(M, x))}</div>` +', '`<div class="fl-note">${parent ? owners(M, x) : ""}${esc(line(M, x))}</div>` +')
p='public/style.css'
sub(p, '.fl-head { display: flex; align-items: center; gap: 8px; }', '''.fl-tag { display: inline-block; flex: none; max-width: 100%; box-sizing: border-box; padding: 0 8px; border: 1px solid currentColor; border-radius: 999px; background: var(--surface); color: var(--text-2); font-size: 11.5px; font-weight: 700; line-height: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fl-tag.k-ai { color: var(--fl-ai); }
.fl-tag.k-wait { color: var(--warn); }
.s-done .fl-tag { color: var(--muted); }
.fl-note .fl-tag { max-width: 8em; margin-right: 4px; vertical-align: top; }
.fl-head { display: flex; align-items: center; gap: 8px; }''')
sub(p, '.fl-ext, .fl-html { margin-top: 10px; }', '.fl-html { margin-top: 10px; }')
