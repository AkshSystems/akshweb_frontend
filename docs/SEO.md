# AKSH Systems — SEO implementation and growth plan

## Technical foundations
- Fourteen core pages are prerendered from the same React routes at build time, with unique titles, descriptions, canonical URLs, crawlable HTML links, Organization/WebSite/WebPage and relevant Service/BreadcrumbList JSON-LD.
- The approved Premium Hybrid layout is unchanged. Existing images are reused for stable social and logo URLs. Social cards have Open Graph and Twitter metadata.
- `/sitemap.xml` lists canonical core pages; `/sitemap-content.xml` queries only published insights and open opportunities, with real database modification dates. No admin or draft URLs. Both are advertised in robots.txt. API routes are excluded from crawling; admin and duplicate catalog pages use noindex.
- The canonical origin is `https://akshsystems.com`. Configure www to redirect to the apex domain in the hosting dashboard if it does not already. Old /home, /careers and /terms paths redirect. Vercel serves static route HTML via clean URLs and handles unknown static routes with the 404 document. Express static serving mirrors that behavior.
- Dynamic article and job detail content loads from the current API and receives its own client metadata. These details are not fully prerendered at request time; monitor Google URL Inspection for them. JobPosting markup is intentionally omitted until verified required job location and date details are available. No fabricated testimonials, ratings, reviews, client logos, business addresses or geographic landing pages.
- Build verification checks metadata, HTML, assets, structured data, canonical URLs and sitemap. Existing regression tests exercise navigation, responsive layout, forms, mail delivery responses and admin with fixtures.

## Search intent map (starting targets, not measured search volumes)
| Canonical route | Primary intent | Related topics |
|---|---|---|
| / | IT consulting and software development company | IT services for business, technology engineering in India |
| /services/software-engineering | custom software development services | business application development, custom portals, API integrations |
| /services/web-development | web development company | responsive corporate websites, e-commerce development, web application development |
| /services/mobile-app-development | mobile app development services | cross-platform apps, customer apps, mobile backend integration |
| /services/cloud-services | cloud consulting and DevOps services | cloud migration, CI/CD automation, cloud infrastructure |
| /services/cybersecurity | cybersecurity consulting services | application security assessment, security hardening, secure development |
| /services/ai-automation | AI integration and business automation | workflow automation, AI-enabled apps, human oversight |
| /about | AKSH Systems company | company identity, approach, values |
| /contact | Contact AKSH Systems | business project consultation, IT service enquiries |

Prioritize India, United States, United Kingdom, United Arab Emirates, Canada and Australia, with custom software and web development first. Target these markets through globally useful service content and authentic projects, not fake local offices. The verified registered office is Gopalganj, Bihar, India 841428; phone +91 9128461910; LinkedIn and Instagram profiles are included in Organization schema.

Don't add lists of repeated keywords, fake city pages or doorway pages. Use Search Console query data before expanding.

## Owner setup (after approval and production deployment)
1. Open https://search.google.com/search-console/ and add a **Domain** property for `akshsystems.com`. Copy Google's DNS TXT verification record into the DNS provider managing the domain (keep existing records intact).
2. Verify the property. Submit `https://akshsystems.com/sitemap.xml` and `https://akshsystems.com/sitemap-content.xml` in Sitemaps. Inspect the homepage and all six service URLs; use Request indexing only when live pages are correct.
3. Open https://www.bing.com/webmasters/ and verify/import the site; submit the same sitemaps.
4. Confirm the real phone, location, official profile URLs and legal company name. Add Google Business Profile only if the business meets eligibility requirements for real in-person customer contact; don't create an invented office or address.
5. Optional GA4: create a web data stream and share its Measurement ID (G-...). Before loading analytics, confirm consent/privacy requirements and update policies; don't send names, emails, messages, phone numbers or resume links to analytics. Track only page views and successful enquiry submissions/CTA actions.
6. Check Search Console indexing, search performance and Core Web Vitals weekly; evaluate LCP ≤2.5s, INP <200ms and CLS <0.1 at the 75th percentile when real field data exists. Use https://pagespeed.web.dev/ for lab diagnostics and Google Rich Results Test for eligible structured data. Neither indexing nor rankings are guaranteed.

## Content and authority plan
- Publish helpful, original technical insights tied to the actual services, beginning with: custom software planning and cost factors; choosing a website platform; cloud migration checklist; secure software design; mobile app development roadmap; AI automation readiness. Have a knowledgeable team member review each piece.
- Add genuine project case studies only when the client has given permission; describe the challenge, decisions and actual verified outcome. Link to the relevant service and contact page.
- Add verified official LinkedIn and directory profiles; keep name, address and phone consistent. Seek relevant earned links from real industry partnerships, communities and published work, not paid link farms.
- After 30/60/90 days compare indexed pages, search impressions, clicks, CTR, non-brand queries, enquiries and service-page traffic. Use real data to refine titles and content; do not promise rankings.
