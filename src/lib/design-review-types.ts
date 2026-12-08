export type ReviewKind = "template" | "level" | "component";

export type ReviewStatus = "open" | "revising" | "locked";

export type ReviewColumn = "client" | "team";

export type ReviewComment = {
  id: string;
  author: string;
  body: string;
  at: string;
};

export type ReviewItem = {
  id: string;
  kind: ReviewKind;
  name: string;
  summary: string;
  exampleLabel: string;
  href: string;
  status: ReviewStatus;
  client: ReviewComment[];
  team: ReviewComment[];
  custom: boolean;
};

export type ReviewFormState = {
  error?: string;
  nonce?: string;
  createdId?: string;
};

export const reviewKinds: ReviewKind[] = ["template", "level", "component"];
export const reviewStatuses: ReviewStatus[] = ["open", "revising", "locked"];

export const reviewKindLabel: Record<ReviewKind, string> = {
  template: "Template",
  level: "Level",
  component: "Component",
};

export const reviewStatusLabel: Record<ReviewStatus, string> = {
  open: "Open",
  revising: "In progress",
  locked: "Locked",
};
