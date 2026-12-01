// 文の中の番号の拾い方（画面の refs.js と、サーバーの chat-notice.ts が共有する public/js/ref-scan.js）
import { describe, expect, test } from "bun:test";
import { scanRefs } from "../public/js/ref-scan.js";

const found = (s: string, kinds = "tkms") => scanRefs(s, kinds).map((m: any) => m.text);

describe("番号の拾い方（scanRefs）", () => {
  test("拾う：文の中の番号・つなぎの / と - のあと・文末の点・: のあと・全角", () => {
    expect(found("t1 と m2、k3 と s4")).toEqual(["t1", "m2", "k3", "s4"]);
    expect(found("t1/t2 と t1-t3")).toEqual(["t1", "t2", "t1", "t3"]);
    expect(found("t4. と t5: 確認 と (m6)")).toEqual(["t4", "t5", "m6"]);
    expect(found("ｔ２４ を見る")).toEqual(["t24"]);
  });
  test("拾わない：英数字の続き・0 付き・別の字・時刻・ファイル名・種類の指定外", () => {
    for (const s of ["t2x", "k8s", "5k27", "xs1", "s01", "t①", "T10:30", "t10:30", "t2.micro", "s1.5", "S1", "feature/t3", "foo-t3", "v1.t2"]) expect(found(s)).toEqual([]);
    expect(found("t1 と s2", "t")).toEqual(["t1"]);
  });
  test("拾わない：URL・リンク先・コードの中、?id=・&・# のあと、s3://、AWS のあとの s3", () => {
    for (const s of ["https://example.com/t5?x=s6", "[資料](https://example.com/t7)", "`t3`", "```\nt4\n```", "?id=s2", "a=t3", "&t=t3", "#s3", "s3://bucket", "AWS の s3", "AWS s3", "https://example.com/a,t5", "[資料](docs/a,t7)"]) expect(found(s)).toEqual([]);
    expect(found("[t8](https://example.com/x) と `t3` と t9")).toEqual(["t8", "t9"]); // 見出しの番号と、コードの外は拾う
  });
  test("位置：元の文の位置のまま返す（空白で埋めて探すので、ずれない）", () => {
    const s = "`t1` のあと t2";
    const [m] = scanRefs(s, "t") as any[];
    expect([m.index, s.slice(m.index, m.index + m.text.length)]).toEqual([9, "t2"]);
  });
});
