// 仕事の図の計算と検査（public/js/flow-logic.js）：状態、前後、図の検査、カードの検査、通知の差分。
// ノードは 1 種類で、in（親）と after（先に終わる必要があるノード）を持つ。誰の番かは保存せず、毎回計算する
import { describe, expect, test } from "bun:test";
// @ts-ignore 画面の JS には型がない
import * as L from "../public/js/flow-logic.js";

const AT = "2026-12-31T00:00:00Z";
const N = (id: string, o: Record<string, any> = {}): any => ({ id, title: id, after: [], askRev: 0, createdAt: AT, updatedAt: AT, ...o });
// 検査を通る葉（人の葉に要る quote と、葉に要る priority を持つ）
const leaf = (id: string, o: Record<string, any> = {}) => N(id, { kind: "hand", priority: 50, quote: "依頼の文", ...o });

const option = (value: string) => ({ value, label: `案${value}`, outcome: "こうなる", good: "良い点", risk: "危うさ" });
const card = (o: Record<string, any> = {}): any => ({
  background: "これまで",
  problem: "困っていること",
  ask: "どちらにしますか",
  options: [option("A"), option("B")],
  recommend: { value: "A", why: "早い" },
  meanwhile: "下書きを進める",
  unknown: [],
  ...o,
});
const decide = (id: string, o: Record<string, any> = {}) => leaf(id, { kind: "decide", card: card(), askRev: 1, ...o });

const stateOf = (nodes: any[], id: string, answers: any[] = []) => {
  const M = L.model(nodes, answers);
  return [M.state(M.byId.get(id)), M.screen(M.byId.get(id))];
};

describe("葉の状態", () => {
  const before = leaf("p", { kind: "ai" });
  const rows: [string, any[], any[], string, string][] = [
    ["doneAt があれば済（前が終わっていなくても）", [before, leaf("x", { after: ["p"], doneAt: AT })], [], "done", "done"],
    ["前が終わっていなければ、これから", [before, leaf("x", { after: ["p"] })], [], "later", "later"],
    ["種類がなければ、これから（中身も種類もない箱を番にしない）", [N("x")], [], "later", "later"],
    ["ai は AI作業中", [leaf("x", { kind: "ai" })], [], "ai", "ai"],
    ["wait は待ち", [leaf("x", { kind: "wait" })], [], "wait", "wait"],
    ["カードのない decide は、問いの準備中（AI作業中）", [leaf("x", { kind: "decide" })], [], "preparing", "ai"],
    ["今の版への回答があれば、回答済み（AI作業中）", [decide("x", { askRev: 2 })], [{ node: "x", rev: 2 }], "answered", "ai"],
    ["前の版への回答しかなければ、あなたの番", [decide("x", { askRev: 2 })], [{ node: "x", rev: 1 }], "you", "you"],
    ["残りは、あなたの番", [leaf("x", { kind: "check" })], [], "you", "you"],
    ["前が済んでいれば、あなたの番", [leaf("p", { doneAt: AT }), leaf("x", { after: ["p"] })], [], "you", "you"],
  ];
  for (const [name, nodes, answers, state, screen] of rows)
    test(name, () => expect(stateOf(nodes, "x", answers)).toEqual([state, screen]));
});

