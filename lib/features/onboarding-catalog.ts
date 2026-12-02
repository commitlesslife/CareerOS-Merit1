import type { EducationLevel } from "@/lib/types";

/** States and union territories, for the state picker. */
export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu & Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Other",
] as const;

/** City suggestions for the most common home states; any city can still be typed. */
export const CITY_SUGGESTIONS: Record<string, string[]> = {
  Telangana: ["Hyderabad", "Warangal", "Karimnagar", "Nizamabad", "Khammam", "Mahbubnagar"],
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Tirupati", "Nellore", "Kakinada"],
  Karnataka: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli"],
  Maharashtra: ["Mumbai", "Pune", "Nagpur", "Nashik"],
  Delhi: ["New Delhi"],
};

export const BOARDS = ["SSC (State Board)", "CBSE", "ICSE", "Other board"];
export const INTER_STREAMS = ["MPC", "BiPC", "CEC", "MEC", "HEC", "Vocational"];
export const INTER_YEARS = ["1st Year", "2nd Year"];
export const DEGREES = [
  "B.Tech",
  "B.E.",
  "B.Sc",
  "BCA",
  "B.Com",
  "BBA",
  "BA",
  "MBBS",
  "B.Pharm",
  "Diploma",
];
export const ENGINEERING_BRANCHES = [
  "CSE",
  "CSE (AI & ML)",
  "IT",
  "ECE",
  "EEE",
  "Mechanical",
  "Civil",
  "Chemical",
];
export const COLLEGE_YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Final Year"];
export const GRADUATE_PATHS = ["M.Tech", "MBA", "M.Sc", "MCA", "Working professional"];

/** Degrees where the student also picks an engineering branch. */
const ENGINEERING_DEGREES = new Set(["B.Tech", "B.E.", "Diploma"]);

export function needsEngineeringBranch(degree: string): boolean {
  return ENGINEERING_DEGREES.has(degree);
}

/** Structured answers from the stage step; each stage uses a subset. */
export interface StageDetails {
  board: string;
  stream: string;
  degree: string;
  specialisation: string;
  year: string;
}

export const EMPTY_STAGE_DETAILS: StageDetails = {
  board: "",
  stream: "",
  degree: "",
  specialisation: "",
  year: "",
};

const withYear = (base: string, year: string) => (year ? `${base} (${year})` : base);

/**
 * Turns the stage answers into the single `branch` line the rest of the app
 * already uses, e.g. "B.Tech CSE (3rd Year)" or "Intermediate MPC (1st Year)".
 */
export function composeBranch(level: EducationLevel, d: StageDetails): string {
  switch (level) {
    case "class10":
      return d.board ? `${d.board} (Class 10 completed)` : "";
    case "intermediate":
      return d.stream ? withYear(`Intermediate ${d.stream}`, d.year) : "";
    case "undergrad": {
      const course = [d.degree, d.specialisation].filter(Boolean).join(" ");
      return course ? withYear(course, d.year) : "";
    }
    case "graduate":
      return [d.degree, d.specialisation].filter(Boolean).join(" ");
  }
}

/** Reads a previously composed `branch` back into answers, so editing a profile keeps them. */
export function parseBranch(level: EducationLevel, branch: string): StageDetails {
  const year = /\(([^)]+)\)$/.exec(branch)?.[1] ?? "";
  const course = branch.replace(/\s*\([^)]*\)$/, "").trim();
  const words = course.split(" ");
  const empty = { ...EMPTY_STAGE_DETAILS };
  switch (level) {
    case "class10":
      return { ...empty, board: BOARDS.find((b) => course === b) ?? "" };
    case "intermediate":
      return { ...empty, stream: course.replace(/^Intermediate\s+/, ""), year };
    default:
      return { ...empty, degree: words[0] ?? "", specialisation: words.slice(1).join(" "), year };
  }
}

/** Goal suggestions that fit each stage; students can still write their own. */
export const GOAL_OPTIONS: Record<EducationLevel, string[]> = {
  class10: [
    "Choose the right stream for me",
    "Understand careers in medicine",
    "Understand careers in tech",
    "Find scholarships",
  ],
  intermediate: [
    "Pick the right degree and college",
    "Prepare for entrance exams",
    "Explore careers beyond engineering and medicine",
    "Find scholarships",
  ],
  undergrad: [
    "Get my first internship",
    "Crack campus placements",
    "Build a strong project portfolio",
    "Win a hackathon",
  ],
  graduate: [
    "Switch to a new role",
    "Get my first job",
    "Upskill for a promotion",
    "Prepare for higher studies abroad",
  ],
};

/** The goals text as trimmed, non-empty lines. */
export const goalLines = (goals: string): string[] =>
  goals
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

/** Adds or removes one suggested goal line from the free-text goals. */
export function toggleGoal(goals: string, goal: string): string {
  const lines = goalLines(goals);
  const next = lines.includes(goal) ? lines.filter((l) => l !== goal) : [...lines, goal];
  return next.join("\n").slice(0, 1000);
}
