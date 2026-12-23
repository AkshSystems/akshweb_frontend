import test from "node:test";
import assert from "node:assert/strict";
import { api } from "../src/services/api.js";

test("the monorepo frontend always uses the current origin's API", () => {
  assert.equal(api.defaults.baseURL, "/api/");
  assert.equal(api.getUri({ url: "/contacts" }), "/api/contacts");
  assert.equal(api.getUri({ url: "jobs" }), "/api/jobs");
});
