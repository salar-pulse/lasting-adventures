import "server-only";

import { formatFaqBody } from "@/lib/format-body";
import { getLongformHtml } from "@/lib/longform";
import { faqKey, type SiteFaq } from "@/lib/site-faqs";
import { cache } from "react";

export const listSiteFaqs = cache((): SiteFaq[] => {
  const html = getLongformHtml("/resources/faq");
  if (!html) return [];
  const formatted = formatFaqBody(html);
  const seen = new Set<string>();
  const items: SiteFaq[] = [];
  for (const group of formatted.groups) {
    for (const item of group.items) {
      const question = item.question.replace(/\s+/g, " ").trim();
      const answer = item.answer.trim();
      if (!question || !answer) continue;
      let id = faqKey(group.title, question);
      while (seen.has(id)) id = `${id}-${seen.size}`.slice(0, 96);
      seen.add(id);
      items.push({ id, group: group.title, question, answer });
    }
  }
  return items;
});
