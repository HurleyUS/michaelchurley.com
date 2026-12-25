/**
 * Sourced 2026 Wrapped metrics for Michael C. Hurley.
 * Refreshed 2026-12-25 (America/New_York) from 4-machine deduplicated local git
 * (m1pro16, m1Pro13, hpeliteclient, intelpro), GitHub GraphQL, T3 Code, Vercel,
 * X (@MichaelH_rley), michaelchurley.com content, and SFW-vetted 2026 photos.
 * Privacy-filtered: excludes restricted client/personal projects, money/revenue figures,
 * and personal home/address details.
 */

export const WRAPPED_STORAGE_KEY = "mch_wrapped_2026_completed";

export type WrappedMonthDatum = {
  label: string;
  count: number;
  partial?: boolean;
};

export type WrappedLabelValue = {
  label: string;
  count: number;
};

export type WrappedRepoBreakdown = {
  name: string;
  human: number;
  agent: number;
  lang: string;
};

export type WrappedLanguage = {
  name: string;
  commits: number;
  repos: number;
  accent: string;
  note: string;
};

export type WrappedProjectCategory =
  | "Hemiuno"
  | "Games & Browser"
  | "Hustle Launch"
  | "Sites & Tools"
  | "Client Portfolio"
  | "Linux & Omarchy";

export type WrappedProject = {
  id: string;
  category: WrappedProjectCategory;
  name: string;
  lang: string;
  commits: number;
  agentCommits: number;
  dates: string;
  releases?: string;
  url?: string;
  status: string;
  note: string;
};

export type WrappedSocialHighlight = {
  id: string;
  date: string;
  type: "original" | "reply";
  text: string;
  url: string;
  impressions: number;
  likes: number;
  replies: number;
  bookmarks: number;
};

export type WrappedPhoto = {
  id: string;
  month: string;
  caption: string;
  webp: string;
  avif: string;
  width: number;
  height: number;
};

