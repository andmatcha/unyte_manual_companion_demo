# デモC：QAとマニュアル作成 フロントエンドデモ実装計画書

## 1. 実装ゴール

`デモC_フロントエンドデモ要件定義書.md` に基づき、QAとマニュアル作成の展示会向けフロントエンドデモを実装する。

最初の実装では、外部APIや実際のAI処理を作らず、Next.js App Router上の単一ページと静的データだけで、次の3体験を成立させる。

- CREATE: 一言指示から、社内ソースを横断収集してGoogle Docs風のマニュアル下書きを生成する。
- UPDATE: 規程PDF差し替えを検知し、影響マニュアルとBefore/After更新案を表示し、人事承認後に一括更新する。
- ACCESS: 社員チャットから、最新マニュアルURLと根拠つきQ&A回答を返す。

## 2. 採用する実装方法

### 2.1 技術スタック

参照元の `unyte_contract_companion_demo` と同じ方向性で、次の最小構成を採用する。

- Next.js
- React
- TypeScript
- グローバルCSS
- lucide-react

### 2.2 採用理由

- 参照元デモと同じNext.js構成にすることで、実装・保守・GitHub Pages公開の流れを揃えられる。
- ReactコンポーネントでCREATE、UPDATE、ACCESSの各画面を分けやすい。
- TypeScriptでデモデータの構造を明確にできる。
- API RouteやServer Actionsを使わず、静的データだけで営業デモを完結できる。
- CSSだけで十分な見た目を作れるため、UIフレームワークは導入しない。
- lucide-reactでタブ、通知、Docs風操作、チャット、承認などのアイコンを揃えやすい。

### 2.3 実装上の決定

- App Routerを使うが、ページは `src/app/page.tsx` の1ページに集約する。
- UI操作を含む主要画面は `use client` のクライアントコンポーネントとして実装する。
- API Route、Server Actions、Middleware、DB接続は使わない。
- グローバル状態管理ライブラリは使わない。`useState` と派生値で管理する。
- デモデータは `src/data/demoData.ts` に集約する。
- 型定義は `src/types/demo.ts` に集約する。
- 疑似AI処理は `setTimeout` と固定データで表現する。
- Google Docs、Drive、チャット、RAGはすべて画面内モックとして実装する。
- まずMVPでCREATE、UPDATE、ACCESSを通し、サブシナリオと自動ツアーは第2段階以降に回す。

## 3. 推奨ディレクトリ構成

```text
.
├── package.json
├── next.config.ts
├── next-env.d.ts
├── tsconfig.json
├── eslint.config.mjs
├── public
├── src
│   ├── app
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── data
│   │   └── demoData.ts
│   ├── types
│   │   └── demo.ts
│   └── components
│       ├── DemoApp.tsx
│       ├── ScenarioTabs.tsx
│       ├── WorkspaceHeader.tsx
│       ├── CreateWorkspace.tsx
│       ├── PromptComposer.tsx
│       ├── SourceCollectionPanel.tsx
│       ├── DocsPreview.tsx
│       ├── UpdateWorkspace.tsx
│       ├── ImpactList.tsx
│       ├── DiffReviewPanel.tsx
│       ├── ApprovalFooter.tsx
│       ├── AccessWorkspace.tsx
│       ├── ChatPanel.tsx
│       ├── NotificationCenter.tsx
│       ├── SourcePreviewModal.tsx
│       └── StatusTimeline.tsx
└── local
    ├── デモC.md
    ├── デモC_フロントエンドデモ要件定義書.md
    └── デモC_フロントエンドデモ実装計画書.md
```

MVPではコンポーネントを減らして、`CreateWorkspace`、`UpdateWorkspace`、`AccessWorkspace` の中に小さな表示部品を同居させてもよい。実装が膨らんだら上記構成に分割する。

## 4. 主要コンポーネント設計

### 4.1 page.tsx

責務:

- Next.jsのトップページとして `DemoApp` を表示する。
- ページ固有のデータ取得は行わない。
- デモ全体をクライアント側で動かすため、状態管理は `DemoApp` に委譲する。

