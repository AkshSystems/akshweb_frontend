import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";

process.env.SUPABASE_URL = "https://example.supabase.co";
process.env.SUPABASE_SECRET_KEY = "test-placeholder-not-a-real-key";
process.env.JWT_SECRET = "test-secret-only-not-for-production";

test("Vercel function handles direct and rewritten API routes without hitting real services", async t => {
  const { default: handler } = await import("../api/index.js");
  const server = createServer(handler);
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  for (const path of ["/api/health", "/api/index?__aksh_route=health"]) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).status, "ok");
  }
  for (const path of ["/api/contacts", "/api/index?__aksh_route=contacts"]) {
    assert.equal((await fetch(base + path)).status, 401);
    const invalid = await fetch(base + path, {method: "POST", headers: {"content-type":"application/json"}, body: "{}"});
    assert.equal(invalid.status, 422);
  }
  assert.equal((await fetch(base + "/api/not-found")).status, 404);
});
