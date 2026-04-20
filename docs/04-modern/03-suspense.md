---
title: "4.3 Suspense と非同期データ"
---

<script setup>
import SuspenseBoundaryDemo from '../.vitepress/theme/components/p4/SuspenseBoundaryDemo.vue'
</script>

# 4.3 Suspense と非同期データ

非同期データをコンポーネントの中で扱うとき、Part 3.6 までは `useEffect` で `fetch` して、`useState` にデータとローディングフラグを持たせる書き方をしてきました。React には、この「ローディング中かどうか」を **境界で** 管理する仕組みがあります。それが `<Suspense>` です。最初は発想の転換が必要なところなので、順を追って見ていきましょう。

## Suspense のメンタルモデル

一言で言うと、**`<Suspense>` は「この中のどこかの子がデータ待ちで止まっているなら、全体の代わりに fallback を表示する」境界** です。

```tsx
import { Suspense } from "react";

<Suspense fallback={<p>読み込み中...</p>}>
  <ChildThatMightSuspend />
</Suspense>
```

ここで大事な発想の転換があります。

- `useEffect` 方式では、**データを必要とするコンポーネント自身** が「ローディング中かどうか」を判定して、早期 return でスピナーを出す書き方になります。
- Suspense 方式では、**データを必要とするコンポーネントは「データが揃っている前提」で書く** だけでよくて、ローディング表示は **外側の境界** が引き受けてくれます。

これによって、データを使う側のコードが条件分岐だらけにならずに済みます。

### 図 4.3.1 Suspense が引き受ける「境界」の考え方

<svg viewBox="0 0 720 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="各コンポーネント内で isLoading 判定する書き方と、外側の境界が fallback を表示する書き方の対比" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <!-- 左: useEffect 方式 -->
  <text x="175" y="24" text-anchor="middle" font-size="14" font-weight="bold" fill="currentColor">useEffect 方式</text>
  <rect x="20" y="40" width="310" height="220" fill="none" stroke="currentColor" opacity="0.55" rx="8" />

  <rect x="40" y="64" width="270" height="180" fill="none" stroke="currentColor" opacity="0.4" rx="6" />
  <text x="175" y="84" text-anchor="middle" font-size="12" font-weight="bold" fill="currentColor">&lt;Page /&gt;</text>
  <text x="175" y="104" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.8">if (isLoading) return &lt;Spinner/&gt;</text>

  <rect x="60" y="120" width="230" height="110" fill="none" stroke="currentColor" opacity="0.4" rx="6" />
  <text x="175" y="140" text-anchor="middle" font-size="12" font-weight="bold" fill="currentColor">&lt;Posts /&gt;</text>
  <text x="175" y="160" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.8">if (isLoading) return &lt;Spinner/&gt;</text>

  <rect x="80" y="178" width="190" height="48" fill="none" stroke="currentColor" opacity="0.4" rx="6" />
  <text x="175" y="197" text-anchor="middle" font-size="12" font-weight="bold" fill="currentColor">&lt;Post /&gt;</text>
  <text x="175" y="216" text-anchor="middle" font-size="11" fill="#c0392b">if (isLoading) ...</text>

  <!-- 区切り -->
  <line x1="360" y1="30" x2="360" y2="270" stroke="currentColor" opacity="0.15" stroke-dasharray="4 4" />

  <!-- 右: Suspense 方式 -->
  <text x="555" y="24" text-anchor="middle" font-size="14" font-weight="bold" fill="currentColor">Suspense 方式</text>
  <rect x="400" y="40" width="310" height="220" fill="none" stroke="currentColor" opacity="0.55" rx="8" />

  <rect x="420" y="64" width="270" height="180" fill="none" stroke="#3498db" opacity="0.8" stroke-dasharray="6 4" rx="6" />
  <text x="555" y="84" text-anchor="middle" font-size="12" font-weight="bold" fill="#3498db">&lt;Suspense fallback=Loading&gt;</text>

  <rect x="440" y="104" width="230" height="120" fill="none" stroke="currentColor" opacity="0.4" rx="6" />
  <text x="555" y="124" text-anchor="middle" font-size="12" font-weight="bold" fill="currentColor">&lt;Page /&gt;</text>
  <text x="555" y="144" text-anchor="middle" font-size="11" fill="#27ae60">データが来ている前提でよい</text>

  <rect x="460" y="162" width="190" height="52" fill="none" stroke="currentColor" opacity="0.4" rx="6" />
  <text x="555" y="182" text-anchor="middle" font-size="12" font-weight="bold" fill="currentColor">&lt;Posts /&gt;&lt;Post /&gt;</text>
  <text x="555" y="200" text-anchor="middle" font-size="11" fill="#27ae60">条件分岐が不要</text>
