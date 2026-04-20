---
title: "7.7 案件参加に向けたチェックリスト"
---

# 7.7 案件参加に向けたチェックリスト

ここまでの章で、React と周辺エコシステムの地図を眺めてきました。最後に、実際に案件に合流したときの「**最初の 1 時間**」を順序付けしておきます。コード読解の入り口を固めておくと、作業スピードが目に見えて上がります。

焦らず、上から順に見ていけば大丈夫です。すべて既存資料の読み取りなので、コードを書く必要はありません。

### 図 7.7.1 最初の 1 時間の 4 ステップ

<svg viewBox="0 0 720 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="リポジトリ確認・動かす・入口を読む・Git と CI を確認するという最初の 1 時間の 4 ステップを示すフロー図" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <rect x="20" y="80" width="150" height="90" fill="none" stroke="currentColor" opacity="0.6" rx="10" />
  <text x="95" y="108" text-anchor="middle" font-size="12" font-weight="bold" fill="currentColor">1. 資料を読む</text>
  <text x="95" y="130" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.8">README</text>
  <text x="95" y="148" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.8">package.json</text>
  <text x="95" y="166" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.8">.env.example</text>

  <rect x="200" y="80" width="150" height="90" fill="none" stroke="currentColor" opacity="0.6" rx="10" />
  <text x="275" y="108" text-anchor="middle" font-size="12" font-weight="bold" fill="currentColor">2. 動かす</text>
  <text x="275" y="130" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.8">依存インストール</text>
  <text x="275" y="148" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.8">dev server 起動</text>
  <text x="275" y="166" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.8">test / lint を試す</text>

  <rect x="380" y="80" width="150" height="90" fill="none" stroke="currentColor" opacity="0.6" rx="10" />
  <text x="455" y="108" text-anchor="middle" font-size="12" font-weight="bold" fill="currentColor">3. 入口を読む</text>
  <text x="455" y="130" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.8">ルーティング入口</text>
  <text x="455" y="148" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.8">Provider 配置</text>
  <text x="455" y="166" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.8">状態 / フェッチ</text>

  <rect x="560" y="80" width="140" height="90" fill="none" stroke="currentColor" opacity="0.6" rx="10" />
  <text x="630" y="108" text-anchor="middle" font-size="12" font-weight="bold" fill="currentColor">4. 運用を知る</text>
  <text x="630" y="130" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.8">Git ブランチ</text>
  <text x="630" y="148" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.8">CI / デプロイ</text>
  <text x="630" y="166" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.8">PR テンプレ</text>

  <path d="M 170 125 L 200 125" stroke="currentColor" opacity="0.5" fill="none" marker-end="url(#arr-77-1)" />
  <path d="M 350 125 L 380 125" stroke="currentColor" opacity="0.5" fill="none" marker-end="url(#arr-77-1)" />
  <path d="M 530 125 L 560 125" stroke="currentColor" opacity="0.5" fill="none" marker-end="url(#arr-77-1)" />

  <text x="360" y="30" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">最初の 1 時間（書かずに読むだけ）</text>
  <text x="360" y="50" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">既存の選択の「理由」を読み取るのが目的です</text>

  <text x="360" y="210" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">この 4 ステップを済ませると、最初のタスクにスムーズに入れます</text>

  <defs>
    <marker id="arr-77-1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" opacity="0.55" />
    </marker>
  </defs>
</svg>

## 最初の 1 時間でやること

以下は、リポジトリをクローンした直後に順番に確認していく項目です。

### リポジトリ全体

- [ ] `README.md` を開いて、プロジェクトの目的・セットアップ手順・既知の注意点を読みます。
- [ ] `package.json` を開き、次を確認します。
  - `name` / `version`
  - `dependencies` と `devDependencies` の主要ライブラリ（これが案件のエコシステム選択です）。
  - `scripts`（`dev` / `build` / `test` / `lint` 等）。
  - `packageManager` フィールド（pnpm / npm / yarn のどれを使うか）。
- [ ] `.node-version` / `.nvmrc` / `engines` フィールドで必要な Node.js バージョンを確認。
- [ ] `.env.example` がある場合、必要な環境変数の一覧を把握します。
- [ ] `.gitignore` で、リポジトリに入っていないファイル（ローカル設定など）の存在を知ります。

### ディレクトリ構造

