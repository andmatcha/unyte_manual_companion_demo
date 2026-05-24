"use client";

import {
  Bell,
  Bot,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  FileCheck2,
  FilePlus2,
  FileSearch,
  Files,
  Loader2,
  MessageSquareText,
  PencilLine,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  UserRound,
  X
} from "lucide-react";
import type { ComponentType } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { demoData } from "@/data/demoData";
import type {
  AccessAnswer,
  CreateStatus,
  DiffItem,
  ManualDocument,
  Scenario,
  SourceDocument,
  UpdateProposal,
  UpdateStatus
} from "@/types/demo";

const CREATE_DELAY_MS = 1200;

const scenarioLabels: Record<Scenario, string> = {
  create: "マニュアル作成",
  update: "規程改訂対応",
  access: "社員問い合わせ"
};

export function DemoApp() {
  const createTimerRef = useRef<number | null>(null);
  const [scenario, setScenario] = useState<Scenario>("create");
  const [createStatus, setCreateStatus] = useState<CreateStatus>("idle");
  const [updateStatus, setUpdateStatus] = useState<UpdateStatus>("detected");
  const [selectedProposalId, setSelectedProposalId] = useState(
    demoData.updateProposals[0].id
  );
  const [activeAnswerId, setActiveAnswerId] = useState(
    demoData.accessAnswers[0].id
  );
  const [previewSourceId, setPreviewSourceId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (createTimerRef.current !== null) {
        window.clearTimeout(createTimerRef.current);
      }
    };
  }, []);

  const selectedProposal =
    demoData.updateProposals.find((proposal) => proposal.id === selectedProposalId) ??
    demoData.updateProposals[0];
  const activeAnswer =
    demoData.accessAnswers.find((answer) => answer.id === activeAnswerId) ??
    demoData.accessAnswers[0];
  const previewSource = previewSourceId
    ? demoData.sources.find((source) => source.id === previewSourceId) ?? null
    : null;

  const impactedChanges = demoData.updateProposals.reduce(
    (total, proposal) => total + proposal.changeCount,
    0
  );

  const startCreate = () => {
    if (createTimerRef.current !== null) {
      window.clearTimeout(createTimerRef.current);
    }

    setCreateStatus("collecting");
    createTimerRef.current = window.setTimeout(() => {
      setCreateStatus("draftReady");
      createTimerRef.current = null;
    }, CREATE_DELAY_MS);
  };

  const publishDraft = () => {
    setCreateStatus("published");
  };

  const openUpdateReview = () => {
    setScenario("update");
    setUpdateStatus("reviewing");
  };

  const approveUpdates = () => {
    setUpdateStatus("approved");
  };

  return (
    <main className="app-shell">
      <WorkspaceHeader
        createStatus={createStatus}
        impactedManuals={demoData.updateProposals.length}
        impactedChanges={impactedChanges}
      />
      <ScenarioTabs active={scenario} onChange={setScenario} />

      <section className="workspace" aria-label={`${scenarioLabels[scenario]}デモ`}>
        {scenario === "create" ? (
          <CreateWorkspace
            createStatus={createStatus}
            onGenerate={startCreate}
            onPublish={publishDraft}
            onPreviewSource={setPreviewSourceId}
          />
        ) : null}

        {scenario === "update" ? (
          <UpdateWorkspace
            updateStatus={updateStatus}
            selectedProposal={selectedProposal}
            selectedProposalId={selectedProposalId}
            onSelectProposal={setSelectedProposalId}
            onReview={openUpdateReview}
            onApprove={approveUpdates}
            onPreviewSource={setPreviewSourceId}
          />
        ) : null}

        {scenario === "access" ? (
          <AccessWorkspace
            activeAnswer={activeAnswer}
            activeAnswerId={activeAnswerId}
            onSelectAnswer={setActiveAnswerId}
            onPreviewSource={setPreviewSourceId}
          />
        ) : null}
      </section>

      <NotificationCenter
        updateStatus={updateStatus}
        createStatus={createStatus}
        onReview={openUpdateReview}
      />

      {previewSource ? (
        <SourcePreviewModal
          source={previewSource}
          onClose={() => setPreviewSourceId(null)}
        />
      ) : null}
    </main>
  );
}

