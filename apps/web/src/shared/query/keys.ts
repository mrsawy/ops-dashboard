/** `createKeys('clips').of('detail', id)` gives `['clips', 'detail', id]`. */
export const createKeys = <const Feature extends string>(feature: Feature) => ({
  all: [feature] as const,
  of: <const Parts extends readonly unknown[]>(...parts: Parts) => [feature, ...parts] as const,
});
