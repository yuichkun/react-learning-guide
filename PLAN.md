# React 学習サイト — 実行プラン

このファイルは Phase 3 の成果物。ユーザーのサインオフを得た後 Phase 4 に進む。

---

## 1. コンテキスト

- **依頼主**: ユーザー（yuichkun）
- **読者**: 2 名の社員
  - 基本情報技術者試験 合格済み
  - LeetCode 等で JavaScript の基本問題を数問経験あり
  - HTML/CSS を現在学習中、Web 開発実務の経験なし
  - Git は一通り使える
  - TypeScript をこれから学ぶ予定
- **目的**: 受託案件で React を使うため、社員が React にキャッチアップできるようにする
- **完成時期**: 早ければ早いほど良い（明示的な期限なし）

---

## 2. オーディエンスプロファイル

| 項目 | 前提 |
|------|------|
| プログラミング基礎 | 変数・関数・制御構造・配列・オブジェクトは理解している |
| JS 固有概念 | クロージャ、非同期、分割代入、アロー関数はやや不安（必要に応じて補足） |
| Web 基礎 | HTML/CSS は学習中（CSS の詳細説明は本サイトの範囲外だが、読み方に支障ないレベルを前提） |
| TypeScript | これから。基本構文のみ説明、高度な型は避ける |
| 周辺ツール | Git は使える。Node.js/npm/pnpm は初めて（セットアップ章で導入） |

**読み方の想定**: Part 0 → Part 1 → Part 2 を順に読み、Part 3 から基礎実装に入る。Part 4〜Part 7 は興味に応じて前後しても読める。

---

## 3. スコープ境界

### 含める（IN）

1. Web フロントエンド進化の歴史（Part 1）
2. Vanilla JS と React の対比（Part 2 + 各章ミニ比較）
3. React 基礎（SPA）: JSX、コンポーネント、props、useState、useEffect、key、フォーム、カスタムフック（Part 3）
4. React 19 の主要機能（Actions, `use`, useOptimistic, useActionState, Document Metadata 等）（Part 4）
5. Suspense、Context、Refs、パフォーマンス最適化（Part 4）
6. Server Components と Next.js App Router の概要（Part 5）
7. React 内部実装の概略（Virtual DOM、Reconciliation、Fiber、Hook 実装）（Part 6 おまけ）
8. 案件で使われるエコシステムへのブリッジ（状態管理ライブラリ、データフェッチ、スタイリング、テスト）（Part 7）

### 含めない（OUT）— 明示的に除外

- HTML/CSS の詳細なリファレンス（前提知識として扱う）
- TypeScript の完全な学習資料（React で使う範囲の型のみ）
- バックエンド API 実装
- デプロイ CI/CD の深掘り（Next.js 章で触れる程度）
- React Native
- 特定プロジェクト固有のアーキテクチャ（「両方混在」のため汎用に留める）
- Redux の reducer 詳細、Redux Toolkit Query の詳細

### 公式ドキュメントとの差別化

公式 react.dev の Learn/Reference は充実している。このサイトは公式と**役割を分けて**以下に集中する：

- **歴史と動機** — 公式は「React を使いたい前提」で書かれている。このサイトは「なぜ React を使うのか」を納得するための文脈を提供
- **Vanilla JS との対比** — 公式は対比を扱わない。「React がなかったらどうなるか」を体験ベースで見せる
- **メンタルモデル重視** — 公式 Learn のように API をステップバイステップで教えず、**なぜそうなっているか**の説明を厚めにする（公式の手順書には各章末からリンクし重複しない）
- **内部実装の概略** — 公式は初心者向け内部解説をしない
- **案件ブリッジ** — 公式は案件に閉じた話をしない

---

## 4. 技術的な決定事項

| 項目 | 決定 |
|------|------|
| 静的サイトジェネレータ | VitePress |
| 図表 | Mermaid |
| 数式 | 不要（React の説明に数式は出ない） |
| コード例 | マークダウン codeblock + StackBlitz 埋め込み（Part 3〜4 の主要な章で） |
| パッケージマネージャ | pnpm（既に `pnpm-lock.yaml` があるため流用） |
| デプロイ | Vercel（git 連携、公開 URL） |
| 言語 | 日本語のみ（i18n なし） |
| Node.js | 22 LTS 以上を想定（Vercel のデフォルトに合わせる） |

### StackBlitz 埋め込みの方針

