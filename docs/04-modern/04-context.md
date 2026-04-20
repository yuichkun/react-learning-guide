---
title: "4.4 Context — 使いどころと避けどころ"
---

<script setup>
import PropDrillingDemo from '../.vitepress/theme/components/p4/PropDrillingDemo.vue'
</script>

# 4.4 Context — 使いどころと避けどころ

Part 3.5 で扱った props は、親から子への **明示的な** データ伝達の手段でした。深い階層に値を渡したいだけなのに、途中のコンポーネント全部に props を書かされる状況 —— これを **prop drilling（バケツリレー）** と呼びます。Context は、この prop drilling を避けるための仕組みです。最初は「どこで使う / 使わない」の線引きで迷いやすいので、使いどころと避けどころを対にして整理していきましょう。

## メンタルモデル: 祖先の「空気」を子孫が読む

Context は、**祖先コンポーネントが提供（provide）した値を、子孫コンポーネントがどの階層にいても読み取れる** 仕組みです。途中のコンポーネントはその値を知らなくて構いません。

```mermaid
flowchart TD
  Root["&lt;ThemeContext value='dark'&gt;"]
  Root --> A[Page]
  A --> B[Sidebar]
  B --> C[Menu]
  C --> D[Button]
  D -.useContext(ThemeContext).-> Root
  style Root fill:#eef
  style D fill:#fee
```

`Button` は `Page` / `Sidebar` / `Menu` を経由せずに、`useContext(ThemeContext)` で直接 `Root` の値 `"dark"` を読めます。

### 触って比べる — prop drilling と Context

下のデモで階層の深さを変えたり、モードを切り替えたりして、両方の挙動を見比べてみてください。prop drilling では中間の Layer すべてに `theme` を渡さないといけませんが、Context では中間を素通りして末端の Button が直接値を読めることが伝わるはずです。

<PropDrillingDemo />

## 3 ステップで使う

### Step 1: Context を作る

```tsx
// theme-context.ts
import { createContext } from "react";

export type Theme = "light" | "dark";
export const ThemeContext = createContext<Theme>("light");
```

`createContext(defaultValue)` の引数は、**Provider が上に 1 つもなかった場合に使われるフォールバック値** です（テストやコンポーネント単体表示用の安全装置として機能します）。

### Step 2: Provider として値を提供する

React 19 では `<Context>` 自体を Provider として使える記法が入りました。

```tsx
// React 19 での推奨形
import { useState } from "react";
import { ThemeContext, Theme } from "./theme-context";

export function App({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");
  return (
    <ThemeContext value={theme}>
      {children}
    </ThemeContext>
  );
}
```

React 18 までは `<ThemeContext.Provider value={theme}>` と書く必要がありました。React 19 では **`<ThemeContext value={theme}>` で同じ意味** になります。`.Provider` は将来的に非推奨になる予定です。

### Step 3: 子孫で読む

```tsx
import { useContext } from "react";
import { ThemeContext } from "./theme-context";

function Button() {
  const theme = useContext(ThemeContext);
  return <button data-theme={theme}>click</button>;
}
```

`use(ThemeContext)` でも同じように読めます。違いは、`use` なら **条件分岐や早期 return の後** でも呼べる点です（[4.2](./02-actions-use) 参照）。

### 図 4.4.1 Context の 3 ステップ

<svg viewBox="0 0 720 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="createContext で作る、Provider で提供する、useContext で読む、の 3 ステップ" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <defs>
    <marker id="ctx-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" opacity="0.55" />
    </marker>
  </defs>

  <!-- Step 1 -->
  <rect x="20" y="46" width="200" height="110" rx="10" fill="none" stroke="currentColor" opacity="0.65" />
  <text x="120" y="70" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">1. 作る</text>
  <text x="120" y="94" text-anchor="middle" font-size="12" fill="currentColor">createContext(default)</text>
  <text x="120" y="120" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">チャンネルを定義する</text>
  <text x="120" y="138" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.6">ファイル: theme-context.ts</text>

  <line x1="220" y1="100" x2="258" y2="100" stroke="currentColor" opacity="0.55" marker-end="url(#ctx-arrow)" />

  <!-- Step 2 -->
  <rect x="260" y="46" width="200" height="110" rx="10" fill="none" stroke="currentColor" opacity="0.65" />
  <text x="360" y="70" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">2. 提供する</text>
  <text x="360" y="94" text-anchor="middle" font-size="12" fill="currentColor">&lt;ThemeContext value=..&gt;</text>
  <text x="360" y="120" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">祖先で値を流す</text>
  <text x="360" y="138" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.6">React 19 では .Provider 省略可</text>

  <line x1="460" y1="100" x2="498" y2="100" stroke="currentColor" opacity="0.55" marker-end="url(#ctx-arrow)" />

  <!-- Step 3 -->
  <rect x="500" y="46" width="200" height="110" rx="10" fill="none" stroke="currentColor" opacity="0.65" />
  <text x="600" y="70" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">3. 読む</text>
  <text x="600" y="94" text-anchor="middle" font-size="12" fill="currentColor">useContext / use</text>
  <text x="600" y="120" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">子孫のどこからでも</text>
  <text x="600" y="138" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.6">中間は素通り</text>

  <text x="360" y="30" text-anchor="middle" font-size="12" fill="currentColor" opacity="0.8">Context の使い方は、この 3 ステップだけ</text>
</svg>

## 典型的な使いどころ

公式ドキュメントが挙げている用途は次の通りです。

- **テーマ**: ダーク / ライト切り替え
- **認証ユーザー**: ログインユーザー情報
- **ルーティング**: 現在のルート情報（React Router などの内部実装で使われています）
- **i18n**: 表示言語・翻訳テーブル

