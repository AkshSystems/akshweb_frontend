// Version-controlled editorial guides; independent of the database blog API.
export const editorialArticles = [
  {
    "slug": "custom-software-development-proposal-checklist",
    "title": "How to evaluate a custom software development proposal",
    "category": "Software engineering",
    "excerpt": "Compare software development proposals using scope, acceptance criteria, architecture, security, ownership, maintenance and delivery risks.",
    "tags": [
      "custom software development",
      "software proposal",
      "project scope",
      "India",
      "outsourcing"
    ],
    "intro": "A strong custom software development proposal explains what the business needs, how the solution will be built and how success will be measured. Compare proposals against the same requirements rather than comparing only the quoted price. The cheapest estimate may exclude integration work, testing, hosting or ongoing support.",
    "sections": [
      {
        "heading": "Start with the business workflow",
        "paragraphs": [
          "Describe the people who will use the software, their current workflow, the problem they face and the outcome you need. Separate must-have capabilities from improvements that can wait. Identify which external systems, data sources and existing processes the software must connect to.",
          "For example, imagine a distributor replacing spreadsheets with an inventory portal. A useful requirement is that authorised warehouse staff can record incoming stock, see current quantities and export an audit history. A vague requirement such as “build an inventory system” leaves too many decisions unresolved. This is an illustrative scenario, not a client case study."
        ]
      },
      {
        "heading": "Compare proposals on an equal basis",
        "bullets": [
          "Scope: screens, user roles, integrations, reporting and explicit exclusions.",
          "Acceptance: measurable behaviours, supported devices, test cases and sign-off criteria.",
          "Architecture: hosting, database choice, authentication, API interfaces and dependencies.",
          "Security: access controls, secret handling, backup recovery and appropriate verification requirements.",
          "Commercial assumptions: effort, milestones, third-party fees and the process for approving changes.",
          "Handover: source repository access, documentation, deployment instructions and maintenance responsibilities."
        ],
        "paragraphs": [
          "Ask every vendor to identify uncertain requirements and explain how those uncertainties affect the estimate. For security-sensitive applications, use a relevant selection of OWASP ASVS requirements as a starting point for testable controls. Agree on the applicable requirements before implementation rather than treating a general security promise as acceptance evidence."
        ]
      },
      {
        "heading": "Choose a delivery approach that fits uncertainty",
        "paragraphs": [
          "Use a short discovery phase when integrations, data quality or business rules are unclear. An agreed price for a tightly defined milestone can be sensible when acceptance criteria are stable. Iterative delivery can be better when workflow decisions still need user feedback. In either case, ask how the team will demonstrate completed work and how you will approve changes.",
          "If working with a remote development team, discuss overlap hours, written decision records, review access and escalation contacts. These are more useful than assuming a supplier's location determines delivery quality."
        ]
      },
      {
        "heading": "What should a software project brief contain?",
        "paragraphs": [
          "Include the business problem, intended users, essential workflows, existing systems, constraints, acceptance criteria, budget range and expected delivery window. A structured brief makes vendor comparisons easier and reduces the chance of mismatched expectations. Start with the AKSH Systems project brief template and refine it with the team before requesting a final estimate."
        ]
      }
    ],
    "sources": [
      {
        "label": "OWASP Developer Guide: Application Security Verification Standard",
        "url": "https://devguide.owasp.org/en/03-requirements/05-asvs/"
      }
    ],
    "links": [
      {
        "label": "Download the software project brief template",
        "path": "/resources/software-project-brief"
      },
      {
        "label": "Custom software development services",
        "path": "/services/software-engineering"
      },
      {
        "label": "Planning an international engagement",
        "path": "/international"
      }
    ],
    "author": "AKSH Systems",
    "dateCreated": "2026-12-24"
  },
  {
    "slug": "website-redesign-seo-migration-checklist",
    "title": "Website redesign SEO migration checklist",
    "category": "Web development",
    "excerpt": "Plan a search-friendly website redesign with URL mapping, redirects, accessible HTML, mobile checks, structured data and post-launch monitoring.",
    "tags": [
      "website redesign",
      "technical SEO",
      "SEO migration",
      "web development",
      "website launch"
    ],
    "intro": "A website redesign should preserve valuable content and make the new site easier to navigate, render and maintain. Treat search visibility as a migration requirement, not an optional task after launch. A redesign can still cause temporary ranking fluctuations; careful preparation reduces avoidable errors but cannot guarantee rankings.",
    "sections": [
      {
        "heading": "Before redesigning: record the existing website",
        "paragraphs": [
          "Inventory public URLs from the sitemap, analytics and search reports. Record their intended audience, page titles, canonical URLs and relevant internal links. Decide which content should remain, which needs improvement and which is no longer useful. Keep a baseline of search impressions, clicks and key user journeys so that changes can be investigated after release."
        ],
        "bullets": [
          "Keep existing URL paths when the page purpose remains the same.",
          "For changed paths, map each old URL to the closest relevant replacement.",
          "Use permanent server-side redirects for permanent moves; return an appropriate not-found response for removed content with no equivalent.",
          "Do not redirect every removed page to the homepage."
        ]
      },
      {
        "heading": "Make essential page content readable without JavaScript",
        "paragraphs": [
          "Client-side rendering can produce a visually correct page but leave the initial response with little meaningful content. For a corporate website, pre-rendering or server rendering the public pages can provide the heading, article body, navigation links and metadata in the first HTML response. Test the actual response as well as the rendered browser view.",
          "Each indexable page needs its own accurate title, description and canonical URL. Structured data should describe information genuinely visible on that page. Use descriptive link text, sensible heading levels and helpful image alternative text. These choices support both users and systems extracting information from your site."
        ]
      },
      {
        "heading": "Protect the preview and test the launch",
        "paragraphs": [
          "Restrict staging access or ensure preview URLs are not indexed. Before release, check that the production pages no longer carry accidental staging noindex directives. Test direct navigation, mobile layouts, forms, menus, redirects and the not-found experience. Check real-world loading behaviour, not just the visual appearance on a desktop."
        ],
        "bullets": [
          "Verify the final sitemap contains canonical public URLs only.",
          "Check representative pages in Google Search Console and Bing Webmaster Tools.",
          "Confirm robots rules allow intended public content and protect private functionality through authentication, not robots.txt alone."
        ]
      },
      {
        "heading": "After release: investigate before changing again",
        "paragraphs": [
          "Submit the updated sitemap, inspect the main pages and monitor indexing and error reports. Compare search traffic against the baseline, considering seasonality and reporting delays. If a page is missing, check its HTTP status, canonical, crawl permissions and internal links before requesting another crawl. Keep redirects working and update internal links to their final destinations."
        ]
      }
    ],
    "sources": [
      {
        "label": "Google Search Central: site moves and URL changes",
        "url": "https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes"
      }
    ],
    "links": [
      {
        "label": "Web development services",
        "path": "/services/web-development"
      },
      {
        "label": "Software delivery checklist",
        "path": "/blogs/guides/react-node-cicd-vercel-preview"
      },
      {
        "label": "Plan a website project",
        "path": "/resources/software-project-brief"
      }
    ],
    "author": "AKSH Systems",
    "dateCreated": "2026-12-24"
  },
  {
    "slug": "reliable-contact-form-email-nodejs-nodemailer",
    "title": "Reliable contact form email with Node.js and Nodemailer",
    "category": "Backend engineering",
    "excerpt": "Design a reliable contact form with durable enquiry storage, independent customer and company emails, SMTP diagnostics and safe retry handling.",
    "tags": [
      "Node.js",
      "Nodemailer",
      "SMTP",
      "contact form",
      "Supabase",
      "email delivery"
    ],
    "intro": "A reliable contact form must distinguish accepting an enquiry from delivering an email. If an enquiry is stored but its email notification fails, the user should not be told that the email arrived. Preserve the submission, report the correct state and give the operations team a way to investigate the failure.",
    "sections": [
      {
        "heading": "Separate storage from notification",
        "paragraphs": [
          "Validate the incoming request on the server. Store the enquiry with a unique reference before attempting email. Send separate messages to the company and to the customer, using the stored reference to correlate each attempt. A company notification may succeed while a customer acknowledgement fails, so record or report those outcomes independently.",
          "In the AKSH Systems website, the backend stores enquiries in Supabase and uses Nodemailer for SMTP notifications. An external SMTP relay is used for outbound mail. During our own website integration, connection and authentication issues reinforced the importance of treating enquiry storage and email delivery as different outcomes. This describes our in-house website, not a client result."
        ]
      },
      {
        "heading": "Configure transport and diagnose by failure stage",
        "paragraphs": [
          "Use the mail provider's SMTP host, credentials and supported TLS settings. Nodemailer commonly uses implicit TLS on port 465 or a STARTTLS upgrade on port 587. Require encryption according to the provider's documented configuration; never disable certificate validation to work around an authentication issue. Keep SMTP secrets on the server and out of the frontend build, logs and repository."
        ],
        "bullets": [
          "Connection timeout: check outbound network restrictions, DNS, port and provider availability.",
          "SMTP 535 or EAUTH: check the exact SMTP username, SMTP credential type and provider access policy. Webmail access does not prove SMTP access.",
          "Sender rejection: check the authorised sender, verified domain and provider policies.",
          "Accepted but not in inbox: consult provider delivery events, bounces, spam filtering and domain authentication."
        ]
      },
      {
        "heading": "Acceptance is not inbox delivery",
        "paragraphs": [
          "Use the company's verified sender address for From and a validated customer address for Reply-To where appropriate. A successful SMTP response means the receiving relay accepted the message; it does not establish that the recipient read it or that it landed in the inbox. Use the provider's delivery records when you need to investigate later.",
          "A transport verification method can help detect connection or credential errors before sending a test message. Verify the actual sender and recipient flow separately using controlled test inboxes."
        ]
      },
      {
        "heading": "Design for retries without duplicate mail",
        "paragraphs": [
          "For a system that needs dependable retries, persist a notification record for each enquiry and recipient type. Use bounded retries for transient failures, avoid repeated retries on authentication rejection until configuration is fixed, and reconcile ambiguous outcomes before replaying a message. An outbox or queue with controlled workers is preferable to relying on background promises after a serverless response.",
          "Add request validation, rate limiting and abuse protection. Never log credentials or full customer message bodies. Test both success and partial failure paths with a fake transport; perform production smoke tests only with approved addresses."
        ]
      }
    ],
    "sources": [
      {
        "label": "Nodemailer: SMTP transport configuration",
        "url": "https://nodemailer.com/smtp"
      },
      {
        "label": "Nodemailer: getting started and verification",
        "url": "https://nodemailer.com/"
      }
    ],
    "links": [
      {
        "label": "Custom software development",
        "path": "/services/software-engineering"
      },
      {
        "label": "Cloud and DevOps services",
        "path": "/services/cloud-services"
      },
      {
        "label": "CI/CD and preview deployment guide",
        "path": "/blogs/guides/react-node-cicd-vercel-preview"
      }
    ],
    "author": "AKSH Systems",
    "dateCreated": "2026-12-24"
  },
  {
    "slug": "react-node-cicd-vercel-preview",
    "title": "CI/CD for React and Node.js with GitHub Actions and Vercel",
    "category": "Cloud & DevOps",
    "excerpt": "Build a repeatable React and Node.js release process with automated checks, isolated previews, deployment verification and a rollback plan.",
    "tags": [
      "CI/CD",
      "GitHub Actions",
      "Vercel",
      "React",
      "Node.js",
      "DevOps"
    ],
    "intro": "A reliable release process checks code before deployment, makes the proposed changes available for review and verifies the exact production version after release. A green build is necessary but not sufficient: the real application must still render, respond and handle its key workflows correctly.",
    "sections": [
      {
        "heading": "Keep the release pipeline reproducible",
        "paragraphs": [
          "Install dependencies from committed lockfiles, using the same supported runtime in CI and hosting. Run linting and unit tests before the production build. Where frontend and API code are in one repository, ensure the pipeline checks both rather than stopping at the frontend build.",
          "For public-facing React websites, inspect the built HTML for a page heading, substantive content, canonical URL, metadata and correct sitemap entries. Keep this verification in CI so a later frontend change cannot silently remove search-visible content."
        ]
      },
      {
        "heading": "Use a preview as a review environment",
        "paragraphs": [
          "A pull request should trigger automated checks and a preview deployment. Review the changed pages by navigating directly to their URLs and through the website. Use desktop, tablet and mobile viewport tests; exercise navigation, validation and accessible controls. Protect preview deployments where needed so draft content is not exposed or indexed."
        ],
        "bullets": [
          "Keep preview configuration separate from production secrets and data.",
          "Mock external API, database and mail calls during routine browser tests.",
          "Use dedicated sandbox credentials for genuine integration tests.",
          "Record the commit under review and require checks to pass before approval."
        ]
      },
      {
        "heading": "Verify the production release",
        "paragraphs": [
          "After approval and merge, confirm that the hosting platform deployed the intended commit. Validate initial HTML and public routes, API health and critical user journeys. Use an approved smoke-test enquiry only when needed and ensure that it does not create unwanted customer email or business data.",
          "The AKSH Systems website follows an in-house GitHub pull-request and Vercel deployment process, with automated SEO build verification and responsive browser tests. Its IndexNow workflow checks the deployed production commit and ownership file before notifying participating search engines. This is an example from our own company site, not a guarantee of identical outcomes for client projects."
        ]
      },
      {
        "heading": "Plan rollback before a failed release",
        "paragraphs": [
          "Keep the last known working deployment identifiable, document who approves rollback and know how to restore service. If a schema change is involved, confirm that reverting application code is compatible with the database state; restoring application code alone may not be enough. After recovery, verify the user journey and investigate the underlying failure before trying the release again.",
          "GitHub Actions provides automated workflow checks, and Vercel provides distinct preview and production deployment lifecycles. Verify which features your hosting plan supports and choose a plan appropriate for your commercial usage."
        ]
      }
    ],
    "sources": [
      {
        "label": "GitHub Actions: continuous integration",
        "url": "https://docs.github.com/en/actions/get-started/continuous-integration"
      },
      {
        "label": "Vercel: deployments",
        "url": "https://vercel.com/docs/deployments"
      },
      {
        "label": "Vercel: rolling back a production deployment",
        "url": "https://vercel.com/docs/deployments/rollback-production-deployment"
      }
    ],
    "links": [
      {
        "label": "Cloud consulting and DevOps",
        "path": "/services/cloud-services"
      },
      {
        "label": "Website redesign SEO checklist",
        "path": "/blogs/guides/website-redesign-seo-migration-checklist"
      },
      {
        "label": "Reliable contact form email",
        "path": "/blogs/guides/reliable-contact-form-email-nodejs-nodemailer"
      }
    ],
    "author": "AKSH Systems",
    "dateCreated": "2026-12-24"
  }
];
export const editorialPath = slug => "/blogs/guides/" + slug;
