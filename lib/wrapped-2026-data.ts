/**
 * Sourced 2026 Wrapped data for Michael C. Hurley (chronological 8-bit timeline).
 * Refreshed 2026-12-25 (America/New_York) from 4-machine deduplicated local git
 * (m1pro16, m1Pro13, hpeliteclient, intelpro), GitHub GraphQL, T3 Code, Vercel,
 * X (@MichaelH_rley), michaelchurley.com, and 20 SFW 2026 family & people photos.
 * Privacy-filtered: zero excluded clients, zero money/revenue figures, zero street numbers
 * or personal contact leaks, and zero EXIF/GPS/XMP/ICC metadata in published photos.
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

export type WrappedProject = {
  id: string;
  name: string;
  lang: string;
  commits: number;
  agentCommits: number;
  dates: string;
  releases?: string;
  url?: string;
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
  dateLabel: string;
  caption: string;
  webp: string;
  avif: string;
  width: number;
  height: number;
};

export type WrappedFamilyMilestone = {
  id: string;
  monthShort: string;
  dateLabel: string;
  title: string;
  detail: string;
  photoIds?: string[];
};

export type WrappedStatReveal = {
  value: string;
  numericValue?: number;
  suffix?: string;
  label: string;
  detail: string;
  accent: string;
  kind?: "commits" | "languages" | "social" | "streak" | "fleet" | "releases";
};

export type WrappedTimelineMonth = {
  id: string;
  monthNumber: number;
  monthShort: string;
  monthName: string;
  accent: string;
  headline: string;
  story: string;
  localCommits: number;
  ghContributions: number;
  xPosts: number;
  milestoneIds: string[];
  photoIds: string[];
  statReveal?: WrappedStatReveal;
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
    githubPrReviews: 8,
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
    familyMilestonesCount: 14,
    peoplePhotosCount: 20,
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
    { name: "Omadesign", count: 27, note: "Native Rust Linux creative suite" },
    { name: "Naarchy", count: 12, note: "Hyprland dynamic island through v0.5.3" },
    { name: "Omatainer", count: 3, note: "Linux DAW + 8x8 clip launcher" },
    { name: "nvibe · nfglyph · slopops", count: 3, note: "Desktop & CLI utilities" },
  ],
  languages: [
    {
      name: "TypeScript",
      commits: 4343,
      repos: 127,
      accent: "#00e5ff",
      note: "Next.js 16, Convex, BestWNC, Hustle Launch, and client builds",
    },
    {
      name: "Rust",
      commits: 3044,
      repos: 6,
      accent: "#ffb000",
      note: "Omadesign, Omatainer, Editbay, Naarchy, and native Linux tools",
    },
    {
      name: "Shell",
      commits: 68,
      repos: 6,
      accent: "#38f285",
      note: "Omarchy dotfiles, Apple Silicon Linux diagnostics, and local CI",
    },
    {
      name: "C++ / Qt / CEF",
      commits: 38,
      repos: 2,
      accent: "#ff2e88",
      note: "Qi Browser (yab) and Hyprland workspace capture",
    },
    {
      name: "QML & Lua",
      commits: 24,
      repos: 3,
      accent: "#a855f7",
      note: "Quickshell bar widgets and desktop utilities",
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
    peakHourLabel: "12 PM ET",
    peakHourCount: 514,
    runnerUpHourLabel: "4 PM ET",
    runnerUpHourCount: 491,
    peakWeekdayLabel: "Thursday",
    peakWeekdayCount: 2138,
    peakMonthLabel: "October",
    peakMonthCount: 2355,
  },
  // Trimmed work content (>10% leaner than Round 1's 12 repos + 20 projects)
  topRepos: [
    { name: "omadesign", human: 1399, agent: 878, lang: "Rust" },
    { name: "omatainer", human: 1214, agent: 112, lang: "Rust" },
    { name: "bestwnc.com", human: 672, agent: 7, lang: "TypeScript" },
    { name: "michaelchurley.com", human: 388, agent: 23, lang: "TypeScript" },
    { name: "uncap.us", human: 351, agent: 13, lang: "TypeScript" },
    { name: "editbay", human: 340, agent: 61, lang: "Rust" },
    { name: "my.hustlelaunch.com", human: 282, agent: 15, lang: "TypeScript" },
    { name: "www.hustlelaunch.com", human: 257, agent: 18, lang: "TypeScript" },
  ] satisfies WrappedRepoBreakdown[],
  projects: [
    {
      id: "omadesign",
      name: "Omadesign",
      lang: "Rust",
      commits: 1399,
      agentCommits: 878,
      dates: "Aug 26 – Dec 2",
      releases: "27 releases",
      url: "https://www.omadesign.app",
      note: "Native Rust Linux design app because I got tired of sluggish browser tabs.",
    },
    {
      id: "omatainer",
      name: "Omatainer",
      lang: "Rust",
      commits: 1214,
      agentCommits: 112,
      dates: "Sep 30 – Dec 19",
      releases: "3 releases",
      url: "https://github.com/michaelmonetized/omatainer",
      note: "Linux DAW and 8x8 clip launcher wired straight into real MIDI hardware.",
    },
    {
      id: "bestwnc",
      name: "bestwnc.com",
      lang: "TypeScript",
      commits: 672,
      agentCommits: 7,
      dates: "Jan 8 – Nov 25",
      url: "https://www.bestwnc.com",
      note: "Western North Carolina local business directory — real listings and honest analytics, no fake charts.",
    },
    {
      id: "michaelchurley-com",
      name: "michaelchurley.com",
      lang: "TypeScript",
      commits: 388,
      agentCommits: 23,
      dates: "Jan 8 – Dec 25",
      releases: "249 posts · 113 nightlies",
      url: "https://www.michaelchurley.com",
      note: "My site — 249 posts dated 2026, 113 daily stand-ups, and this Wrapped.",
    },
    {
      id: "editbay",
      name: "Editbay",
      lang: "Rust",
      commits: 340,
      agentCommits: 61,
      dates: "Sep 23 – Dec 20",
      url: "https://github.com/michaelmonetized/editbay",
      note: "Fast desktop clip-pulling editor so I stop fighting bloated NLE timelines.",
    },
    {
      id: "my-hustlelaunch",
      name: "Hustle Launch",
      lang: "TypeScript",
      commits: 282,
      agentCommits: 15,
      dates: "Jan 8 – Dec 20",
      url: "https://my.hustlelaunch.com",
      note: "Client portal and local-marketing tools for small businesses.",
    },
    {
      id: "naarchy",
      name: "Naarchy",
      lang: "Rust",
      commits: 45,
      agentCommits: 66,
      dates: "Aug 28 – Dec 20",
      releases: "12 releases",
      url: "https://github.com/michaelmonetized/naarchy",
      note: "Open-source Hyprland dynamic island and notch — launched on Product Hunt in October.",
    },
    {
      id: "sonnys-shining",
      name: "Sonny's Shining",
      lang: "TS · Blender",
      commits: 42,
      agentCommits: 134,
      dates: "Jan 31 – Dec 25",
      url: "https://sonnys-shining.vercel.app",
      note: "Cuphead-style boss brawler with Blender 3D finishers — built mostly because making games is fun.",
    },
    {
      id: "qi-browser",
      name: "Qi Browser (yab)",
      lang: "C++ · Qt · CEF",
      commits: 33,
      agentCommits: 241,
      dates: "Nov 16 – Dec 24",
      url: "https://yetanotherbrowser.com",
      note: "Dual-engine Qt and CEF Linux browser wired up with Super-key shortcuts.",
    },
    {
      id: "macks-shack",
      name: "Mack's Shack BBQ",
      lang: "TanStack Start",
      commits: 78,
      agentCommits: 79,
      dates: "May 19 – Nov 25",
      url: "https://macksbbqshack.com",
      note: "Right down the road in Canton — good people, great smoked meat, fast site.",
    },
  ] satisfies WrappedProject[],
  personality: {
    archetype: "The Fleet Builder",
    subtitle: "WNC builder, dad of three, running four Linux & Mac boxes out of Canton.",
    description:
      "I have never been good at staying in one lane. In 2026 I switched my 16-inch M1 Pro over to daily-drive Omarchy Linux, pushed 7,517 commits across 156 active repos on four machines, and still closed the lid for waterfall walks, Friday nights at Pisgah, Halloween costumes, and a December anniversary trip to Venice Beach with China.",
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
      {
        id: "2108573993036808205",
        date: "Oct 9, 2026",
        type: "original",
        text: "Surrounded by pure taste makers. My 10yo picked awesom-o for his Halloween costume and wife is making me a bacon salad for breakfast.",
        url: "https://x.com/MichaelH_rley/status/2108573993036808205",
        impressions: 20,
        likes: 0,
        replies: 0,
        bookmarks: 0,
      },
    ] satisfies WrappedSocialHighlight[],
  },
  // 14 dedicated family & personal milestones
  familyMilestones: [
    {
      id: "fm-01-canton-music-drive",
      monthShort: "JAN",
      dateLabel: "Jan 2026",
      title: "Home base on Music Drive in Canton",
      detail:
        "Started the year up in the mountains with China, Lilu, Easton, and Eli — cold Haywood County mornings, hot coffee, and getting the house on Music Drive dialed in for 2026.",
    },
    {
      id: "fm-02-snow-sunrise",
      monthShort: "FEB",
      dateLabel: "Feb 23",
      title: "Snowed-in Blue Ridge sunrise",
      detail:
        "Pulled off the overlook after a winter dusting to catch the sun coming up orange over the ridge.",
      photoIds: ["photo-01"],
    },
    {
      id: "fm-03-waterfall-china",
      monthShort: "MAR",
      dateLabel: "Mar 1",
      title: "Waterfall walk with China",
      detail:
        "Left the laptops at home and went straight for cold mountain water and boulders with China.",
      photoIds: ["photo-02"],
    },
    {
      id: "fm-04-family-pack-and-pup",
      monthShort: "MAR",
      dateLabel: "Mar 4 – 10",
      title: "Crowded dining room & our dog",
      detail:
        "Squeezed the whole crew into one frame in the dining room, plus China cracking up at home with the dog.",
      photoIds: ["photo-03", "photo-04"],
    },
    {
      id: "fm-05-spring-canton-breather",
      monthShort: "APR",
      dateLabel: "Apr 2026",
      title: "Spring breather around Music Drive",
      detail:
        "Stepped back from the desk in April — just 93 commits all month — to spend the warmer afternoons around Music Drive with China and the kids.",
    },
    {
      id: "fm-06-china-may-family",
      monthShort: "MAY",
      dateLabel: "May 23 – 28",
      title: "May yard afternoons & spring family event",
      detail:
        "Sunny May days out in the yard in Canton with China, plus a spring family event with our son as the school year wound down.",
      photoIds: ["photo-05", "photo-06"],
    },
    {
      id: "fm-07-summer-kickoff",
      monthShort: "JUN",
      dateLabel: "Jun 2026",
      title: "Kids out of school in Canton",
      detail:
        "School wrapped up for Lilu, Easton, and Eli, which meant slower mountain evenings, porch hangs, and only 150 commits all month.",
    },
    {
      id: "fm-08-july-fourth",
      monthShort: "JUL",
      dateLabel: "Jul 4",
      title: "Fourth of July by the lake",
      detail:
        "Broke out the loudest American-flag button-down I own and watched the Fourth of July by the water with China. Quietest code month of the year (31 commits) and worth it.",
      photoIds: ["photo-07"],
    },
    {
      id: "fm-09-new-baby-reunion",
      monthShort: "AUG",
      dateLabel: "Aug 7 – 8",
      title: "New baby in the family & 11-deep porch photo",
      detail:
        "Held a brand-new baby in the hospital one day, then stacked eleven family members across the mountain front porch the next.",
      photoIds: ["photo-08", "photo-09"],
    },
    {
      id: "fm-10-friends-patio",
      monthShort: "AUG",
      dateLabel: "Aug 25",
      title: "August patio night with friends",
      detail: "Good drinks, good laughs, and catching up outside with friends before fall hit.",
      photoIds: ["photo-10"],
    },
    {
      id: "fm-11-grey-album-fall",
      monthShort: "SEP",
      dateLabel: "Sep 2026",
      title: "Back to school & Friday afternoon Grey Album",
      detail:
        "Got Lilu, Easton, and Eli back into the fall school groove — and used dad privileges to make the whole house listen to The Grey Album on a Friday afternoon.",
    },
    {
      id: "fm-12-pisgah-evil-dead-halloween",
      monthShort: "OCT",
      dateLabel: "Oct 8 – 31",
      title: "Pisgah bleachers, Evil Dead, bacon salad & Halloween",
      detail:
        "Friday night bleachers for Pisgah vs. Tuscola, Evil Dead newest-to-oldest with China, bacon salad for breakfast, AWESOM-O costume planning, a jester costume in the kitchen, and the kids out under the oak tree on Halloween night.",
      photoIds: ["photo-11", "photo-12", "photo-13", "photo-14"],
    },
    {
      id: "fm-13-venice-anniversary",
      monthShort: "DEC",
      dateLabel: "Dec 18 – 21",
      title: "Venice, FL anniversary trip with China & the crew",
      detail:
        "Drove south Dec 18–21 to trade mountain frost for Gulf air in Venice, Florida — anniversary beach walks with China and barefoot sand time with the kids.",
      photoIds: ["photo-15", "photo-16", "photo-17"],
    },
    {
      id: "fm-14-florida-lights-home-christmas",
      monthShort: "DEC",
      dateLabel: "Dec 21 – 25",
      title: "Florida holiday lights & home to Music Drive for Christmas",
      detail:
        "Walked under lit palm trees and snow-machine flurries on our last night in Florida (Dec 21), then headed back north to Canton for Christmas at the house on Music Drive with China, Lilu, Easton, and Eli.",
      photoIds: ["photo-18", "photo-19", "photo-20"],
    },
  ] satisfies WrappedFamilyMilestone[],
  // 20 SFW family, friends, and 2026 moment photos (0 stuff/screens/food)
  photos: [
    {
      id: "photo-01",
      month: "Feb 2026",
      dateLabel: "Feb 23",
      caption: "Snow-dusted Blue Ridge overlook at sunrise before heading back down the mountain",
      webp: "/wrapped-2026/photos/photo-01.webp",
      avif: "/wrapped-2026/photos/photo-01.avif",
      width: 1086,
      height: 724,
    },
    {
      id: "photo-02",
      month: "Mar 2026",
      dateLabel: "Mar 1",
      caption:
        "China and me taking a break from the screens for a chilly Blue Ridge waterfall walk",
      webp: "/wrapped-2026/photos/photo-02.webp",
      avif: "/wrapped-2026/photos/photo-02.avif",
      width: 1024,
      height: 768,
    },
    {
      id: "photo-03",
      month: "Mar 2026",
      dateLabel: "Mar 4",
      caption: "Whole crew crammed into the dining room for one family group shot",
      webp: "/wrapped-2026/photos/photo-03.webp",
      avif: "/wrapped-2026/photos/photo-03.avif",
      width: 1024,
      height: 768,
    },
    {
      id: "photo-04",
      month: "Mar 2026",
      dateLabel: "Mar 10",
      caption: "China cracking up at home with our dog",
      webp: "/wrapped-2026/photos/photo-04.webp",
      avif: "/wrapped-2026/photos/photo-04.avif",
      width: 768,
      height: 1024,
    },
    {
      id: "photo-05",
      month: "May 2026",
      dateLabel: "May 23",
      caption: "China walking across the yard on a bright May afternoon in Canton",
      webp: "/wrapped-2026/photos/photo-05.webp",
      avif: "/wrapped-2026/photos/photo-05.avif",
      width: 1182,
      height: 664,
    },
    {
      id: "photo-06",
      month: "May 2026",
      dateLabel: "May 28",
      caption: "China, our son, and me smiling together at a May family event",
      webp: "/wrapped-2026/photos/photo-06.webp",
      avif: "/wrapped-2026/photos/photo-06.avif",
      width: 1182,
      height: 666,
    },
    {
      id: "photo-07",
      month: "Jul 2026",
      dateLabel: "Jul 4",
      caption: "Loud American-flag shirt and Fourth of July by the lake with China",
      webp: "/wrapped-2026/photos/photo-07.webp",
      avif: "/wrapped-2026/photos/photo-07.avif",
      width: 1182,
      height: 664,
    },
    {
      id: "photo-08",
      month: "Aug 2026",
      dateLabel: "Aug 7",
      caption: "Holding a brand-new baby in the family",
      webp: "/wrapped-2026/photos/photo-08.webp",
      avif: "/wrapped-2026/photos/photo-08.avif",
      width: 886,
      height: 886,
    },
    {
      id: "photo-09",
      month: "Aug 2026",
      dateLabel: "Aug 8",
      caption: "Eleven of us lined up across the mountain front porch",
      webp: "/wrapped-2026/photos/photo-09.webp",
      avif: "/wrapped-2026/photos/photo-09.avif",
      width: 1182,
      height: 664,
    },
    {
      id: "photo-10",
      month: "Aug 2026",
      dateLabel: "Aug 25",
      caption: "August patio night hanging out with friends",
      webp: "/wrapped-2026/photos/photo-10.webp",
      avif: "/wrapped-2026/photos/photo-10.avif",
      width: 768,
      height: 1024,
    },
    {
      id: "photo-11",
      month: "Oct 2026",
      dateLabel: "Oct 9",
      caption: "Friday night in the bleachers for Pisgah vs. Tuscola with China and our son",
      webp: "/wrapped-2026/photos/photo-11.webp",
      avif: "/wrapped-2026/photos/photo-11.avif",
      width: 1182,
      height: 664,
    },
    {
      id: "photo-12",
      month: "Oct 2026",
      dateLabel: "Oct 18",
      caption: "October indoor family selfie with China and the kids",
      webp: "/wrapped-2026/photos/photo-12.webp",
      avif: "/wrapped-2026/photos/photo-12.avif",
      width: 1182,
      height: 665,
    },
    {
      id: "photo-13",
      month: "Oct 2026",
      dateLabel: "Oct 31",
      caption: "Halloween jester costume ready to roll in the kitchen",
      webp: "/wrapped-2026/photos/photo-13.webp",
      avif: "/wrapped-2026/photos/photo-13.avif",
      width: 768,
      height: 1024,
    },
    {
      id: "photo-14",
      month: "Oct 2026",
      dateLabel: "Oct 31",
      caption: "Kids suited up in Halloween costumes under the oak tree",
      webp: "/wrapped-2026/photos/photo-14.webp",
      avif: "/wrapped-2026/photos/photo-14.avif",
      width: 768,
      height: 1024,
    },
    {
      id: "photo-15",
      month: "Dec 2026",
      dateLabel: "Dec 19",
      caption: "China and me on an overcast Venice Beach during our Dec 18–21 anniversary trip",
      webp: "/wrapped-2026/photos/photo-15.webp",
      avif: "/wrapped-2026/photos/photo-15.avif",
      width: 1024,
      height: 768,
    },
    {
      id: "photo-16",
      month: "Dec 2026",
      dateLabel: "Dec 20",
      caption: "Anniversary kiss by the Gulf in Venice, Florida",
      webp: "/wrapped-2026/photos/photo-16.webp",
      avif: "/wrapped-2026/photos/photo-16.avif",
      width: 1200,
      height: 900,
    },
    {
      id: "photo-17",
      month: "Dec 2026",
      dateLabel: "Dec 20",
      caption: "Barefoot on Venice Beach with the crew",
      webp: "/wrapped-2026/photos/photo-17.webp",
      avif: "/wrapped-2026/photos/photo-17.avif",
      width: 1200,
      height: 900,
    },
    {
      id: "photo-18",
      month: "Dec 2026",
      dateLabel: "Dec 21",
      caption: "Smiling through snow-machine flurries at the Florida holiday light walk",
      webp: "/wrapped-2026/photos/photo-18.webp",
      avif: "/wrapped-2026/photos/photo-18.avif",
      width: 1200,
      height: 900,
    },
    {
      id: "photo-19",
      month: "Dec 2026",
      dateLabel: "Dec 21",
      caption:
        "China in front of the holiday lights and lit-up palm trees on our last night in Florida",
      webp: "/wrapped-2026/photos/photo-19.webp",
      avif: "/wrapped-2026/photos/photo-19.avif",
      width: 900,
      height: 1200,
    },
    {
      id: "photo-20",
      month: "Dec 2026",
      dateLabel: "Dec 21",
      caption: "Standing inside a giant lit-up Christmas gift arch before heading back north",
      webp: "/wrapped-2026/photos/photo-20.webp",
      avif: "/wrapped-2026/photos/photo-20.avif",
      width: 1024,
      height: 1024,
    },
  ] satisfies WrappedPhoto[],
  // Full chronological Jan -> Dec 2026 timeline weaving family life, photos & Wrapped stat reveals
  timeline: [
    {
      id: "month-01",
      monthNumber: 1,
      monthShort: "JAN",
      monthName: "January",
      accent: "#00e5ff",
      headline: "Cold mornings on Music Drive, warm keyboards",
      story:
        "Started the year up in Canton with China, Lilu, Easton, and Eli — frosty mountain mornings outside, 407 commits inside getting BestWNC, Hustle Launch, and Sonny's Shining moving.",
      localCommits: 407,
      ghContributions: 453,
      xPosts: 0,
      milestoneIds: ["fm-01-canton-music-drive"],
      photoIds: [],
    },
    {
      id: "month-02",
      monthNumber: 2,
      monthShort: "FEB",
      monthName: "February",
      accent: "#ffb000",
      headline: "Blue Ridge snow at sunrise, and the commits took off",
      story:
        "Pulled off the mountain overlook after a snowfall to watch the sun come up over Haywood County, jumped back onto X (@MichaelH_rley on Feb 3), and pushed 1,252 local commits (2,579 on GitHub) — my second-biggest sprint of the year.",
      localCommits: 1252,
      ghContributions: 2579,
      xPosts: 21,
      milestoneIds: ["fm-02-snow-sunrise"],
      photoIds: ["photo-01"],
      statReveal: {
        value: "7,517",
        numericValue: 7517,
        label: "Local human commits across 4 workstations",
        detail:
          "Deduplicated by SHA across m1pro16, m1Pro13, hpeliteclient, and intelpro (plus 1,955 T3 Code checkpoints = 9,472 total across 156 active repositories).",
        accent: "#ffb000",
        kind: "fleet",
      },
    },
    {
      id: "month-03",
      monthNumber: 3,
      monthShort: "MAR",
      monthName: "March",
      accent: "#38f285",
      headline: "Waterfalls with China and a crowded dining room",
      story:
        "March was why I love living out here in Western NC: waterfall walk with China on the first, cramming everybody into one dining-room shot on the fourth, and watching China laugh with the dog — while still pushing 932 commits.",
      localCommits: 932,
      ghContributions: 1118,
      xPosts: 27,
      milestoneIds: ["fm-03-waterfall-china", "fm-04-family-pack-and-pup"],
      photoIds: ["photo-02", "photo-03", "photo-04"],
    },
    {
      id: "month-04",
      monthNumber: 4,
      monthShort: "APR",
      monthName: "April",
      accent: "#a855f7",
      headline: "A quiet spring month in Canton",
      story:
        "Backed off the code big time in April — just 93 commits all month — and took the breather around the Music Drive house with China and the kids instead of chasing green squares.",
      localCommits: 93,
      ghContributions: 187,
      xPosts: 8,
      milestoneIds: ["fm-05-spring-canton-breather"],
      photoIds: [],
    },
    {
      id: "month-05",
      monthNumber: 5,
      monthShort: "MAY",
      monthName: "May",
      accent: "#ff7b29",
      headline: "May afternoons in Canton and Mack's Shack kicks off",
      story:
        "Warm yard days in Canton, a spring family event with China and our son, and 566 commits as BestWNC kept moving and I started building Mack's Shack BBQ right down the road.",
      localCommits: 566,
      ghContributions: 763,
      xPosts: 14,
      milestoneIds: ["fm-06-china-may-family"],
      photoIds: ["photo-05", "photo-06"],
      statReveal: {
        value: "4,343 / 3,044",
        label: "Full-year split: TypeScript vs. Rust",
        detail:
          "Across all of 2026, TypeScript carried 127 web & SaaS repos (4,343 commits) and Rust carried 6 native Linux apps and tools (3,044 commits, starting in late August).",
        accent: "#00e5ff",
        kind: "languages",
      },
    },
    {
      id: "month-06",
      monthNumber: 6,
      monthShort: "JUN",
      monthName: "June",
      accent: "#ff2e88",
      headline: "Kids out of school and getting chatty on X",
      story:
        "Summer break started for Lilu, Easton, and Eli, local commits slowed to 150, and I got chatty on @MichaelH_rley with 92 posts — including a Jun 13 reply that hit 86 likes (my most-liked post of the year) and 6,214 views.",
      localCommits: 150,
      ghContributions: 301,
      xPosts: 92,
      milestoneIds: ["fm-07-summer-kickoff"],
      photoIds: [],
    },
    {
      id: "month-07",
      monthNumber: 7,
      monthShort: "JUL",
      monthName: "July",
      accent: "#00e5ff",
      headline: "Fourth of July by the lake and my quietest repo month",
      story:
        "Only 31 commits in all of July — and I would not trade a single one of them for standing by the lake in my loud American-flag shirt watching July 4th with China.",
      localCommits: 31,
      ghContributions: 56,
      xPosts: 30,
      milestoneIds: ["fm-08-july-fourth"],
      photoIds: ["photo-07"],
    },
    {
      id: "month-08",
      monthNumber: 8,
      monthShort: "AUG",
      monthName: "August",
      accent: "#ffb000",
      headline: "New baby, 11 on the porch, and switching to Omarchy Linux",
      story:
        "Good kind of busy all month: holding a new baby in the family on the 7th, fitting eleven of us across the porch on the 8th, patio night with friends on the 25th — and switching my 16-inch M1 Pro to daily-drive Omarchy Linux (keeping only the minimal macOS recovery stub) to kick off Omadesign and Naarchy.",
      localCommits: 287,
      ghContributions: 415,
      xPosts: 54,
      milestoneIds: ["fm-09-new-baby-reunion", "fm-10-friends-patio"],
      photoIds: ["photo-08", "photo-09", "photo-10"],
    },
    {
      id: "month-09",
      monthNumber: 9,
      monthShort: "SEP",
      monthName: "September",
      accent: "#38f285",
      headline: "Back to school, The Grey Album, and Omadesign 0.5.0",
      story:
        "Lilu, Easton, and Eli settled into fall classes, I made the whole house listen to The Grey Album on a Friday afternoon, started my daily /nightly stand-up log, and launched Omadesign 0.5.0 on Product Hunt.",
      localCommits: 1087,
      ghContributions: 1704,
      xPosts: 190,
      milestoneIds: ["fm-11-grey-album-fall"],
      photoIds: [],
      statReveal: {
        value: "155,675",
        numericValue: 155675,
        label: "Full-year X impressions across 521 non-repost posts on @MichaelH_rley",
        detail:
          "190 posts in September alone. Full-year totals across 521 non-repost posts: 673 likes, 179 replies, 64 bookmarks. Aug 22 led views (16,064), Jun 13 led likes (86), and the Sep 18 Omadesign 0.5.0 launch led September & bookmarks (21).",
        accent: "#38f285",
        kind: "social",
      },
    },
    {
      id: "month-10",
      monthNumber: 10,
      monthShort: "OCT",
      monthName: "October",
      accent: "#ff2e88",
      headline: "Pisgah bleachers, Halloween costumes, and the Oct 15 sprint",
      story:
        "Peak everything. Friday night bleachers for Pisgah vs. Tuscola, Evil Dead newest-to-oldest with China, bacon salad for breakfast, AWESOM-O & jester costumes — plus 2,355 commits in October and 803 in one Thursday on Oct 15.",
      localCommits: 2355,
      ghContributions: 1850,
      xPosts: 112,
      milestoneIds: ["fm-12-pisgah-evil-dead-halloween"],
      photoIds: ["photo-11", "photo-12", "photo-13", "photo-14"],
      statReveal: {
        value: "803",
        numericValue: 803,
        label: "Commits in one day (Thu, Oct 15)",
        detail:
          "October peaked at 2,355 commits, Thursday led all weekdays (2,138), and my busiest hour all year was 12 PM ET (514 commits) — alongside 45+ tagged releases shipped.",
        accent: "#ff2e88",
        kind: "releases",
      },
    },
    {
      id: "month-11",
      monthNumber: 11,
      monthShort: "NOV",
      monthName: "November",
      accent: "#ff7b29",
      headline: "74 days straight, then slowed down for Thanksgiving",
      story:
        "Finished my longest commit streak of the year — 74 straight days ending Nov 17 — then eased off to 100 commits for the month and spent Thanksgiving week with family in Canton.",
      localCommits: 100,
      ghContributions: 75,
      xPosts: 4,
      milestoneIds: [],
      photoIds: [],
      statReveal: {
        value: "74 DAYS",
        numericValue: 74,
        suffix: " DAYS",
        label: "Longest unbroken commit streak (ended Nov 17)",
        detail:
          "Backed by 9,758 GitHub contributions across 277 active days, 249 blog posts dated 2026, and 113 nightly stand-up logs.",
        accent: "#ff7b29",
        kind: "streak",
      },
    },
    {
      id: "month-12",
      monthNumber: 12,
      monthShort: "DEC",
      monthName: "December",
      accent: "#ffb000",
      headline: "Venice, FL anniversary, holiday lights & home for Christmas",
      story:
        "Headed south Dec 18–21 to celebrate our anniversary on Venice Beach with China and the kids, walked through lit palm trees and snow-machine flurries on the 21st, and rolled back home to Music Drive for Christmas. Good way to close out 2026.",
      localCommits: 257,
      ghContributions: 257,
      xPosts: 1,
      milestoneIds: ["fm-13-venice-anniversary", "fm-14-florida-lights-home-christmas"],
      photoIds: ["photo-15", "photo-16", "photo-17", "photo-18", "photo-19", "photo-20"],
    },
  ] satisfies WrappedTimelineMonth[],
  sourcesSummary:
    "Refreshed Dec 25, 2026 ET across 4 workstations (m1pro16, m1Pro13, hpeliteclient, intelpro). Local git deduplicated by SHA (7,517 human commits across 156 active repos and 263 active days; 1,955 T3 Code checkpoints tracked separately). GitHub GraphQL: 9,758 contributions. X (@MichaelH_rley): 553 posts, 155,675 impressions on 521 non-repost posts. Blog (249 dated 2026 / 251 published) and 113 nightly logs sourced from michaelchurley.com.",
} as const;