function WorkspaceHeader({
  createStatus,
  impactedManuals,
  impactedChanges
}: {
  createStatus: CreateStatus;
  impactedManuals: number;
  impactedChanges: number;
}) {
  const statusLabel =
    createStatus === "published"
      ? "公開済み"
      : createStatus === "draftReady"
        ? "下書き作成済み"
        : createStatus === "collecting"
          ? "資料を確認中"
          : "未作成";

  return (
    <header className="workspace-header">
      <div className="brand-block">
        <span className="brand-mark">U</span>
        <div>
          <span className="brand-eyebrow">Unyte Manual Companion</span>
          <h1>社内マニュアル運用ワークスペース</h1>
        </div>
      </div>
      <div className="header-metrics" aria-label="デモ状態">
        <div>
          <span>マニュアル作成</span>
          <strong>{statusLabel}</strong>
        </div>
        <div>
          <span>規程改訂対応</span>
          <strong>{impactedManuals}件の文書 / {impactedChanges}件の変更候補</strong>
        </div>
        <div>
          <span>社員問い合わせ</span>
          <strong>マニュアル案内・根拠確認</strong>
        </div>
      </div>
    </header>
  );
}

function ScenarioTabs({
  active,
  onChange
}: {
  active: Scenario;
  onChange: (scenario: Scenario) => void;
}) {
  const tabs: Array<{
    id: Scenario;
    label: string;
    meta: string;
    icon: ComponentType<{ size?: number; "aria-hidden"?: boolean }>;
  }> = [
    {
      id: "create",
      label: "作成",
      meta: "社員向けマニュアルを準備",
      icon: FilePlus2
    },
    {
      id: "update",
      label: "更新",
      meta: "規程改訂の反映を確認",
      icon: RefreshCw
    },
    {
      id: "access",
      label: "問い合わせ",
      meta: "社員からの質問に回答",
      icon: MessageSquareText
    }
  ];

  return (
    <nav className="scenario-tabs" aria-label="シナリオ切り替え">
      {tabs.map((tab) => {
        const Icon = tab.icon;

        return (
          <button
            className={active === tab.id ? "scenario-tab is-active" : "scenario-tab"}
            type="button"
            onClick={() => onChange(tab.id)}
            aria-current={active === tab.id ? "page" : undefined}
            key={tab.id}
          >
            <Icon size={18} aria-hidden />
            <span>
              <strong>{tab.label}</strong>
              <small>{tab.meta}</small>
            </span>
          </button>
        );
      })}
    </nav>
  );
}

function CreateWorkspace({
  createStatus,
  onGenerate,
  onPublish,
  onPreviewSource
}: {
  createStatus: CreateStatus;
  onGenerate: () => void;
  onPublish: () => void;
  onPreviewSource: (sourceId: string) => void;
}) {
  const manual = demoData.manuals[0];
  const isDraftVisible = createStatus === "draftReady" || createStatus === "published";
  const sourcesReady = createStatus !== "idle";

  return (
    <div className="workspace-grid workspace-grid--create">
      <section className="command-panel" aria-label="マニュアル生成指示">
        <div className="panel-heading">
          <span className="heading-icon heading-icon--create">
            <Sparkles size={18} aria-hidden />
          </span>
          <div>
            <span className="panel-eyebrow">マニュアル作成</span>
            <h2>社内資料をもとに下書きを作成</h2>
          </div>
        </div>

        <div className="prompt-box">
          <label htmlFor="manualPrompt">依頼内容</label>
          <div className="prompt-row">
            <input
              id="manualPrompt"
              value="育児休業の申請手順を、社員向けマニュアルとして作成してください"
              readOnly
              aria-label="マニュアル生成指示"
            />
            <button
              className="button button--primary"
              type="button"
              onClick={onGenerate}
              disabled={createStatus === "collecting"}
            >
              {createStatus === "collecting" ? (
                <Loader2 className="spin" size={16} aria-hidden />
              ) : (
                <Send size={16} aria-hidden />
              )}
              下書きを作成
            </button>
          </div>
        </div>

        <SourceCollectionPanel
          ready={sourcesReady}
          loading={createStatus === "collecting"}
          onPreviewSource={onPreviewSource}
        />

        <section className="outline-panel" aria-label="下書きの構成">
          <div className="section-title">
            <FileCheck2 size={17} aria-hidden />
            <h3>下書きの構成</h3>
          </div>
          <ol className="outline-list">
            {manual.sections.map((section) => (
              <li className={isDraftVisible ? "is-ready" : ""} key={section.id}>
                <span>{section.heading}</span>
                {isDraftVisible ? <Check size={15} aria-hidden /> : null}
              </li>
            ))}
          </ol>
        </section>
      </section>

      <DocsPreview
        manual={manual}
        status={createStatus}
        onPublish={onPublish}
        onPreviewSource={onPreviewSource}
      />
    </div>
  );
}