</svg>

## どうやって「止まる」のか

コンポーネントが「データ待ち」であることを React に伝える方法は、2026 年時点では次の 2 つに集約されます。

1. **`use(promise)` を呼んで、その Promise がまだ resolve していない場合**（React 19 で公式に入った方法、[4.2](./02-actions-use) 参照）
2. **`React.lazy` で読み込まれたコンポーネントのバンドルがまだ読み込めていない場合**

これ以外にも、フレームワーク（Next.js、Relay など）が Suspense 対応の独自データソースを提供していれば、それ経由でも suspend します。Suspense をトリガーする「Suspense-enabled data source」は、React 公式ドキュメントで **`use` / `lazy` / フレームワーク提供のデータ取得 API に限られる** と明示されています（アプリケーション側で直接実装することは想定されていません）。

一方、`useEffect` の中で `fetch` してデータを `useState` に入れる方式は **Suspense をトリガーしません**。Suspense の恩恵を受けたいときは、`use(promise)` かフレームワーク側のデータ取得関数を使うのが前提になります。

## 基本形: `use(promise)` + Suspense

```tsx
// react.dev/reference/react/Suspense の例を翻案
import { Suspense, use } from "react";

function Albums({ promise }: { promise: Promise<{ id: string; title: string }[]> }) {
  const albums = use(promise); // ← ここで suspend する可能性
  return (
    <ul>
      {albums.map((a) => (
        <li key={a.id}>{a.title}</li>
      ))}
    </ul>
  );
}

export function ArtistPage({ albumsPromise }: { albumsPromise: Promise<{ id: string; title: string }[]> }) {
  return (
    <Suspense fallback={<p>アルバムを読み込み中...</p>}>
      <Albums promise={albumsPromise} />
    </Suspense>
  );
}
```

この `albumsPromise` は Server Component で作って props として渡すのが、公式が勧めるパターンです（[Part 5](../05-rsc-nextjs/01-why-rsc) で詳しく扱います）。

## `React.lazy` でコード分割

コンポーネントをバンドルから切り離して、**必要になった時点で動的に `import`** する仕組みが `React.lazy` です。

```tsx
// react.dev/reference/react/lazy より翻案
import { lazy, Suspense, useState } from "react";

const MarkdownPreview = lazy(() => import("./MarkdownPreview"));

export function Editor() {
  const [preview, setPreview] = useState(false);
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={preview}
          onChange={(e) => setPreview(e.target.checked)}
        />
        プレビューを表示
      </label>
      {preview && (
        <Suspense fallback={<p>プレビューを読み込み中...</p>}>
          <MarkdownPreview />
        </Suspense>
      )}
    </>
  );
}
```

`lazy` は 1 回しか `load` 関数を呼ばず、結果をキャッシュしてくれます。宣言は **必ずモジュールのトップレベル** で行ってください（コンポーネントの中で `lazy(...)` すると毎回別物になり、毎回読み込み直しになってしまいます）。

## Error Boundary とセットで覚える

Suspense は「データ待ち」だけを扱います。Promise が **reject したとき（エラーのとき）** は、最も近い **Error Boundary** の fallback に切り替わります。つまり、非同期データを扱うコンポーネントは Suspense と Error Boundary の **両方** で包むのが定石です。

