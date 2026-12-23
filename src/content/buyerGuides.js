// Practical questions for buyers, not claims about previous client outcomes.
export const buyerGuides = {
  "software-engineering": {
    title: "When should a business invest in custom software?",
    answer: "Custom software is a good option when existing tools cannot support a critical workflow, when multiple systems require reliable integration, or when a business needs control over a distinctive product experience. An off-the-shelf tool may be a better starting point if it meets the requirements with less ongoing maintenance.",
    decisions: [
      {title:"Build versus buy",text:"Compare licensing, integration effort, data ownership, security requirements and the cost of maintaining the system over time. Start by defining the workflow that creates the most friction."},
      {title:"What affects cost and timeline?",text:"The number of user roles, business rules, integrations, migration needs and acceptance tests all affect effort. A focused first release can help validate the workflow before committing to a larger build."},
    ],
    prepare:["A description of the current workflow and its pain points","The users, roles, existing applications and data sources","Required outcomes, constraints and priorities for the first release"],
  },
  "web-development": {
    title:"Which type of website is right for your business?",
    answer:"A corporate website is suited to explaining services and establishing credibility; an e-commerce site supports product discovery and transactions; a web application or portal supports authenticated tasks. Choose the simplest approach that meets the actual needs of your audience and your content team.",
    decisions:[
      {title:"CMS or custom development?",text:"A CMS can make routine content updates simpler. Custom development may be useful for unique interactions, integrations or authenticated workflows. Evaluate both against ownership, security and long-term maintenance."},
      {title:"What affects the project estimate?",text:"Page count, content readiness, design complexity, languages, integrations and hosting influence cost and timeline. Agree on responsive behavior, accessibility, metadata, redirects and testing before launch."},
    ],
    prepare:["Your audience, business goals and existing website if any","Required pages, content, brand assets and integrations","Who will manage the site after launch and how enquiries or transactions should work"],
  },
  "mobile-app-development": {
    title:"When does a business need a mobile app instead of a website?",
    answer:"A mobile app can make sense for repeated customer or staff tasks, device capabilities, offline workflows or notifications. A responsive website may be sufficient for occasional browsing and straightforward online interactions. The choice depends on usage patterns, platform requirements and maintenance capacity.",
    decisions:[
      {title:"Cross-platform or native?",text:"Compare shared-codebase and native approaches based on device APIs, performance, offline behavior, accessibility and release requirements."},
      {title:"What affects app development effort?",text:"Authentication, backend availability, payment or notification integrations, data synchronization and supported devices all influence the implementation plan."},
    ],
    prepare:["Key user journeys and desired platforms","Existing APIs, authentication and data requirements","Requirements for offline use, notifications and store publication"],
  },
  "cloud-services": {
    title:"How should a business plan a cloud migration?",
    answer:"Start with an inventory of workloads, dependencies, data, access and recovery requirements. Decide which systems can move as-is, which need modernization and which should stay in place. A phased rollout with validation and a rollback plan can reduce avoidable disruption.",
    decisions:[
      {title:"Provider and architecture selection",text:"Compare hosting options against workload characteristics, data location, security, service availability, team skills and estimated ongoing cost."},
      {title:"Operational readiness",text:"Agree on deployment automation, monitoring, alert ownership, backups, recovery tests and documentation before production cutover."},
    ],
    prepare:["Workload and dependency inventory","Expected traffic, data sensitivity and recovery objectives","Existing cloud contracts, constraints and operating budget"],
  },
  "cybersecurity": {
    title:"What should a business include in a security review?",
    answer:"Define the authorized systems and assessment objectives first. A useful review examines application and infrastructure risks, identity and permissions, exposed services, dependency management and data handling. Findings should be prioritized by business impact and verification criteria.",
    decisions:[
      {title:"Select an assessment scope",text:"Decide whether the priority is an application review, cloud configuration assessment, access-control evaluation or secure delivery process. Confirm authorization and working boundaries before testing."},
      {title:"Plan remediation and validation",text:"Assign ownership, document the agreed fixes and define how improvements will be checked. No assessment can guarantee that an environment is free of vulnerabilities."},
    ],
    prepare:["Written authorization and system boundaries","Known concerns, architecture and relevant access controls","Remediation priorities and appropriate contacts"],
  },
  "ai-automation": {
    title:"Which business processes are suitable for AI automation?",
    answer:"Start with repeatable tasks that have clear inputs, measurable outcomes and a reliable way to review results. Rules-based automation may be more predictable for deterministic workflows; AI can help with unstructured text or classification where evaluation and human oversight are practical.",
    decisions:[
      {title:"Automation versus AI",text:"Compare rules, integrations and AI models by accuracy requirements, cost, privacy, failure modes and maintainability. Use the simplest method that achieves the goal."},
      {title:"Evaluate before expanding",text:"Use representative examples, define success and error thresholds, provide human review for consequential decisions and monitor changes in output quality."},
    ],
    prepare:["The current workflow and examples of inputs and expected outputs","Data access, confidentiality and retention requirements","Evaluation criteria, escalation paths and oversight responsibilities"],
  },
};