### 4.2 DemoApp

責務:

- 現在のシナリオタブを管理する。
- CREATEの生成状態を管理する。
- UPDATEのレビュー・承認状態を管理する。
- ACCESSのチャット状態を管理する。
- 表示中モーダルを管理する。

主なstate:

```ts
type Scenario = "create" | "update" | "access";
type CreateStatus = "idle" | "collecting" | "draftReady" | "published";
type UpdateStatus = "detected" | "reviewing" | "approved" | "published";
type ModalState = null | "sourcePreview" | "docsPreview";
```

`DemoApp.tsx` は `useState`、`useEffect`、クリックイベントを使うため、ファイル先頭に `"use client";` を置く。

### 4.3 ScenarioTabs

責務:

- CREATE、UPDATE、ACCESSの切り替えを提供する。
- 各タブに短い状態ラベルを表示する。

表示例:

- CREATE: `Docs下書き生成`
- UPDATE: `3件の更新提案`
- ACCESS: `社員Q&A`

### 4.4 WorkspaceHeader

責務:

- デモ名、現在の状態、主要メトリクスを表示する。
- `Unyte Manual Companion` のブランド感を作る。

表示例:

- `Manual Companion`
- `規程PDF / Drive / チャット履歴を横断`
- `3 manuals impacted`
- `6 proposed changes`

### 4.5 CreateWorkspace

責務:

- 一言指示からマニュアル下書き生成までを見せる。
- ソース収集と章立て生成の進行感を出す。
- Google Docs風のプレビューを表示する。

主要UI:

- `PromptComposer`
- `SourceCollectionPanel`
- 章立てカード
- `DocsPreview`
- 公開ボタン

操作:

1. 初期状態ではプロンプト入力欄に `育休取得のマニュアル作って` を入れておく。
2. `生成する` 押下で `collecting` に遷移する。
3. 1から2秒後に `draftReady` に遷移する。
4. `Docsで公開` 押下で `published` に遷移する。

### 4.6 SourceCollectionPanel

責務:

- AIが社内ソースを横断収集している体験を表示する。
- 各ソースの発見、抽出、参照状態をバッジで示す。

表示するソース:

- `育児・介護休業規程.pdf`
- `就業規則_2026年改訂版.pdf`
- `新人オンボーディング資料`
- `育休Q&Aチャットログ`

### 4.7 DocsPreview

責務:

- Google Docs風のドキュメント下書きまたは更新後ドキュメントを表示する。
- 実際のDocs連携ではなく、文書タイトル、共有状態、本文、コメント風注釈を表示する。

表示内容:

- タイトル: `育休取得の手順`
- ステータス: `AI下書き`、`公開済み`、`更新済み`
- セクション本文
- 参照ソースチップ
- Docs風のツールバー

### 4.8 UpdateWorkspace

責務:

- 規程差し替え検知、影響範囲表示、差分レビュー、承認までを見せる。

主要UI:

- 更新検知通知カード
- `ImpactList`
- `DiffReviewPanel`
- `ApprovalFooter`
- 更新完了通知

操作:

1. 初期状態で `就業規則の差し替えを検知` を表示する。
2. `レビューする` 押下で `reviewing` に遷移する。
3. 影響マニュアルをクリックすると差分内容が切り替わる。
4. `承認してDocs更新` 押下で `approved` に遷移する。
5. `全社通知を表示` または自動遷移で `published` にする。

### 4.9 ImpactList

責務:

- 更新対象マニュアルと変更箇所数を一覧表示する。
- 選択中マニュアルを強調する。

表示データ:

| マニュアル | 変更箇所 | 優先度 |
| --- | --- | --- |
| 育休取得の手順 | 3 | 高 |
| 新人オンボ資料 > 福利厚生 | 1 | 中 |
| 総務引継ぎ書 > 育休対応 | 2 | 中 |

### 4.10 DiffReviewPanel

責務:

- 選択中マニュアルのBefore/After差分を表示する。
- 根拠ソースと変更理由を併記する。

