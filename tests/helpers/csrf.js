import assert from "node:assert/strict";
export async function csrfHeaders(base, fetcher = fetch, session = "") {
  const response = await fetcher(base.replace(/\/$/, "") + "/csrf", {
    headers: {"X-Aksh-Request":"1", ...(session ? {Cookie:session} : {})}
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  const cookie = response.headers.get("set-cookie");
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Strict/);
  const {token} = await response.json();
  assert.match(token, /^[a-f0-9]{64}$/);
  return {"X-Aksh-Request":"1","X-CSRF-Token":token,Cookie:[session,cookie.split(";")[0]].filter(Boolean).join("; ")};
}