export const WRAPPED_2026 = {
  meta: {
    owner: "Michael C. Hurley",
    title: "Michael C. Hurley 2026 Wrapped",
    windowLabel: "Jan 1 – Dec 25, 2026",
    refreshedDate: "2026-12-25",
    timezone: "America/New_York",
  },
  headline: {
    humanCommits: 7517,
    agentCommits: 1955,
    combinedCommits: 9472,
    allRefsHumanCommits: 7834,
    machinesScanned: 4,
    githubContributions: 9758,
    githubCommits: 3209,
    githubPrs: 818,
    githubIssues: 934,
    githubReposCreated: 59,
    githubRestricted: 4730,
    activeRepos: 156,
    activeDaysLocal: 263,
    activeDaysGithub: 277,
    longestStreakDays: 74,
    longestStreakEnded: "Nov 17, 2026",
    busiestDayLabel: "Thu, Oct 15",
    busiestDayLocal: 803,
    busiestDayGithub: 700,
    releasesLabel: "45+",
    vercelProjects: 81,
    t3Projects: 29,
    t3Threads: 536,
    t3Delegated: 238,
    blogPosts2026: 249,
    publishedBlogPosts: 251,
    nightlyReports: 113,
    nightlyRange: "Sep 2 – Dec 24",
  },
  machines: [
    {
      name: "m1pro16",
      os: "Omarchy Linux",
      activeRepos: 78,
      totalCommits: 6251,
      uniqueAdded: 6251,
    },
    { name: "m1Pro13", os: "macOS", activeRepos: 104, totalCommits: 5155, uniqueAdded: 1131 },
    {
      name: "hpeliteclient",
      os: "Omarchy Linux",
      activeRepos: 21,
      totalCommits: 3572,
      uniqueAdded: 86,
    },
    { name: "intelpro", os: "Linux", activeRepos: 18, totalCommits: 3019, uniqueAdded: 49 },
  ],
  releasesBreakdown: [
    { name: "Omadesign", count: 27, note: "5 creative personas, native Rust Linux suite" },
    { name: "Naarchy", count: 12, note: "Hyprland dynamic island through v0.5.3" },
    { name: "Omatainer", count: 3, note: "Linux DAW + 8x8 clip launcher through v0.1.2" },
    { name: "nvibe · nfglyph · slopops", count: 3, note: "v0.1.x desktop & CLI releases" },
  ],
  languages: [
    {
      name: "TypeScript",
      commits: 4343,
      repos: 127,
      accent: "#38bdf8",
      note: "Next.js 16, TanStack Start, Convex, Clerk, Hustle Launch & client web fleet",
    },
    {
      name: "Rust",
      commits: 3044,
      repos: 6,
      accent: "#ff6b35",
      note: "Omadesign, Omatainer, Editbay, Naarchy, OmaCut, ui-behaviors-rs",
    },
    {
      name: "Shell",
      commits: 68,
      repos: 6,
      accent: "#22c55e",
      note: "Omarchy dotfiles, Omnux Apple Silicon diagnostics, local CI & freview",
    },
    {
      name: "C++ / Qt / CEF",
      commits: 38,
      repos: 2,
      accent: "#a855f7",
      note: "Qi Browser (yab) & Hyprland workspace capture",
    },
    {
      name: "QML & Lua",
      commits: 24,
      repos: 3,
      accent: "#facc15",
      note: "Synchro Qt Quick file OS, slopops bar widget, nvibe",
    },
  ] satisfies WrappedLanguage[],
  rhythm: {
    localMonths: [
      { label: "Jan", count: 407 },
      { label: "Feb", count: 1252 },
      { label: "Mar", count: 932 },
      { label: "Apr", count: 93 },
      { label: "May", count: 566 },
      { label: "Jun", count: 150 },
      { label: "Jul", count: 31 },
      { label: "Aug", count: 287 },
      { label: "Sep", count: 1087 },
      { label: "Oct", count: 2355 },
      { label: "Nov", count: 100 },
      { label: "Dec*", count: 257, partial: true },
    ] satisfies WrappedMonthDatum[],
    ghMonths: [
      { label: "Jan", count: 453 },
      { label: "Feb", count: 2579 },
      { label: "Mar", count: 1118 },
      { label: "Apr", count: 187 },
      { label: "May", count: 763 },
      { label: "Jun", count: 301 },
      { label: "Jul", count: 56 },
      { label: "Aug", count: 415 },
      { label: "Sep", count: 1704 },
      { label: "Oct", count: 1850 },
      { label: "Nov", count: 75 },
      { label: "Dec*", count: 257, partial: true },
    ] satisfies WrappedMonthDatum[],
    localWeekdays: [
      { label: "Mon", count: 616 },
      { label: "Tue", count: 726 },
      { label: "Wed", count: 1069 },
      { label: "Thu", count: 2138 },
      { label: "Fri", count: 861 },
      { label: "Sat", count: 1126 },
      { label: "Sun", count: 981 },
    ] satisfies WrappedLabelValue[],
    ghWeekdays: [
      { label: "Mon", count: 795 },
      { label: "Tue", count: 1196 },
      { label: "Wed", count: 1344 },
      { label: "Thu", count: 2251 },
      { label: "Fri", count: 1261 },
      { label: "Sat", count: 1317 },
      { label: "Sun", count: 1594 },
    ] satisfies WrappedLabelValue[],
    localHours: [
      { label: "12a", count: 203 },
      { label: "1a", count: 121 },
      { label: "2a", count: 138 },
      { label: "3a", count: 125 },
      { label: "4a", count: 220 },
      { label: "5a", count: 274 },
      { label: "6a", count: 348 },
      { label: "7a", count: 330 },
      { label: "8a", count: 308 },
      { label: "9a", count: 409 },
      { label: "10a", count: 303 },
      { label: "11a", count: 267 },
      { label: "12p", count: 514 },
      { label: "1p", count: 339 },
      { label: "2p", count: 450 },
      { label: "3p", count: 403 },
      { label: "4p", count: 491 },
      { label: "5p", count: 403 },
      { label: "6p", count: 422 },
      { label: "7p", count: 340 },
      { label: "8p", count: 353 },
      { label: "9p", count: 316 },
      { label: "10p", count: 248 },
      { label: "11p", count: 192 },
    ] satisfies WrappedLabelValue[],
    peakHourLabel: "12 PM ET",
    peakHourCount: 514,
    runnerUpHourLabel: "4 PM ET",
    runnerUpHourCount: 491,
    peakWeekdayLabel: "Thursday",
    peakWeekdayCount: 2138,
    peakMonthLabel: "October",
    peakMonthCount: 2355,
  },
  topRepos: [
    { name: "omadesign", human: 1399, agent: 878, lang: "Rust" },
    { name: "omatainer", human: 1214, agent: 112, lang: "Rust" },
    { name: "bestwnc.com", human: 672, agent: 7, lang: "TypeScript" },
    { name: "michaelchurley.com", human: 388, agent: 23, lang: "TypeScript" },
    { name: "uncap.us", human: 351, agent: 13, lang: "TypeScript" },
    { name: "editbay", human: 340, agent: 61, lang: "Rust" },
    { name: "my.hustlelaunch.com", human: 282, agent: 15, lang: "TypeScript" },
    { name: "www.hustlelaunch.com", human: 257, agent: 18, lang: "TypeScript" },
    { name: "mission-control-os", human: 151, agent: 31, lang: "TypeScript" },
    { name: "merchwinner.com", human: 144, agent: 7, lang: "TypeScript" },
    { name: "getat.me", human: 110, agent: 2, lang: "TypeScript" },
    { name: "yab (Qi Browser)", human: 33, agent: 241, lang: "C++ / Qt / CEF" },
  ] satisfies WrappedRepoBreakdown[],
  projects: [
    {
      id: "omadesign",
      category: "Hemiuno",
      name: "Omadesign",
      lang: "Rust",
      commits: 1399,
      agentCommits: 878,
      dates: "Aug 26 – Dec 2",
      releases: "27 releases",
      url: "https://www.omadesign.app",
      status: "Shipped",
      note: "Native Linux creative suite in Rust with five personas (Design, Layout, Pixel, Photo, Motion), 52 local templates, and 144 feature deep-dives.",
    },
    {
      id: "omatainer",
      category: "Hemiuno",
      name: "Omatainer",
      lang: "Rust",
      commits: 1214,
      agentCommits: 112,
      dates: "Sep 30 – Dec 19",
      releases: "3 releases (v0.1.2)",
      url: "https://github.com/michaelmonetized/omatainer",
      status: "Shipped",
      note: "Linux DAW, 8x8 clip launcher, and dual-deck DJ surface built in Rust with hardware controller support and headless safety tests.",
    },
    {
      id: "editbay",
      category: "Hemiuno",
      name: "Hemiuno Video (Editbay)",
      lang: "Rust",
      commits: 340,
      agentCommits: 61,
      dates: "Sep 23 – Dec 20",
      url: "https://github.com/michaelmonetized/editbay",
      status: "Active",
      note: "Fast clip-pulling desktop video editor built to replace heavier NLEs, with hardened FFmpeg paths and local CI parity.",
    },
    {
      id: "sonnys-shining",
      category: "Games & Browser",
      name: "Sonny's Shining",
      lang: "TS · Blender",
      commits: 42,
      agentCommits: 134,
      dates: "Jan 31 – Dec 25",
      url: "https://sonnys-shining.vercel.app",
      status: "Active Loop",
      note: "Cuphead-inspired boss game with chunk-rendered Blender 3D fatality cinematics driven by multi-judge review loops.",
    },
    {
      id: "qi-browser",
      category: "Games & Browser",
      name: "Qi Browser (yab)",
      lang: "C++ · Qt · CEF",
      commits: 33,
      agentCommits: 241,
      dates: "Nov 16 – Dec 24",
      url: "https://yetanotherbrowser.com",
      status: "Active",
      note: "Dual-engine Qt & CEF Linux browser with Privacy & Security controls, Super-key shortcuts, and hardened WebUI.",
    },
    {
      id: "naarchy",
      category: "Games & Browser",
      name: "Naarchy",
      lang: "Rust",
      commits: 45,
      agentCommits: 66,
      dates: "Aug 28 – Dec 20",
      releases: "12 releases (v0.5.3)",
      url: "https://github.com/michaelmonetized/naarchy",
      status: "Shipped",
      note: "Open-source Hyprland dynamic island and notch with Plugin API 2 home widgets and multi-activity drawer.",
    },
    {
      id: "mission-control-os",
      category: "Hustle Launch",
      name: "Mission Control OS",
      lang: "TypeScript",
      commits: 151,
      agentCommits: 31,
      dates: "Aug 1 – Dec 20",
      url: "https://mc.hustlelaunch.com",
      status: "Live",
      note: "Agency operating system with workflow previews, CLI builder docs, and synced sitemap.",
    },
    {
      id: "my-hustlelaunch",
      category: "Hustle Launch",
      name: "my.hustlelaunch.com",
      lang: "TypeScript",
      commits: 282,
      agentCommits: 15,
      dates: "Jan 8 – Dec 20",
      url: "https://my.hustlelaunch.com",
      status: "Live",
      note: "AI marketing SaaS client portal with interactive estimators, Buffer publishing integration, and onboarding playbooks.",
    },
    {
      id: "hustlelaunch-com",
      category: "Hustle Launch",
      name: "hustlelaunch.com",
      lang: "TypeScript",
      commits: 257,
      agentCommits: 18,
      dates: "Jan 25 – Dec 20",
      url: "https://www.hustlelaunch.com",
      status: "Live",
      note: "Rebuilt agency site with technical SEO/GEO architecture, location hubs, and self-check tools.",
    },
    {
      id: "getat-me",
      category: "Hustle Launch",
      name: "getat.me",
      lang: "TS · Convex",
      commits: 110,
      agentCommits: 2,
      dates: "Jan 8 – Dec 20",
      url: "https://getat.me",
      status: "Live",
      note: "Relationship-first link-in-bio platform built on Next.js, Convex, and Clerk.",
    },
    {
      id: "hustlemail",
      category: "Hustle Launch",
      name: "HustleMail (codemail)",
      lang: "TS · Convex",
      commits: 69,
      agentCommits: 0,
      dates: "Feb 12 – Dec 20",
      url: "https://mail.hustlelaunch.com",
      status: "Live",
      note: "Founder email infrastructure running on Convex and Vercel.",
    },
    {
      id: "michaelchurley-com",
      category: "Sites & Tools",
      name: "michaelchurley.com",
      lang: "TypeScript",
      commits: 388,
      agentCommits: 23,
      dates: "Jan 8 – Dec 25",
      releases: "249 in 2026 · 113 nightlies",
      url: "https://www.michaelchurley.com",
      status: "Live · Daily",
      note: "Personal engineering headquarters, canonical /book widget, 251 published blog posts (249 dated 2026), 113 nightly reports, and full AEO/MCP surfaces.",
    },
    {
      id: "bestwnc",
      category: "Sites & Tools",
      name: "bestwnc.com",
      lang: "TS · Clerk",
      commits: 672,
      agentCommits: 7,
      dates: "Jan 8 – Nov 25",
      url: "https://www.bestwnc.com",
      status: "Live",
      note: "Western North Carolina local business directory with honest analytics and clean structured data.",
    },
    {
      id: "uncap",
      category: "Sites & Tools",
      name: "uncap.us",
      lang: "TypeScript",
      commits: 351,
      agentCommits: 13,
      dates: "Jan 8 – Nov 25",
      url: "https://uncap.us",
      status: "Live",
      note: "Repo-native social layer with canonical indexing and refreshed landing experience.",
    },
    {
      id: "macks-shack",
      category: "Client Portfolio",
      name: "Mack's Shack BBQ",
      lang: "TanStack Start",
      commits: 78,
      agentCommits: 79,
      dates: "May 19 – Nov 25",
      url: "https://macksbbqshack.com",
      status: "Live",
      note: "Canton, NC BBQ client site with local search optimization and review automation.",
    },
    {
      id: "kings-roofing",
      category: "Client Portfolio",
      name: "King's Roofing NC",
      lang: "TypeScript",
      commits: 34,
      agentCommits: 0,
      dates: "Feb 12 – Sep 22",
      url: "https://www.kingsroofingnc.com",
      status: "Live",
      note: "WordPress-to-Next.js rebuild with residential service-area sitemaps.",
    },
    {
      id: "monarch-foundations",
      category: "Client Portfolio",
      name: "Monarch Mountain Foundations",
      lang: "TypeScript",
      commits: 34,
      agentCommits: 0,
      dates: "Jan 8 – Sep 9",
      url: "https://monarchmountainfoundations-com.vercel.app",
      status: "Live",
      note: "Vendored video assets locally and staged a clean Next.js migration.",
    },
    {
      id: "dotfiles-omarchy",
      category: "Linux & Omarchy",
      name: "dotfiles-omarchy",
      lang: "Shell · QML",
      commits: 20,
      agentCommits: 0,
      dates: "Jun 3 – Oct 11",
      url: "https://github.com/michaelmonetized/dotfiles-omarchy",
      status: "Daily Driver",
      note: "Omarchy Linux configurations powering m1pro16 and the paired workstation fleet.",
    },
    {
      id: "omnux",
      category: "Linux & Omarchy",
      name: "Omnux Suite",
      lang: "Shell",
      commits: 20,
      agentCommits: 0,
      dates: "Aug 24 – Aug 27",
      url: "https://github.com/michaelmonetized/omnux",
      status: "Open Source",
      note: "Apple Silicon Linux truth table, redacted one-command diagnostics (omnux-report), and M3 GPU research.",
    },
    {
      id: "slopops",
      category: "Linux & Omarchy",
      name: "slopops",
      lang: "Quickshell / QML",
      commits: 4,
      agentCommits: 0,
      dates: "Aug 26 – Oct 10",
      releases: "v0.1.0",
      url: "https://github.com/michaelmonetized/slopops",
      status: "Released",
      note: "Hyprland bar widget and live operations panel connected to T3 Code environments.",
    },
  ] satisfies WrappedProject[],
  personality: {
    archetype: "The Fleet Builder",
    subtitle:
      "Four workstations in sync, shipping Rust desktop apps by morning and web platforms by afternoon.",
    description:
      "You do not pick a single lane — or a single machine. Across 2026 you drove 156 unique active repositories across m1pro16, m1Pro13, hpeliteclient, and intelpro from native Rust creative suites and a dual-engine Linux browser to Next.js SaaS, 3D boss cinematics, and daily public logs.",
    traits: [
      {
        icon: "01",
        title: "74-Day Unbroken Streak",
        detail:
          "74 consecutive days of local commits ending Nov 17, 2026 across the four-machine fleet.",
      },
      {
        icon: "02",
        title: "Oct 15 Mega-Sprint",
        detail:
          "803 branch/tag commits (992 across all local refs) and 700 GitHub contributions in a single Thursday.",
      },
      {
        icon: "03",
        title: "Polyglot Shipper",
        detail:
          "4,343 TypeScript commits across 127 repos + 3,044 Rust commits across 6 flagship desktop suites.",
      },
      {
        icon: "04",
        title: "Four-Machine Fleet",
        detail:
          "7,517 SHA-deduplicated commits across m1pro16, m1Pro13, hpeliteclient, and intelpro.",
      },
    ],
  },
  social: {
    handle: "@MichaelH_rley",
    profileUrl: "https://x.com/MichaelH_rley",
    sourceNote: "Pulled Dec 25, 2026 ~06:07 ET via X API (non-repost engagement totals)",
    postsTotal: 553,
    original: 129,
    replies: 373,
    quotes: 19,
    reposts: 32,
    activeDays: 144,
    firstPost: "Feb 3, 2026",
    lastPost: "Dec 3, 2026",
    followersSnapshot: 107,
    followingSnapshot: 124,
    impressions: 155675,
    likes: 673,
    repliesReceived: 179,
    repostCount: 18,
    quoteCount: 6,
    bookmarks: 64,
    byMonth: [
      { label: "Jan", count: 0 },
      { label: "Feb", count: 21 },
      { label: "Mar", count: 27 },
      { label: "Apr", count: 8 },
      { label: "May", count: 14 },
      { label: "Jun", count: 92 },
      { label: "Jul", count: 30 },
      { label: "Aug", count: 54 },
      { label: "Sep", count: 190 },
      { label: "Oct", count: 112 },
      { label: "Nov", count: 4 },
      { label: "Dec", count: 1 },
    ] satisfies WrappedMonthDatum[],
    highlights: [
      {
        id: "2100934112827576559",
        date: "Sep 18, 2026",
        type: "original",
        text: "Shipping Omadesign 0.5.0 on Product Hunt today — a native Linux creative suite with a real Layout persona (frames, auto-layout, constraints), not another browser tab. Local-first software that runs on your machine.",
        url: "https://x.com/MichaelH_rley/status/2100934112827576559",
        impressions: 9875,
        likes: 67,
        replies: 6,
        bookmarks: 21,
      },
      {
        id: "2091293932932022592",
        date: "Aug 22, 2026",
        type: "original",
        text: "Fun to watch @theo @tannerlinsley and @dhh obsessively steering 3 whole industry verticals with brute force!",
        url: "https://x.com/MichaelH_rley/status/2091293932932022592",
        impressions: 16064,
        likes: 24,
        replies: 1,
        bookmarks: 1,
      },
      {
        id: "2105200291142578361",
        date: "Sep 30, 2026",
        type: "original",
        text: "Omadesign, my native Linux creative suite in Rust (MIT), is live on Product Hunt. Motion keys, GIF and MP4 export, eyedropper in every color picker, and a native Agent panel with thread management.",
        url: "https://x.com/MichaelH_rley/status/2105200291142578361",
        impressions: 293,
        likes: 14,
        replies: 14,
        bookmarks: 1,
      },
      {
        id: "2065738700798013466",
        date: "Jun 13, 2026",
        type: "reply",
        text: "@eastdakota The marketing theater definitely exploded in their faces.",
        url: "https://x.com/MichaelH_rley/status/2065738700798013466",
        impressions: 6214,
        likes: 86,
        replies: 2,
        bookmarks: 0,
      },
    ] satisfies WrappedSocialHighlight[],
  },
  photos: [
    {
      id: "photo-01",
      month: "Sep 2026",
      caption: "Dual-monitor Omarchy battle station with the !HURLEY! banner",
      webp: "/wrapped-2026/photos/photo-01.webp",
      avif: "/wrapped-2026/photos/photo-01.avif",
      width: 1200,
      height: 900,
    },
    {
      id: "photo-02",
      month: "Sep 2026",
      caption: "The four-monitor Fleet Builder desk in full flight",
      webp: "/wrapped-2026/photos/photo-02.webp",
      avif: "/wrapped-2026/photos/photo-02.avif",
      width: 1200,
      height: 900,
    },
    {
      id: "photo-03",
      month: "Sep 2026",
      caption: "Omatainer running live on Omarchy Linux",
      webp: "/wrapped-2026/photos/photo-03.webp",
      avif: "/wrapped-2026/photos/photo-03.avif",
      width: 1200,
      height: 900,
    },
    {
      id: "photo-04",
      month: "Oct 2026",
      caption: "Akai APC40 MKII clip launcher lit up next to Omatainer",
      webp: "/wrapped-2026/photos/photo-04.webp",
      avif: "/wrapped-2026/photos/photo-04.avif",
      width: 1200,
      height: 900,
    },
    {
      id: "photo-05",
      month: "Oct 2026",
      caption: "Hemiuno suite brand artboard: graphics, audio, video",
      webp: "/wrapped-2026/photos/photo-05.webp",
      avif: "/wrapped-2026/photos/photo-05.avif",
      width: 1200,
      height: 900,
    },
    {
      id: "photo-06",
      month: "Oct 2026",
      caption: "Friday night lights in the stands at Pisgah",
      webp: "/wrapped-2026/photos/photo-06.webp",
      avif: "/wrapped-2026/photos/photo-06.avif",
      width: 1200,
      height: 900,
    },
    {
      id: "photo-07",
      month: "Oct 2026",
      caption: "Purple mountain sunset over the Friday night stadium",
      webp: "/wrapped-2026/photos/photo-07.webp",
      avif: "/wrapped-2026/photos/photo-07.avif",
      width: 1200,
      height: 900,
    },
    {
      id: "photo-08",
      month: "Oct 2026",
      caption: "Halloween night out in Western North Carolina",
      webp: "/wrapped-2026/photos/photo-08.webp",
      avif: "/wrapped-2026/photos/photo-08.avif",
      width: 900,
      height: 1200,
    },
    {
      id: "photo-09",
      month: "Nov 2026",
      caption: "Golden hour over the Blue Ridge treeline",
      webp: "/wrapped-2026/photos/photo-09.webp",
      avif: "/wrapped-2026/photos/photo-09.avif",
      width: 1200,
      height: 900,
    },
    {
      id: "photo-10",
      month: "Dec 2026",
      caption: "Smoked ribs and sides off the pit",
      webp: "/wrapped-2026/photos/photo-10.webp",
      avif: "/wrapped-2026/photos/photo-10.avif",
      width: 1200,
      height: 675,
    },
    {
      id: "photo-11",
      month: "Dec 2026",
      caption: "Sun halo over the ocean and fishing pier",
      webp: "/wrapped-2026/photos/photo-11.webp",
      avif: "/wrapped-2026/photos/photo-11.avif",
      width: 1200,
      height: 1200,
    },
    {
      id: "photo-12",
      month: "Dec 2026",
      caption: "December beach break",
      webp: "/wrapped-2026/photos/photo-12.webp",
      avif: "/wrapped-2026/photos/photo-12.avif",
      width: 1200,
      height: 900,
    },
    {
      id: "photo-13",
      month: "Dec 2026",
      caption: "Holiday light tunnel at night",
      webp: "/wrapped-2026/photos/photo-13.webp",
      avif: "/wrapped-2026/photos/photo-13.avif",
      width: 1024,
      height: 1024,
    },
    {
      id: "photo-14",
      month: "Dec 2026",
      caption: "Christmas lights and falling snow",
      webp: "/wrapped-2026/photos/photo-14.webp",
      avif: "/wrapped-2026/photos/photo-14.avif",
      width: 1200,
      height: 900,
    },
  ] satisfies WrappedPhoto[],
  photoSourceNote:
    "Curated from Michael's 2026 iCloud camera roll fallback (Sep–Dec 2026) after vision-based SFW review; all EXIF, GPS, and XMP metadata stripped before publishing.",
  sourcesSummary:
    "Refreshed Dec 25, 2026 ET across all 4 active workstations (m1pro16, m1Pro13, hpeliteclient, intelpro). Local git scanned ~/Projects read-only across branches, remotes, and tags and deduplicated by SHA (7,517 human commits across 156 unique active repos and 263 active days; 7,834 including detached/all local refs; 1,955 T3 Code checkpoints on m1pro16 tracked separately). GitHub GraphQL (9,758 contributions) spans michaelmonetized, HurleyUS, Hustle-Launch, and hemiuno. T3 Code: 29 projects, 536 threads. Vercel: 81 non-excluded projects. X (@MichaelH_rley): 553 posts, 155,675 impressions on 521 non-repost posts (Dec 25, 2026 ~06:07 ET). Blog & Nightly counts come directly from michaelchurley.com.",
} as const;
