import "./preload.ts";
// 共通の試験を、取り込み口の偽物に流す（芯の試験は登録ファイルを使わず、偽物を直接渡す）
import { contract } from "./contract.ts";
import { makeFake } from "./fake-source.ts";

contract("偽の取り込み口", (deps) => makeFake(deps));
