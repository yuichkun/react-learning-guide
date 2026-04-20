---
title: "4.1 React 19 概観"
---

# 4.1 React 19 概観

React 19 は **2024 年 12 月 5 日** に公式リリースされました（`https://react.dev/blog/2024/12/05/react-19`）。長い RC 期間を経て安定版になった背景には、Server Components を含む大きなアーキテクチャ変更があります。この章では、追加された主要 API を一覧で把握して、次章以降の「どこで深掘りするか」を案内します。最初は固有名詞の多さに圧倒されるかもしれませんが、ここでは地図を広げるだけのつもりで読んでください。

## 追加された主要機能の一覧

公式ブログで発表された機能を、分類して並べてみます。API 名は公式表記のまま書き写しています。

### コンポーネントの新しい書き口

| 機能 | 概要 | 掘り下げ |
|------|------|---------|
| Actions（関数を `action` に渡すフォーム） | `<form action={fn}>` で async 関数を渡すと、pending / エラー / reset を React が面倒を見てくれる | [4.2](./02-actions-use) |
| `useActionState(action, initialState)` | Actions を楽に扱うためのフック。`[state, dispatch, isPending]` を返す | [4.2](./02-actions-use) |
| `useFormStatus()` | `<form>` の中に置いた子コンポーネントから、親フォームの送信状況（`pending` / `data` / `method` / `action`）を読む | [4.2](./02-actions-use) |
| `useOptimistic(value, reducer?)` | 楽観的 UI のためのフック。送信中は暫定値を表示し、失敗したら自動で巻き戻る | [4.2](./02-actions-use) |
| `use(resource)` | Promise または Context から値を取り出す API。条件分岐やループの中でも呼べる（他のフックと違う点） | [4.2](./02-actions-use) / [4.3](./03-suspense) |

### サーバー統合

| 機能 | 概要 | 掘り下げ |
|------|------|---------|
| Server Components | サーバー側（ビルド時 or リクエスト時）でレンダーされる、新しい種類のコンポーネント | [Part 5](../05-rsc-nextjs/) |
| Server Functions（`"use server"`） | Client Component から、サーバーで実行される関数を呼び出す仕組み | [Part 5](../05-rsc-nextjs/) |

### DOM 関連の改善

| 機能 | 概要 | 掘り下げ |
|------|------|---------|
| ref as a prop | 関数コンポーネントで `ref` を普通の prop として受け取れる（`forwardRef` が不要） | [4.5](./05-refs) |
| ref コールバックの cleanup | `ref={(node) => { ...; return () => {...}; }}` のように後始末関数を返せる | [4.5](./05-refs) |
| Document Metadata | `<title>` `<meta>` `<link>` をコンポーネントの中に書くと、React が自動で `<head>` に持ち上げる | 本章のみ |
| Stylesheet の `precedence` | `<link rel="stylesheet" href="..." precedence="high" />` で読み込み順を管理 | 本章のみ |
| Async Script のサポート | `<script async>` をどこに書いても React が重複を排除 | 本章のみ |
| Resource Preloading API | `react-dom` から `prefetchDNS` / `preconnect` / `preload` / `preinit` が提供される | 本章のみ |

### Context と小さな改善

| 機能 | 概要 | 掘り下げ |
|------|------|---------|
| `<Context>` を Provider として使える | `<MyContext.Provider>` と書かず、`<MyContext value={...}>` で済む | [4.4](./04-context) |
| `useDeferredValue(value, initialValue)` | 第 2 引数で初回レンダー時の値を指定できる | [4.6](./06-performance) |

### エラー報告の改善

`createRoot` / `hydrateRoot` に `onCaughtError` / `onUncaughtError` / `onRecoverableError` のオプションが追加され、重複したコンソールエラーが解消されました（公式ブログ「Better Error Reporting」節）。

## 非推奨・削除された機能

React 19 アップグレードガイド（`https://react.dev/blog/2024/04/25/react-19-upgrade-guide`）に整理されています。学習時にハマりやすいものを抜粋しておきます。

- **`forwardRef`**: 将来的に非推奨。関数コンポーネントで `ref` を prop として直接受け取るスタイルへ移行します。
- **`useFormState`** → **`useActionState`** にリネーム（`react` パッケージからインポート）。用途が form に限らないため名前が調整されました。
- **`<Context.Provider>`**: 将来的に非推奨。`<Context value={...}>` を使います。
- **`propTypes` / `defaultProps`**: 関数コンポーネントから削除されました。型チェックは TypeScript、既定値は分割代入のデフォルト値で代替します。
- **Legacy Context（`contextTypes` / `getChildContext`）**: 削除。`createContext` を使います。
- **String Ref（`ref="input"`）**: 削除。コールバック ref か `useRef` を使います。
- **`ReactDOM.render` / `ReactDOM.hydrate`**: 削除。`createRoot` / `hydrateRoot` を使います（React 18 から推奨だったものが必須になりました）。
- **`findDOMNode`**: 削除。ref を使います。

TypeScript 側の変更でハマりやすいのが、**`useRef(initialValue)` の引数が必須** になった点です。`useRef()` のように呼ぶとコンパイルエラーになります。

```ts
// 引数省略では通らなくなった
const ref = useRef();

// 引数必須の型定義
const ref = useRef<HTMLInputElement>(null);
```

公式ガイドでは `npx codemod@latest react/19/migration-recipe` と `npx types-react-codemod@latest preset-19 ./path-to-app` の 2 つを実行すると、大半が自動移行できると説明されています。

## React Compiler