共通項は、「**アプリ全体 / 大きな木で共有され、更新頻度が低く、読みたいコンポーネントが広く散らばっている値**」です。

## 避けどころ

Context は強力ですが、すべての「値を共有したい場面」に向くわけではありません。公式ドキュメントでも、Context を使う前に次を検討するよう促しています。

1. **props で渡せないか**: 深い階層に渡すのが面倒でも、「誰が何に依存しているか」がコードで明示されるのは大きな利点です。
2. **コンポーネント合成（composition）で回避できないか**: 中間コンポーネントに `children` を取らせて、データを知っているコンポーネントを直接子として置く方法です。
   ```tsx
   // 避けたい: Layout に posts を渡して、中で Posts にバケツリレー
   <Layout posts={posts} />

   // 望ましい: Posts を直接 children として渡す
   <Layout>
     <Posts posts={posts} />
   </Layout>
   ```

### Context に向かない値

- **頻繁に変わる値**（秒単位で更新される時刻、アニメーションのフレームなど）: Context の値が変わるたびに、`useContext` を呼んでいるすべての子孫が再レンダーされます。
- **大きな配列 / 深いオブジェクト**: 上記と同じ理由で、一部が変わっただけでも全コンシューマーが再レンダーされてしまいます。
- **全く関係のない複数の値をまとめる**: 1 つの Context に `user` / `theme` / `locale` を全部入れると、どれか 1 つの変更で全員が再レンダーされてしまいます。**関心ごとに Context を分ける** のが基本です。

## 再レンダーの仕組み

`useContext(MyContext)` を呼ぶコンポーネントは、**`MyContext` の value が `Object.is` で変わった瞬間に再レンダー** されます。途中のコンポーネントが `memo` されていても、これは止まりません。

```tsx
// これは毎レンダーで新しいオブジェクトが作られてしまう
<AuthContext value={{ user, login }}>
  {children}
</AuthContext>
```

上記は毎レンダーで `value` の参照が変わるため、全コンシューマーが再レンダーされます。対策は `useMemo` で参照を安定させることです。

```tsx
import { useMemo } from "react";

const authValue = useMemo(() => ({ user, login }), [user, login]);
<AuthContext value={authValue}>{children}</AuthContext>;
```

## `useReducer` + Context の組み合わせ（軽量な状態管理代替）

中規模アプリで「Redux を入れるほどではないけれど、`useState` を各所で書くのは辛い」というときは、`useReducer` と Context を組み合わせた構成がよく使われます。公式ドキュメントの `Scaling Up with Reducer and Context` でも紹介されている手法です。

**要点**: state と dispatch を **別の Context に分ける** ことで、dispatch しか使わないコンポーネントは state 変化で再レンダーされなくなります。

```tsx
// tasks-context.tsx (構造のみ抜粋)
import { createContext, useContext, useReducer, ReactNode } from "react";

type Task = { id: string; title: string; done: boolean };
type Action =
  | { type: "add"; title: string }
  | { type: "toggle"; id: string }
  | { type: "remove"; id: string };

const TasksContext = createContext<Task[] | null>(null);
const TasksDispatchContext = createContext<React.Dispatch<Action> | null>(null);

function reducer(state: Task[], action: Action): Task[] {
  switch (action.type) {
    case "add":
      return [...state, { id: crypto.randomUUID(), title: action.title, done: false }];
    case "toggle":
      return state.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));
    case "remove":
      return state.filter((t) => t.id !== action.id);
  }
}

export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, dispatch] = useReducer(reducer, []);
  return (
    <TasksContext value={tasks}>
      <TasksDispatchContext value={dispatch}>{children}</TasksDispatchContext>
    </TasksContext>
  );
}

export function useTasks() {
  const tasks = useContext(TasksContext);
  if (tasks === null) throw new Error("TasksProvider の外側です");
  return tasks;
}

export function useTasksDispatch() {
  const dispatch = useContext(TasksDispatchContext);
  if (dispatch === null) throw new Error("TasksProvider の外側です");
  return dispatch;
}
```

利用側はこうなります。

```tsx
function AddTask() {
  const dispatch = useTasksDispatch(); // dispatch だけ欲しい
  return (
    <button onClick={() => dispatch({ type: "add", title: "Buy milk" })}>
      Add
    </button>
  );
}

function TaskList() {
  const tasks = useTasks(); // tasks だけ欲しい
  return (
    <ul>
      {tasks.map((t) => (
        <li key={t.id}>{t.title}</li>
      ))}
    </ul>
  );
}
```

### 図 4.4.2 Reducer + Context の分離設計

```mermaid
flowchart TD
  Provider["TasksProvider<br/>(useReducer)"]
  Provider -->|tasks| TC["TasksContext"]
  Provider -->|dispatch| TDC["TasksDispatchContext"]
  TC -->|読む| TaskList
  TDC -->|読む| AddTask
  TC -->|読まない| AddTask
  TDC -->|読まない| TaskList
  style TC fill:#eef
  style TDC fill:#efe
```

state の変化は TaskList だけを再レンダーさせ、AddTask は静かに居られます。

## Part 7 に進む前に

Context + Reducer で足りないケース（グローバルな読み取り頻度が高い、複雑な更新ロジックが絡む、デバッグツールが欲しい）では、Zustand / Redux Toolkit などを検討します。詳しくは [7.2 状態管理](../07-bridge/02-state-management) で扱います。

## 参照ソース

- [createContext](https://react.dev/reference/react/createContext)
- [useContext](https://react.dev/reference/react/useContext)
- [Passing Data Deeply with Context](https://react.dev/learn/passing-data-deeply-with-context)
- [Scaling Up with Reducer and Context](https://react.dev/learn/scaling-up-with-reducer-and-context)
- [React v19 (公式ブログ)](https://react.dev/blog/2024/12/05/react-19)
