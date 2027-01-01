// 仕事の図のノード・判断カード・回答欄の型。計算と検査は public/js/flow-logic.js と flow-form.js（画面と共用するので JS）
import type { By, Weight } from "./desk-types.ts";

export type Kind = "decide" | "check" | "hand" | "teach" | "ai" | "wait";

export type Node = {
  id: string; // 新規は n1…。前の版から移したものは t12・s3 のまま
  title: string;
  in?: string; // 親。無ければ一番上（プロジェクト）
  after: string[]; // 何の後か。親にも書ける
  kind?: Kind; // 葉だけ
  who?: string; // 担当・相手の名前（wait には必須）
  priority?: number;
  weight?: Weight;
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

// decide では html・options・recommend が必須。ほかの種類では、どれも省ける（checkNodes が見る）
export type Card = {
  html?: string; // 説明。順番と構成は自由な HTML（危ないものは public/js/card-safe.js の決まりで断り、取り除く）
  options?: Option[];
  recommend?: string; // おすすめの案の value
  fields?: Field[]; // 案を選ぶ以外の回答欄
};

export type FreeText = { label: string; required: boolean };
export type Option = { value: string; label: string; desc?: string; text?: FreeText };

export type Field = {
  key: string;
  type: "radio" | "checks" | "check" | "select" | "text" | "textarea";
  label: string;
  options?: { value: string; label: string; desc?: string; text?: FreeText }[];
  required?: boolean;
  when?: Record<string, string | boolean | string[]>; // 前にある欄の値
  placeholder?: string;
};

export type Answer = { node: string; rev: number };
