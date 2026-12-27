import test from "node:test";
import assert from "node:assert/strict";
import { isTrustedImageUrl } from "../backend/src/utils/trustedImage.js";
test("CMS image URLs respect the exact CSP origins",()=>{
  for (const url of ["/assets/logo.svg","https://akshsystems.com/image.png","https://www.akshsystems.com/image.png","https://lthkiaxmygpcwdzakugp.supabase.co/storage/v1/object/public/covers/image.png"]) assert.ok(isTrustedImageUrl(url),url);
  for (const url of ["//external.invalid/image.png","https://external.invalid/image.png","https://akshsystems.com.external.invalid/image.png","https://user@akshsystems.com/image.png","http://akshsystems.com/image.png","https://lthkiaxmygpcwdzakugp.supabase.co/rest/v1/contacts","javascript:alert(1)","data:image/svg+xml,test","/\\external.invalid/image.png"]) assert.equal(isTrustedImageUrl(url),false,url);
});
