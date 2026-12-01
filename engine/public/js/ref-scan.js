// 文の中の番号（TODO の t12・作業の s3・メッセージの m5・チケットの k27）を拾う。
// 画面（refs.js。押すと開くリンクにする）と、サーバー（chat-notice.ts。秘書へ届ける文に番号の行を添える）が、同じ拾い方をする。
// 拾わないもの：URL・markdown のリンク先・コード（`…`・```…```）の中、前が = ? & # / . - _ や英数字（?id=s2・#s3・feature/t3・xt1）、
// 後ろが英数字や _（t2x）・.英数字（t2.micro・s1.5）・:数字（t10:30）・://（s3://）、0 付き（s01）、全角以外の別の字（t①）、AWS のあとの s3
// 拾うもの：t1/t2・t1-t3（つなぎの / と - のあとの番号も）・t4.（文末）・t4: 確認

const FULL = /[！-～]/g;
// 全角の英数字（ｔ２４）だけ半角にそろえる（字数は変わらない。丸数字などは変えない）
const half = (s) => s.replace(FULL, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));

// 番号を探さない所（同じ長さの空白に置き換える。位置は元の文と同じ）
const SKIP = [/```[\s\S]*?```/g, /`[^`\n]*`/g, /\]\([^)]*\)/g, /https?:\/\/[A-Za-z0-9\-._~:/?#[\]@!$&'()*+,;=%]+/g];

const BODY = String.raw`([1-9]\d*)(?![A-Za-z0-9_])(?!\.[A-Za-z0-9])(?!:\d)(?!://)`;

// 拾った番号 { kind, n（数字の文字列）, text（元の文の字）, index } を、出てきた順に返す。kinds は拾う種類の文字（"ts"・"tkms"）
export function scanRefs(text, kinds = "ts") {
  let s = half(String(text ?? ""));
  for (const re of SKIP) s = s.replace(re, (m) => " ".repeat(m.length));
  const start = new RegExp(String.raw`(?<![A-Za-z0-9_.\-/=?&#]|AWS\s*(?:の\s*)?)([${kinds}])` + BODY, "g");
  const next = new RegExp(`([${kinds}])` + BODY, "y");
  const out = [];
  const add = (m) => out.push({ kind: m[1], n: m[2], text: m[0], index: m.index });
  for (let m; (m = start.exec(s)); ) {
    add(m);
    let end = m.index + m[0].length;
    // t1/t2・t1-t3：つなぎのあとの番号も拾う
    while (s[end] === "/" || s[end] === "-") {
      next.lastIndex = end + 1;
      const m2 = next.exec(s);
      if (!m2) break;
      add(m2);
      end = m2.index + m2[0].length;
    }
    start.lastIndex = end;
  }
  return out;
}