describe("親と前後", () => {
  const nodes = [
    N("p"),
    decide("a", { in: "p" }),
    N("g", { in: "p", after: ["a"] }),
    leaf("g1", { in: "g", kind: "ai" }),
    leaf("z", { in: "p", kind: "check", after: ["g"] }),
  ];
  const M = L.model(nodes);

  test("親の after は中の葉にかかり、親の番は中の葉から決まる", () => {
    expect(stateOf(nodes, "g1")).toEqual(["later", "later"]);
    expect(stateOf(nodes, "p")).toEqual(["you", "you"]);
  });
  test("葉がすべて済めば、親も済", () => {
    expect(stateOf([N("p"), leaf("x", { in: "p", doneAt: AT })], "p")).toEqual(["done", "done"]);
  });
  test("準備中と回答済みの葉は、親では AI作業中に数える", () => {
    const boxed = [N("p"), leaf("x", { in: "p", kind: "decide" }), decide("y", { in: "p" })];
    expect(stateOf(boxed, "p", [{ node: "y", rev: 1 }])).toEqual(["ai", "ai"]);
  });
  test("前後のつながりは、親でも葉でも同じ引き方", () => {
    expect([...M.before("z")].sort()).toEqual(["a", "g1"]);
    expect(M.directBefore(M.byId.get("g1"))).toEqual(["a"]);
    expect(M.directAfter(M.byId.get("g1"))).toEqual(["z"]);
  });
  test("閉じた親には、矢印をまとめて付ける", () => {
    expect(M.edges("p", new Set(["p"])).map((e: { id: string }) => e.id)).toEqual(["a>g", "g>z"]);
  });
});

// errors の 1 件が、挙げた語（ノードの ID や欄の名前）をすべて含む
const expectError = (nodes: any[], ...words: string[]) => {
  const { errors } = L.checkNodes(nodes);
  expect(errors.some((e: string) => words.every((w) => e.includes(w)))).toBe(true);
};
const expectOk = (nodes: any[]) => expect(L.checkNodes(nodes).errors).toEqual([]);

describe("図の検査", () => {
  test("正しい図は、エラーも警告もない", () => {
    expect(L.checkNodes([N("box"), leaf("x", { in: "box" }), decide("y", { in: "box", after: ["x"] })])).toEqual({ errors: [], warnings: [] });
  });
  test("存在しない ID は、in でも after でもエラー", () => {
    expectError([leaf("x", { in: "nobox" })], "x", "nobox");
    expectError([leaf("x", { after: ["noprev"] })], "x", "noprev");
  });
  test("in の循環はエラー", () => {
    expectError([N("box1", { in: "box2" }), N("box2", { in: "box1" }), leaf("x", { in: "box1" })], "box1");
  });
  test("after の循環はエラー", () => {
    expectError([leaf("x1", { after: ["x2"] }), leaf("x2", { after: ["x1"] })], "x1", "x2");
  });
  test("箱をまたぐ after の循環は、葉まで開いて見つける", () => {
    expectError(
      [N("box1", { after: ["y2"] }), leaf("x1", { in: "box1" }), N("box2"), leaf("y1", { in: "box2", after: ["x1"] }), leaf("y2", { in: "box2", after: ["y1"] })],
      "x1",
      "y1",
    );
  });
  test("祖先・子孫・自分を指す after はエラー", () => {
    expectError([N("top"), N("mid", { in: "top" }), leaf("x", { in: "mid", after: ["top"] })], "x", "top");
    expectError([N("top", { after: ["x"] }), N("mid", { in: "top" }), leaf("x", { in: "mid" })], "top", "x");
    expectError([leaf("x", { after: ["x"] })], "x");
  });
  test("kind が残った親はエラー", () => {
    expectError([leaf("box"), leaf("x", { in: "box" })], "box", "kind");
  });
  test("1 つの箱が 10 個を超えたら、警告だけ", () => {
    const box = (n: number) => [N("box"), ...Array.from({ length: n }, (_, i) => leaf(`x${i}`, { in: "box" }))];
    expect(L.checkNodes(box(10)).warnings).toEqual([]);
    const over = L.checkNodes(box(11));
    expect(over.errors).toEqual([]);
    expect(over.warnings).toHaveLength(1);
    expect(over.warnings[0]).toContain("box");
  });
  test("題名はどのノードにも要る", () => {
    expectError([leaf("x", { title: " " })], "x", "title");
  });
  test("priority は葉に必須で、0〜100 の整数", () => {
    for (const priority of [undefined, -1, 101, 1.5]) expectError([leaf("x", { priority })], "x", "priority");
  });
  test("人の葉は、quote か link を自分か祖先に持つ", () => {
    for (const kind of ["check", "hand", "teach"]) expectError([leaf("x", { kind, quote: undefined })], "x", "quote");
    expectError([decide("x", { quote: undefined })], "x", "quote");
    expectOk([leaf("x", { quote: undefined, link: "https://example.com/" })]);
    expectOk([N("top", { quote: "依頼の文" }), N("mid", { in: "top" }), leaf("x", { in: "mid", quote: undefined })]);
    expectOk([leaf("x", { kind: "ai", quote: undefined }), leaf("y", { kind: "wait", who: "相手", quote: undefined })]);
  });
});

