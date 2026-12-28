// Runs against the built frontend, with isolated API fixtures (no production writes).
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = "http://127.0.0.1:4174";
const jobId = "7a4240eb-db7f-40c2-8611-30c686989ed3";
const postId = "6f414d1b-2ec1-4cef-9cff-984b223a75c0";
const serviceId = "c95354df-86c4-424d-a6e3-b44d126e0bef";
const job = { id: jobId, _id: jobId, title: "Test engineering role", department: "Engineering", location: "Remote", employment_type: "full-time", experience_required: "2 years", short_description: "A test fixture.", description: "Build accessible software.", is_open: true, isOpen: true, requirements: ["Experience with modern applications"] };
const post = { id: postId, _id: postId, title: "Test engineering article", content: "Mock article content.", excerpt: "Test summary", author: "Test fixture", published: true };
const service = { id: serviceId, _id: serviceId, title: "Software Development", summary: "Custom applications for business workflows.", description: "Software design and delivery.", is_active: true, isActive: true };
const admin = { name: "QA Admin", email: "qa@example.com" };
const slugs = ["software-engineering", "web-development", "mobile-app-development", "cloud-services", "cybersecurity", "ai-automation"];

// Poll page.title() on the Node side. Playwright's text selector excludes head
// content and its waitForFunction polling may require unsafe-eval.
async function waitForTitle(page, expected, exact = true) {
  const until = Date.now() + 10000;
  let actual;
  do {
    actual = await page.title();
    if (exact ? actual === expected : actual.includes(expected)) return;
    await new Promise(resolve => setTimeout(resolve, 100));
  } while (Date.now() < until);
  assert.fail("Page title mismatch: " + actual + " (expected " + expected + ")");
}
async function checkViewport(browser, width, height) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: "reduce", hasTouch: width <= 1024 });
  await context.addInitScript(()=>localStorage.setItem("aksh.analytics-consent.v1",JSON.stringify({choice:"declined",expires:Date.now()+86400000})));
  const contacts = [], applications = [], errors = [];
  let adminSignedIn=false;
  let contactMode = "success";
  await context.route("**/*", async route => {
    const req = route.request(), u = new URL(req.url()), p = u.pathname, method = req.method();
    if (u.origin !== base) return route.abort(); // No production API requests or third-party side effects.
    if (!p.startsWith("/api/")) return route.continue();
    const send = (data, status = 200) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(data) });
    if (p === "/api/csrf") return send({token:"a".repeat(64)});
    if (!["GET","HEAD","OPTIONS"].includes(method)) assert.equal(req.headers()["x-csrf-token"],"a".repeat(64));
    if (p === "/api/services") return send([service, { id: "inactive", _id: "inactive", title: "Inactive fixture", is_active: false }]);
    if (p === "/api/services/" + serviceId) return send(service);
    if (p === "/api/blogs") return send([post, { ...post, id: "draft", _id: "draft", title: "Draft fixture", published: false }]);
    if (p === "/api/blogs/" + postId) return send(post);
    if (p === "/api/jobs") return send([job, { ...job, id: "closed", _id: "closed", title: "Closed fixture", is_open: false }]);
    if (p === "/api/jobs/" + jobId) return send(job);
    if (p === "/api/testimonials") return send([]);
    if (p === "/api/auth/login") {adminSignedIn=req.postDataJSON().password === "fixture-only" && req.postDataJSON().otp === "123456";return adminSignedIn?send({admin}):send({error:"Invalid credentials"},401);}
    if (p === "/api/auth/logout") {adminSignedIn=false;return route.fulfill({status:204});}
    if (p === "/api/admin/monitoring") return adminSignedIn ? send({checkedAt:new Date().toISOString(),api:{status:"reachable"},database:{status:"reachable",latencyMs:24},email:{configured:true,delivery:"not_tested"},turnstile:{configured:true},security:{mfaRequired:true,mfaVerified:true,persistentSessions:true,activeSessions:1,failedAttempts24h:2,successfulLogins24h:3,events:[{event:"login_success",createdAt:new Date().toISOString()}]}}) : send({error:"Authentication required"},401);
    if (p === "/api/auth/me") return adminSignedIn?send({ admin }):send({error:"Authentication required"},401);
    if (p === "/api/contacts" && method === "POST") {
      contacts.push(req.postDataJSON());
      if (contactMode === "error") return send({ error: "Unable to save enquiry" }, 422);
      return send({ id: "test-contact", emailDelivery: { customer: contactMode === "partial" ? "failed" : "accepted", company: "accepted" } }, 201);
    }
    if (p === "/api/applications" && method === "POST") { applications.push(req.postDataJSON()); return send({ id: "test-application" }, 201); }
    if (p === "/api/contacts") return send([{ _id: "contact", name: "QA customer", email: "qa@example.com", message: "Fixture enquiry", subject: "Test", createdAt: "2026-01-01T12:00:00Z" }]);
    if (p === "/api/applications") return send([]);
    return send({ error: "Mock endpoint not found" }, 404);
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", message => { if (message.type() === "error" && /violates the following Content Security Policy|violates.*Content Security Policy|violated the following Content Security Policy/i.test(message.text())) errors.push(message.text()); });
  const goto = async path => {
    const response = await page.goto(base + path, { waitUntil: "domcontentloaded" });
    assert.equal(response.status(), path === "/does-not-exist" ? 404 : 200, path);
    await page.locator("h1,h2,h5").first().waitFor({ state: "visible" });
  };
  const overflow = async label => {
    await page.evaluate(async () => { await document.fonts.ready; await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))); });
    const result = await page.evaluate(() => {
      const client = document.documentElement.clientWidth;
      const outside = [...document.querySelectorAll(".public-site :is(h1,h2,h3,p,a,button,input,textarea,select,summary,img,article,aside,figure)")].filter(el => {
        if (el.closest(".ph-skip") || getComputedStyle(el).visibility === "hidden") return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && (r.left < -2 || r.right > client + 2);
      }).slice(0, 5).map(el => el.tagName + "." + el.className + ": " + (el.textContent || "").slice(0, 45));
      return { client, scroll: document.documentElement.scrollWidth, outside };
    });
    assert.ok(result.scroll <= result.client + 2 && result.outside.length === 0, label + " overflow: " + JSON.stringify(result));
  };
  const check = async (path, locator) => {
    await goto(path);
    if (locator) await locator.waitFor({ state: "visible" });
    await overflow(width + " " + path);
  };
  try {
    await check("/");
    await page.locator(".ph-hero-media img").evaluate(img => img.decode());
    await waitForTitle(page, "Software Development & IT Consulting in India | AKSH Systems");
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"),"https://akshsystems.com/");
    assert.equal(await page.locator(".ph-motion-entered").count(), 0);
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), "auto");
    if (width <= 1024) {
      const toggle = page.getByRole("button", { name: "Open navigation menu" });
      await toggle.click();
      const nav = page.getByRole("navigation", { name: "Mobile navigation" });
      await nav.getByRole("link", { name: "Services", exact: true }).click();
      await page.waitForURL("**/services");
      assert.equal(await toggle.getAttribute("aria-expanded"), "false");
      await toggle.click();
      await page.keyboard.press("Escape");
      assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    } else {
      await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Services", exact: true }).click();
      await page.waitForURL("**/services");
    }
    await check("/services", page.getByRole("heading", { name: "Software Development", exact: true }));
    assert.equal(await page.getByText("Inactive fixture").count(), 0);
    for (const slug of slugs) {
      await check("/services/" + slug, page.getByRole("heading", { name: "Frequently asked questions" }));
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"),"https://akshsystems.com/services/"+slug);
      const faq = page.locator(".ph-svc-faq-list details").first();
      await faq.locator("summary").click();
      assert.equal(await faq.getAttribute("open"), "");
      await overflow(width + " open FAQ " + slug);
    }
    await check("/services/catalog/" + serviceId, page.getByRole("heading", { name: "Software Development", exact: true }));
    await goto("/services/software-engineering");
    await page.getByRole("link", { name: "Discuss this service", exact: true }).first().click();
    await page.waitForURL("**/contact?subject=*");
    assert.equal(await page.locator('input[name="subject"]').inputValue(), "Enquiry: Software engineering");
    await overflow(width + " contact");
    await page.getByRole("button", { name: "Send message" }).click();
    assert.equal(contacts.length, 0);
    assert.equal(await page.locator("form.contact-form").getAttribute("method"), "post");
    await page.getByLabel("Name", { exact: true }).fill("QA Customer");
    await page.getByLabel("Email", { exact: true }).fill("qa@example.com");
    await page.getByLabel("Message", { exact: true }).fill("Mock enquiry only.");
    await page.getByRole("button", { name: "Send message" }).click();
    await page.getByRole("status").filter({ hasText: /saved/i }).waitFor();
    assert.equal(contacts.length, 1);
    assert.equal(contacts[0].subject, "Enquiry: Software engineering");
    await goto("/");
    await page.locator('.ph-quick-form input[name="name"]').fill("QA Customer");
    await page.locator('.ph-quick-form input[name="email"]').fill("qa@example.com");
    await page.locator(".ph-quick-form textarea").fill("Mock quick enquiry.");
    contactMode = "partial";
    await page.locator(".ph-quick-form button").click();
    await page.getByRole("status").filter({ hasText: /could not send/i }).waitFor();
    assert.equal(contacts.length, 2);
    await goto("/");
    const favicon = page.locator('link[rel="icon"]');
    assert.equal(await favicon.getAttribute("href"), "/aksh-favicon.png");
    const iconResponse = await page.request.get(base + "/aksh-favicon.png");
    assert.equal(iconResponse.status(), 200);
    assert.match(iconResponse.headers()["content-type"], /image\/png/);
    assert.equal((await iconResponse.body()).subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    await page.getByRole("link", { name: "Terms & Conditions", exact: true }).click();
    await page.waitForURL("**/terms-and-conditions");
    await page.getByRole("heading", { name: "Terms & Conditions", exact: true }).waitFor();
    await overflow(width + " terms");
    await page.getByRole("navigation", { name: "Page contents" }).getByRole("link", { name: "4. Cancellation, changes & refunds" }).click();
    await page.waitForURL("**/terms-and-conditions#cancellation-refunds");
    await page.getByRole("link", { name: "Policies", exact: true }).click();
    await page.waitForURL("**/policies");
    await page.getByRole("heading", { name: "Policies", exact: true }).waitFor();
    await overflow(width + " policies");
    await page.getByRole("navigation", { name: "Page contents" }).getByRole("link", { name: "1. Privacy policy — information we collect" }).click();
    await page.waitForURL("**/policies#privacy");
    await page.getByRole("heading", { name: "1. Privacy policy — information we collect" }).waitFor();
    await overflow(width + " privacy anchor");
    assert.equal(await page.locator(".ph-legal-contact a[href^='mailto:']").getAttribute("href"), "mailto:contact@akshsystems.com");
    await check("/terms-and-conditions", page.getByRole("heading", { name: "Terms & Conditions", exact: true }));
    await check("/international", page.getByRole("heading", { name: "Software and web development for international businesses" }));
    await check("/resources/software-project-brief", page.getByRole("heading", { name: "Software project brief template and checklist" }));
    assert.equal(await page.locator("#in-house-example").innerText(), "In-house engineering example: the AKSH Systems website");
    const brief = await page.request.get(base + "/software-project-brief.txt");
    assert.equal(brief.status(), 200);
    assert.match(await brief.text(), /Business goals/i);
    await check("/about");
    await page.locator(".ph-policies details summary").first().click();
    assert.equal(await page.locator(".ph-policies details").first().getAttribute("open"), "");
    await overflow(width + " policies");
    await check("/career", page.getByText("Test engineering role", { exact: true }));
    assert.equal(await page.getByText("Closed fixture").count(), 0);
    await page.getByLabel("Search opportunities").fill("no such role");
    await page.getByText("No matching roles").waitFor();
    await page.getByRole("button", { name: "Clear filters" }).click();
    await page.getByRole("link", { name: /Test engineering role/ }).click();
    await page.getByRole("heading", { name: "Apply for this role" }).waitFor();
    await overflow(width + " job detail");
    await page.getByLabel("Full name").fill("Mock Applicant");
    await page.getByLabel("Email", { exact: true }).fill("qa@example.com");
    await page.getByLabel("Résumé link").fill("https://example.com/resume");
    await page.getByRole("button", { name: "Submit application" }).click();
    await page.getByText("Application submitted successfully.", { exact: false }).waitFor();
    assert.equal(applications.length, 1);
    assert.equal(applications[0].jobId, jobId);
    await check("/blogs", page.getByText("Test engineering article", { exact: true }));
    assert.equal(await page.getByText("Draft fixture").count(), 0);
    assert.equal(await page.locator('a.ph-article-card[href^="/blogs/guides/"]').count(),4);
    await page.getByLabel("Search articles").fill("Nodemailer");
    await page.getByRole("link",{name:/Reliable contact form email/}).click();
    await page.getByRole("heading",{name:"Reliable contact form email with Node.js and Nodemailer",exact:true}).waitFor();
    await page.locator('link[rel="canonical"][href="https://akshsystems.com/blogs/guides/reliable-contact-form-email-nodejs-nodemailer"]').waitFor({state:"attached"});
    await overflow(width+" editorial article");
    await check("/blogs",page.getByText("Test engineering article",{exact:true}));
    await page.getByLabel("Search articles").fill("nothing");
    await page.getByText("No matching articles").waitFor();
    await page.getByRole("button", { name: "Clear search" }).click();
    await page.getByRole("link", { name: /Test engineering article/ }).click();
    await page.getByText("Mock article content.").waitFor();
    await waitForTitle(page, "Test engineering article", false);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"),"https://akshsystems.com/blogs/"+postId);
    await overflow(width + " article detail");
    await goto("/careers");
    await page.waitForURL("**/career");
    await check("/does-not-exist", page.getByText("Page not found."));
    await goto("/");
    await page.getByRole("link",{name:"Admin access"}).click();
    await page.waitForURL("**/admin");
    await page.getByRole("button", { name: "Access Dashboard" }).waitFor();
    await page.getByRole("heading", {name:"Sign in",exact:true}).waitFor();
    const securityVisual=page.getByTestId("admin-security-visual");
    assert.equal(await securityVisual.count(),1);
    assert.equal(await securityVisual.isVisible(),width>=900,"Decorative panel follows admin layout breakpoint");
    assert.equal(await securityVisual.getAttribute("aria-hidden"),"true");
    if(width>=900) assert.equal(await securityVisual.locator("div").first().evaluate(el=>getComputedStyle(el).animationName),"none","Reduced-motion preference disables the decorative animation");
    await overflow(width+" admin sign-in");
    const nonce=await page.locator('meta[name="csp-nonce"]').getAttribute("content");
    assert.match(nonce,/^[A-Za-z0-9+/]{22}==$/);
    const styles=await page.locator('style[data-emotion]').evaluateAll(tags=>tags.map(t=>t.nonce));
    assert.ok(styles.length>0 && styles.every(n=>n===nonce),"Emotion style tags must carry the document nonce");
    const second=await page.request.get(base+"/admin");
    assert.equal(second.status(),200);
    const secondNonce=(await second.text()).match(/name="csp-nonce" content="([^"]+)"/)[1];
    assert.notEqual(secondNonce,nonce,"Nonce must change for each response");
    assert.ok(second.headers()["content-security-policy"].includes("'nonce-"+secondNonce+"'"));
    assert.match(second.headers()["cache-control"],/no-store/);
    const adminPolicy=await page.evaluate(()=>performance.getEntriesByType("navigation")[0].name);
    assert.ok(adminPolicy.endsWith("/admin"),"Admin needs a new document for its scoped CSP");
    await page.getByLabel("Admin Email").fill("qa@example.com");
    await page.getByLabel("Password").fill("fixture-only");
    assert.equal(await page.getByRole("button", { name: "Access Dashboard" }).isDisabled(),true);
    await page.getByLabel("Authenticator code").fill("123456");
    const accessButton=page.getByRole("button",{name:"Access Dashboard"});
    await accessButton.locator("xpath=self::button[not(@disabled)]").waitFor();
    // The disabled style may persist for a frame while React/MUI updates.
    let accessColor;
    for(let attempt=0;attempt<40;attempt++) {
      accessColor=await accessButton.evaluate(el=>getComputedStyle(el).backgroundColor);
      if(accessColor==="rgb(211, 25, 32)")break;
      await new Promise(resolve=>setTimeout(resolve,50));
    }
    assert.equal(accessColor,"rgb(211, 25, 32)");
    await page.getByRole("button", { name: "Access Dashboard" }).click();
    await page.getByText("Monitoring Dashboard", { exact: true }).first().waitFor();
    await page.getByText("Successful sign-in", {exact:true}).waitFor();
    assert.equal(await page.getByRole("heading",{name:"Monitoring Dashboard",exact:true}).count(),1);
    await page.getByRole("button",{name:"Refresh now"}).click();
    await overflow(width + " admin monitoring");
    const adminMenu = page.getByRole("button", { name: "Open admin navigation" });
    for (const [label, title] of [["Services","Manage Services"],["Blogs", "Manage Blogs"], ["Testimonials", "Manage Testimonials"], ["Jobs", "Manage Jobs"], ["Contacts", "Contact Submissions"], ["Applications", "Job Applications"]]) {
      if (width < 900) await adminMenu.click();
      await page.getByRole("button", { name: label, exact: true }).click();
      await page.getByText(title, { exact: true }).first().waitFor();
      await overflow(width + " admin " + label);
      if (["Services","Blogs","Testimonials","Jobs"].includes(label)) {
        await page.getByRole("button",{name:label==="Jobs"?"Post Opening":"Add New",exact:true}).click();
        const dialog=page.getByRole("dialog");
        await dialog.waitFor();
        await overflow(width+" admin edit dialog "+label);
        await dialog.getByRole("button",{name:"Cancel",exact:true}).click();
        await dialog.waitFor({state:"hidden"});
      }
    }
    if (width < 900) await adminMenu.click();
    await page.getByRole("button", { name: "Logout", exact: true }).click();
    await page.getByRole("button", { name: "Access Dashboard" }).waitFor();
    assert.deepEqual(errors, [], "Unexpected browser errors at " + width);
    console.log("PASS: " + width + "×" + height + " (navigation, public pages, forms, FAQs, careers, insights, admin navigation, overflow)");
  } finally {
    await context.close();
  }
}

