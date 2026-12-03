import learning from "@/data/knowledge/learning.json";
import type { KnowledgeItem } from "@/lib/knowledge";

/**
 * Courses, certifications and coding-practice sites. Kept in its own module so the
 * Roadmap page can load just this list instead of the whole knowledge base.
 */
export const LEARNING_CATALOG: readonly KnowledgeItem[] = learning.map((x) => ({
  ...x,
  category: "learning" as const,
}));