React には組み込みの `<ErrorBoundary>` コンポーネントは提供されていません。公式は「クラスコンポーネントに `componentDidCatch` / `getDerivedStateFromError` を実装する」方法を案内していて、実務では薄いラッパーである [`react-error-boundary`](https://github.com/bvaughn/react-error-boundary) パッケージを使うのが一般的です。下のコードは `react-error-boundary` を使う前提で書いています。

```tsx
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary"; // 組み込みではないので別途インストールが必要

<ErrorBoundary fallback={<p>エラーが発生しました</p>}>
  <Suspense fallback={<p>読み込み中...</p>}>
    <Albums promise={promise} />
  </Suspense>
</ErrorBoundary>;
```

### 図 4.3.2 Suspense と Error Boundary の役割分担

```mermaid
flowchart TD
  subgraph EB["&lt;ErrorBoundary fallback=ErrorUI&gt;"]
    subgraph S["&lt;Suspense fallback=Loading&gt;"]
      C["use(promise) を呼ぶ子"]
    end
  end
  C -->|Promise pending| S
  S -->|fallback 表示| Loading[Loading UI]
  C -->|Promise reject| EB
  EB -->|fallback 表示| Err[Error UI]
  C -->|Promise resolve| Content[通常の UI]
```

## ネストと段階的なローディング

Suspense は入れ子にできます。外側で粗く、内側で細かく fallback を設定することで、**読み込み完了したところから順に表示** できるようになります。

```tsx
<Suspense fallback={<p>ページ全体を読み込み中...</p>}>
  <Profile />
  <Suspense fallback={<p>投稿一覧を読み込み中...</p>}>
    <Posts />
  </Suspense>
</Suspense>
```

Profile が先に resolve すれば、Posts がまだでも Profile は見えます。Posts が resolve したら Posts も見えます。

### 触って確かめる — 境界とエラーの振り分け

下のデモは、「両方読み込み」と「Posts を失敗させる」のボタンで、Suspense と Error Boundary の役割分担を観察できる模型です。Profile は 900ms、Posts は 1800ms の疑似遅延があり、Posts を失敗させると外側の Error Boundary 相当の領域に切り替わります。

<SuspenseBoundaryDemo />

## すでに表示されている UI を消さずに更新する

ページ遷移やタブ切り替えで、Suspense の fallback が毎回現れると目障りに感じられます。この場合は `startTransition` / `useTransition` でラップすることで、**すでに見えているコンテンツは残したまま、裏で新しいコンテンツを準備** できます。

```tsx
import { useState, useTransition } from "react";

const [isPending, startTransition] = useTransition();
const [tab, setTab] = useState("home");

function select(next: string) {
  startTransition(() => {
    setTab(next);
  });
}
```

Transition の中で起きた更新は、Suspense 境界がすでにコンテンツを表示している場合、**既存の UI を表示したまま** 新しい UI を裏で準備してくれます（`isPending` で間を埋める表示が可能です）。

## クライアント側での主な使いどころ

- `React.lazy` + `<Suspense>` によるルート単位のコード分割
- フレームワーク（Next.js App Router など）が提供する、Suspense 対応のデータ取得関数
- `use(clientSidePromise)` をクライアント側で使うケース（ただし、毎レンダーで新しい Promise を作らないよう注意。通常は Server Component で Promise を作ってクライアントに props として渡します）

## Suspense がカバーしないもの

公式ドキュメント「Caveats」で明記されている点を押さえておきましょう。

- `useEffect` の中で `fetch` した結果は Suspense で検出されません。
- イベントハンドラの中で発生させた非同期処理も検出されません。
- **Suspense 対応のデータソース**（`use(promise)`、`lazy`、フレームワーク提供）からのみトリガーされます。

## 動かして確かめる

`React.lazy` + `<Suspense>` の最小例を StackBlitz で試せます。

<iframe
  class="stackblitz-embed"
  src="https://stackblitz.com/edit/vitejs-vite-react-ts?file=src/App.tsx&embed=1&view=editor&hideNavigation=1"
  title="StackBlitz: React.lazy と Suspense"
  allow="cross-origin-isolated"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
></iframe>

[StackBlitz で開く](https://stackblitz.com/edit/vitejs-vite-react-ts?file=src/App.tsx)

`src/App.tsx` に上記 `Editor` / `MarkdownPreview` 相当のコードを書き、チェックボックスを切り替えた瞬間に fallback が見えることを確認してください。

## 参照ソース

- [&lt;Suspense&gt;](https://react.dev/reference/react/Suspense)
- [lazy](https://react.dev/reference/react/lazy)
- [use](https://react.dev/reference/react/use)
- [React v19 (公式ブログ)](https://react.dev/blog/2024/12/05/react-19)
