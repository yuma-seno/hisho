// 仕事の図のノード・判断カード・回答欄の型。計算と検査は public/js/flow-logic.js と flow-form.js（画面と共用するので JS）
import type { By, Weight } from "./desk-types.ts";

export type Kind = "decide" | "check" | "hand" | "teach" | "ai" | "wait";

export type Node = {
  id: string; // 新規は n1…。前の版から移したものは t12・s3 のまま
  title: string;
  in?: string; // 親。無ければ一番上（プロジェクト）
  after: string[]; // 何の後か。親にも書ける
  kind?: Kind; // 葉だけ
  who?: string; // 担当の記録
  priority?: number;
  weight?: Weight;
  mins?: number;
  due?: string;
  urgent?: boolean;
  note?: string; // 箱に出す 1 行
  memo?: string;
  memoAt?: string;
  quote?: string;
  link?: string;
  card?: Card;
  askRev: number; // 問いの版
  oldTodo?: string;
  createdAt: string;
  updatedAt: string;
  doneAt?: string;
  doneBy?: By;
  doneNote?: string;
  dropped?: boolean;
};

// decide では fields と materials 以外が必須。ほかの種類では、どれも省ける（checkNodes が見る）
export type Card = {
  background?: string; // これまで
  problem?: string; // 困っていること
  ask?: string; // 決めてほしいこと
  options?: Option[];
  recommend?: { value: string; why: string };
  meanwhile?: string; // 返事を待つ間に続けること
  unknown?: string[]; // 分かっていないこと。無ければ []
  materials?: Material[];
  fields?: Field[]; // 案を選ぶ以外の回答欄
};

export type FreeText = { label: string; required: boolean };
export type Option = { value: string; label: string; outcome: string; good: string; risk: string; text?: FreeText };

export type Field = {
  key: string;
  type: "radio" | "checks" | "check" | "select" | "text" | "textarea";
  label: string;
  options?: { value: string; label: string; desc?: string; text?: FreeText }[];
  required?: boolean;
  when?: Record<string, string | boolean | string[]>; // 前にある欄の値
  placeholder?: string;
};

type Shows = "actual" | "mockup"; // 現物・イメージ
export type Material = { title?: string } & (
  | { type: "table"; cols: [string, string][]; rows: [string, ...[string, string][]][]; by?: string; pick?: string }
  | { type: "timeline"; from: string; to: string; plans: Record<string, [string, string, string, string?][]>; mark?: [string, string]; by?: string; pick?: string }
  | { type: "images"; shows: Shows; items: [string, string][] }
  | { type: "video"; shows: Shows; src: string; poster?: string; caption?: string }
  | { type: "quote"; text: string; from?: string; full?: string }
  | { type: "link"; url: string }
  | { type: "html"; html: string }
);

export type Answer = { node: string; rev: number };
