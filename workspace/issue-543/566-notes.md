# #566 実装メモ（テストの PR を出した時点）
- base の bun test：2023 pass / 37 fail。失敗名は 566-base-fails.txt
- 方針
  - git mv engine/lib/web/fileview.ts engine/lib/core/fileview.ts（core から resolveReal を使うため。import 元：web/http, viewdeps, openfile, more, ws と test。docs/dev/design.md の場所の記述も直す）
  - engine/lib/core/card-media.ts：keepMedia(card, workspace)。images.items[i][0]・video.src・video.poster を解いて desk/media/<sha256>.<拡張子> に写し（tmp→rename）、src を /api/media/<名前> に置き換える。jpeg は jpg。写し済みの /api/media/ は実在すれば通す
  - tools.ts node_edit：handler を async にし、写しを unseen() より前に await（unseen と保存の間に待ちを入れない）
  - web/http.ts：/api/media/<名前>（GET/HEAD、Range、206/416、名前は ^[0-9a-f]{64}\.(png|jpg|webp|gif|mp4|webm)$）。fromOwnPage の後
  - docs/dev/design.md に材料の写しと配信を足す