async function checkScrollMotion(browser) {
  for (const [width, height] of [[390,844], [768,1024], [1440,960]]) {
    const context = await browser.newContext({ viewport:{width,height}, reducedMotion:"no-preference", hasTouch:width<1025 });
    try {
      await context.addInitScript(()=>localStorage.setItem("aksh.analytics-consent.v1",JSON.stringify({choice:"declined",expires:Date.now()+86400000})));
      await context.route("**/*", route => {
        const url = new URL(route.request().url());
        if (url.origin !== base) return route.abort();
        if (url.pathname.startsWith("/api/")) return route.fulfill({ status:200, contentType:"application/json", body:"[]" });
        return route.continue();
      });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", err => errors.push(err.message));
      page.on("console", message => { if (message.type() === "error" && /violates.*Content Security Policy|violated.*Content Security Policy/i.test(message.text())) errors.push(message.text()); });
      await page.goto(base + "/");
      await page.locator('.ph-main[data-ph-motion="enabled"]').waitFor();
      await page.locator(".ph-hero-media img").evaluate(img=>img.decode());
      await page.evaluate(()=>document.fonts.ready);
      assert.equal(await page.locator(".ph-hero.ph-hero-executive").count(),1);
      assert.equal(await page.locator(".ph-hero .ph-motion-entered").count(),0);
      const card = page.locator(".ph-service-card").last();
      await card.waitFor({state:"attached"});
      const initial = await card.evaluate(el => ({
        opacity:getComputedStyle(el).opacity,
        top:el.getBoundingClientRect().top,
        documentHeight:document.documentElement.scrollHeight
      }));
      assert.equal(initial.opacity,"1","Offscreen content must not be hidden");
      assert.ok(initial.top >= height,"Test card should start below fold");
      assert.equal(await card.evaluate(el=>el.classList.contains("ph-motion-entered")),false);
      await card.evaluate(el=>window.scrollTo({top:window.scrollY+el.getBoundingClientRect().top-180,behavior:"instant"}));
      await page.locator(".ph-service-card:last-child.ph-motion-entered").waitFor({state:"attached"});
      assert.equal(await card.evaluate(el=>getComputedStyle(el).animationName),"ph-scroll-enter");
      // Motion can be turned off in place; geometry and content remain unchanged.
      await page.emulateMedia({reducedMotion:"reduce"});
      await page.locator(".ph-main:not([data-ph-motion])").waitFor({state:"attached"});
      assert.equal(await page.locator(".ph-motion-entered").count(),0);
      assert.equal(await card.evaluate(el=>getComputedStyle(el).opacity),"1");
      assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight),initial.documentHeight);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
      await page.emulateMedia({reducedMotion:"no-preference"});
      await page.locator('.ph-main[data-ph-motion="enabled"]').waitFor();
      await card.click();
      await page.waitForURL("**/services/ai-automation");
      await page.locator('.ph-main[data-ph-motion-route="/services/ai-automation"]').waitFor();
      const faqHeading = page.getByRole("heading",{name:"Frequently asked questions"});
      await faqHeading.evaluate(el=>window.scrollTo({top:window.scrollY+el.getBoundingClientRect().top-180,behavior:"instant"}));
      await page.locator("#svc-faq.ph-motion-entered").waitFor({state:"attached"});
      assert.deepEqual(errors,[]);
      console.log("PASS: Premium Hybrid motion "+width+"×"+height+" (unchanged hero, scroll reveal, reduced motion, no overflow, service link)");
    } finally { await context.close(); }
  }
}

