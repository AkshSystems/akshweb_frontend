export const capabilities = [
  {
    slug: "software-engineering", title: "Software engineering", short: "Custom software",
    description: "Business applications, internal systems and integrations designed around the way your organization works.",
    detail: "From a first product release to modernizing a complex business system, we design and develop maintainable software around real operational requirements.",
    deliverables: ["Custom web applications and business portals", "Workflow automation and integrations", "API design, databases and system modernization"],
  },
  {
    slug: "web-development", title: "Web development", short: "Web development",
    description: "Responsive, accessible websites and digital experiences that communicate your value and perform on every device.",
    detail: "We build corporate websites, customer portals and digital storefronts that are clear, performant and easy for your team to manage.",
    deliverables: ["Corporate websites and e-commerce experiences", "Responsive design and accessible user interfaces", "Content management, SEO foundations and performance"],
  },
  {
    slug: "mobile-app-development", title: "Mobile app development", short: "Mobile apps",
    description: "Thoughtful mobile experiences for customers and teams, from concept through release and ongoing improvements.",
    detail: "We help you define and build mobile products with practical architecture, intuitive flows and reliable connections to your business systems.",
    deliverables: ["Mobile product planning and UX", "Cross-platform application development", "Backend integration, testing and release support"],
  },
  {
    slug: "cloud-services", title: "Cloud services", short: "Cloud services",
    description: "A dependable cloud foundation with scalable architecture, deployment automation and clear operational visibility.",
    detail: "We design and improve cloud environments to fit your team's requirements, taking reliability, security and cost into account.",
    deliverables: ["Cloud architecture and migration planning", "CI/CD and infrastructure automation", "Monitoring, reliability and cost-aware scaling"],
  },
  {
    slug: "cybersecurity", title: "Cybersecurity", short: "Cybersecurity",
    description: "Security-aware design, risk assessment and practical safeguards that protect applications and infrastructure.",
    detail: "We help identify and reduce technical risk by making security part of the engineering process rather than an afterthought.",
    deliverables: ["Application and infrastructure security reviews", "Identity, access and configuration hardening", "Remediation planning and secure development practices"],
  },
  {
    slug: "ai-automation", title: "AI & automation", short: "AI & automation",
    description: "Practical automation and AI-enabled workflows to make complex processes more efficient and manageable.",
    detail: "We explore where automation and AI can deliver measurable value, with clear evaluation, privacy considerations and appropriate human oversight.",
    deliverables: ["Workflow discovery and automation", "AI-enabled application integrations", "Evaluation, monitoring and human review"],
  },
];

export const steps = [
  { title: "Discover", description: "Understand your goals, existing systems and constraints. Agree on what success looks like." },
  { title: "Design", description: "Shape the experience, architecture and delivery plan before writing production code." },
  { title: "Build", description: "Deliver in visible increments, with testing, feedback and a focus on maintainability." },
  { title: "Evolve", description: "Support a thoughtful handover and plan improvements as the product and business grow." },
];

export const serviceHref = slug => `/services/${slug}`;
export const enquiryHref = subject => `/contact?subject=${encodeURIComponent(subject)}`;
