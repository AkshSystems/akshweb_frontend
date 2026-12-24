// Editorial capability descriptions for the six advertised service areas.
// Examples are illustrative, not claims of completed client engagements.
export const serviceDetails = {
  "software-engineering": {
    overview: "We build software around the processes, people and data that make your business unique. Whether you need a new internal application, a customer-facing product or a replacement for an aging system, we start by understanding the operational problem before choosing the architecture.",
    offerings: [
      { title: "Custom business applications", text: "Workflow tools, administration dashboards, reporting systems and business portals built around your requirements rather than a generic product." },
      { title: "Product & MVP development", text: "Turn an idea into a usable first release, prioritize the essential features, and plan an architecture that can evolve with customer feedback." },
      { title: "API & system integrations", text: "Connect applications and data sources, design dependable APIs, and reduce duplicate entry through carefully scoped integrations." },
      { title: "Legacy modernization", text: "Assess existing applications, identify maintainability and reliability issues, and plan incremental replacement or migration without unnecessary disruption." },
    ],
    useCases: [
      { title: "Operations & reporting", text: "Bring approvals, records and reporting together in a single internal workspace." },
      { title: "Digital product launch", text: "Validate a new service with an MVP and a roadmap for future releases." },
      { title: "Connected business systems", text: "Synchronize orders, inventory or customer information between compatible systems." },
    ],
    outcomes: [
      "Less manual re-entry through well-defined workflows and integrations",
      "Software that is easier for teams to maintain and extend",
      "Clearer access controls, reporting and operational visibility",
    ],
    delivery: [
      { title: "Understand the workflow", text: "Map user roles, business rules, data flows and acceptance criteria." },
      { title: "Shape the solution", text: "Agree on architecture, interfaces, data model and a prioritized delivery plan." },
      { title: "Build & validate", text: "Implement features incrementally and test agreed user journeys and integrations." },
      { title: "Release & handover", text: "Prepare deployment, documentation and a plan for ongoing maintenance." },
    ],
    technologies: [
      { title: "Application frameworks", items: ["React", "Node.js", "Python", "Java"] },
      { title: "Data & connectivity", items: ["PostgreSQL", "REST APIs", "Webhooks", "SQL databases"] },
      { title: "Delivery practices", items: ["Git", "Automated testing", "Docker", "CI/CD"] },
    ],
    faqs: [
      { question: "What should I compare when choosing a custom software development company in India?", answer: "Compare discovery approach, relevant work, architecture decisions, integration experience, testing, source code access, handover and ongoing support. Ask each provider to estimate against the same requirements and explain exclusions, dependencies and acceptance criteria." },
      { question: "Can a small business start with an MVP instead of a full system?", answer: "Yes. A first release can focus on one core workflow, such as managing orders or approvals, with the roles and reports needed to operate it. Validate adoption and error handling before expanding; preserve an upgrade path for later integrations." },
      { question: "Can you improve an existing application instead of rebuilding it?", answer: "Yes, an assessment can identify which parts are worth keeping, where targeted fixes would help, and whether a phased modernization is more suitable than a complete rebuild." },
      { question: "How is project scope and pricing determined?", answer: "Scope depends on the workflows, users, integrations, security needs and deployment requirements. We define an agreed initial scope before estimating effort and discussing commercials." },
      { question: "Can the software connect with our current tools?", answer: "Integration feasibility depends on available APIs, data access, permissions and vendor limitations. We review those constraints during discovery before committing to an integration." },
    ],
  },
  "web-development": {
    overview: "A website should do more than look professional: it should communicate your capabilities, make information easy to find, and work reliably across devices. We design websites and web applications around the audience, content, business goals and the tools your team needs to manage them.",
    offerings: [
      { title: "Corporate & business websites", text: "Professional multi-page websites with clear service information, company profiles, enquiry forms and an organized content structure that reflects your brand." },
      { title: "E-commerce experiences", text: "Product catalogs, shopping journeys and checkout integrations tailored to your business model, with attention to usability and reliable order handling." },
      { title: "Web applications & customer portals", text: "Authenticated dashboards, self-service portals and internal web tools with workflows, permissions and connections to the systems you already use." },
      { title: "Website redesign & optimization", text: "Refresh an existing experience, improve mobile navigation, address performance bottlenecks, strengthen accessibility and prepare sound SEO foundations." },
    ],
    useCases: [
      { title: "Professional online presence", text: "Present your company, services, expertise and contact information in a credible, cohesive experience." },
      { title: "Online selling", text: "Help customers explore products, make purchases and receive the right order updates." },
      { title: "Customer self-service", text: "Give users a convenient way to access account information, submit requests or review progress." },
    ],
    outcomes: [
      "Clear journeys from service discovery to relevant enquiries",
      "Responsive layouts and accessibility-minded interfaces",
      "A manageable content structure and maintainable codebase",
      "Performance and search-friendly technical foundations",
    ],
    delivery: [
      { title: "Plan the experience", text: "Define the audience, site structure, content needs and important user journeys." },
      { title: "Design & prototype", text: "Review visual direction, responsive layouts and key screens before implementation." },
      { title: "Develop & test", text: "Build the frontend, connect required backend functionality, validate forms and test across supported devices." },
      { title: "Launch & maintain", text: "Prepare deployment, metadata, content updates and an appropriate maintenance plan." },
    ],
    technologies: [
      { title: "Frontend", items: ["React", "Next.js", "HTML", "CSS", "JavaScript"] },
      { title: "Backend & content", items: ["Node.js", "Express", "Supabase", "CMS integrations"] },
      { title: "Hosting & delivery", items: ["Vercel", "Cloud hosting", "GitHub Actions"] },
    ],
    faqs: [
      { question: "What should a corporate website development proposal include?", answer: "A useful proposal covers information architecture, content ownership, responsive design, accessibility, enquiry handling, search metadata, hosting and launch checks. Define what is included in maintenance and how website URLs will be preserved if redesigning an existing site." },
      { question: "What is the difference between a website and a custom web application?", answer: "A website primarily publishes information and supports discovery; a web application lets users complete tasks such as managing bookings, approvals or customer records. If authentication, business rules or integrations are central, plan the application workflow and access controls as part of the project." },
      { question: "Will the website work on mobile and desktop?", answer: "Responsive layouts, readable typography, navigation and form usability are part of the design process. Supported browsers and devices are agreed during planning and checked before release." },
      { question: "Can we update our website content ourselves?", answer: "Where self-service content updates are needed, we can plan an appropriate CMS or admin interface for approved content types, user roles and publication workflows." },
      { question: "Will SEO and performance be included?", answer: "We can include semantic markup, page metadata, image optimization, crawlability and performance testing within the agreed scope. Search placement depends on many factors and is not guaranteed." },
      { question: "Can you redesign our current website without losing important content?", answer: "We can audit existing pages and content, plan URL mappings and redirects where needed, and migrate approved content before the transition. The exact migration plan depends on the existing website." },
    ],
  },
  "mobile-app-development": {
    overview: "Mobile products need intuitive flows, dependable data access and a design that respects the constraints of small screens. We help define the app's essential journeys, choose a suitable development approach and plan how it connects with existing business systems.",
    offerings: [
      { title: "Customer-facing mobile apps", text: "Plan and build experiences for browsing, bookings, orders, account management or other customer interactions with a focus on simple, consistent navigation." },
      { title: "Internal & field applications", text: "Create mobile tools for staff tasks such as inspections, data collection and approvals, taking connectivity constraints and access permissions into account." },
      { title: "MVP & cross-platform development", text: "Prioritize a focused initial release and compare shared-codebase or platform-specific approaches based on functionality, budget and maintenance needs." },
      { title: "App integrations & lifecycle", text: "Connect app workflows to APIs, authentication and approved notification services; plan testing, release preparation and updates." },
    ],
    useCases: [
      { title: "Booking & customer access", text: "Let users browse availability, request a booking and manage relevant information." },
      { title: "Field service operations", text: "Help staff capture information and update work status while away from a desk." },
      { title: "Mobile commerce", text: "Design a product discovery and purchase experience suited to phone-sized screens." },
    ],
    outcomes: [
      "Focused user journeys designed for mobile interaction",
      "Thoughtful handling of connectivity and data synchronization",
      "A maintainable architecture with clear integration boundaries",
    ],
    delivery: [
      { title: "Define the app", text: "Identify users, tasks, platforms, data sources and the first release scope." },
      { title: "Prototype the flows", text: "Review navigation, interactions and screen designs before committing to development." },
      { title: "Implement & test", text: "Build the app and agreed backend connections; validate key journeys on supported devices." },
      { title: "Prepare release", text: "Review permissions, store requirements, deployment and future update needs." },
    ],
    technologies: [
      { title: "App development options", items: ["React Native", "Flutter", "Platform-specific development"] },
      { title: "Backend integration", items: ["REST APIs", "Node.js", "Supabase", "PostgreSQL"] },
      { title: "App capabilities", items: ["Authentication", "Push notifications", "Offline data patterns"] },
    ],
    faqs: [
      { question: "What should we prepare before requesting a mobile app estimate?", answer: "Identify the key user journey, platforms, login roles, offline requirements, integrations, notification needs and store submission responsibilities. Agree how to test devices and app releases; these details help separate a first release from later features." },
      { question: "Can one app support both Android and iOS?", answer: "Cross-platform frameworks can share much of the application code. We compare them with native approaches based on specific device features, performance, user experience and long-term maintenance." },
      { question: "Can the app work with our existing website or backend?", answer: "Yes, provided the existing systems offer suitable interfaces and authorized access. Discovery assesses APIs, authentication, data formats and any necessary backend changes." },
      { question: "Do you assist with app store publication?", answer: "Release preparation and submission support can be included in the agreed scope. Publisher accounts, policies, fees and store review outcomes remain subject to the relevant platform." },
    ],
  },
  "cloud-services": {
    overview: "Cloud services should make systems easier to deploy, operate and recover, not simply move complexity elsewhere. We help design environments around actual workloads, security boundaries, reliability goals and cost constraints, with a clear path from planning to day-to-day operations.",
    offerings: [
      { title: "Cloud architecture & planning", text: "Evaluate workload requirements, hosting options, networking, databases and access boundaries to design an environment that matches your business needs." },
      { title: "Cloud migration & modernization", text: "Assess application dependencies, data transfer and downtime constraints; plan phased migrations, verification and rollback arrangements." },
      { title: "DevOps & deployment automation", text: "Design repeatable build, test and deployment workflows with environment separation, configuration management and controlled releases." },
      { title: "Monitoring, reliability & cost", text: "Review logs, metrics, alerts, backup requirements and resource sizing to identify opportunities for dependable and cost-aware operation." },
    ],
    useCases: [
      { title: "New application launch", text: "Prepare a hosting environment and repeatable delivery pipeline for a business application." },
      { title: "Infrastructure migration", text: "Move compatible workloads from an existing environment with planned validation and rollback." },
      { title: "Operational improvements", text: "Reduce manual deployment tasks and make service health and resource usage easier to understand." },
    ],
    outcomes: [
      "More repeatable deployments and clearer environment separation",
      "Better visibility into application health and infrastructure spend",
      "A practical backup, recovery and operational handover plan",
    ],
    delivery: [
      { title: "Review the estate", text: "Identify workloads, dependencies, constraints and operational pain points." },
      { title: "Design the environment", text: "Agree on hosting, security boundaries, deployment and recovery requirements." },
      { title: "Implement & validate", text: "Configure agreed services, automate delivery and verify application and operational behavior." },
      { title: "Transition to operations", text: "Document the environment, alerting and runbooks, and review ongoing cost and support needs." },
    ],
    technologies: [
      { title: "Cloud platforms", items: ["AWS", "Azure", "Google Cloud", "Managed hosting"] },
      { title: "Infrastructure & delivery", items: ["Docker", "GitHub Actions", "Terraform", "Linux"] },
      { title: "Operations", items: ["Logging", "Monitoring", "Managed databases", "Backups"] },
    ],
    faqs: [
      { question: "What belongs in a cloud migration and DevOps project brief?", answer: "List current services, databases, traffic, dependencies, access requirements, recovery objectives and release processes. Include monitoring, secrets management, rollout validation, backups and rollback responsibilities when comparing proposals." },
      { question: "Which cloud provider is right for our business?", answer: "The choice depends on workload requirements, existing contracts, team skills, data location, pricing and operational needs. We can compare suitable options rather than assume one provider fits everyone." },
      { question: "Can migration be completed without downtime?", answer: "We assess dependencies and design a transition plan to reduce disruption. Achievable downtime depends on the application, data synchronization, vendor constraints and required testing." },
      { question: "Can you help manage cloud costs?", answer: "We can review resource utilization, architecture and deployment patterns to identify savings opportunities. Actual costs and savings depend on usage, provider pricing and operational requirements." },
    ],
  },
  "cybersecurity": {
    overview: "Security is an ongoing engineering responsibility. We help organizations identify technical risks, prioritize improvements and build safeguards into applications, infrastructure and delivery processes. Assessment work is carried out only within an agreed authorized scope.",
    offerings: [
      { title: "Application & API security reviews", text: "Review application design, authentication, access control, dependency management and data handling against an agreed assessment scope." },
      { title: "Infrastructure & cloud hardening", text: "Review configuration, access boundaries, permissions, network exposure and secret handling to identify practical hardening opportunities." },
      { title: "Secure development practices", text: "Integrate security considerations into design, code review, testing and release workflows, including dependency and configuration review." },
      { title: "Risk & remediation planning", text: "Translate findings into prioritized actions, discuss compensating controls and plan verification, logging and incident-readiness improvements." },
    ],
    useCases: [
      { title: "Pre-release security review", text: "Review a new application before launch and prioritize issues for remediation." },
      { title: "Existing environment review", text: "Identify configuration and access-control risks in authorized systems." },
      { title: "Security-aware delivery", text: "Incorporate practical checkpoints into development and deployment processes." },
    ],
    outcomes: [
      "A clearer understanding of assessed technical risks",
      "Prioritized remediation actions tied to practical business constraints",
      "Security considerations embedded in the delivery process",
    ],
    delivery: [
      { title: "Confirm the authorized scope", text: "Agree on assets, permissions, boundaries and any operational constraints." },
      { title: "Assess the environment", text: "Review agreed applications, configurations and relevant controls." },
      { title: "Prioritize findings", text: "Explain observed risks and practical remediation options in an agreed report." },
      { title: "Support improvements", text: "Plan fixes and scoped verification after remediation where requested." },
    ],
    technologies: [
      { title: "Assessment references", items: ["OWASP guidance", "CIS guidance", "Secure configuration practices"] },
      { title: "Technical controls", items: ["Identity & access management", "MFA", "Secrets management", "Dependency review"] },
      { title: "Delivery safeguards", items: ["Code review", "CI security checks", "Logging", "Remediation tracking"] },
    ],
    faqs: [
      { question: "What deliverables should we agree before an application security review?", answer: "Agree authorized scope, exclusions, access arrangements, reporting format, severity criteria and remediation ownership. A useful report separates verified findings from assumptions and includes validation steps for agreed fixes." },
      { question: "Do you need permission before a security assessment?", answer: "Yes. An assessment requires explicit authorization, a defined scope and agreed constraints. We do not assess systems outside the authorized engagement." },
      { question: "Can you help fix the findings?", answer: "Remediation planning and implementation support can be agreed separately or as part of the project, depending on access, ownership and the nature of the findings." },
      { question: "Does a review guarantee a secure or compliant system?", answer: "No. Security changes as systems, threats and configurations evolve. A scoped review identifies issues observed within its boundaries and does not constitute a guarantee or formal compliance certification." },
    ],
  },
  "ai-automation": {
    overview: "AI and automation are most useful when they address a specific workflow and can be evaluated against a clear business objective. We help identify appropriate opportunities, connect them to existing systems, and design controlled automation that keeps privacy, reliability and human oversight in view.",
    offerings: [
      { title: "Workflow & process automation", text: "Identify repetitive tasks, connect compatible business tools, and design workflows with validation, approvals and recovery paths for exceptions." },
      { title: "AI-enabled business applications", text: "Explore language models and other AI capabilities for search, summarization, classification and assistive workflows with appropriate input and output controls." },
      { title: "Intelligent document processing", text: "Plan workflows for extracting, organizing and reviewing information from documents, with checks for uncertain or inconsistent results." },
      { title: "Integration, evaluation & monitoring", text: "Connect automation to authorized data sources, define evaluation criteria and plan monitoring, access controls and human review for sensitive decisions." },
    ],
    useCases: [
      { title: "Internal knowledge assistance", text: "Help staff find relevant information from approved documents and reference material." },
      { title: "Document & record workflows", text: "Reduce repetitive processing by extracting information for review and validation." },
      { title: "Operational notifications", text: "Coordinate routine tasks, approvals and status updates across compatible systems." },
    ],
    outcomes: [
      "Less repetitive handling of routine tasks where automation is appropriate",
      "Clear decision points for review, approval and exception handling",
      "Evaluation criteria for measuring usefulness and reliability",
    ],
    delivery: [
      { title: "Identify the workflow", text: "Define the repetitive task, source data, risks and what success would look like." },
      { title: "Prototype safely", text: "Evaluate automation or model options with representative, authorized data." },
      { title: "Integrate & test", text: "Connect required systems, validate outputs and add approvals or fallbacks where appropriate." },
      { title: "Monitor & improve", text: "Review performance and exceptions, document limits and plan safe updates." },
    ],
    technologies: [
      { title: "Automation", items: ["Python", "n8n", "API integrations", "Webhooks"] },
      { title: "AI integration options", items: ["Cloud model APIs", "Document extraction", "Retrieval-augmented generation"] },
      { title: "Evaluation & controls", items: ["Human review", "Logging", "Access controls", "Quality evaluation"] },
    ],
    faqs: [
      { question: "How can a small business evaluate an AI workflow before committing?", answer: "Choose a narrow task, use authorized representative data, compare the output with a non-AI baseline, and define accuracy, review, cost and exception criteria. Decide when humans must approve outputs and what happens when the automation fails." },
      { question: "Do we need AI for every automation project?", answer: "No. Rule-based workflows can be more predictable, simpler and less costly for structured tasks. We first assess whether conventional automation or AI better fits the problem." },
      { question: "How will customer and business data be handled?", answer: "Data access, retention, authorization, model-provider terms and privacy requirements should be assessed during discovery. We agree on processing boundaries before connecting production data." },
      { question: "Can AI outputs be incorrect?", answer: "Yes. Models can return incomplete or inaccurate results. We plan evaluation, safeguards, human review and fallback paths according to the consequences of errors and the agreed use case." },
    ],
  },
};
