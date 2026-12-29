export interface PageMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface DataEnvelope<Data> {
  data: Data;
}

export interface PageEnvelope<Item> {
  data: Item[];
  meta: PageMeta;
}

export interface ErrorEnvelope {
  error: { code: string; message: string; details?: string[] };
}
