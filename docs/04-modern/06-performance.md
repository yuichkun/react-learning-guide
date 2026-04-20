---
title: "4.6 パフォーマンス — memo, useMemo, useCallback, React Compiler"
---

<script setup>
import MemoRenderCountDemo from '../.vitepress/theme/components/p4/MemoRenderCountDemo.vue'
</script>

# 4.6 パフォーマンス — memo, useMemo, useCallback, React Compiler

React の UI は「props / state が変わったコンポーネントが再レンダーされる」のが基本です。ほとんどのアプリではこれで十分速くて、パフォーマンスチューニングのことを考える必要はありません。ただ、規模が大きくなると「毎入力で巨大なリストが再レンダーされて入力がカクつく」といった問題に出会います。この章では、その対処に使う道具と、その使い分けを扱います。

## 最重要: 早すぎる最適化をしない

最初に伝えておきたい原則があります。

> **パフォーマンス最適化は、計測してから行う。** コードを読みにくくする前に、「そもそも遅いのか」を確認する。

公式ドキュメントの `useMemo` や `memo` のページも、「これはパフォーマンス最適化です。動かない問題を解決するために使うものではありません」と繰り返し書いています。ここはぜひ覚えて帰ってください。

計測方法は主に 2 つあります。

1. **React DevTools の Profiler タブ**: 「どのコンポーネントが、何 ms で、何回レンダーされたか」を可視化できます。最初の探索はこれで十分です。
2. **ブラウザの Performance パネル**: CPU 全体のプロファイル。React 外の処理（JSON パース、重い計算）も見えます。

「体感で遅い」「遅くなりそう」で手を打つのではなく、**DevTools で数字を見てから** 最適化に着手する、というのが鉄則です。

### 図 4.6.1 最適化の意思決定フロー

<svg viewBox="0 0 720 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="計測 → 分類 → 対応の意思決定フロー" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <defs>
    <marker id="perf-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" opacity="0.5" />
    </marker>
  </defs>

  <!-- Step 1 -->
  <rect x="20" y="20" width="200" height="54" rx="8" fill="none" stroke="currentColor" opacity="0.7" />
  <text x="120" y="42" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">遅いと感じる</text>
  <text x="120" y="62" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">体感 or 報告がある</text>

  <line x1="220" y1="47" x2="258" y2="47" stroke="currentColor" opacity="0.55" marker-end="url(#perf-arrow)" />

  <!-- Step 2 -->
  <rect x="260" y="20" width="220" height="54" rx="8" fill="none" stroke="currentColor" opacity="0.7" />
  <text x="370" y="42" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">Profiler で計測</text>
  <text x="370" y="62" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">どこが何 ms かかっているか</text>

  <line x1="480" y1="47" x2="518" y2="47" stroke="currentColor" opacity="0.55" marker-end="url(#perf-arrow)" />

  <!-- Step 3 -->
  <rect x="520" y="20" width="180" height="54" rx="8" fill="none" stroke="currentColor" opacity="0.7" />
  <text x="610" y="42" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">原因の分類</text>
  <text x="610" y="62" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">計算 or レンダー回数</text>

  <!-- 分岐矢印 -->
  <line x1="610" y1="74" x2="160" y2="130" stroke="currentColor" opacity="0.55" marker-end="url(#perf-arrow)" />
  <line x1="610" y1="74" x2="420" y2="130" stroke="currentColor" opacity="0.55" marker-end="url(#perf-arrow)" />
  <line x1="610" y1="74" x2="610" y2="130" stroke="currentColor" opacity="0.55" marker-end="url(#perf-arrow)" />

  <!-- 対応 1 -->
  <rect x="20" y="140" width="260" height="54" rx="8" fill="none" stroke="currentColor" opacity="0.7" />
  <text x="150" y="162" text-anchor="middle" font-size="12" font-weight="bold" fill="currentColor">計算が重い</text>
  <text x="150" y="182" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">useMemo を検討</text>

  <!-- 対応 2 -->
  <rect x="300" y="140" width="260" height="54" rx="8" fill="none" stroke="currentColor" opacity="0.7" />
  <text x="430" y="162" text-anchor="middle" font-size="12" font-weight="bold" fill="currentColor">レンダー回数が多い</text>
  <text x="430" y="182" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">memo + 参照の安定化</text>

  <!-- 対応 3 -->
  <rect x="580" y="140" width="130" height="54" rx="8" fill="none" stroke="currentColor" opacity="0.7" />
  <text x="645" y="162" text-anchor="middle" font-size="12" font-weight="bold" fill="currentColor">表示量が多い</text>
  <text x="645" y="182" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">仮想スクロール</text>

  <!-- 下部メッセージ -->
  <rect x="20" y="215" width="680" height="40" rx="8" fill="none" stroke="currentColor" opacity="0.3" stroke-dasharray="5 3" />
  <text x="360" y="240" text-anchor="middle" font-size="12" fill="currentColor">
    先に計測。「遅そう」で手を動かさない。React Compiler の導入でまとめて解消できる場合もある。
  </text>