async function checkConsent(browser) {
  for (const width of [390,1440]) {
    const context=await browser.newContext({viewport:{width,height:844}});
    const outbound=[];
    try {
      await context.route("**/*",route=>{
        const u=new URL(route.request().url());
        if(u.origin!==base) { if(u.hostname.includes("googletagmanager")||u.hostname.includes("google-analytics"))outbound.push(u.hostname);return route.abort(); }
        if(u.pathname.startsWith("/api/"))return route.fulfill({status:200,contentType:"application/json",body:"[]"});
        return route.continue();
      });
      const page=await context.newPage();
      await page.goto(base+"/");
      const notice=page.getByRole("complementary",{name:"Analytics preferences"});
      await notice.waitFor();
      await notice.getByRole("button",{name:"Decline analytics"}).click();
      await notice.waitFor({state:"hidden"});
      await page.reload();
      await page.getByRole("button",{name:"Cookie preferences"}).click();
      await notice.getByRole("button",{name:"Accept analytics"}).click();
      await notice.waitFor({state:"hidden"});
      await page.getByRole("button",{name:"Cookie preferences"}).click();
      await notice.getByRole("button",{name:"Decline analytics"}).click();
      await notice.waitFor({state:"hidden"});
      assert.deepEqual(outbound,[],"Local previews must not contact Google Analytics");
      console.log("PASS: Cookie preferences "+width+"px (decline, persist, accept, withdraw, no preview tracking)");
    } finally { await context.close(); }
  }
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1024, 768], [1280, 800], [1440, 960]]) await checkViewport(browser, width, height);
    await checkScrollMotion(browser);
    await checkConsent(browser);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