const table = { type: "table", cols: [["a", "案A"], ["b", "案B"]], rows: [["費用", ["ok", "10 万円"], ["", "20 万円"]]], by: "choice", pick: "a" };
const timeline = { type: "timeline", from: "2026-12-01", to: "2026-12-31", plans: { a: [["開発", "2026-12-01", "2026-12-10"], ["確認", "2026-12-10", "2026-12-20", "warn"]] }, mark: ["2026-12-25", "納期"] };

describe("カードの検査", () => {
  const check = (o: Record<string, any>) => [decide("x", { card: card(o) })];

  test("decide のカードは、fields と materials 以外が必須", () => {
    for (const key of ["background", "problem", "ask", "options", "recommend", "meanwhile", "unknown"]) expectError(check({ [key]: undefined }), "x", key);
    for (const key of ["background", "problem", "ask", "meanwhile"]) expectError(check({ [key]: " " }), "x", key);
  });
  test("案の欄は、どれも必須", () => {
    for (const key of ["value", "label", "outcome", "good", "risk"]) expectError(check({ options: [{ ...option("A"), [key]: "" }, option("B")] }), "x", key);
  });
  test("案は 2〜4 個で、値は重ならず、other は使えない", () => {
    expectError(check({ options: [option("A")] }), "x", "options");
    expectError(check({ options: ["A", "B", "C", "D", "E"].map(option) }), "x", "options");
    expectError(check({ options: [option("A"), option("A")] }), "x", "options");
    expectError(check({ options: [option("A"), option("other")] }), "x", "other");
    expectOk(check({ options: ["A", "B", "C", "D"].map(option) }));
  });
  test("おすすめは、実在する案だけを指す", () => {
    expectError(check({ recommend: { value: "Z", why: "早い" } }), "x", "recommend");
    expectError(check({ recommend: { value: "A", why: "" } }), "x", "recommend");
  });
  test("問いは 80 字、これまでと困っていることは 120 字、案の各欄は 60 字まで", () => {
    const long = (n: number) => "字".repeat(n);
    expectOk(check({ ask: long(80), background: long(120), problem: long(120), options: [{ ...option("A"), outcome: long(60) }, option("B")] }));
    expectError(check({ ask: long(81) }), "x", "ask");
    expectError(check({ background: long(121) }), "x", "background");
    expectError(check({ problem: long(121) }), "x", "problem");
    for (const key of ["label", "outcome", "good", "risk"]) expectError(check({ options: [{ ...option("A"), [key]: long(61) }, option("B")] }), "x", key);
  });
  test("decide でないノードは、カードがなくても、問いだけのカードでもよい", () => {
    expectOk([leaf("x"), leaf("y", { kind: "teach", card: { ask: "教えてください" } }), leaf("z", { kind: "ai" })]);
  });
  test("カードのない decide は、題名だけで図に置ける", () => {
    expectOk([leaf("x", { kind: "decide" })]);
  });
  test("回答欄（options・fields）を持てるのは、人の葉だけ", () => {
    const fields = [{ key: "f", type: "text", label: "欄" }];
    for (const c of [{ ask: "問い", fields }, card()]) {
      expectError([leaf("x", { kind: "ai", card: c })], "x");
      expectError([N("box", { card: c }), leaf("x", { in: "box" })], "box");
    }
  });
  test("when は、前にある欄の実在する値だけを指せる", () => {
    const radio = { key: "r", type: "radio", label: "欄", options: [{ value: "1", label: "一" }] };
    const text = { key: "t", type: "text", label: "欄", when: { r: "1" } };
    expectOk(check({ fields: [radio, text] }));
    expectOk(check({ fields: [{ ...text, when: { choice: "other" } }] }));
    expectError(check({ fields: [text, radio] }), "x", "when");
    expectError(check({ fields: [radio, { ...text, when: { r: "2" } }] }), "x", "when");
  });
  test("欄の key は重ならず、自動で付く欄の名前は使えない。選ぶ欄には選択肢が要る", () => {
    const f = { key: "f", type: "text", label: "欄" };
    expectError(check({ fields: [f, f] }), "x", "f");
    for (const key of ["choice", "note", "a.b"]) expectError(check({ fields: [{ ...f, key }] }), "x", key);
    for (const type of ["radio", "checks", "select"]) expectError(check({ fields: [{ ...f, type }] }), "x", "options");
  });
  test("自由入力付きの選択肢は、ラジオボタンとチェックボックスだけ", () => {
    const options = [{ value: "1", label: "一", text: { label: "詳しく", required: true } }];
    for (const type of ["radio", "checks"]) expectOk(check({ fields: [{ key: "f", type, label: "欄", options }] }));
    expectError(check({ fields: [{ key: "f", type: "select", label: "欄", options }] }), "x", "text");
  });
  test("材料は 7 種で、画像と動画には現物かイメージかが必須", () => {
    const materials = [
      table,
      timeline,
      { type: "images", shows: "actual", items: [["a.png", "画面"]] },
      { type: "video", shows: "mockup", src: "a.mp4" },
      { type: "quote", text: "引用" },
      { type: "link", url: "https://example.com/" },
      { type: "html", html: "<p>説明</p>" },
    ];
    expectOk(check({ materials }));
    for (const type of ["images", "video"]) {
      const m = materials.find((x) => x.type === type);
      expectError(check({ materials: [{ ...m, shows: undefined }] }), "x", "shows");
    }
    expectError(check({ materials: [{ type: "audio" }] }), "x", "audio");
  });
  // 画面が描けない形は、材料より後ろの回答欄まで出なくなる
  test("表の中の形が違えば断る", () => {
    const bad: [string, Record<string, any>][] = [
      ["cols", { cols: [] }],
      ["cols", { cols: ["案A", "案B"] }],
      ["cols", { cols: { a: "案A" } }],
      ["rows", { rows: [] }],
      ["rows", { rows: [{ name: "費用", a: "10 万円" }] }],
      ["rows", { rows: [["費用", "10 万円", "20 万円"]] }],
      ["rows", { rows: [["費用", ["ok", "10 万円"]]] }], // 列より少ない
      ["rows", { rows: [["費用", ["good", "10 万円"], ["", "20 万円"]]] }],
      ["rows", { rows: [["費用", ["ok", 10], ["", "20 万円"]]] }],
    ];
    for (const [key, o] of bad) expectError(check({ materials: [{ ...table, ...o }] }), "x", `table の ${key}`);
  });
  test("日程の中の形が違えば断る", () => {
    const bar = ["開発", "2026-12-01", "2026-12-10"];
    const bad: [string, Record<string, any>][] = [
      ["from", { from: "12/1" }],
      ["to", { to: 20261231 }],
      ["to", { to: "2026-12-01" }], // from より後でない
      ["plans", { plans: {} }],
      ["plans", { plans: [[bar]] }],
      ["plans", { plans: { a: { 開発: bar } } }],
      ["plans", { plans: { a: [{ name: "開発" }] } }],
      ["plans", { plans: { a: [["開発", "2026-12-01"]] } }],
      ["plans", { plans: { a: [["開発", "2026-12-01", "12/10"]] } }],
      ["plans", { plans: { a: [[...bar, "red"]] } }],
      ["mark", { mark: "2026-12-25" }],
      ["mark", { mark: ["納期", "2026-12-25"] }],
    ];
    for (const [key, o] of bad) expectError(check({ materials: [{ ...timeline, ...o }] }), "x", `timeline の ${key}`);
  });
});

