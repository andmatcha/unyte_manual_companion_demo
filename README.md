# Unyte Manual Companion Demo

QAとマニュアル作成の体験を再現した、フロントエンドのみのデモアプリです。

実際のGoogle Docs、Google Drive、チャット、LLM、RAG、DB連携は実装していません。Next.js App Router と静的デモデータだけで、展示会・営業デモ向けの操作体験を表現しています。

## 必要環境

- Node.js 24系で動作確認想定
- npm 11系で動作確認想定

## 初回セットアップ

```bash
npm install
```

依存関係は `package-lock.json` で固定しています。参照元デモと同じく `package.json` の `overrides` で `postcss@8.5.10` を指定しています。

## 開発サーバーの起動

```bash
npm run dev
```

起動後、ブラウザで次を開きます。

```text
http://localhost:3000/
```

別のプロセスが3000番ポートを使っている場合は、Next.jsの案内に従って別ポートで起動してください。

## 本番ビルド確認

```bash
npm run build
```

ビルド済みアプリを起動する場合は、先に `npm run build` を実行してから次を実行します。

```bash
npm run start
```

## GitHub Pagesで見る

`main` ブランチへpushすると、GitHub Actionsで静的ビルドしてGitHub Pagesへデプロイする想定です。

```text
https://unytedao.github.io/unyte_manual_companion_demo/
```

GitHub Pagesの公開パスも `unyte_manual_companion_demo` に揃えるため、GitHubリポジトリは `UnyteDAO/unyte_manual_companion_demo` を使います。

初回のみ、GitHubのリポジトリ設定で `Settings` → `Pages` → `Build and deployment` の `Source` が `GitHub Actions` になっていることを確認してください。

## デモの使い方

### 1. 作成を見る

`作成` タブで `育児休業の申請手順を、社員向けマニュアルとして作成してください` の入力済み状態から `下書きを作成` を押します。

規程PDF、就業規則、Drive資料、過去の問い合わせを確認したように表示され、`育児休業の申請手順` の下書きが表示されます。

### 2. 更新を見る

`更新` タブで `就業規則の更新を確認しました` 通知を確認します。

更新候補3件、変更案6件、変更前後の差分、参照元を確認できます。`承認して反映` を押すと、更新済み状態と社員向け通知が表示されます。

### 3. 問い合わせを見る

`問い合わせ` タブで社員チャットの質問を切り替えます。

- `育児休業の申請手順を確認したいです`: 最新マニュアルURLと要約を表示
- `育児休業中に副業はできますか？`: 就業規則と過去の問い合わせを参照した回答を表示

## 実装構成

主なファイルは以下です。

```text
src/app/page.tsx
src/app/layout.tsx
src/app/globals.css
src/components/DemoApp.tsx
src/data/demoData.ts
src/types/demo.ts
```

デモデータは `src/data/demoData.ts` に集約しています。文言やシナリオを変える場合は、まずこのファイルを見ると追いやすいです。

## 注意点

- 外部サービスへ実際に送信・接続する処理はありません。
- 画面内のURLはデモ用のダミーです。
- `local/` 配下にはブリーフ、要件定義書、実装計画書があります。
- 主な想定表示はデスクトップです。モバイルでは各領域を縦積みで表示します。
