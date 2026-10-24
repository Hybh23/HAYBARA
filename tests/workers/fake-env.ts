// أدوات مشتركة لاختبارات الـ Workers: KV وهمي في الذاكرة، وASSETS يرجع صفحة بسيطة.
// نفس الدوال اللي يستعملها الكود من Cloudflare (get/put/list/delete)، باش نجربوا الـ Worker كما هو.

export type FakeKV = ReturnType<typeof fakeKV>;

export function fakeKV() {
  const data = new Map<string, { value: string; ttl?: number }>();
  return {
    data,
    async get(key: string, type?: "json") {
      const v = data.get(key)?.value ?? null;
      return v !== null && type === "json" ? JSON.parse(v) : v;
    },
    async put(key: string, value: string, opts: { expirationTtl?: number } = {}) {
      data.set(key, { value, ttl: opts.expirationTtl });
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
  return new Request(`https://test.ly${path}`, {
    method,
    headers: { "content-type": "application/json", ...headers },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
}