describe("通知の差分", () => {
  // before の x を、patch の分だけ変えて比べる
  const change = (before: any, patch: Record<string, any>, opts: Record<string, any> = {}) => {
    const after = { ...before, ...patch };
    const { nodes, notify } = L.turnChanges([before], [after], opts);
    return { notify, askRev: nodes.find((n: any) => n.id === before.id).askRev };
  };
  const fields = [{ key: "f", type: "radio", label: "欄", required: false, options: [{ value: "1", label: "一" }, { value: "2", label: "二" }] }];
  const mine = decide("x", { card: card({ fields }) });

  test("あなたの番でなかったものが番になったら、出す", () => {
    const p = leaf("p", { kind: "ai" });
    const x = leaf("x", { after: ["p"] });
    expect(L.turnChanges([p, x], [{ ...p, doneAt: AT }, x]).notify).toEqual(["x"]);
    expect(L.turnChanges([], [leaf("y")]).notify).toEqual(["y"]);
    expect(change(leaf("x", { kind: "decide" }), { card: card() }).notify).toEqual(["x"]);
  });
  test("聞き直し（版を上げる）で番に戻ったら、出す", () => {
    expect(change(mine, { askRev: 2 }, { answers: [{ node: "x", rev: 1 }] })).toEqual({ notify: ["x"], askRev: 2 });
  });

  const withField = (o: Record<string, any>) => ({ card: card({ fields: [{ ...fields[0], ...o }] }) });
  const formChanges: [string, Record<string, any>][] = [
    ["欄の種類", withField({ type: "select" })],
    ["欄の値", withField({ options: [{ value: "1", label: "一" }, { value: "3", label: "二" }] })],
    ["欄の必須", withField({ required: true })],
    ["欄の条件", withField({ when: { choice: "A" } })],
  ];
  for (const [name, patch] of formChanges)
    test(`番の間に${name}が変わったら、版を上げて出す（reword でも）`, () => {
      expect(change(mine, patch)).toEqual({ notify: ["x"], askRev: 2 });
      expect(change(mine, patch, { reword: ["x"] })).toEqual({ notify: ["x"], askRev: 2 });
    });

  const textChanges: [string, Record<string, any>][] = [
    ["問い", { card: card({ fields, ask: "どれにしますか" }) }],
    ["案", { card: card({ fields, options: [{ ...option("A"), risk: "別の危うさ" }, option("B")] }) }],
    ["欄の名前", withField({ label: "別の名前" })],
  ];
  for (const [name, patch] of textChanges)
    test(`番の間に${name}の文が変わったら、版を上げて出す。reword なら、どちらもしない`, () => {
      expect(change(mine, patch)).toEqual({ notify: ["x"], askRev: 2 });
      expect(change(mine, patch, { reword: ["x"] })).toEqual({ notify: [], askRev: 1 });
    });

  test("番の間に期限が変わったら、版はそのままで出す", () => {
    expect(change(mine, { due: "2027-01-10" })).toEqual({ notify: ["x"], askRev: 1 });
  });

  const quiet: [string, Record<string, any>][] = [
    ["これまで", { card: card({ fields, background: "別" }) }],
    ["困っていること", { card: card({ fields, problem: "別" }) }],
    ["おすすめ", { card: card({ fields, recommend: { value: "B", why: "安い" } }) }],
    ["待つ間", { card: card({ fields, meanwhile: "別" }) }],
    ["材料", { card: card({ fields, materials: [{ type: "quote", text: "引用" }] }) }],
    ["メモ", { memo: "メモ", memoAt: AT }],
    ["優先度", { priority: 90 }],
  ];
  for (const [name, patch] of quiet)
    test(`番の間に${name}が変わっても、出さない`, () => expect(change(mine, patch)).toEqual({ notify: [], askRev: 1 }));

  test("番でない間の問いの変化は、版だけ上げる", () => {
    const p = leaf("p", { kind: "ai" });
    const x = { ...mine, after: ["p"] };
    const got = L.turnChanges([p, x], [p, { ...x, card: card({ fields, ask: "別の問い" }) }]);
    expect(got.notify).toEqual([]);
    expect(got.nodes.find((n: any) => n.id === "x").askRev).toBe(2);
  });
  test("回答済みの問いが変わったら、番に戻るので出す", () => {
    const answers = [{ node: "x", rev: 1 }];
    expect(change(mine, { card: card({ fields, ask: "別の問い" }) }, { answers })).toEqual({ notify: ["x"], askRev: 2 });
    expect(change(mine, { card: card({ fields, ask: "別の問い" }) }, { answers, reword: ["x"] })).toEqual({ notify: [], askRev: 1 });
  });
});