- [ ] ルート直下のディレクトリを眺め、構成パターンを把握します。
  - `app/` があるか → Next.js App Router の可能性が高いです。
  - `src/` があるか → Vite + React や Pages Router の可能性。
  - `public/` → 静的アセット。
  - `components/` / `features/` / `lib/` / `hooks/` など、コード分類のルールを読み取ります。
- [ ] `tsconfig.json` の `paths` / `baseUrl` を見て、パスエイリアス（`@/components` など）を確認。
- [ ] `next.config.*` / `vite.config.*` を開いて、ビルド設定とプラグインを確認。

### 動かしてみる

- [ ] 依存をインストールします（`pnpm install` など、そのリポジトリが採用しているコマンドで）。
- [ ] 開発サーバを起動します（`pnpm run dev` など）。エラーが出たらまずそのメッセージを読み、`.env` 不足や Node.js バージョン不整合をチェック。
- [ ] `localhost:3000` などを開き、トップ画面が表示されることを確認。
- [ ] テストがあれば実行します（`pnpm run test`）。失敗しているテストがあるかを把握します（既知の failing テストかどうかはチームに要確認）。
- [ ] Lint を動かします（`pnpm run lint` など）。

### コードの入口を見つける

- [ ] **ルーティングの入口** を特定します。
  - Next.js App Router: `app/layout.tsx` と `app/page.tsx`。
  - Next.js Pages Router: `pages/_app.tsx` と `pages/index.tsx`。
  - Vite + React Router: `src/main.tsx` と `src/App.tsx`（あるいは `router.tsx` のような設定）。
- [ ] **グローバル Provider** の配置を確認します。QueryClientProvider、Redux Provider、テーマ Provider などがここに並びます。
- [ ] **認証フロー** の入口を特定します（`middleware.ts` / auth 関連のフック / API ルート）。

### 主要な状態管理の場所

- [ ] どのライブラリが使われているか確認します（Context / Zustand / Redux Toolkit / Jotai など）。
  - [7.2 状態管理](./02-state-management) の表と照らします。
- [ ] ストアまたは Provider がどこで定義されているかを読みます。
- [ ] どんなデータが載っているかざっと眺めます（ユーザー情報、カート、UI 状態など）。

### データフェッチの配置

- [ ] サーバー状態をどう扱っているか確認します。
  - TanStack Query / SWR / RTK Query のいずれか。
  - Next.js App Router の `fetch` + Server Components を使っているか。
  - [7.3 データフェッチ](./03-data-fetching) の判断軸を参照。
- [ ] API のエンドポイント定義がどこに集まっているか探します（`lib/api.ts` や `services/` などが典型）。

### スタイリングの方針

- [ ] どのライブラリか確認します（Tailwind / CSS Modules / styled-components / Emotion）。
- [ ] テーマ（色・タイポ・スペーシング）が定義されているファイルを探します（`tailwind.config.*` や `theme.ts` 等）。
- [ ] デザインシステムのコンポーネント（Button / Input 等）が集約されている場所を確認します。

### テストと品質

- [ ] テストがあるか。どのツールか（Vitest / Jest / Playwright）。
- [ ] どの粒度で書かれているか（ユニット / 統合 / E2E のいずれか）。
- [ ] カバレッジ計測があるか（`coverage/` や CI の出力）。

### Git 運用 / CI / デプロイ

- [ ] デフォルトブランチ名（`main` / `develop`）。
- [ ] ブランチ戦略（feature/xxx, release/xxx, trunk-based のどれに近いか）。
- [ ] `.github/workflows/` を開き、CI で何が動くかを確認します（lint / test / build / deploy）。
- [ ] デプロイ先を確認します（Vercel / AWS / 社内インフラ）。プレビュー URL の仕組み。
- [ ] Pull Request テンプレート (`.github/pull_request_template.md`) があれば読みます。

### チームのルール

- [ ] `CONTRIBUTING.md` / `CODE_OF_CONDUCT.md` があれば読みます。
- [ ] コミットメッセージの規約（Conventional Commits か、日本語で書くか）を既存履歴から観察します。
- [ ] コードレビューのフロー（誰が Approve する、何人必要、など）をチームに確認します。

## 「本サイトのどこを復習すべきか」対応表

新しい案件で遭遇した要素について、復習が役に立つ章を下表にまとめます。

