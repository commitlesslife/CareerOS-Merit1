import streams from "@/data/knowledge/streams.json";
import exams from "@/data/knowledge/exams.json";
import careers from "@/data/knowledge/careers.json";
import opportunities from "@/data/knowledge/opportunities.json";
import { LEARNING_CATALOG } from "@/lib/features/learning/catalog";

/** "learning" holds courses, certifications and coding-practice sites. */
export type KnowledgeCategory = "stream" | "exam" | "career" | "opportunity" | "learning";

export interface KnowledgeItem {
  id: string;
  title: string;
  description: string;
  eligibility: string;
  tags: string[];
  deadline: string;
  /** When applications usually open, for programmes that recur every year. */
  window?: string;
  link: string;
  category: KnowledgeCategory;
}

const ALL_ITEMS: KnowledgeItem[] = [
  ...streams.map((x) => ({ ...x, category: "stream" as const })),
  ...exams.map((x) => ({ ...x, category: "exam" as const })),
  ...careers.map((x) => ({ ...x, category: "career" as const })),
  ...opportunities.map((x) => ({ ...x, category: "opportunity" as const })),
  ...LEARNING_CATALOG,
];

export function getAllKnowledge(): KnowledgeItem[] {
  return ALL_ITEMS;
}

export function searchKnowledge(query: string, tags: string[] = [], topK = 5): KnowledgeItem[] {
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);
  const normalizedTags = tags.map((t) => t.toLowerCase().trim()).filter(Boolean);

  const scored = ALL_ITEMS.map((item) => {
    let score = 0;
    const haystack = `${item.title} ${item.description} ${item.eligibility}`.toLowerCase();
    const itemTags = item.tags.map((t) => t.toLowerCase());

    for (const term of terms) {
      if (item.title.toLowerCase().includes(term)) score += 4;
      if (haystack.includes(term)) score += 2;
      if (itemTags.some((t) => t.includes(term))) score += 3;
    }

    for (const tag of normalizedTags) {
      if (itemTags.includes(tag)) score += 4;
      else if (itemTags.some((t) => t.includes(tag))) score += 2;
    }

    return { item, score };
  });

  return scored
    .filter((s) => (terms.length === 0 && normalizedTags.length === 0 ? true : s.score > 0))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((s) => s.item);
}