function SourceCollectionPanel({
  ready,
  loading,
  onPreviewSource
}: {
  ready: boolean;
  loading: boolean;
  onPreviewSource: (sourceId: string) => void;
}) {
  return (
    <section className="source-panel" aria-label="参照する社内資料">
      <div className="section-title">
        <Search size={17} aria-hidden />
        <h3>参照する社内資料</h3>
      </div>
      <div className="source-list">
        {demoData.sources.map((source) => (
          <button
            className="source-row"
            type="button"
            onClick={() => onPreviewSource(source.id)}
            key={source.id}
          >
            <span className="source-type">{sourceTypeLabel(source)}</span>
            <span>
              <strong>{source.title}</strong>
              <small>{source.location}</small>
            </span>
            <em className={ready ? "status-pill status-pill--ready" : "status-pill"}>
              {loading ? <Loader2 className="spin" size={13} aria-hidden /> : null}
              {ready ? "参照済み" : "未確認"}
            </em>
          </button>
        ))}
      </div>
    </section>
  );
}

function DocsPreview({
  manual,
  status,
  onPublish,
  onPreviewSource
}: {
  manual: ManualDocument;
  status: CreateStatus;
  onPublish: () => void;
  onPreviewSource: (sourceId: string) => void;
}) {
  const showDraft = status === "draftReady" || status === "published";
  const isPublished = status === "published";

  return (
    <section className="docs-surface" aria-label="ドキュメントプレビュー">
      <div className="docs-toolbar">
        <div className="docs-title-block">
          <span className="docs-icon">
            <Files size={18} aria-hidden />
          </span>
          <div>
            <strong>{manual.title}</strong>
            <span>{manual.url}</span>
          </div>
        </div>
        <div className="docs-actions">
          <span className={isPublished ? "badge badge--success" : "badge"}>
            {isPublished ? "公開済み" : showDraft ? "確認待ち" : "未作成"}
          </span>
          <button
            className="button button--primary"
            type="button"
            onClick={onPublish}
            disabled={!showDraft || isPublished}
          >
            <ShieldCheck size={16} aria-hidden />
            公開する
          </button>
        </div>
      </div>

      <article className={showDraft ? "docs-page" : "docs-page docs-page--empty"}>
        {showDraft ? (
          <>
            <header className="document-header">
              <span>{isPublished ? "人事部で公開中" : "人事部で確認中"}</span>
              <h2>{manual.title}</h2>
              <p>
                以下の社内資料をもとに作成した社員向け案内です。公開前に、
                表現や運用ルールが実態と合っているか確認してください。
              </p>
            </header>
            <div className="source-chip-row">
              {manual.sourceIds.map((sourceId) => {
                const source = findSource(sourceId);

                return source ? (
                  <button
                    className="source-chip"
                    type="button"
                    onClick={() => onPreviewSource(source.id)}
                    key={source.id}
                  >
                    {source.title}
                  </button>
                ) : null;
              })}
            </div>
            <div className="manual-sections">
              {manual.sections.map((section) => (
                <section key={section.id}>
                  <h3>{section.heading}</h3>
                  <p>{section.body}</p>
                </section>
              ))}
            </div>
          </>
        ) : (
          <div className="empty-doc">
            <Sparkles size={28} aria-hidden />
            <strong>下書きを作成すると、ここに内容が表示されます</strong>
          </div>
        )}
      </article>
    </section>
  );
}

