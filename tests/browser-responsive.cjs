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

async function checkViewport(browser, width, height) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: "reduce", hasTouch: width <= 1024 });
  const contacts = [], applications = [], errors = [];
  let contactMode = "success";
  await context.route("**/*", async route => {
    const req = route.request(), u = new URL(req.url()), p = u.pathname, method = req.method();
    if (u.origin !== base) return route.abort(); // No production API requests or third-party side effects.
    if (!p.startsWith("/api/")) return route.continue();
    const send = (data, status = 200) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(data) });
    if (p === "/api/services") return send([service, { id: "inactive", _id: "inactive", title: "Inactive fixture", is_active: false }]);
    if (p === "/api/services/" + serviceId) return send(service);
    if (p === "/api/blogs") return send([post, { ...post, id: "draft", _id: "draft", title: "Draft fixture", published: false }]);
    if (p === "/api/blogs/" + postId) return send(post);
    if (p === "/api/jobs") return send([job, { ...job, id: "closed", _id: "closed", title: "Closed fixture", is_open: false }]);
    if (p === "/api/jobs/" + jobId) return send(job);
    if (p === "/api/testimonials") return send([]);
    if (p === "/api/auth/login") return req.postDataJSON().password === "fixture-only" ? send({ token: "mock-token", admin }) : send({ error: "Invalid credentials" }, 401);
    if (p === "/api/auth/me") return send({ admin });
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
  const goto = async path => {
    const response = await page.goto(base + path, { waitUntil: "domcontentloaded" });
    assert.equal(response.status(), 200, path);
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
    await page.locator('.cine-visual img[data-current="true"]').evaluate(img => img.decode());
    assert.equal(await page.locator(".cine-track").getAttribute("data-scroll-mode"), "compact");
    await page.getByRole("button", {name:"Modernize", exact:true}).click();
    assert.equal(await page.locator(".cine-track").getAttribute("data-active-scene"), "modernize");
    await page.locator('.cine-visual img[data-current="true"]').evaluate(img => img.decode());
    await page.getByRole("button", {name:"Build", exact:true}).click();
    await overflow(width + " cinematic controls");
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
      await page.getByRole("navigation", {name:"Service page contents"}).getByRole("link", {name:"FAQ", exact:true}).click();
      await page.waitForURL("**#svc-faq");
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
    await page.getByLabel("Search articles").fill("nothing");
    await page.getByText("No matching articles").waitFor();
    await page.getByRole("button", { name: "Clear search" }).click();
    await page.getByRole("link", { name: /Test engineering article/ }).click();
    await page.getByText("Mock article content.").waitFor();
    await overflow(width + " article detail");
    await goto("/careers");
    await page.waitForURL("**/career");
    await check("/does-not-exist", page.getByText("Page not found."));
    await check("/admin", page.getByRole("button", { name: "Access Dashboard" }));
    await page.getByLabel("Admin Email").fill("qa@example.com");
    await page.getByLabel("Secret Key").fill("fixture-only");
    await page.getByRole("button", { name: "Access Dashboard" }).click();
    await page.getByText("Manage Services", { exact: true }).first().waitFor();
    await overflow(width + " admin services");
    const adminMenu = page.getByRole("button", { name: "Open admin navigation" });
    for (const [label, title] of [["Blogs", "Manage Blogs"], ["Testimonials", "Manage Testimonials"], ["Jobs", "Manage Jobs"], ["Contacts", "Contact Submissions"], ["Applications", "Job Applications"]]) {
      if (width < 900) await adminMenu.click();
      await page.getByRole("button", { name: label, exact: true }).click();
      await page.getByText(title, { exact: true }).first().waitFor();
      await overflow(width + " admin " + label);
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

async function checkCinematicMotion(browser) {
  for (const [width,height,pinned] of [[1440,960,true],[1280,800,true],[768,1024,false],[390,844,false]]) {
    const context = await browser.newContext({ viewport:{width,height}, reducedMotion:"no-preference", hasTouch:!pinned });
    try {
      await context.route("**/*", route => {
        const url=new URL(route.request().url());
        if(url.origin!==base) return route.abort();
        if(url.pathname.startsWith("/api/")) return route.fulfill({status:200,contentType:"application/json",body:"[]"});
        return route.continue();
      });
      const page=await context.newPage();
      const errors=[];
      page.on("pageerror",e=>errors.push(e.message));
      await page.goto(base+"/");
      const track = page.locator(".cine-track");
      await page.waitForFunction(mode=>document.querySelector(".cine-track")?.dataset.scrollMode===mode,pinned?"pinned":"compact");
      await page.locator('.cine-visual img[data-current="true"]').evaluate(img=>img.decode());
      if(pinned){
        const metrics=await track.evaluate(n=>({start:window.scrollY+n.getBoundingClientRect().top-document.querySelector(".ph-nav").offsetHeight,range:n.offsetHeight-n.firstElementChild.offsetHeight}));
        assert.ok(metrics.range > height,"Desktop story must be scrollable");
        for(const [index,scene] of [[1,"modernize"],[2,"protect"],[3,"partner"],[0,"build"]]){
          await page.evaluate(y=>window.scrollTo({top:y,behavior:"instant"}),metrics.start+metrics.range*index/3);
          await page.waitForFunction(name=>document.querySelector(".cine-track").dataset.activeScene===name,scene);
          const top=await page.locator(".cine-stage").evaluate(n=>n.getBoundingClientRect().top);
          assert.ok(Math.abs(top-79)<3,"Scene must remain pinned below the navigation: "+top);
        }
      }
      await page.getByRole("button",{name:"Modernize",exact:true}).click();
      await page.waitForFunction(()=>document.querySelector(".cine-track").dataset.activeScene==="modernize");
      await page.locator('.cine-visual img[data-current="true"]').evaluate(img=>img.decode());
      await page.getByRole("link",{name:"Skip to solutions"}).click();
      await page.waitForURL("**#cine-solutions");
      await page.waitForFunction(()=>document.querySelector("#cine-solutions").getBoundingClientRect().top < window.innerHeight);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2),true);
      assert.deepEqual(errors,[]);
      console.log("PASS: cinematic motion "+width+"×"+height+" ("+(pinned?"scroll forward and backward, pinned scene,":"compact chapter controls,")+" scene selection and skip link)");
    } finally { await context.close(); }
  }
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1024, 768], [1280, 800], [1440, 960]]) await checkViewport(browser, width, height);
    await checkCinematicMotion(browser);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
