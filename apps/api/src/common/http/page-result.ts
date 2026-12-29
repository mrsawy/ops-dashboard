import type { PageMeta } from 'ops-shared';

/** One page of a list. The interceptor writes it as `{ data, meta }`. */
export class PageResult<Item> {
  private constructor(
    readonly items: Item[],
    readonly meta: PageMeta,
  ) {}

  static of<Item>(all: Item[], page: number, pageSize: number): PageResult<Item> {
    const totalPages = Math.max(1, Math.ceil(all.length / pageSize));
    const start = (page - 1) * pageSize;
    return new PageResult(all.slice(start, start + pageSize), {
      page,
      pageSize,
      total: all.length,
      totalPages,
    });
  }
}