function UpdateWorkspace({
  updateStatus,
  selectedProposal,
  selectedProposalId,
  onSelectProposal,
  onReview,
  onApprove,
  onPreviewSource
}: {
  updateStatus: UpdateStatus;
  selectedProposal: UpdateProposal;
  selectedProposalId: string;
  onSelectProposal: (proposalId: string) => void;
  onReview: () => void;
  onApprove: () => void;
  onPreviewSource: (sourceId: string) => void;
}) {
  const isApproved = updateStatus === "approved";

  return (
    <div className="workspace-grid workspace-grid--update">
      <section className="update-left" aria-label="影響範囲">
        <div className={isApproved ? "detection-card is-approved" : "detection-card"}>
          <span className="heading-icon heading-icon--update">
            {isApproved ? (
              <CheckCircle2 size={19} aria-hidden />
            ) : (
              <Bell size={19} aria-hidden />
            )}
          </span>
          <div>
            <span className="panel-eyebrow">
              {isApproved ? "更新完了" : "規程更新を確認"}
            </span>
            <h2>
              {isApproved
                ? "対象マニュアルを更新しました"
                : "就業規則の更新を確認しました"}
            </h2>
            <p>
              {isApproved
                ? "社員向けのお知らせを準備しました。"
                : "関連するマニュアルに更新候補があります。"}
            </p>
          </div>
          {!isApproved ? (
            <button className="button button--primary" type="button" onClick={onReview}>
              <FileSearch size={16} aria-hidden />
              内容を確認
            </button>
          ) : null}
        </div>

        <ImpactList
          selectedProposalId={selectedProposalId}
          onSelectProposal={onSelectProposal}
          approved={isApproved}
        />
      </section>

      <DiffReviewPanel
        proposal={selectedProposal}
        updateStatus={updateStatus}
        onApprove={onApprove}
        onPreviewSource={onPreviewSource}
      />
    </div>
  );
}