</svg>

## なぜ再レンダーが起きるか

コンポーネントが再レンダーされる条件は、次のいずれかです。

1. 自分の state が変わった。
2. 自分が受け取る props が変わった（親が再レンダーしたとき、参照が変わったため）。
3. 自分が読んでいる Context の値が変わった。
4. 親が再レンダーした（React は親が再レンダーしたら子も再レンダーするのが基本動作）。

**4 が意外と多い** ことに注意してください。親の state が 1 つ変わっただけで、親配下のすべての子が再レンダーの対象になります。多くの場合はこれでも問題ないのですが、子が重い計算やレンダーをしているときに効いてきます。

### 図 4.6.2 再レンダーの波及

```mermaid
flowchart TD
  P[Parent] -->|state 変化| P
  P --> C1[Child A]
  P --> C2[Child B 重い]
  P --> C3[Child C]
  P -.波及.-> C1
  P -.波及.-> C2
  P -.波及.-> C3
  style C2 fill:#fcc
```

## `React.memo` — 子の再レンダーを止める

`memo(Component)` でコンポーネントをラップすると、**props が前回と shallow equal なら再レンダーをスキップ** します。

```tsx
// react.dev/reference/react/memo より翻案
import { memo } from "react";

const Greeting = memo(function Greeting({ name }: { name: string }) {
  return <h1>Hello, {name}!</h1>;
});
```

ただし、気をつける点があります。

- **props にオブジェクト / 配列 / 関数を渡していると、毎レンダーで参照が変わる** ため、`memo` は意味を持ちません。
  ```tsx
  // onClick は毎レンダーで新しい関数。memo が効かない
  <MemoChild onClick={() => foo()} />
  ```
  このような場合は、呼び出し側で `useCallback` / `useMemo` によって参照を安定させる必要があります。

- **context や state の変化** は `memo` を貫通します。自分が使っている context が更新されれば、`memo` でも再レンダーされます。

- **`memo` は保証ではありません**。React は都合により memoization を破棄する可能性があると公式に明記されています（特に開発モードや Suspense 絡みの挙動）。

### 触って確かめる — memo が効くとき・効かないとき

下のデモでは、「親を再レンダー」ボタンを押したとき、3 種類の子がそれぞれ何回再レンダーされるかをカウントします。真ん中の「memo あり（安定した props）」だけカウントが進まないはずです。右端の「memo あり（新しい参照の props）」は、memo を使っていても props が毎回新しいオブジェクトなので、memo が無効化されて普通に再レンダーされてしまいます。

<MemoRenderCountDemo />

## `useMemo` — 計算結果をキャッシュする

重い計算の結果を、依存配列が変わらない限り再利用するためのフックです。

```tsx
import { useMemo } from "react";

const visibleTodos = useMemo(
  () => filterTodos(todos, tab),
  [todos, tab]
);
```

**効く場面**:

- `filterTodos` が 1 ms 以上かかる重い処理で、`todos` / `tab` がそう頻繁には変わらない。
- 計算結果の **参照を安定させたい** とき。例えば `memo` 化した子に渡すオブジェクトや、`useEffect` の依存に入れるオブジェクトなど。

**意味がない、あるいは逆に遅くなる場面**:

- `x + y` のような軽い計算。キャッシュのコストの方が高くなります。
- 依存が毎回変わる（例: 毎レンダーで新しい配列を作って依存に入れる）と、メモ化は成立せず overhead だけ増えます。

## `useCallback` — 関数の参照を安定させる

`useMemo` で関数をラップするのと等価なショートカットです。

```tsx
import { useCallback } from "react";

const handleSubmit = useCallback(
  (data: FormData) => {
    post(`/api/${id}`, data);
  },
  [id]
);
```

**効く場面** は限定的です。次のどれかが成立するときだけ価値があります。

1. この関数を `memo` 化した子コンポーネントに props で渡す。
2. この関数が `useEffect` / `useMemo` / `useCallback` の依存配列に入る。
3. 関数を返すカスタムフックの中で、外側に安定した参照を返したい。

上記に当てはまらない場合、`useCallback` は単なるノイズになります。手書きで散らすほど、コードの見通しが悪くなっていきます。

## 3 つの関係を整理

```mermaid
flowchart LR
  useMemo[useMemo<br/>値のキャッシュ]
  useCallback[useCallback<br/>関数の参照安定]
  memo[memo<br/>コンポーネントのスキップ]
  useCallback -->|props として渡す| memo
  useMemo -->|props として渡す| memo
  note["3 つが組み合わさって初めて<br/>子の再レンダーが止まる"]
```