describe("済んだ流れ（図で隠すもの）", () => {
  const done = (id: string, o: Record<string, any> = {}) => leaf(id, { doneAt: AT, ...o });
  const settled = (nodes: any[], peek?: string) => [...L.model(nodes).settled(peek)].sort();

  const rows: [string, any[], string[]][] = [
    ["前後のない済みは隠し、未完了は残す", [done("a"), leaf("u")], ["a"]],
    ["前後がすべて済みなら、鎖ごと隠す", [done("a"), done("b", { after: ["a"] })], ["a", "b"]],
    ["未完了より前の済みは、何段前でも残す", [done("a"), done("b", { after: ["a"] }), leaf("u", { after: ["b"] })], []],
    ["未完了より後ろの済みは、何段後ろでも残す", [leaf("u"), done("a", { after: ["u"] }), done("b", { after: ["a"] })], []],
    ["未完了につながる鎖から分かれた済みの枝は隠す", [done("a"), done("d", { after: ["a"] }), leaf("u", { after: ["a"] })], ["d"]],
    ["すべて済みのまとまりは、中ごと隠す", [N("p"), done("x", { in: "p" }), done("y", { in: "p" })], ["p", "x", "y"]],
    ["未完了のある親の下でも、つながりのない済みの子は隠す", [N("p"), done("x", { in: "p" }), leaf("u", { in: "p" })], ["x"]],
    ["まとまりに付いた after の先は、未完了の前なので残す", [done("a"), N("g", { after: ["a"] }), leaf("u", { in: "g" })], []],
    ["まとまりを after で指す未完了があれば、中の済みも残す", [N("g"), done("x", { in: "g" }), done("y", { in: "g" }), leaf("u", { after: ["g"] })], []],
    ["別の木を指す after も数える", [N("p"), done("a", { in: "p" }), N("q"), leaf("u", { in: "q", after: ["a"] })], []],
  ];
  for (const [name, nodes, ids] of rows) test(name, () => expect(settled(nodes)).toEqual(ids));

  // 隠れたノードへ飛ぶときは、そのノードを指して呼ぶ
  const nodes = [N("p"), N("g", { in: "p" }), done("x", { in: "g" }), done("y", { in: "g" }), done("z", { in: "p" }), leaf("u", { in: "p" }), done("other")];
  test("見に行った済みのノードは、隠れていた一番外のまとまりごと出す", () => {
    expect(settled(nodes)).toEqual(["g", "other", "x", "y", "z"]);
    expect(settled(nodes, "x")).toEqual(["other", "z"]);
  });
  test("隠れていないノードや、ないノードを指しても変わらない", () => {
    for (const peek of ["u", "p", "nonode"]) expect(settled(nodes, peek)).toEqual(settled(nodes));
  });

  test("隠したノードとの矢印は、閉じた親に束ねた分も出さない", () => {
    const M = L.model([N("p"), done("a", { in: "p" }), N("g", { in: "p" }), done("d", { in: "g", after: ["a"] }), leaf("v", { in: "g" }), leaf("u", { in: "p", after: ["a"] })]);
    const ids = (gone?: Set<string>) => M.edges("p", new Set(["p"]), gone).map((e: { id: string }) => e.id);
    expect(ids()).toEqual(["a>g", "a>u"]);
    expect(ids(M.settled())).toEqual(["a>u"]);
  });
});
