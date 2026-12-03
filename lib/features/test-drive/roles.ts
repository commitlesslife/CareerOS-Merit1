import type { ProfileBrief } from "@/lib/features/profile-brief";

export type TestDriveIcon =
  | "stethoscope"
  | "palette"
  | "code"
  | "layout"
  | "chart"
  | "calculator"
  | "scale"
  | "building"
  | "flask"
  | "rocket"
  | "shield"
  | "leaf";

/** A career that can be experienced as a short AI roleplay simulation. */
export interface TestDriveRole {
  id: string;
  title: string;
  field: string;
  tagline: string;
  icon: TestDriveIcon;
  /** Indian entry route shown on the card (stream → degree → exam). */
  route: string;
  /** Lower-case interest keywords used by the recommender. */
  tags: string[];
  /** A fast-growing field a student may not have heard of yet. */
  emerging?: boolean;
}

export const TEST_DRIVE_ROLES: readonly TestDriveRole[] = [
  {
    id: "er-doctor",
    title: "Emergency Room Doctor",
    field: "Medicine",
    tagline: "Make calm decisions when every minute matters.",
    icon: "stethoscope",
    route: "BiPC → NEET UG → MBBS → MD Emergency Medicine",
    tags: ["biology", "medicine", "doctor", "science", "helping", "anatomy", "health", "pressure"],
  },
  {
    id: "medical-illustrator",
    title: "Medical Illustrator",
    field: "Design × Biology",
    tagline: "Turn complex anatomy into visuals patients understand.",
    icon: "palette",
    route: "BiPC or any stream → B.Des / BFA (NID, NIFT, UCEED) + life-science electives",
    tags: ["biology", "drawing", "art", "design", "anatomy", "illustration", "creative", "visual"],
  },
  {
    id: "software-engineer",
    title: "Software Engineer",
    field: "Technology",
    tagline: "Debug a live app that thousands of people depend on.",
    icon: "code",
    route: "MPC → JEE / EAMCET → B.Tech CSE (or BCA) + projects on GitHub",
    tags: [
      "coding",
      "computers",
      "maths",
      "mathematics",
      "puzzles",
      "logic",
      "technology",
      "apps",
      "games",
    ],
  },
  {
    id: "ux-designer",
    title: "UX Designer",
    field: "Design × Technology",
    tagline: "Fix an app screen that confuses real users.",
    icon: "layout",
    route: "Any stream → B.Des (UCEED, NID DAT) or self-taught portfolio",
    tags: ["design", "drawing", "art", "people", "apps", "creative", "psychology", "visual"],
  },
  {
    id: "data-scientist",
    title: "Data Scientist",
    field: "AI & Analytics",
    tagline: "Find the hidden pattern that explains a business mystery.",
    icon: "chart",
    emerging: true,
    route: "MPC / MEC → B.Tech, B.Sc Statistics or B.Sc Data Science",
    tags: ["maths", "mathematics", "statistics", "data", "puzzles", "ai", "coding", "patterns"],
  },
  {
    id: "chartered-accountant",
    title: "Chartered Accountant",
    field: "Commerce",
    tagline: "Spot the number that doesn't add up before an audit.",
    icon: "calculator",
    route: "CEC / MEC → CA Foundation → Intermediate → Final (ICAI)",
    tags: [
      "commerce",
      "accounts",
      "maths",
      "mathematics",
      "money",
      "business",
      "economics",
      "detail",
    ],
  },
  {
    id: "lawyer",
    title: "Lawyer",
    field: "Law",
    tagline: "Argue for a client who has nobody else on their side.",
    icon: "scale",
    route: "Any stream (HEC / CEC common) → CLAT → 5-year integrated LLB",
    tags: ["debate", "reading", "justice", "writing", "people", "history", "civics", "speaking"],
  },
  {
    id: "civil-engineer",
    title: "Civil Engineer",
    field: "Infrastructure",
    tagline: "Decide whether a flyover site is safe to keep building.",
    icon: "building",
    route: "MPC → JEE / EAMCET → B.Tech Civil",
    tags: ["maths", "mathematics", "physics", "building", "structures", "outdoors", "planning"],
  },
  {
    id: "biotech-researcher",
    title: "Biotech Researcher",
    field: "Life Sciences",
    tagline: "Run the experiment that could make a vaccine cheaper.",
    icon: "flask",
    route: "BiPC → B.Sc / B.Tech Biotechnology → M.Sc / PhD (IISER, IISc via IAT / JAM)",
    tags: [
      "biology",
      "chemistry",
      "lab",
      "research",
      "science",
      "puzzles",
      "experiments",
      "curiosity",
    ],
  },
  {
    id: "product-manager",
    title: "Product Manager",
    field: "Business × Technology",
    tagline: "Choose what a team builds next when everyone disagrees.",
    icon: "rocket",
    route: "Any degree (often B.Tech / BBA) → MBA or grow from engineering / design",
    tags: [
      "business",
      "people",
      "leadership",
      "apps",
      "technology",
      "planning",
      "startups",
      "speaking",
    ],
  },
  {
    id: "cybersecurity-analyst",
    title: "Cybersecurity Analyst",
    field: "Security × Technology",
    tagline: "Stop a phishing attack before it spreads through a company.",
    icon: "shield",
    emerging: true,
    route: "MPC → B.Tech CSE / B.Sc Cyber Security → Security+ or CEH certification",
    tags: ["security", "hacking", "privacy", "internet", "networks", "detective"],
  },
  {
    id: "climate-analyst",
    title: "Climate & Sustainability Analyst",
    field: "Environment × Data",
    tagline: "Show a factory how to cut emissions without cutting jobs.",
    icon: "leaf",
    emerging: true,
    route: "Any stream → B.Sc Environmental Science or B.Tech → M.Sc Climate / Sustainability",
    tags: ["environment", "nature", "climate", "geography", "sustainability", "energy"],
  },
];

export const TEST_DRIVE_ROLE_IDS = TEST_DRIVE_ROLES.map((r) => r.id) as [string, ...string[]];

/** Looks up a role by id. */
export function getTestDriveRole(id: string): TestDriveRole | undefined {
  return TEST_DRIVE_ROLES.find((r) => r.id === id);
}

export interface RoleRecommendation {
  role: TestDriveRole;
  score: number;
  matched: string[];
}

function tokenize(values: string[]): string[] {
  return values.flatMap((v) => v.toLowerCase().split(/[^a-z]+/)).filter((t) => t.length >= 3);
}

/**
 * Ranks roles by overlap between the student's interests/strengths/subjects
 * and each role's tags. Deterministic, so the "why" is always explainable.
 */
export function recommendRoles(
  brief: Pick<ProfileBrief, "interests" | "strengths" | "favouriteSubjects">,
  limit = 3
): RoleRecommendation[] {
  const interestTokens = new Set(tokenize([...brief.interests, ...brief.favouriteSubjects]));
  const strengthTokens = new Set(tokenize(brief.strengths));

  return TEST_DRIVE_ROLES.map((role) => {
    const matched = new Set<string>();
    let score = 0;
    for (const tag of role.tags) {
      const hitInterest = [...interestTokens].some((t) => t.includes(tag) || tag.includes(t));
      const hitStrength = [...strengthTokens].some((t) => t.includes(tag) || tag.includes(t));
      if (hitInterest) score += 2;
      if (hitStrength) score += 1;
      if (hitInterest || hitStrength) matched.add(tag);
    }
    return { role, score, matched: [...matched] };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.role.title.localeCompare(b.role.title))
    .slice(0, limit);
}