詳しくは [4.6](./06-performance) で扱うので、ここでは位置づけだけ紹介します。React Compiler は Babel プラグイン（`babel-plugin-react-compiler`）として提供され、**コンポーネントを自動でメモ化** してくれます。`useMemo` / `useCallback` / `memo` を手書きで散らす運用から抜け出すのが狙いです。React 17 / 18 / 19 で動作しますが、React 19 との組み合わせが最も素直です。

## なぜ React 19 で Actions / use が入ったか

表の中で一番理解に時間がかかるのは Actions と `use` です。一言でまとめると、**「async な UI を書くための標準ツールが揃った」** のが React 19 だと捉えてもらえるとよさそうです。フォームを送信したら「pending を表示」「エラーを表示」「成功したらリセット」「楽観的に UI を更新」—— どのアプリでも書くことになる定型処理を、React 自体が引き受けてくれるようになりました。これによって、状態管理ライブラリやフォームライブラリに頼らず、最小限のコード量で async UI を組めます。

### 図 4.1.1 React 19 で async UI を組む道具の関係

```mermaid
flowchart TD
  Form["&lt;form action={fn}&gt;"] -->|submit| Action["async な action 関数"]
  Action -->|ラップして使うと便利| useActionState["useActionState<br/>[state, dispatch, isPending]"]
  Action -->|送信中の状態を子が読む| useFormStatus["useFormStatus()<br/>{pending, data, ...}"]
  Action -->|楽観的に暫定値を出す| useOptimistic["useOptimistic(value)"]
  Action -->|Promise を読む| useAPI["use(promise)"]
  useAPI -->|suspend する| Suspense["&lt;Suspense fallback=..&gt;"]
```

この図が、4.2 と 4.3 を読み終えたときに頭の中で自然に描けるようになっていれば十分です。急がなくて大丈夫です。

## アップグレード観点の注意（概要）

受託案件では、既存の React 17 / 18 プロジェクトをアップグレードする場面が多いはずです。深入りは公式ガイドに任せますが、最低限押さえておきたい順番は次の通りです。

1. まず React 18 の最新（18.3 系）に揃える。ここで非推奨 API の警告がコンソールに出始めます。
2. 警告を全部つぶす（`Legacy Context` / `String Ref` / `propTypes` / `defaultProps` など）。
3. `codemod` でコード自動修正をかける。
4. TypeScript の型パッケージ（`@types/react`）を更新し、`useRef` の引数必須化など型エラーを修正する。
5. `react` / `react-dom` を 19 にバンプする。

### 図 4.1.2 アップグレードの段階

<svg viewBox="0 0 720 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="React 18 最新化から警告つぶし、codemod、型更新、19 バンプまでの 5 段階" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <defs>
    <marker id="arrow-up" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" opacity="0.5" />
    </marker>
  </defs>

  <!-- 5 ステップの四角 -->
  <g font-size="12" fill="currentColor" text-anchor="middle">
    <rect x="10" y="52" width="125" height="56" rx="8" fill="none" stroke="currentColor" opacity="0.7" />
    <text x="72" y="74" font-weight="bold">1. 18 最新</text>
    <text x="72" y="94" font-size="11" opacity="0.75">18.3 系に揃える</text>

    <rect x="155" y="52" width="125" height="56" rx="8" fill="none" stroke="currentColor" opacity="0.7" />
    <text x="217" y="74" font-weight="bold">2. 警告つぶし</text>
    <text x="217" y="94" font-size="11" opacity="0.75">コンソール警告 0</text>

    <rect x="300" y="52" width="125" height="56" rx="8" fill="none" stroke="currentColor" opacity="0.7" />
    <text x="362" y="74" font-weight="bold">3. codemod</text>
    <text x="362" y="94" font-size="11" opacity="0.75">自動修正</text>

    <rect x="445" y="52" width="125" height="56" rx="8" fill="none" stroke="currentColor" opacity="0.7" />
    <text x="507" y="74" font-weight="bold">4. 型更新</text>
    <text x="507" y="94" font-size="11" opacity="0.75">@types/react</text>

    <rect x="590" y="52" width="125" height="56" rx="8" fill="none" stroke="currentColor" opacity="0.7" />
    <text x="652" y="74" font-weight="bold">5. 19 バンプ</text>
    <text x="652" y="94" font-size="11" opacity="0.75">react / react-dom</text>
  </g>

  <!-- 矢印 -->
  <line x1="135" y1="80" x2="152" y2="80" stroke="currentColor" opacity="0.5" marker-end="url(#arrow-up)" />
  <line x1="280" y1="80" x2="297" y2="80" stroke="currentColor" opacity="0.5" marker-end="url(#arrow-up)" />
  <line x1="425" y1="80" x2="442" y2="80" stroke="currentColor" opacity="0.5" marker-end="url(#arrow-up)" />
  <line x1="570" y1="80" x2="587" y2="80" stroke="currentColor" opacity="0.5" marker-end="url(#arrow-up)" />

  <text x="362" y="140" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.65">
    いきなり 19 に上げず、18 最新化 → 警告つぶしを挟むのが安全
  </text>
</svg>

## 参照ソース

- [React v19 (公式ブログ)](https://react.dev/blog/2024/12/05/react-19)
- [React 19 Upgrade Guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- [React Compiler — Installation](https://react.dev/learn/react-compiler/installation)
- [useActionState](https://react.dev/reference/react/useActionState)
- [useFormStatus](https://react.dev/reference/react-dom/hooks/useFormStatus)
- [useOptimistic](https://react.dev/reference/react/useOptimistic)
- [use](https://react.dev/reference/react/use)
- [Server Components (Reference)](https://react.dev/reference/rsc/server-components)