- すべての章で埋め込むのではなく、「実際に触って動かすと理解が深まる」章で 1〜2 個
- 具体的には: 3.2 JSX, 3.4 useState, 3.6 useEffect, 3.8 フォーム, 4.2 use API, 4.3 Suspense など
- 形式: `<iframe>` を markdown 内にインライン記述（VitePress は Vue ベースなので HTML 直埋め可能）
- ベース URL: `https://stackblitz.com/edit/vitejs-vite-react-ts?file=src/App.tsx&embed=1&view=editor` を fork ベースに使用
- 代替: `https://vite.new/react-ts` でフレッシュなテンプレートにリンク

---

## 5. サイト構造

**合計**: 8 Parts、35 章（序章含む）

```
序章 (Part 0)
 └ 0.1 このサイトの歩き方

Part 1: Reactが生まれた理由 — 背景と歴史
 ├ 1.1 Web開発の進化 — 静的HTMLからSPAまで
 ├ 1.2 DOMを直接触る世界 — jQuery時代の開発
 ├ 1.3 命令的UIの限界 — 大規模SPAで起きた問題
 ├ 1.4 Reactの登場 (2013) — Facebookの動機
 └ 1.5 エコシステムの現在地 (2026)

Part 2: Vanilla JS で書くとどうなるか
 ├ 2.1 題材設定 — ToDoリストの仕様
 ├ 2.2 Vanilla JS 実装 — 最初のバージョン
 ├ 2.3 差分更新を手で書く — DOM 同期の実装
 ├ 2.4 状態と DOM の同期バグ — 何が起きるか
 └ 2.5 Reactは何を自動化しているか

Part 3: Reactの基礎 (SPA・メンタルモデル重視)
 ├ 3.1 開発環境 — Vite + React + TypeScript
 ├ 3.2 JSX の本質 — 関数呼び出しの糖衣
 ├ 3.3 コンポーネント = 引数をとる関数
 ├ 3.4 状態 (state) — Reactに再レンダーを依頼する唯一の方法
 ├ 3.5 Props と単方向データフロー
 ├ 3.6 副作用 (useEffect) の考え方
 ├ 3.7 リストと key — なぜ必要か
 └ 3.8 フォーム — 制御コンポーネント

Part 4: 最新のReact (2026)
 ├ 4.1 React 19 概観
 ├ 4.2 use / useOptimistic / useActionState — フォームと楽観的更新
 ├ 4.3 Suspense と非同期データ
 ├ 4.4 Context — 使いどころと避けどころ
 ├ 4.5 Refs — エスケープハッチ
 └ 4.6 パフォーマンス — memo, useMemo, useCallback, React Compiler

Part 5: Server Components と Next.js
 ├ 5.1 なぜ Server Components が生まれたか
 ├ 5.2 Server vs Client Components
 ├ 5.3 Next.js App Router 入門
 └ 5.4 Server Actions とフォーム処理

Part 6: Reactの内側 (おまけ)
 ├ 6.1 Virtual DOM のアイデア
 ├ 6.2 Reconciliation と Fiber
 └ 6.3 Hook はどう動いているか

Part 7: 案件への橋渡し
 ├ 7.1 エコシステム地図
 ├ 7.2 状態管理 — Context / Zustand / Redux Toolkit
 ├ 7.3 データフェッチ — TanStack Query / SWR
 ├ 7.4 スタイリング — Tailwind / CSS Modules / styled-components
 ├ 7.5 テスト入門 — Vitest + React Testing Library
 ├ 7.6 DevTools とデバッグ
 └ 7.7 案件参加に向けたチェックリスト
```

---

## 6. ソースバインディング表

各章が参照する一次資料（primary source）。Writing agent はこれを基に `WebFetch` してから書く。

### Part 1（歴史）

| セクション | 一次資料 |
|-----------|---------|
| 1.1 Web進化史 | MDN Web Docs History (`https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Tutorials/CycleTracker/Secure_connection`), ECMA-262 仕様改訂史 |
| 1.2 jQuery時代 | jQuery 公式ドキュメント (`https://api.jquery.com/`), MDN `document.querySelector` |
| 1.3 命令的UIの限界 | Facebook Engineering Blog 2013-06-05 `https://legacy.reactjs.org/blog/2013/06/05/why-react.html`; Pete Hunt "Rethinking Best Practices" (JSConf EU 2013) |
| 1.4 React登場 | 同上; Jordan Walke JSConf US 2013 発表 |
| 1.5 現在地 (2026) | `react.dev` トップ, `nextjs.org/docs` |

### Part 2（Vanilla JS 比較）

