---
title: "7.1 エコシステム地図"
---

# 7.1 エコシステム地図

React は、実は **小さなライブラリ** です。コンポーネントをレンダーし、状態を管理し、DOM を同期する — 担当しているのはそれだけです。案件で React を使うとき、周辺のツール選びは開発者に委ねられています。どのビルドツールを使うか、どうルーティングするか、サーバー状態をどう扱うか、どうスタイルを当てるか、どうテストするか。これらはすべて **React 本体の外側にある選択** です。

この章では、2026 年時点で受託案件に入ったときに出会う典型的な選択肢を地図にしていきます。細部は後続章や各ライブラリの公式ドキュメントにお任せして、ここでは「どのカテゴリに何があって、どんな判断軸があるか」を掴むのがゴールです。

### 図 7.1.1 React 本体の範囲と、その外側

<svg viewBox="0 0 720 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="React 本体が担当する領域は小さく、その外側にビルド・ルーティング・状態管理・データフェッチ・スタイル・テストが広がっている図" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <rect x="20" y="20" width="680" height="240" fill="none" stroke="currentColor" opacity="0.35" stroke-dasharray="6 4" rx="10" />
  <text x="40" y="40" font-size="12" fill="currentColor" opacity="0.75">案件全体のスタック</text>

  <circle cx="360" cy="140" r="70" fill="#888" opacity="0.14" stroke="currentColor" />
  <text x="360" y="135" text-anchor="middle" font-size="16" font-weight="bold" fill="currentColor">React</text>
  <text x="360" y="155" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">コンポーネント / フック / レンダー</text>

  <rect x="60" y="60" width="140" height="40" fill="none" stroke="currentColor" opacity="0.6" rx="6" />
  <text x="130" y="85" text-anchor="middle" font-size="12" fill="currentColor">ビルド (Vite / Next.js)</text>

  <rect x="520" y="60" width="150" height="40" fill="none" stroke="currentColor" opacity="0.6" rx="6" />
  <text x="595" y="85" text-anchor="middle" font-size="12" fill="currentColor">ルーティング</text>

  <rect x="40" y="130" width="150" height="40" fill="none" stroke="currentColor" opacity="0.6" rx="6" />
  <text x="115" y="155" text-anchor="middle" font-size="12" fill="currentColor">クライアント状態</text>

  <rect x="530" y="130" width="150" height="40" fill="none" stroke="currentColor" opacity="0.6" rx="6" />
  <text x="605" y="155" text-anchor="middle" font-size="12" fill="currentColor">サーバー状態</text>

  <rect x="60" y="200" width="140" height="40" fill="none" stroke="currentColor" opacity="0.6" rx="6" />
  <text x="130" y="225" text-anchor="middle" font-size="12" fill="currentColor">スタイリング</text>

  <rect x="520" y="200" width="150" height="40" fill="none" stroke="currentColor" opacity="0.6" rx="6" />
  <text x="595" y="225" text-anchor="middle" font-size="12" fill="currentColor">テスト / Lint</text>

  <line x1="200" y1="80" x2="295" y2="115" stroke="currentColor" opacity="0.35" />
  <line x1="520" y1="80" x2="425" y2="115" stroke="currentColor" opacity="0.35" />
  <line x1="190" y1="150" x2="290" y2="142" stroke="currentColor" opacity="0.35" />
  <line x1="530" y1="150" x2="430" y2="142" stroke="currentColor" opacity="0.35" />
  <line x1="200" y1="210" x2="295" y2="175" stroke="currentColor" opacity="0.35" />
  <line x1="520" y1="210" x2="425" y2="175" stroke="currentColor" opacity="0.35" />
</svg>

中心の円が React 本体です。それ以外の箱は、案件ごとに「どれを選ぶか」を決める必要がある領域です。

## 案件構成の俯瞰

下の表は、React を使う案件で分業されている 7 つのカテゴリと、代表的な選択肢です。「よく同居する組み合わせ」も添えてあります。

