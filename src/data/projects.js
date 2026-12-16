export const projects = [
  {
    id: "schoolnest",
    title: "SchoolNest: AI-Assisted Parent Concern Prioritization and Response Management System",
    cardTitle: "SchoolNest",
    projectNumber: "01",
    category: "Mobile & Web",
    description: "An AI-assisted system designed to organize and prioritize parent concerns, supporting structured concern management and coordinated responses.",
    purpose: "An AI-assisted system designed to organize and prioritize parent concerns, supporting structured concern management and coordinated responses.",
    problem: "Paper logs and fragmented messages can lead to lost records, delayed responses, and difficulty identifying urgent concerns.",
    objectives: [
      "Classify concern urgency and sentiment with AI.",
      "Route concerns by priority and notify the appropriate staff.",
      "Let parents submit concerns with attachments and track their status.",
      "Centralize case histories, analytics, and AI-generated summaries."
    ],
    features: [
      "Role-based access for administrators, guidance counselors, teachers, and parents.",
      "AI-assisted urgency ranking, sentiment detection, and duplicate flagging.",
      "A parent mobile app and staff web portal.",
      "Real-time messaging, ticket tracking, and push notifications."
    ],
    technologies: [
      "TypeScript",
      "React Native",
      "Expo",
      "React.js",
      "Vite",
      "Material UI",
      "Supabase",
      "PostgreSQL",
      "Gemini API",
      "Groq"
    ],
    logo: "/images/projects/graduation-cap.png",
    preview: {
      type: "architecture",
      label: "CONCERN-TO-RESOLUTION FLOW",
      accessibleDescription: "Parent App submits a concern to Gemini AI for urgency and sentiment triage, Supabase stores and synchronizes the case, and the Staff Portal manages its resolution.",
      steps: [
        { icon: "mobile", title: "Parent App", detail: "React Native · Expo" },
        { icon: "ai", title: "Gemini AI", detail: "Urgency · sentiment" },
        { icon: "database", title: "Supabase", detail: "Cases · realtime" },
        { icon: "portal", title: "Staff Portal", detail: "React · MUI" }
      ]
    },
    year: "2026",
    status: "In Development",
    challenges: "Keeping case updates synchronized in real time, enforcing role-based access, and processing AI triage with low latency and fallback support.",
    contribution: "I contributed to the parent mobile app and staff web portal, using the project's technologies to connect AI-assisted prioritization with coordinated concern handling."
  }
];
