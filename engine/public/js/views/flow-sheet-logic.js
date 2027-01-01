// 仕事の画面のスマホ幅では、ノードの詳細が下から開くシートになって図と一覧を覆う。詳細を「いつ開くか」をここで決める

// 詳細の欄に出すノード。sheetShut は、選んだまま（図の強調は残して）シートだけを閉じておく印
export const panelId = (selected, sheetShut, narrow) => (narrow && sheetShut ? null : selected);

// 「あなたの番」で出すノード。スマホ幅で先頭を自動で選ぶと、開いたとたんに一覧が隠れる
export const firstPick = (selected, listClosed, narrow, first) => (selected || listClosed || narrow ? selected : first);

// 行き先が変わったあとの sheetShut。from は前のタブ（画面を開いた直後は null）。
// ノードを指した行き先は開き、タブの切り替えだけなら切り替えた先を隠さない
export function shutOnRoute(sheetShut, from, tab, focus) {
  if (focus) return false;
  return from && from !== tab ? true : sheetShut;
}