| カテゴリ | 代表的な選択肢 | よく同居する組み合わせの例 |
|---|---|---|
| ベース | React + Vite / Next.js / React Router (v7) | Next.js + Tailwind + TanStack Query |
| ルーティング | Next.js App Router / React Router | SPA では React Router、フルスタックでは App Router |
| 状態管理 (クライアント) | Context + useReducer / Zustand / Redux Toolkit / Jotai | 中規模は Zustand、大規模は Redux Toolkit |
| データフェッチ (サーバー状態) | TanStack Query / SWR / RTK Query / Next.js の `fetch` | SPA は TanStack Query、Next.js は `fetch` + Server Components |
| スタイリング | Tailwind CSS / CSS Modules / styled-components / Emotion | Tailwind がデザインシステムと相性が良い場合に多い |
| テスト | Vitest + React Testing Library / Jest + React Testing Library | Vite ベースなら Vitest、既存 Jest 資産があれば Jest |
| Lint / Format | ESLint + Prettier / Biome / oxlint | 案件の歴史で分かれる |

各行の「選択肢」はすべてを網羅しているわけではなく、現場で頻繁に見るものに絞っています。

## 公式が案内する「新規プロジェクトの始め方」

React 公式 (`react.dev/learn/start-a-new-react-project`) は、新しい React アプリを作る際の起点として **フルスタックフレームワーク** を推奨しています。代表的な 3 つの選択肢が挙げられています。

1. **Next.js (App Router)** — Vercel が保守しています。Server Components や Suspense を含むアーキテクチャに対応。
2. **React Router (v7)** — Shopify が保守しています。React Router をフレームワーク化したもので、Vite と組み合わせてフルスタック React フレームワークとして動きます。
3. **Expo** — ネイティブ (iOS / Android) と Web をまたぐアプリ向け。React Native ベース。

「フレームワークを使わず自分でスタックを組みたい」場合は、Vite / Parcel / RSbuild のようなビルドツールからスクラッチで構築することもできる、と公式に明記されています。受託案件でよく見るのは「Next.js」か「Vite + React + React Router」のいずれかです。

### Vite の位置づけ

Vite (`vite.dev/guide/`) はフランス語で「素早い」を意味するビルドツールです。ネイティブ ES モジュールを活用した開発サーバー（HMR が高速です）と、本番向けのバンドルを両方提供します。`create vite` で React・Vue・Svelte など複数フレームワークのテンプレートを雛形として用意できます。

- 開発時: ネイティブ ESM でファイルを配信するため、初回起動が速いです。
- ビルド時: 本番用には Rolldown を使ってバンドルします（2026 年時点の公式 Guide に記載）。
- 役割分担: ルーティング・データフェッチ・SSR は Vite 単体では担いません。必要なら React Router (v7) や Next.js のようなフレームワーク層と組みます。

### Next.js の位置づけ

Next.js (`nextjs.org/docs`) は「React フレームワーク」と自称しており、React 単体ではカバーしない領域（ルーティング、ビルド、SSR、データフェッチの統合）をまとめて提供します。2026 年時点で 2 つのルーターが併存しています。

- **App Router** — Server Components を前提にした構成です。新規案件ではこちらが推奨されます。
- **Pages Router** — 従来型のルーター。既存案件の保守で出会うことが多いです。

Part 5 ([5.3 Next.js App Router 入門](../05-rsc-nextjs/03-nextjs-app-router)) で扱った App Router が、受託案件で最もよく見る構成です。

## エコシステム全体像

### 図 7.1.2 React 案件の構成要素

```mermaid
flowchart TB
  React["React<br/>(コンポーネント / フック / レンダー)"]

  subgraph base["ベース層"]
    Vite
    NextJS["Next.js"]
    RR["React Router v7"]
  end

  subgraph client["クライアント状態"]
    Ctx["Context + useReducer"]
    Zustand
    RTK["Redux Toolkit"]
  end

  subgraph server["サーバー状態"]
    TQ["TanStack Query"]
    SWR
    RTKQ["RTK Query"]
    Fetch["Next.js fetch + cache"]
  end

  subgraph styling["スタイル"]
    Tailwind
    CSSMod["CSS Modules"]
    SC["styled-components"]
  end

  subgraph testing["テスト"]
    Vitest
    RTL["React Testing Library"]
  end

  React --> base
  React --> client
  React --> server
  React --> styling
  React --> testing
```

この図は「React が中心にあり、その周囲にカテゴリごとの選択肢が広がっている」ことを示しています。案件に参加したら、まず `package.json` を開いて、どのカテゴリから何が選ばれているかを確認します。選定に理由のない選択はまずありません。既存コードの選択をまず尊重しつつ、必要なら後述の判断軸で新しい選択を提案していきます。

## カテゴリごとの「いつ使うか」の要約

各カテゴリの詳細は後続章で扱います。ここでは一行サマリを置いておきます。

