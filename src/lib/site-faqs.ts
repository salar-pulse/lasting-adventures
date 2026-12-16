export type SiteFaq = { id: string; group: string; question: string; answer: string };

export type ChosenFaq = { question: string; answer: string; catalogId?: string };

export function faqKey(group: string, question: string) {
  const slug = `${group} ${question}`
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96)
    .replace(/-+$/g, "");
  return slug || "question";
}

export function resolveSiteFaq<T extends ChosenFaq>(item: T, catalog: SiteFaq[]): T {
  if (!item.catalogId) return item;
  const match = catalog.find((entry) => entry.id === item.catalogId);
  if (!match) return item;
  return { ...item, question: match.question, answer: match.answer };
}

export function faqBody(answer: string) {
  const trimmed = answer.trim();
  if (!trimmed) return "";
  if (/<[a-z]/i.test(trimmed)) return trimmed;
  return `<p>${trimmed.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`;
}
