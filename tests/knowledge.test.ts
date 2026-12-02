import { describe, expect, it } from "vitest";
import { getAllKnowledge, searchKnowledge } from "@/lib/knowledge";
import { isSafeHttpsUrl } from "@/lib/url";

describe("knowledge base", () => {
  it("ranks exact title/tag matches first and respects topK", () => {
    const neetHits = searchKnowledge("NEET", [], 3);
    expect(neetHits.length).toBeGreaterThan(0);
    expect(neetHits[0].id).toBe("exam-neet");

    const tagFiltered = searchKnowledge("", ["hackathon"], 2);
    expect(tagFiltered.length).toBeLessThanOrEqual(2);
    expect(tagFiltered.some((x) => x.tags.includes("hackathon"))).toBe(true);
  });

  it("maintains catalog integrity (unique ids, safe https links, required fields, valid deadlines)", () => {
    const items = getAllKnowledge();
    expect(items.length).toBeGreaterThanOrEqual(12);

    const ids = new Set<string>();
    for (const item of items) {
      expect(item.id.trim().length).toBeGreaterThan(0);
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);

      expect(item.title.trim().length).toBeGreaterThan(0);
      expect(item.description.trim().length).toBeGreaterThan(0);
      expect(item.eligibility.trim().length).toBeGreaterThan(0);
      expect(item.tags.length).toBeGreaterThan(0);
      expect(isSafeHttpsUrl(item.link)).toBe(true);
      expect(item.deadline === "Rolling" || /^\d{4}-\d{2}-\d{2}$/.test(item.deadline)).toBe(true);
    }
  });
});
