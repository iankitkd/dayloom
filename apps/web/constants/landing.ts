export const APP_CONFIG = {
  name: "Dayloom",
  tagline: "One Intelligent Workspace. Zero Context Switching.",
  description:
    "Stop juggling scattered notes, disjointed task apps, and separate calendar tabs. Dayloom unifies your Notes, Tasks, Google Calendar, and AI Copilot into a single intelligent workspace.",
  apkUrl: "https://github.com/iankitkd/dayloom/releases/download/v1.0.0/dayloom-v1.0.0.apk",
  version: "v1.0.0",
  releaseDate: "July 2026",
  fileSize: "102.65 MB",
  platform: "Android 8.0+",
  githubUrl: "https://github.com/iankitkd/dayloom",
  comingSoonText: "Coming Soon",
  downloadText: "Download APK",
};

export const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "The Problem", href: "#problem" },
  { label: "FAQ", href: "#faq" },
];

export const hasApkUrl = Boolean(APP_CONFIG.apkUrl && APP_CONFIG.apkUrl.trim().length > 0);

export const HERO_DATA = {
  badge: "Next-Gen AI Productivity Platform",
  title: "One intelligent workspace",
  titleGradient: "for your life.",
  subtitle:
    "Dayloom combines intelligent task management, semantic note search, Google Calendar, and an AI copilot that understands your entire workspace.",
  primaryButton: "Download APK",
  comingSoonButton: "Coming Soon",
  secondaryButton: "Explore Features",
  secondaryHref: "#features",
  floatingCards: {
    copilot: {
      title: "AI Dayloom Copilot",
      subtitle: "Organizes your day & blocks focus gaps",
    },
    notes: {
      title: "Semantic Note Search",
      subtitle: "Find concepts even without exact keywords",
    },
    tasks: {
      title: "Kanban & Subtasks",
      subtitle: "Auto-decomposes complex goals",
    },
    calendar: {
      title: "Google Calendar Sync",
      subtitle: "Zero overlapping meeting conflicts",
    },
  },
  userBenefits: [
    { title: "Automated Daily Briefing", desc: "Start every morning with clear focus" },
    { title: "Instant Semantic Search", desc: "Find any note by concept" },
    { title: "Zero Meeting Conflicts", desc: "Tasks & Google Calendar merged" },
    { title: "100% Free Core Features", desc: "Native mobile experience" },
  ],
};

export const PROBLEM_DATA = {
  badge: "The Fragmentation Problem",
  title: "Productivity is broken by fragmented tools.",
  subtitle:
    "The average professional wastes hours every week jumping between disconnected note apps, task managers, and calendars.",
  problems: [
    {
      iconName: "FileX",
      title: "Buried & Forgotten Notes",
      description: "Meeting notes and ideas get saved, buried, and never converted into actionable tasks.",
    },
    {
      iconName: "CalendarOff",
      title: "Overlapping Schedules",
      description: "Task deadlines sit in one app while meetings live in Google Calendar, creating scheduling conflicts.",
    },
    {
      iconName: "BotOff",
      title: "Generic AI Assistants",
      description: "Standard chatbots don't know your schedule, your meeting notes, or your priority workload.",
    },
  ],
  solutionBadge: "The Unified Solution",
  solutionTitle: "Dayloom connects everything in one place.",
  solutionSubtitle:
    "When your Notes, Tasks, Calendar, and AI share the same workspace, your AI Copilot can search notes, create tasks, and build your schedule automatically.",
  solutionBullets: [
    "Notes & Tasks live in 1 workspace",
    "Google Calendar live OAuth sync",
    "AI Copilot plans & prioritizes",
  ],
};

export const FEATURES_DATA = [
  {
    id: "copilot",
    iconName: "Sparkles",
    title: "AI Copilot Workspace Assistant",
    description:
      "Ask your AI Copilot to search notes, create tasks, or organize your daily agenda. It understands your entire workspace context to save you hours.",
    badge: "AI Assistant",
    userGain: "Saves 1-2 hours of daily planning",
  },
  {
    id: "semantic-search",
    iconName: "Search",
    title: "Instant Semantic Note Search",
    description:
      "Find notes by concept and meaning. Search for 'deployment guidelines' and instantly find related meeting notes even if the exact words aren't in the title.",
    badge: "Conceptual Search",
    userGain: "Find any note in sub-seconds",
  },
  {
    id: "task-mgmt",
    iconName: "Kanban",
    title: "Interactive Kanban & Subtasks",
    description:
      "Toggle between Kanban Columns (To Do, In Progress, Done) and detailed lists. AI automatically scores task priority (Low, High, Urgent) and breaks complex projects into subtasks.",
    badge: "Smart Tasks",
    userGain: "Auto-breaks complex projects down",
  },
  {
    id: "calendar-sync",
    iconName: "CalendarCheck",
    title: "Google Calendar & Unified Agenda",
    description:
      "Merge Dayloom scheduled tasks with your live Google Calendar meetings into a single conflict-free daily timeline.",
    badge: "Unified Timeline",
    userGain: "Zero overlapping meetings",
  },
  {
    id: "notes",
    iconName: "FileText",
    title: "Block Note Editor & AI Citations",
    description:
      "Rich document editor with instant background saves. When asking the AI Copilot for help, it cites exact matching notes with accuracy scores.",
    badge: "Rich Notes",
    userGain: "One-tap Note to Task conversion",
  },
  {
    id: "instant-ui",
    iconName: "Zap",
    title: "Instant Optimistic UI Updates",
    description:
      "Checkmarks, task toggles, and status updates respond instantly on your screen powered by optimistic state updates before server roundtrips.",
    badge: "Zero Lag UI",
    userGain: "Instant feedback on every action",
  },
];

export const FAQ_DATA = [
  {
    question: "What is Dayloom?",
    answer:
      "Dayloom is an intelligent daily productivity platform that unifies task management, smart notes, Google Calendar, and an AI copilot into a single seamless mobile and web experience.",
  },
  {
    question: "How does the AI Copilot help me plan my day?",
    answer:
      "Dayloom's AI Copilot can read your workspace context to search your notes, create tasks, summarize documents, and suggest optimal focus gaps in your Google Calendar schedule.",
  },
  {
    question: "How do I download and install the Android APK?",
    answer:
      "Click the 'Download APK' button on this page to download the latest Android package. Open the file on your Android device and allow 'Install from Unknown Sources' if prompted.",
  },
  {
    question: "Does Dayloom sync with Google Calendar?",
    answer:
      "Yes! Dayloom supports Google OAuth integration. Once connected, your Google Calendar meetings automatically merge with your Dayloom task deadlines on a single unified agenda.",
  },
  {
    question: "Is Dayloom free to use?",
    answer:
      "Yes! Dayloom's core daily planner, task manager, notes editor, and calendar features are completely free to use.",
  },
];

export const FOOTER_DATA = {
  brandName: "Dayloom",
  tagline: "One Intelligent Workspace. Zero Context Switching.",
  copyright: `© ${new Date().getFullYear()} Dayloom. Built for focused minds.`,
  links: [
    { label: "Features", href: "#features" },
    { label: "The Problem", href: "#problem" },
    { label: "FAQ", href: "#faq" },
  ],
};