| セクション | 一次資料 |
|-----------|---------|
| 全章 | MDN Web Docs: `Document`, `Element`, `EventTarget`, `Node` |

### Part 3（React 基礎）

| セクション | 一次資料 |
|-----------|---------|
| 3.1 セットアップ | `https://vite.dev/guide/`, `https://react.dev/learn/start-a-new-react-project`, `https://www.typescriptlang.org/docs/handbook/intro.html` |
| 3.2 JSX | `https://react.dev/learn/writing-markup-with-jsx`, `https://react.dev/reference/react/createElement` |
| 3.3 コンポーネント | `https://react.dev/learn/your-first-component`, `https://react.dev/reference/react/Component` |
| 3.4 useState | `https://react.dev/reference/react/useState`, `https://react.dev/learn/state-a-components-memory` |
| 3.5 props | `https://react.dev/learn/passing-props-to-a-component`, `https://react.dev/learn/thinking-in-react` |
| 3.6 useEffect | `https://react.dev/reference/react/useEffect`, `https://react.dev/learn/synchronizing-with-effects`, `https://react.dev/learn/you-might-not-need-an-effect` |
| 3.7 list & key | `https://react.dev/learn/rendering-lists`, `https://react.dev/reference/react/Children` |
| 3.8 フォーム | `https://react.dev/reference/react-dom/components/input`, `https://react.dev/reference/react-dom/components/form` |

### Part 4（最新 React）

| セクション | 一次資料 |
|-----------|---------|
| 4.1 React 19 概観 | `https://react.dev/blog/2024/12/05/react-19` |
| 4.2 Actions / use / useOptimistic / useActionState | `https://react.dev/reference/react/useActionState`, `https://react.dev/reference/react/useOptimistic`, `https://react.dev/reference/react/use` |
| 4.3 Suspense | `https://react.dev/reference/react/Suspense` |
| 4.4 Context | `https://react.dev/reference/react/useContext`, `https://react.dev/reference/react/createContext` |
| 4.5 Refs | `https://react.dev/reference/react/useRef`, `https://react.dev/reference/react/forwardRef`, `https://react.dev/learn/manipulating-the-dom-with-refs` |
| 4.6 パフォーマンス | `https://react.dev/reference/react/memo`, `https://react.dev/reference/react/useMemo`, `https://react.dev/reference/react/useCallback`, `https://react.dev/learn/react-compiler` |

### Part 5（RSC + Next.js）

| セクション | 一次資料 |
|-----------|---------|
| 5.1 RSC 登場背景 | `https://react.dev/reference/rsc/server-components`, `https://react.dev/blog/2024/12/05/react-19` |
| 5.2 Server vs Client | `https://react.dev/reference/rsc/server-components`, `https://react.dev/reference/rsc/use-client`, `https://react.dev/reference/rsc/use-server` |
| 5.3 Next.js App Router | `https://nextjs.org/docs`, `https://nextjs.org/docs/app/getting-started`, `https://nextjs.org/docs/app/building-your-application/routing` |
| 5.4 Server Actions | `https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations`, `https://react.dev/reference/rsc/server-functions` |

### Part 6（内側）

| セクション | 一次資料 |
|-----------|---------|
| 6.1 Virtual DOM | `https://legacy.reactjs.org/blog/2013/06/05/why-react.html`（歴史的）, `https://react.dev/learn/render-and-commit` |
| 6.2 Reconciliation & Fiber | `https://react.dev/learn/preserving-and-resetting-state`, `https://github.com/acdlite/react-fiber-architecture` (Andrew Clark, commit pin), React source `https://github.com/facebook/react/tree/main/packages/react-reconciler` |
| 6.3 Hook 実装 | `https://github.com/facebook/react/blob/main/packages/react-reconciler/src/ReactFiberHooks.js`, Dan Abramov "React as a UI Runtime" (`https://overreacted.io/react-as-a-ui-runtime/`) — 二次だが core maintainer 著、補助資料扱い |

### Part 7（案件ブリッジ）

| セクション | 一次資料 |
|-----------|---------|
| 7.1 エコシステム | `https://react.dev/learn/start-a-new-react-project` |
| 7.2 状態管理 | `https://zustand-demo.pmnd.rs/`, `https://github.com/pmndrs/zustand`, `https://redux-toolkit.js.org/`, `https://react.dev/learn/scaling-up-with-reducer-and-context` |
| 7.3 データフェッチ | `https://tanstack.com/query/latest/docs/framework/react/overview`, `https://swr.vercel.app/` |
| 7.4 スタイリング | `https://tailwindcss.com/docs/installation/using-vite`, MDN CSS Modules, `https://styled-components.com/` |
| 7.5 テスト | `https://vitest.dev/`, `https://testing-library.com/docs/react-testing-library/intro/` |
| 7.6 DevTools | `https://react.dev/learn/react-developer-tools` |
| 7.7 チェックリスト | （一次資料不要 — まとめ章） |

