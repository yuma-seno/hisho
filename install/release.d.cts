// install/release.cjs の型（engine から読むため。node の標準だけの部品なので、手で書く）
export function engineVersion(dir: string, fs?: typeof import("node:fs")): string;
export function compareVersion(a: string, b: string): -1 | 0 | 1;
export function isNewer(version: string, current: string, bad?: string[]): boolean;
export function repository(dir: string, fs?: typeof import("node:fs")): string;
export function assetUrl(repo: string, asset: string, version?: string): string;
export type ReleaseInfo = { version: string; body: string };
export function newerReleases(current: string, bad: string[], o: { repo: string; fetch?: (url: string, init?: any) => Promise<{ status: number; ok: boolean; json(): Promise<unknown> }>; timeoutMs?: number }): Promise<ReleaseInfo[]>;