**memo だけ** でも、**useCallback だけ** でも、通常は効果が出ません。**「memo した子」に「useCallback / useMemo で安定させた props」を渡す** という 3 点セットで初めて意味を持ちます。ここは最初に混乱しやすいところなので、上のデモで実感してもらえるとよさそうです。

## React Compiler — 自動で memoization を入れる

手書きで `memo` / `useMemo` / `useCallback` を散らす運用は、読みにくく、漏れやすい問題があります。React チームは **React Compiler**（Babel プラグイン `babel-plugin-react-compiler`）を提供していて、これを有効にすると **コンパイラが自動的に必要な memoization を挿入** してくれます。

- React 17 / 18 / 19 で動作（React 19 との組み合わせが最も素直）。
- 開発時には ESLint プラグイン（`eslint-plugin-react-compiler` 相当）が、Rules of React 違反を教えてくれます。
- インストールは dev 依存として `babel-plugin-react-compiler@latest` を追加し、プラグインリストの **最初** に置きます。
- Vite / Next.js / Webpack / Expo 等、それぞれの Babel 設定に組み込みます。

公式は「手書きの `useMemo` / `useCallback` / `memo` を徐々に不要にできる」位置づけで紹介しています。新規プロジェクトでは有効化しておくと、パフォーマンス最適化のことをほとんど気にしなくて済むようになります。

> React Compiler は **stable**（安定版）としてリリースされており、Meta など本番環境での実績もあります。react.dev は "React Compiler is now stable and has been tested extensively in production." と明記しています。採用時は、コードベースが [Rules of React](https://react.dev/reference/rules) に沿っているかを ESLint プラグインで確認したうえで、段階的に有効化する流れが推奨されています。

## `useTransition` — 緊急度の低い更新を分離する

`useTransition` は **「この更新は後回しにしていい」** と React に伝えるための道具です。

```tsx
import { useState, useTransition } from "react";

function SearchApp() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setQuery(e.target.value); // 緊急: 入力欄の表示を即更新
    startTransition(() => {
      setResults(heavySearch(e.target.value)); // 非緊急: 重い検索結果
    });
  }

  return (
    <>
      <input value={query} onChange={handleChange} />
      {isPending && <p>検索中...</p>}
      <ul>{results.map((r) => <li key={r}>{r}</li>)}</ul>
    </>
  );
}
```

- `startTransition` の中の更新は **中断可能** です。ユーザーが次の入力をしたら、古い Transition はキャンセルされます。
- `isPending` で「裏で計算中」を示せるので、UI はフリーズせずに済みます。

## `useDeferredValue` — 値の更新を遅延させる

似た目的のフックですが、こちらは **値そのものを遅延** させます。

```tsx
import { useDeferredValue, useState } from "react";

function SearchApp() {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query, ""); // React 19 で初期値を指定可能
  const isStale = query !== deferredQuery;
  return (
    <>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <div style={{ opacity: isStale ? 0.5 : 1 }}>
        <SlowResults query={deferredQuery} />
      </div>
    </>
  );
}
```

- 入力欄（`query`）は即更新、重い `<SlowResults>` は `deferredQuery` を見るので一拍遅れてついてきます。
- React 19 で第 2 引数 `initialValue` が追加され、**初回レンダー時にも遅延表示できる** ようになりました。

`useTransition` との違いは、`useTransition` が **更新の「きっかけ」** を指定するもの、`useDeferredValue` が **値の「遅延ラベル」** を付けるもの、と捉えると整理しやすいです。

## 現場の意思決定フロー

「遅い」と感じたときの手順を示します。

1. React DevTools Profiler で record。どのコンポーネントが何 ms かかったか確認。
2. 最も時間のかかっているコンポーネントを特定。
3. 原因が **計算の重さ** か **レンダー回数の多さ** かを切り分ける。
4. 計算の重さなら `useMemo` を検討。レンダー回数なら props の参照安定化（`useCallback` / `useMemo`）と `memo` を検討。
5. そもそも React Compiler を導入していないなら、先にそれを検討。
6. 大きなリストで表示数が多すぎるなら、仮想スクロール（react-window / TanStack Virtual など）を検討。
7. 入力と結果がセットなら `useTransition` / `useDeferredValue` を検討。

手を打つ前に **計測** を挟むのが唯一のルールです。これだけは頭に刻んでおいてもらえるとよさそうです。

## 参照ソース

- [memo](https://react.dev/reference/react/memo)
- [useMemo](https://react.dev/reference/react/useMemo)
- [useCallback](https://react.dev/reference/react/useCallback)
- [useTransition](https://react.dev/reference/react/useTransition)
- [useDeferredValue](https://react.dev/reference/react/useDeferredValue)
- [React Compiler (Learn)](https://react.dev/learn/react-compiler)
- [React Compiler — Installation](https://react.dev/learn/react-compiler/installation)
- [React v19 (公式ブログ)](https://react.dev/blog/2024/12/05/react-19)
