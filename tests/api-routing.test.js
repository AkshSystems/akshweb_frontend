import { csrfHeaders } from "./helpers/csrf.js";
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
    const invalid = await fetch(base + path, {method: "POST", headers: {"content-type":"application/json",...(await csrfHeaders(base+"/api"))}, body: "{}"});
    assert.equal(invalid.status, 422);
  }
  // Public writes reject browser requests missing our custom header or from a foreign origin.
  for(const route of ["contacts","applications"]){
    for(const headers of [{"Content-Type":"application/json"},{"Content-Type":"application/json","X-Aksh-Request":"1","Origin":"https://foreign.invalid"},{"Content-Type":"application/json","X-Aksh-Request":"1","Sec-Fetch-Site":"same-site"}]){
      assert.equal((await fetch(base+"/api/"+route,{method:"POST",headers,body:"{}"})).status,403);
    }
  }
  const valid = await csrfHeaders(base+"/api");
  const other = await csrfHeaders(base+"/api");
  const send = (headers) => fetch(base+"/api/contacts", {method:"POST",headers:{"Content-Type":"application/json",...headers},body:"{}"});
  assert.equal((await send({"X-Aksh-Request":"1"})).status,403);
  assert.equal((await send({...valid,Cookie:other.Cookie})).status,403);
  assert.equal((await send({...valid,Cookie:valid.Cookie+"; "+valid.Cookie})).status,403);
  assert.equal((await send({...valid,"X-CSRF-Token":other["X-CSRF-Token"]})).status,403);
  assert.equal((await send({...valid,Cookie:valid.Cookie+"; aksh_admin_session=changed"})).status,403);
  assert.equal((await send(valid)).status,422);
  assert.equal((await fetch(base+"/api/csrf",{headers:{"X-Aksh-Request":"1","Origin":"https://foreign.invalid"}})).status,403);
  assert.equal((await fetch(base + "/api/not-found")).status, 404);
});

test("UUID job applications reach Supabase and invalid legacy IDs are rejected", async t => {
  const originalFetch = globalThis.fetch;
  const jobId = "7a4240eb-db7f-40c2-8611-30c686989ed3";
  const applicationId = "c95354df-86c4-424d-a6e3-b44d126e0bef";
  const calls = [];
  globalThis.fetch = async (input, init) => {
    const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
    if (url.hostname !== "example.supabase.co") return originalFetch(input, init);
    calls.push({path: url.pathname, method: init?.method, body: init?.body});
    if (url.pathname.endsWith("/jobs")) {
      assert.equal(url.searchParams.get("id"), "eq." + jobId);
      return Response.json({ id: jobId, is_open: true });
    }
    if (url.pathname.endsWith("/applications") && init.method === "POST") {
      const payload = JSON.parse(init.body);
      assert.equal(payload.job_id, jobId);
      return Response.json({ id: applicationId, ...payload }, { status: 201 });
    }
    assert.fail("Unexpected database request");
  };
  t.after(() => { globalThis.fetch = originalFetch; });
  const { default: handler } = await import("../api/index.js");
  const server = createServer(handler);
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}/api/`;
  const payload = { jobId, name: "Test applicant", email: "test@example.com", resumeUrl: "https://example.com/resume" };
  const post = async (path, data) => originalFetch(base + path, { method: "POST", headers: { "content-type": "application/json", ...(await csrfHeaders(base, originalFetch)) }, body: JSON.stringify(data) });
  assert.equal((await post("applications", {...payload, jobId: "507f1f77bcf86cd799439011"})).status, 422);
  assert.equal(calls.length, 0);
  const valid = await post("applications", payload);
  assert.equal(valid.status, 201);
  assert.equal((await valid.json()).id, applicationId);
  assert.equal(calls.length, 2);

  for (const path of ["applications", "auth/me"]) {
    assert.equal((await originalFetch(base + path)).status, 401);
  }
  assert.equal((await post("testimonials", {})).status, 401);
  assert.equal((await post("applications", {})).status, 422);
  assert.equal(calls.length, 2);
});
