// أدوات مشتركة لاختبارات الـ Workers: KV وهمي في الذاكرة، وASSETS يرجع صفحة بسيطة.
// نفس الدوال اللي يستعملها الكود من Cloudflare (get/put/list/delete)، باش نجربوا الـ Worker كما هو.

export type FakeKV = ReturnType<typeof fakeKV>;

export function fakeKV() {
  // القيمة نص ولا ملف (ArrayBuffer، زي الأغنية في كروتلاين)، ومعاها metadata زي Cloudflare
  const data = new Map<string, { value: string | ArrayBuffer; ttl?: number; metadata?: unknown }>();
  const read = (key: string, type?: "json" | "arrayBuffer") => {
    const v = data.get(key)?.value ?? null;
    if (v === null || typeof v !== "string") return v;
    return type === "json" ? JSON.parse(v) : v;
  };
  return {
    data,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async get(key: string, type?: "json" | "arrayBuffer"): Promise<any> {
      return read(key, type);
    },
    async getWithMetadata(key: string, type?: "json" | "arrayBuffer") {
      return { value: read(key, type), metadata: data.get(key)?.metadata ?? null };
    },
    async put(key: string, value: string | ArrayBuffer, opts: { expirationTtl?: number; metadata?: unknown } = {}) {
      data.set(key, { value, ttl: opts.expirationTtl, metadata: opts.metadata });
    },
    async delete(key: string) {
      data.delete(key);
    },
    async list({ prefix = "" }: { prefix?: string; cursor?: string } = {}) {
      const keys = [...data.keys()].filter((k) => k.startsWith(prefix)).sort().map((name) => ({ name }));
      return { keys, list_complete: true, cursor: undefined };
    },
  };
}

export const fakeAssets = () => ({
  fetch: async (req: Request | string) => new Response(`asset:${new URL(typeof req === "string" ? req : req.url).pathname}`, { headers: { "content-type": "text/html" } }),
});

/** طلب للـ Worker. body يتحول JSON لوحده */
export function req(path: string, { method = "GET", body, headers = {} }: { method?: string; body?: unknown; headers?: Record<string, string> } = {}) {
  // ملف (Uint8Array) يمشي زي ما هو، والباقي JSON
  const raw = body instanceof Uint8Array;
  return new Request(`https://test.ly${path}`, {
    method,
    headers: { "content-type": raw ? "application/octet-stream" : "application/json", ...headers },
    body: body === undefined ? undefined : raw ? (body as BodyInit) : typeof body === "string" ? body : JSON.stringify(body),
  });
}
