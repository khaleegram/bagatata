export const fypServices = [
  {
    id: "software",
    title: "Software Development",
    summary: "Web, mobile, AI and other software systems.",
    detailLabel: "What do you want to build?",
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
    summary: "Academic and technical write-ups for your project.",
    detailLabel: "What do you need documented?",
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
    summary: "Guidance on topic, methodology and analysis.",
    detailLabel: "Where do you need support?",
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
    "Software development, documentation and research support for students, from the first idea to the final submission.",
  stepsHeading: "What happens next",
  steps: [
    ["Pick a service", "Choose the kind of help your project needs."],
    ["Tell us about it", "The form only asks what’s relevant to that service."],
    [
      "We get in touch",
      "We review your request and reach out to talk it through.",
    ],
    [
      "Agree the scope",
      "You receive a clear scope and quote before any work starts.",
    ],
  ],
  note: "Our support is there to help you do well. Your institution’s academic integrity rules still apply.",
  formHeading: "Start your request",
  unavailable: "Project requests aren’t open just yet. Please check back soon.",
  errorMessage: "We couldn’t send your request. Please try again.",
  successHeading: "Request received.",
  successBody:
    "We’ll contact you on the WhatsApp number or email you gave us. Keep your reference handy in case you need to follow up.",
} as const;