表示例:

- 変更前: `取得期間は原則1年です。`
- 変更後: `取得期間は最長1.5年です。`
- 理由: `2026年改訂の就業規則にあわせて期間を更新`
- 根拠: `就業規則_2026年改訂版.pdf 第12条`

### 4.11 ApprovalFooter

責務:

- 承認、修正、却下のアクションを表示する。
- MVPでは修正と却下は状態遷移なしの疑似ボタンでもよい。
- 承認だけは更新完了状態に遷移させる。

### 4.12 AccessWorkspace

責務:

- 社員チャットから最新マニュアル案内とRAG風回答を見せる。

主要UI:

- `ChatPanel`
- マニュアルリンクカード
- 根拠カード
- 質問候補ボタン

操作:

1. 初期表示で質問候補を2つ出す。
2. `育休の手順教えて` 押下で、最新マニュアルURLと要約を返す。
3. `育休中に副業できますか？` 押下で、規程とQ&Aログを根拠にした回答を返す。
4. 2つの会話をあらかじめ表示しておき、ボタンで会話を切り替える方式でもよい。

### 4.13 NotificationCenter

責務:

- 人事向け通知、レビュー依頼、全社更新通知をチャット風に表示する。
- UPDATE画面の右カラム、または共通サイドバーとして配置する。

表示例:

- `就業規則の差し替えを検知しました`
- `3件のマニュアルに更新提案があります`
- `育休取得手順が更新されました`

### 4.14 SourcePreviewModal

責務:

- ソースPDFや過去Q&Aログを疑似プレビューする。
- 実ファイルは開かず、タイトル、抜粋、参照箇所を表示する。

MVPでは必須ではないが、差分レビューの根拠に説得力を出すため、余力があれば実装する。

## 5. デモデータ設計

`src/types/demo.ts` に型を定義し、`src/data/demoData.ts` に固定データを置く。

主要型の例:

```ts
export type Scenario = "create" | "update" | "access";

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

export type ManualDocument = {
  id: string;
  title: string;
  url: string;
  status: ManualStatus;
  updatedAt: string;
  sections: ManualSection[];
  sourceIds: string[];
};

export type ManualSection = {
  id: string;
  heading: string;
  body: string;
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
  priority: "high" | "medium" | "low";
  changeCount: number;
  diffItems: DiffItem[];
};

export type ChatMessage = {
  id: string;
  sender: "employee" | "assistant" | "hr";
  body: string;
  relatedManualId?: string;
  evidenceSourceIds?: string[];
};
```

MVPでは文書本文や回答文を固定文字列として持ち、AI生成文の動的生成は行わない。

## 6. 実装フェーズ

### フェーズ1: プロジェクト土台

目的: アプリが起動し、基本レイアウトを表示できる状態にする。

作業:

- Next.js + React + TypeScriptのプロジェクトファイルを追加する。
- `src/app/layout.tsx`、`src/app/page.tsx`、`src/app/globals.css` を作る。
- `src/components/DemoApp.tsx` を作り、画面状態をここに集約する。
- `src/types/demo.ts` と `src/data/demoData.ts` を作る。
- 基本の色、余白、フォント、ボタン、タブ、バッジ、チャットバブルのスタイルを定義する。

完了条件:

- `npm run dev` でアプリが起動する。
- `npm run build` が通る。
- 初期画面に `Unyte Manual Companion` のワークスペースが表示される。

### フェーズ2: CREATE体験のMVP

目的: 一言指示からマニュアル下書き生成までを成立させる。

作業:

- `ScenarioTabs` を実装する。
- `CreateWorkspace` を実装する。
- `PromptComposer` を実装する。
- `SourceCollectionPanel` を実装する。
- `DocsPreview` を実装する。
- 生成開始、収集中、下書き完成、公開済みの状態遷移を作る。

完了条件:

- `育休取得のマニュアル作って` から生成を開始できる。
- 4種類のソースが収集されたように表示される。
- 章立てとGoogle Docs風下書きが表示される。
- 公開ボタンでステータスが `公開済み` になる。

