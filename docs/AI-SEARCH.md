# AI search visibility (AEO/GEO)

## What this release does
- Existing prerendered pages, sitemaps, canonical URL, titles and analytics are maintained.
- Six visible buyer decision guides address actual questions, practical tradeoffs and scoping inputs. Examples are illustrative, not client case studies or claims about results.
- The About page publishes verified company identity, registered locality, official contact and social links, service scope and target markets. Target markets are not claimed as offices or existing customers.
- Organization, ItemList and Service relationships describe the same visible site content. No fake reviews, fabricated awards or unsupported rich-result promises.
- OAI-SearchBot and PerplexityBot explicitly allowed on public pages; API exclusion preserved. Googlebot and Bingbot remain allowed through the wildcard group. GPTBot/training preferences are unchanged. Crawler rules aren't access controls; admin/API authentication remains required. Do not relax authentication or WAF indiscriminately.
- No llms.txt requirement or claims that structured data guarantees AI citations. Google advises normal SEO and useful, distinct content. Dynamic blog/job details remain client-rendered.

## Owner actions
1. Link GA4 with Search Console (GA4 Admin > Product links > Search Console links; select verified domain and existing stream).
2. Import the verified domain into Bing Webmaster Tools from GSC. Check both sitemap URLs and URL Inspection. No DNS or email changes needed for that import.
3. After merging, inspect the homepage, About and six service URLs. Request reindexing where appropriate. Check live robots.txt and sitemap.xml.
4. For IndexNow, use Bing's IndexNow instructions to generate a domain key and confirm ownership. Host the key file and notify only modified public URLs after deployment. This is an optional follow-up, not configured or submitted by this PR. See https://www.indexnow.org/documentation.
5. Use Bing AI Performance (if available) for citations, grounding queries and cited URLs. Use Search Console and GA4 to monitor search visibility and successful enquiries. Test representative questions in AI search, recording date, market, query, citation URL and result; results vary and are not guaranteed. GA4 captures consented visits only.
6. Provide genuine approved project case studies with verified outcomes; add evidence and technical review to articles, not mass-generated keyword pages. Maintain official LinkedIn and company details consistently.
7. Review crawler policy separately if the owner wants to opt out of AI model training; search access and training permissions are distinct.

Official documentation: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide ; https://developers.openai.com/api/docs/bots ; https://docs.perplexity.ai/docs/resources/perplexity-crawlers ; https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b
