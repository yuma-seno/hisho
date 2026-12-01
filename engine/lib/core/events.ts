// 核の出来事の配り先（設計 2 章「出来事（CoreEvent）」）。同期で emit し、購読側の例外は核に出さない。順序は保つ
export class Emitter<E> {
  private subs = new Set<(e: E) => void>();
  constructor(private onError: (err: unknown) => void = () => {}) {}
  on(f: (e: E) => void): () => void {
    this.subs.add(f);
    return () => void this.subs.delete(f);
  }
  emit(e: E) {
    for (const f of [...this.subs]) {
      try {
        f(e);
      } catch (err) {
        try {
          this.onError(err);
        } catch {}
      }
    }
  }
}