### フェーズ3: UPDATE体験のMVP

目的: 規程差し替え検知、影響範囲、差分レビュー、承認までを成立させる。

作業:

- `UpdateWorkspace` を実装する。
- `ImpactList` を実装する。
- `DiffReviewPanel` を実装する。
- `ApprovalFooter` を実装する。
- 更新検知通知と全社更新通知を表示する。
- 承認操作でマニュアル更新済み状態に遷移する。

完了条件:

- 就業規則差し替え検知が表示される。
- 影響マニュアル3件と変更箇所数が表示される。
- Before/After差分と根拠ソースが表示される。
- 承認すると一括更新完了と全社通知が表示される。

### フェーズ4: ACCESS体験のMVP

目的: 社員チャットから最新マニュアル案内と根拠つき回答を見せる。

作業:

- `AccessWorkspace` を実装する。
- `ChatPanel` を実装する。
- 質問候補ボタンを実装する。
- マニュアルURLと要約の回答を表示する。
- マニュアル未記載質問へのRAG風回答を表示する。
- 根拠ソースカードを表示する。

完了条件:

- `育休の手順教えて` に対してマニュアルURLと要約が返る。
- `育休中に副業できますか？` に対して根拠つき回答が返る。
- マニュアル案内とRAG回答の違いが視覚的にわかる。

### フェーズ5: 仕上げと展示会向け調整

目的: 提案資料や展示会ブースで見せやすい品質に整える。

作業:

- デスクトップ1366x768、1440x900で表示崩れを確認する。
- モバイル390x844で最低限の表示確認をする。
- タブ、ボタン、カード、チャットのホバー・フォーカス状態を整える。
- アニメーション時間を調整する。
- 長い日本語文言がはみ出さないようにCSSを調整する。
- READMEにセットアップ、起動方法、デモ操作手順を追記する。

完了条件:

- デモ担当者が3分以内にCREATE、UPDATE、ACCESSを通して見せられる。
- `npm run lint` が成功する。
- `npm run build` が成功する。
- 外部APIキーなしでデモが動く。

## 7. 実装順序の推奨

1. 参照元デモと同じNext.jsプロジェクト構成を作る。
2. `demoData.ts` と `demo.ts` を先に作り、画面に必要な文言を固定する。
3. `DemoApp` とタブ切り替えを作る。
4. CREATE画面を完成させる。
5. UPDATE画面を完成させる。
6. ACCESS画面を完成させる。
7. 通知センターとモーダルを追加する。
8. CSSを整えて表示確認する。
9. READMEを書く。
10. lintとbuildを通す。

## 8. デモ操作シナリオ

展示会では次の順番で操作する。

1. CREATEタブを開く。
2. `育休取得のマニュアル作って` の入力済み状態を見せる。
3. `生成する` を押し、ソース横断収集とDocs下書きを見せる。
4. UPDATEタブに切り替える。
5. `就業規則の差し替えを検知` 通知を見せる。
6. 影響マニュアル3件と変更箇所数を見せる。
7. `育休取得の手順` のBefore/After差分を見せる。
8. `承認してDocs更新` を押す。
9. 全社通知を見せる。
10. ACCESSタブに切り替える。
11. `育休の手順教えて` の回答で最新マニュアルURLを見せる。
12. `育休中に副業できますか？` の回答で根拠つきRAG風回答を見せる。

## 9. 確認コマンド

実装後は最低限、次を確認する。

```bash
npm run lint
npm run build
```

開発中の確認は次で行う。

```bash
npm run dev
```

## 10. 将来拡張

MVP後に余力があれば、次を追加する。

- 新規規程追加から複数マニュアルを一括生成するサブシナリオ
- PDFソースの疑似プレビュー
- Google Docsのコメント、提案モード、変更履歴の疑似表示
- 自動再生のデモツアーモード
- 管理者と社員の画面を分けるルーティング
- 生成時間削減、更新漏れ防止、問い合わせ削減の簡易メトリクス
- GitHub Pages公開用の静的エクスポート設定