- **状態管理** → [7.2 状態管理](./02-state-management): 小中規模なら Context + useReducer、複数画面で共有する中規模以上は Zustand、大規模で DevTools のタイムトラベルが欲しければ Redux Toolkit。
- **データフェッチ** → [7.3 データフェッチ](./03-data-fetching): サーバー状態とクライアント状態は別問題。サーバー状態には TanStack Query か SWR を置きます。Next.js App Router なら Server Components 側の `fetch` で代替することもできます。
- **スタイリング** → [7.4 スタイリング](./04-styling): デザインシステムの有無・既存コード・RSC の制約・チームの好みで決まります。「正解」はありません。
- **テスト** → [7.5 テスト入門](./05-testing): Vitest + React Testing Library がユーザー視点のテストを書くうえで軽量な標準構成です。
- **DevTools** → [7.6 DevTools とデバッグ](./06-devtools): React DevTools の Components / Profiler タブと、Chrome DevTools の Network / Performance を併用します。

## 案件で決まりやすい選択と、開発者が提案できる選択

案件に参加した時点で、もう決まっていることが多いもの:

- ベース (Next.js か Vite + React Router か)
- スタイリング (Tailwind か CSS Modules か)
- Lint / Format の設定

新しく入る開発者が提案できる余地があるもの:

- サーバー状態のライブラリ (TanStack Query / SWR の追加)
- テストの追加 (Vitest セットアップ)
- DevTools の使い方の共有

### 図 7.1.3 案件参加時のスタンス

<svg viewBox="0 0 720 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="既存選択は尊重し、追加で入れやすい領域から貢献するという案件参加時のスタンスを示す図" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <rect x="30" y="30" width="300" height="170" fill="none" stroke="currentColor" opacity="0.55" rx="8" />
  <text x="180" y="54" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">既存の選択（尊重する）</text>

  <rect x="50" y="72" width="260" height="28" fill="#888" opacity="0.12" stroke="currentColor" rx="4" />
  <text x="180" y="91" text-anchor="middle" font-size="12" fill="currentColor">ベース: Next.js or Vite</text>

  <rect x="50" y="108" width="260" height="28" fill="#888" opacity="0.12" stroke="currentColor" rx="4" />
  <text x="180" y="127" text-anchor="middle" font-size="12" fill="currentColor">スタイリング: Tailwind or CSS Modules</text>

  <rect x="50" y="144" width="260" height="28" fill="#888" opacity="0.12" stroke="currentColor" rx="4" />
  <text x="180" y="163" text-anchor="middle" font-size="12" fill="currentColor">Lint / Format 設定</text>

  <text x="180" y="192" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">勝手に置き換えない</text>

  <rect x="390" y="30" width="300" height="170" fill="none" stroke="currentColor" opacity="0.55" rx="8" />
  <text x="540" y="54" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">追加で提案しやすい領域</text>

  <rect x="410" y="72" width="260" height="28" fill="#27ae60" opacity="0.14" stroke="currentColor" rx="4" />
  <text x="540" y="91" text-anchor="middle" font-size="12" fill="currentColor">TanStack Query / SWR の導入</text>

  <rect x="410" y="108" width="260" height="28" fill="#27ae60" opacity="0.14" stroke="currentColor" rx="4" />
  <text x="540" y="127" text-anchor="middle" font-size="12" fill="currentColor">Vitest のセットアップ</text>

  <rect x="410" y="144" width="260" height="28" fill="#27ae60" opacity="0.14" stroke="currentColor" rx="4" />
  <text x="540" y="163" text-anchor="middle" font-size="12" fill="currentColor">DevTools の使い方共有</text>

  <text x="540" y="192" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">摩擦が少なく定着しやすい</text>
</svg>

既存案件に入るときは、まず既存選択の **理由を読み取る** ところから始めます。勝手に置き換える提案は嫌われますし、そもそも自分が知らない制約がある可能性があります。一方で、テストや DevTools の使い方のようにプラスで入れやすい領域から貢献を始めると、摩擦が少なく定着しやすいのでおすすめです。

## 参照ソース

- [Start a New React Project — react.dev](https://react.dev/learn/start-a-new-react-project)
- [Vite Guide](https://vite.dev/guide/)
- [Next.js Documentation](https://nextjs.org/docs)
- 本サイト Part 5: [5.3 Next.js App Router 入門](../05-rsc-nextjs/03-nextjs-app-router)
