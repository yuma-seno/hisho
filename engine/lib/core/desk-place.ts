// 秘書の机の置き場所（<ワークスペース>/agents/secretary/desk/）。サーバー（app/desk-instance.ts）と点検（tools/review/audit.ts）は、この 1 か所から読む。
// 副作用のない小さな定義だけ。paths.ts は HISHO_WORKSPACE が無いと投げるため点検は読めず、層の決まり（test/boot.test.ts）で app と tools が読めるのは core なので、ここに置く。
import { join } from "node:path";

export const AGENTS = "agents"; // ワークスペースの下のエージェントの置き場（秘書も含む）
export const SECRETARY = "secretary"; // 秘書の名前（フォルダ名でもある）

// 机のフォルダ。ws はワークスペースの場所（絶対パス）
export const deskDirOf = (ws: string) => join(ws, AGENTS, SECRETARY, "desk");
