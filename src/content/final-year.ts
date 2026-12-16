export const fypServices = [
  {
    id: "software",
    title: "Software Development",
    summary: "Web, mobile, AI and other software systems for your project.",
    detailLabel: "What are you trying to build?",
    options: [
      "Web application",
      "Mobile application",
      "AI / Machine Learning",
      "Other software system",
    ],
  },
  {
    id: "documentation",
    title: "Project Documentation",
    summary: "Academic and technical documentation for your project.",
    detailLabel: "What kind of documentation do you need?",
    options: [
      "System design and technical documentation",
      "Report structure, formatting and referencing",
      "Review of a draft I have written",
      "Not sure yet",
    ],
  },
  {
    id: "research",
    title: "Research Projects",
    summary: "Research guidance, methodology and analysis support.",
    detailLabel: "Where do you need research support?",
    options: [
      "Topic and scope refinement",
      "Methodology and data collection",
      "Data analysis",
      "Not sure yet",
    ],
  },
] as const;

export type FypServiceId = (typeof fypServices)[number]["id"];

export const fypStages = [
  "I only have an idea",
  "I have an approved topic",
  "I’ve started working",
  "I need help completing it",
] as const;

export const fypCopy = {
  eyebrow: "Final year projects",
  heading: "Your final year project.",
  emphasis: "Our expertise.",
  intro:
    "Professional software development, project documentation and research support for students. Tell us about your project and we’ll review it and get back to you.",
  steps: [
    ["Choose a service", "Pick the kind of support your project needs."],
    [
      "Send your request",
      "A short form that adapts to the service you choose.",
    ],
    [
      "We review it",
      "Bagatata reads your request and contacts you to discuss the project.",
    ],
    [
      "Agree the scope",
      "You receive a clear scope and quotation before any work begins. This form never asks for payment.",
    ],
  ],
  integrity:
    "We support your project; you remain responsible for following your institution’s academic integrity rules.",
  disclosure:
    "We use these details only to respond to your request. We ask for no matriculation number and no payment details.",
  unavailable:
    "Online project requests are not open yet. Please check back soon.",
  errorMessage: "We couldn’t send your request. Please try again.",
} as const;