function ImpactList({
  selectedProposalId,
  approved,
  onSelectProposal
}: {
  selectedProposalId: string;
  approved: boolean;
  onSelectProposal: (proposalId: string) => void;
}) {
  return (
    <section className="impact-panel" aria-label="更新候補の一覧">
      <div className="section-title">
        <ClipboardCheck size={17} aria-hidden />
        <h3>更新候補</h3>
      </div>
      <div className="impact-list">
        {demoData.updateProposals.map((proposal) => (
          <button
            className={
              selectedProposalId === proposal.id ? "impact-row is-active" : "impact-row"
            }
            type="button"
            onClick={() => onSelectProposal(proposal.id)}
            key={proposal.id}
          >
            <span>
              <strong>{proposal.title}</strong>
              {proposal.pathLabel ? <small>{proposal.pathLabel}</small> : null}
            </span>
            <em>{proposal.changeCount}箇所</em>
            <span
              className={
                approved ? "status-pill status-pill--ready" : "status-pill status-pill--warn"
              }
            >
              {approved ? "更新済み" : priorityLabel(proposal.priority)}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function DiffReviewPanel({
  proposal,
  updateStatus,
  onApprove,
  onPreviewSource
}: {
  proposal: UpdateProposal;
  updateStatus: UpdateStatus;
  onApprove: () => void;
  onPreviewSource: (sourceId: string) => void;
}) {
  const manual = findManual(proposal.manualId);
  const isApproved = updateStatus === "approved";

  return (
    <section className="diff-panel" aria-label="更新レビュー">
      <div className="panel-heading panel-heading--split">
        <div>
          <span className="panel-eyebrow">変更内容の確認</span>
          <h2>
            {proposal.title}
            {proposal.pathLabel ? <small> / {proposal.pathLabel}</small> : null}
          </h2>
        </div>
        <span className={isApproved ? "badge badge--success" : "badge badge--warning"}>
          {isApproved ? "反映済み" : `${proposal.changeCount}件の変更案`}
        </span>
      </div>

      <div className="diff-list">
        {proposal.diffItems.map((diff) => (
          <DiffCard
            diff={diff}
            approved={isApproved}
            onPreviewSource={onPreviewSource}
            key={diff.id}
          />
        ))}
      </div>

      <footer className="approval-footer">
        <div>
          <span>反映先</span>
          <strong>{manual?.url ?? "社内ドキュメント"}</strong>
        </div>
        <div className="approval-actions">
          <button className="button" type="button" disabled={isApproved}>
            <PencilLine size={16} aria-hidden />
            文言を調整
          </button>
          <button className="button" type="button" disabled={isApproved}>
            <X size={16} aria-hidden />
            見送る
          </button>
          <button
            className="button button--primary"
            type="button"
            onClick={onApprove}
            disabled={isApproved}
          >
            <ShieldCheck size={16} aria-hidden />
            承認して反映
          </button>
        </div>
      </footer>
    </section>
  );
}

function DiffCard({
  diff,
  approved,
  onPreviewSource
}: {
  diff: DiffItem;
  approved: boolean;
  onPreviewSource: (sourceId: string) => void;
}) {
  return (
    <article className={approved ? "diff-card is-approved" : "diff-card"}>
      <header>
        <span>{diff.sectionTitle}</span>
        {approved ? <CheckCircle2 size={17} aria-hidden /> : <RefreshCw size={17} aria-hidden />}
      </header>
      <div className="before-after">
        <div className="before-box">
          <span>変更前</span>
          <p>{diff.before}</p>
        </div>
        <ChevronRight size={18} aria-hidden />
        <div className="after-box">
          <span>変更後</span>
          <p>{diff.after}</p>
        </div>
      </div>
      <p className="diff-reason">{diff.reason}</p>
      <div className="source-chip-row">
        {diff.evidenceSourceIds.map((sourceId) => {
          const source = findSource(sourceId);

          return source ? (
            <button
              className="source-chip"
              type="button"
              onClick={() => onPreviewSource(source.id)}
              key={source.id}
            >
              {source.title}
            </button>
          ) : null;
        })}
      </div>
    </article>
  );
}

function AccessWorkspace({
  activeAnswer,
  activeAnswerId,
  onSelectAnswer,
  onPreviewSource
}: {
  activeAnswer: AccessAnswer;
  activeAnswerId: string;
  onSelectAnswer: (answerId: string) => void;
  onPreviewSource: (sourceId: string) => void;
}) {
  const relatedManual = activeAnswer.relatedManualId
    ? findManual(activeAnswer.relatedManualId)
    : null;

  return (
    <div className="workspace-grid workspace-grid--access">
      <section className="chat-shell" aria-label="社員チャット">
        <div className="chat-header">
          <div>
            <span className="panel-eyebrow">社員問い合わせ</span>
            <h2>人事ヘルプデスク</h2>
          </div>
          <span className="badge badge--success">最新マニュアル参照中</span>
        </div>

        <div className="question-tabs" aria-label="質問候補">
          {demoData.accessAnswers.map((answer) => (
            <button
              className={
                activeAnswerId === answer.id ? "question-tab is-active" : "question-tab"
              }
              type="button"
              onClick={() => onSelectAnswer(answer.id)}
              key={answer.id}
            >
              {answer.question}
            </button>
          ))}
        </div>

        <div className="chat-thread">
          <div className="chat-message chat-message--employee">
            <span className="avatar avatar--employee">
              <UserRound size={17} aria-hidden />
            </span>
            <p>{activeAnswer.question}</p>
          </div>
          <div className="chat-message chat-message--assistant">
            <span className="avatar avatar--assistant">
              <Bot size={17} aria-hidden />
            </span>
            <div>
              <p>{activeAnswer.answer}</p>
              {activeAnswer.summary ? (
                <ul>
                  {activeAnswer.summary.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
              {relatedManual ? <ManualLink manual={relatedManual} /> : null}
            </div>
          </div>
        </div>
      </section>

      <section className="evidence-panel" aria-label="回答根拠">
        <div className="panel-heading">
          <span className="heading-icon heading-icon--access">
            <ShieldCheck size={18} aria-hidden />
          </span>
          <div>
            <span className="panel-eyebrow">回答の参照元</span>
            <h2>確認した資料</h2>
          </div>
        </div>
        <div className="evidence-list">
          {activeAnswer.evidenceSourceIds.map((sourceId) => {
            const source = findSource(sourceId);

            return source ? (
              <button
                className="evidence-row"
                type="button"
                onClick={() => onPreviewSource(source.id)}
                key={source.id}
              >
                <span className="source-type">{sourceTypeLabel(source)}</span>
                <span>
                  <strong>{source.title}</strong>
                  <small>{source.highlights[0]}</small>
                </span>
                <ExternalLink size={15} aria-hidden />
              </button>
            ) : null;
          })}
        </div>
      </section>
    </div>
  );
}

function ManualLink({ manual }: { manual: ManualDocument }) {
  return (
    <a className="manual-link" href={manual.url} onClick={(event) => event.preventDefault()}>
      <Files size={17} aria-hidden />
      <span>
        <strong>{manual.title}</strong>
        <small>{manual.url}</small>
      </span>
      <ExternalLink size={15} aria-hidden />
    </a>
  );
}

function NotificationCenter({
  updateStatus,
  createStatus,
  onReview
}: {
  updateStatus: UpdateStatus;
  createStatus: CreateStatus;
  onReview: () => void;
}) {
  const notifications = useMemo(() => {
    const items = [demoData.notifications[0]];

    if (updateStatus === "approved") {
      items.unshift(demoData.notifications[1]);
    }

    if (createStatus === "published") {
      items.unshift({
        id: "notify-create-published",
        audience: "hr" as const,
        title: "育児休業の申請手順を公開しました",
        body: "社員向けマニュアルとして参照できる状態になりました。",
        actionLabel: "マニュアルを開く"
      });
    }

    return items;
  }, [createStatus, updateStatus]);

  return (
    <aside className="notification-center" aria-label="社内通知">
      <div className="notification-header">
        <MessageSquareText size={17} aria-hidden />
        <strong>社内通知</strong>
      </div>
      <div className="notification-list">
        {notifications.map((notification) => (
          <article className="notification-item" key={notification.id}>
            <span>{audienceLabel(notification.audience)}</span>
            <h3>{notification.title}</h3>
            <p>{notification.body}</p>
            {notification.id === "notify-detected" ? (
              <button className="text-button" type="button" onClick={onReview}>
                {notification.actionLabel}
                <ChevronRight size={14} aria-hidden />
              </button>
            ) : notification.actionLabel ? (
              <button className="text-button" type="button">
                {notification.actionLabel}
                <ChevronRight size={14} aria-hidden />
              </button>
            ) : null}
          </article>
        ))}
      </div>
    </aside>
  );
}

function SourcePreviewModal({
  source,
  onClose
}: {
  source: SourceDocument;
  onClose: () => void;
}) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="source-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`${source.title} のプレビュー`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header>
          <div>
            <span className="panel-eyebrow">{sourceTypeLabel(source)}</span>
            <h2>{source.title}</h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            title="閉じる"
          >
            <X size={18} aria-hidden />
          </button>
        </header>
        <dl className="source-meta">
          <div>
            <dt>所在</dt>
            <dd>{source.location}</dd>
          </div>
          <div>
            <dt>更新</dt>
            <dd>{source.updatedAt}</dd>
          </div>
        </dl>
        <div className="source-excerpt">
          {source.highlights.map((highlight) => (
            <p key={highlight}>{highlight}</p>
          ))}
        </div>
      </section>
    </div>
  );
}

function sourceTypeLabel(source: SourceDocument) {
  switch (source.type) {
    case "policyPdf":
      return "規程PDF";
    case "workRule":
      return "就業規則";
    case "driveDoc":
      return "Drive";
    case "chatLog":
      return "Chat";
  }
}

function priorityLabel(priority: UpdateProposal["priority"]) {
  switch (priority) {
    case "high":
      return "高";
    case "medium":
      return "中";
    case "low":
      return "低";
  }
}

function audienceLabel(audience: "hr" | "all" | "employee") {
  switch (audience) {
    case "hr":
      return "人事向け";
    case "all":
      return "全社";
    case "employee":
      return "社員";
  }
}

function findSource(sourceId: string) {
  return demoData.sources.find((source) => source.id === sourceId);
}

function findManual(manualId: string) {
  return demoData.manuals.find((manual) => manual.id === manualId);
}