---

## 7. 実行フェーズの詳細プラン

### Phase 4: Bootstrap（1 エージェント、orchestrator 本人）

- 既存の `/Users/yuichkun/workspace/react-learning-guide/.vitepress/` 空ディレクトリは削除（`docs/.vitepress/` に再配置）
- `package.json` を作成（vitepress, vitepress-plugin-mermaid, mermaid を dependencies に）
- `docs/.vitepress/config.ts` を作成（Mermaid プラグイン + Vite optimizeDeps 回避策込み）
- `docs/.vitepress/theme/index.ts` を作成（デフォルトテーマ再エクスポート）
- `docs/STYLE_GUIDE.md` を配置（Japanese 版・React 用語集含む）
- `docs/index.md` を landing page として作成（Part→Chapter→リンクの一覧）
- 各 Part ディレクトリと 35 章の空 markdown ファイルを作成（frontmatter のみ）
- `.gitignore` 作成
- `vercel.json` または `vercel.ts` を作成

### Phase 5: Parallel writing（7 エージェント並列、Part 0+1, 2, 3, 4, 5, 6, 7）

| エージェント | 担当 Part | ファイル数 | 目安文字数 |
|-------------|----------|-----------|-----------|
| Writer-A | 0 + 1 | 6 | 約 12,000 字 |
| Writer-B | 2 | 5 | 約 10,000 字 |
| Writer-C | 3 | 8 | 約 18,000 字 |
| Writer-D | 4 | 6 | 約 13,000 字 |
| Writer-E | 5 | 4 | 約 9,000 字 |
| Writer-F | 6 | 3 | 約 6,000 字 |
| Writer-G | 7 | 7 | 約 14,000 字 |

全 Writer は `run_in_background: true` で同時起動。

### Phase 6: Build + dead link

- `pnpm exec vitepress build docs` を実行
- dead link を修正
- srcExclude で AUDIT_REPORT.md を除外

### Phase 7: Browser verification

- `pnpm exec vitepress dev docs` を `run_in_background: true` で起動
- Chrome DevTools MCP で console error, Mermaid SVG, StackBlitz iframe 読み込みを確認
- ランディング + 代表ページ 3〜4 枚のスクリーンショット
- 終了後バックグラウンドプロセスを停止

### Phase 8: External audit + fixes

- `codex-rescue` または `general-purpose` エージェントで audit 実施
- `docs/AUDIT_REPORT.md` を書かせる（srcExclude 済み）
- Critical/Major 項目を fix agent で修正（最大 2 round）

### Phase 9: Deployment

- `vercel.ts` を作成
- ユーザーに Vercel ダッシュボードで git 連携する手順を案内（Vercel CLI は未インストール）

---

## 8. 検証計画

- **Phase 6（build）**: dead link ゼロ、TypeScript エラーゼロで合格
- **Phase 7（browser）**:
  - ランディングで console error ゼロ
  - Mermaid SVG が 1 つ以上描画
  - 代表ページ（Part 3, 4, 5, 6 から 1 つずつ）で同様にチェック
  - StackBlitz iframe が 1 つ以上読み込まれる
- **Phase 8（audit）**:
  - Critical 0, Major 5 以下が目標
  - `NOTE: unverified` マーカーは 10 以下を目標（多すぎれば Part 2 研究に戻る）

---

## 9. リスクと軽減

| リスク | 軽減策 |
|-------|-------|
| React 19 が速く動き、2026-04 時点の情報が古くなる | 出典 URL を明記し、読者が最新を確認できるよう誘導 |
| StackBlitz 埋め込みが CSP や iframe 制限で動かない | フォールバックとして外部リンクも併記 |
| 35 章は初心者には多すぎる可能性 | Part 0 に読み方を明記。Part 4 以降は参照的に使って良いことを明記 |
| 内部実装 (Part 6) の深入りで読者を失う | 「おまけ」であることを強調、概念レベルに抑える |
| 公式ドキュメントと内容が重複する | STYLE_GUIDE で「公式の API リファレンスにリンク、手順書化しない」を明文化 |
