export type Scenario = "create" | "update" | "access";

export type CreateStatus = "idle" | "collecting" | "draftReady" | "published";

export type UpdateStatus = "detected" | "reviewing" | "approved";

export type SourceType = "policyPdf" | "workRule" | "driveDoc" | "chatLog";

export type SourceDocument = {
  id: string;
  title: string;
  type: SourceType;
  location: string;
  updatedAt: string;
  highlights: string[];
};

export type ManualStatus = "draft" | "published" | "updateProposed" | "updated";

export type ManualSection = {
  id: string;
  heading: string;
  body: string;
};

export type ManualDocument = {
  id: string;
  title: string;
  pathLabel?: string;
  url: string;
  status: ManualStatus;
  updatedAt: string;
  owner: string;
  sections: ManualSection[];
  sourceIds: string[];
};

export type DiffItem = {
  id: string;
  sectionTitle: string;
  before: string;
  after: string;
  reason: string;
  evidenceSourceIds: string[];
};

export type UpdateProposal = {
  id: string;
  manualId: string;
  title: string;
  pathLabel?: string;
  priority: "high" | "medium" | "low";
  changeCount: number;
  diffItems: DiffItem[];
};

export type AccessAnswer = {
  id: string;
  question: string;
  answer: string;
  summary?: string[];
  relatedManualId?: string;
  evidenceSourceIds: string[];
};

export type NotificationItem = {
  id: string;
  audience: "hr" | "all" | "employee";
  title: string;
  body: string;
  actionLabel?: string;
};

export type DemoData = {
  sources: SourceDocument[];
  manuals: ManualDocument[];
  updateProposals: UpdateProposal[];
  accessAnswers: AccessAnswer[];
  notifications: NotificationItem[];
};
