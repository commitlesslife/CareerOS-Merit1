import { getAllKnowledge, type KnowledgeItem } from "@/lib/knowledge";

/**
 * What the Assistant bot does with one message: answer straight from the catalog, or hand the
 * question to the Career Agent. Commands are deterministic, so they work even when the AI is busy.
 */
export type AssistantRoute = { kind: "reply"; text: string } | { kind: "ask"; question: string };

export type ListName = "hackathons" | "internships" | "scholarships" | "opensource" | "events";

interface CatalogList {
  heading: string;
  tags: readonly string[];
}

const LISTS: Readonly<Record<ListName, CatalogList>> = {
  hackathons: {
    heading: "Hackathons and competitions",
    tags: ["hackathon", "competition", "olympiad"],
  },
  internships: { heading: "Internships and fellowships", tags: ["internship", "fellowship"] },
  scholarships: { heading: "Scholarships", tags: ["scholarship"] },
  opensource: { heading: "Open-source programmes", tags: ["open-source"] },
  events: { heading: "Events and workshops", tags: ["event", "workshop", "conference"] },
};

/** Words a student might add after a command, mapped to the catalog's stage tags. */
const STAGE_ALIASES: Readonly<Record<string, string>> = {
  school: "class10",
  class10: "class10",
  "10": "class10",
  "10th": "class10",
  inter: "intermediate",
  intermediate: "intermediate",
  "12": "intermediate",
  "12th": "intermediate",
  college: "undergrad",
  undergrad: "undergrad",
  btech: "undergrad",
  degree: "undergrad",
  graduate: "graduate",
};

const STAGE_LABELS: Readonly<Record<string, string>> = {
  class10: "school students",
  intermediate: "Class 11 and 12",
  undergrad: "college students",
  graduate: "graduates",
};

const MAX_LISTED = 6;

export const HELP_TEXT = [
  "Hi! I'm the CareerOS Assistant. Ask me any career question in plain words, or try:",
  "",
  "/hackathons - hackathons, olympiads and coding contests",
  "/internships - internships and fellowships",
  "/scholarships - scholarships",
  "/opensource - open-source programmes",
  "/events - events and workshops",
  "",
  "Add your stage to filter, e.g. /hackathons school or /internships college.",
  "Example question: Which skills should a first-year CSE student learn first?",
].join("\n");

const ASK_PROMPT = "Write your question after /ask, e.g. /ask Is BCA a good choice after Class 12?";

const isListName = (name: string): name is ListName => name in LISTS;

/** One catalog entry as a few short lines: name, when or who, and the official link. */
function formatItem(item: KnowledgeItem, index: number): string {
  return `${index + 1}. ${item.title}\n${item.window ?? item.eligibility}\n${item.link}`;
}

/** A catalog list for Telegram, optionally narrowed to one stage of study. */
export function formatList(name: ListName, stage?: string): string {
  const list = LISTS[name];
  const items = getAllKnowledge()
    .filter((item) => item.category === "opportunity")
    .filter((item) => item.tags.some((tag) => list.tags.includes(tag)))
    .filter((item) => !stage || item.tags.includes(stage))
    .slice(0, MAX_LISTED);
  const heading = stage ? `${list.heading} for ${STAGE_LABELS[stage]}` : list.heading;
  if (items.length === 0) {
    return `No ${list.heading.toLowerCase()} for that stage in the catalog yet. Try the command on its own.`;
  }
  const footer = "Dates move every year, so check each official page before you apply.";
  return [`${heading}:`, ...items.map(formatItem), footer].join("\n\n");
}

/** Splits "/command@BotName rest of text" into the command and its argument. */
function splitCommand(text: string): { command: string; argument: string } {
  const [head = "", ...rest] = text.split(/\s+/);
  return { command: head.slice(1).split("@")[0].toLowerCase(), argument: rest.join(" ").trim() };
}

function routeCommand(command: string, argument: string): AssistantRoute {
  if (isListName(command)) {
    const stage = STAGE_ALIASES[argument.toLowerCase()];
    return { kind: "reply", text: formatList(command, stage) };
  }
  if (command === "ask") {
    return argument ? { kind: "ask", question: argument } : { kind: "reply", text: ASK_PROMPT };
  }
  if (command === "start" || command === "help") return { kind: "reply", text: HELP_TEXT };
  return { kind: "reply", text: `I don't know /${command} yet.\n\n${HELP_TEXT}` };
}

/** Decides how to answer one incoming message. */
export function routeMessage(text: string): AssistantRoute {
  const trimmed = text.trim();
  if (!trimmed) return { kind: "reply", text: HELP_TEXT };
  if (!trimmed.startsWith("/")) return { kind: "ask", question: trimmed };
  const { command, argument } = splitCommand(trimmed);
  return routeCommand(command, argument);
}