| 案件で見つけた要素 | 復習すべき章 |
|---|---|
| JSX / コンポーネントの書き方を忘れた | [3.2 JSX の本質](../03-basics/02-jsx), [3.3 コンポーネント](../03-basics/03-components) |
| `useState` / `useEffect` の挙動に迷う | [3.4 状態 (state)](../03-basics/04-usestate), [3.6 副作用 (useEffect)](../03-basics/06-useeffect) |
| `key` で警告が出る | [3.7 リストと key](../03-basics/07-lists-keys) |
| フォームが思ったように動かない | [3.8 フォーム](../03-basics/08-forms), [4.2 Actions / use / useOptimistic / useActionState](../04-modern/02-actions-use) |
| `<Suspense>` や `use(promise)` を見かけた | [4.3 Suspense](../04-modern/03-suspense), [4.2 use](../04-modern/02-actions-use) |
| Context が絡んで再レンダーが謎 | [4.4 Context](../04-modern/04-context), [4.6 パフォーマンス](../04-modern/06-performance) |
| `forwardRef` / `useRef` の書き方 | [4.5 Refs](../04-modern/05-refs) |
| `memo` / `useMemo` / `useCallback` の判断 | [4.6 パフォーマンス](../04-modern/06-performance) |
| `use server` / `use client` が出てきた | [5.2 Server vs Client Components](../05-rsc-nextjs/02-server-vs-client), [5.4 Server Actions](../05-rsc-nextjs/04-server-actions) |
| Next.js App Router の構造を知りたい | [5.3 Next.js App Router 入門](../05-rsc-nextjs/03-nextjs-app-router) |
| 「なぜ React は速いのか」を説明する必要 | [6.1 Virtual DOM のアイデア](../06-internals/01-virtual-dom), [6.2 Reconciliation と Fiber](../06-internals/02-reconciliation-fiber) |
| フックの仕組みが気になる | [6.3 Hook はどう動いているか](../06-internals/03-hooks-internals) |
| 状態管理ライブラリの選び方 | [7.2 状態管理](./02-state-management) |
| データフェッチのライブラリの選び方 | [7.3 データフェッチ](./03-data-fetching) |
| スタイリングの選び方 | [7.4 スタイリング](./04-styling) |
| テストの書き方 | [7.5 テスト入門](./05-testing) |
| 挙動がおかしい / 何が起きているか分からない | [7.6 DevTools とデバッグ](./06-devtools) |

### 図 7.7.2 参加初日の流れ

```mermaid
flowchart TD
  Start["リポジトリをクローン"] --> Docs["README / package.json / .env.example を読む"]
  Docs --> Install["依存インストール + dev server 起動"]
  Install --> Ok{"動いたか？"}
  Ok -->|No| Fix["エラーログから原因特定 (Node.js ver / 環境変数 / 依存)"]
  Fix --> Install
  Ok -->|Yes| Explore["ディレクトリ構造と入口ファイルを読む"]
  Explore --> Stack["主要ライブラリを把握 (状態 / データ / スタイル)"]
  Stack --> Flow["Git / CI / デプロイの流れを確認"]
  Flow --> Ready["最初のタスクに着手できる状態"]
```

## 最後に

受託案件は「**他人のコードに入る**」ことから始まります。自分が書いたわけではない選択が並んでいるのが通常で、その選択には何らかの理由があります。Part 1 で見たように、React そのものが特定の問題意識から生まれたのと同じで、案件に入っている Zustand や Tailwind や Vitest も、何らかの制約の下で合理的に選ばれた結果です。

最初は違和感があっても、まずは既存の選択の **理由を読み取る** ところから始めてみてください。そのうえで、改善できそうなところ（テストを足す、DevTools の使い方をチームで揃える、など）から貢献を始めるのが、摩擦の少ない合流の仕方です。

この Part 7 の 7 つの章は、そのための下敷きを提供しました。各ライブラリの使い方そのものは公式ドキュメントに譲り、本サイトは「**選ぶ軸**」と「**読む順番**」に集中しました。実務で出会う問題の多くは、ここで引いた地図の上に位置づけられるはずです。

急がなくて大丈夫です。分からないところは、その場面に出会ってから該当章に戻ってきてください。

## 参照ソース

この章はここまでの内容のまとめであり、一次資料は各章末に掲載しています。次を参照してください。

- [7.1 エコシステム地図](./01-ecosystem-map)
- [7.2 状態管理](./02-state-management)
- [7.3 データフェッチ](./03-data-fetching)
- [7.4 スタイリング](./04-styling)
- [7.5 テスト入門](./05-testing)
- [7.6 DevTools とデバッグ](./06-devtools)
