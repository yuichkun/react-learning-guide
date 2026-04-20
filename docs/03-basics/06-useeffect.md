---
title: "3.6 副作用 (useEffect) の考え方"
---

<script setup>
import EffectLifecycleDemo from '../.vitepress/theme/components/p3/EffectLifecycleDemo.vue'
</script>

# 3.6 副作用 (useEffect) の考え方

ここで押さえてほしいのは、「`useEffect` は **外部システムと React を同期させる** ためにある。純粋に描画に必要な計算や、ユーザーのクリックに反応する処理を書く場所ではない」という一点です。

`useEffect` はとても汎用的に見えるため、誤用されやすい API です。「何にでも使える万能道具」として扱うとコードが壊れやすくなるので、用途を絞って考えていきましょう。

## 外部システムの同期とは

公式は `useEffect` の役割をこう定義しています。

> An Effect lets you keep your component synchronized with some external system (like a chat service). Here, external system means any piece of code that's not controlled by React, such as: A timer managed with `setInterval()` and `clearInterval()`. An event subscription using `window.addEventListener()` and `window.removeEventListener()`. A third-party animation library...
>
> 出典: [react.dev — useEffect Reference](https://react.dev/reference/react/useEffect)

「React の管理下にないもの」と React の state を橋渡しするのが役目です。具体例として、

- タイマー (`setInterval` / `setTimeout`)
- イベントリスナー (`window.addEventListener`)
- サーバーとの接続 (WebSocket、サブスクリプション)
- 外部ライブラリ (jQuery プラグイン、地図ライブラリなど)
- ネットワークフェッチ (データ取得)
- 解析ログの送信

などが挙げられます。

### 図 3.6.1 React の世界と外部システムの境界

<svg viewBox="0 0 720 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="左が React の管理下にあるコンポーネントと state、右が外部システム (タイマー、WebSocket、地図ライブラリなど) で、両者を useEffect が橋渡しする図" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <!-- 左: React の世界 -->
  <rect x="20" y="30" width="280" height="210" rx="10" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.4" />
  <text x="160" y="54" text-anchor="middle" font-size="14" font-weight="bold" fill="currentColor">React の世界</text>
  <text x="160" y="72" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">React が管理する</text>

  <rect x="50" y="96" width="220" height="34" rx="5" fill="none" stroke="currentColor" opacity="0.55" />
  <text x="160" y="118" text-anchor="middle" font-size="12" fill="currentColor">コンポーネント</text>

  <rect x="50" y="138" width="220" height="34" rx="5" fill="none" stroke="currentColor" opacity="0.55" />
  <text x="160" y="160" text-anchor="middle" font-size="12" fill="currentColor">state / props</text>

  <rect x="50" y="180" width="220" height="34" rx="5" fill="none" stroke="currentColor" opacity="0.55" />
  <text x="160" y="202" text-anchor="middle" font-size="12" fill="currentColor">再レンダー / コミット</text>

  <!-- 中央: useEffect が橋渡し -->
  <rect x="305" y="110" width="110" height="46" rx="6" fill="currentColor" opacity="0.15" stroke="currentColor" />
  <text x="360" y="132" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">useEffect</text>
  <text x="360" y="148" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.75">start / stop</text>

  <path d="M 270 133 L 305 133" stroke="currentColor" fill="none" opacity="0.55" marker-end="url(#arrow-eff)" />
  <path d="M 415 133 L 450 133" stroke="currentColor" fill="none" opacity="0.55" marker-end="url(#arrow-eff)" />

  <!-- 右: 外部システム -->
  <rect x="450" y="30" width="250" height="210" rx="10" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-opacity="0.4" stroke-dasharray="5 4" />
  <text x="575" y="54" text-anchor="middle" font-size="14" font-weight="bold" fill="currentColor">外部システム</text>
  <text x="575" y="72" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">React の外にある</text>

  <rect x="470" y="96" width="210" height="30" rx="5" fill="none" stroke="currentColor" opacity="0.55" />
  <text x="575" y="116" text-anchor="middle" font-size="11" fill="currentColor">setInterval / setTimeout</text>

  <rect x="470" y="130" width="210" height="30" rx="5" fill="none" stroke="currentColor" opacity="0.55" />
  <text x="575" y="150" text-anchor="middle" font-size="11" fill="currentColor">WebSocket / 購読</text>

  <rect x="470" y="164" width="210" height="30" rx="5" fill="none" stroke="currentColor" opacity="0.55" />
  <text x="575" y="184" text-anchor="middle" font-size="11" fill="currentColor">外部ライブラリ（地図など）</text>

  <rect x="470" y="198" width="210" height="30" rx="5" fill="none" stroke="currentColor" opacity="0.55" />
  <text x="575" y="218" text-anchor="middle" font-size="11" fill="currentColor">ブラウザの window / document</text>

  <defs>
    <marker id="arrow-eff" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" opacity="0.6" />
    </marker>
  </defs>
</svg>

この図の左側に収まる話 (state を増やす、計算する、ユーザー操作で変える) は、`useEffect` を使わずに書けるはずです。`useEffect` の出番は、**右側の世界と左側の世界をつなぐ** ときだけ、と覚えておくと迷いにくくなります。

## シグネチャと 3 ステップ

`useEffect` のシグネチャはシンプルです。

```ts
useEffect(setup, dependencies?)
```

書き方は公式のこの 3 ステップに沿わせると安定します。

> 1. Declare an Effect. By default, your Effect will run after every commit.
> 2. Specify the Effect dependencies.
> 3. Add cleanup if needed.
>
> 出典: [react.dev — Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)

### 最小例 — タイマー

```tsx
import { useEffect, useState } from 'react'

export default function Clock() {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)  // cleanup
  }, [])

  return <time>{now.toLocaleTimeString()}</time>
}
```

- **setup**: `setInterval(...)` を起動する
- **cleanup**: `clearInterval(id)` で停止する
- **dependencies**: 空配列 `[]` なので「コンポーネントがマウントされた時に 1 回だけ start」「アンマウントされた時に 1 回だけ stop」

## 依存配列の意味

`useEffect` の第 2 引数は **依存配列** です。指定によって挙動が 3 通りに分かれます。

| 指定 | 挙動 |
|---|---|
| 省略 | 毎回のコミット後に実行 |
| `[]` | 初回コミット後のみ実行 |
| `[a, b]` | 初回コミット後 + `a` または `b` が変わるたびに実行 |

公式の説明は次の通りです。

> If you omit this argument, your Effect will re-run after every commit of the component.
>
> 出典: [react.dev — useEffect Reference](https://react.dev/reference/react/useEffect)

依存配列が役立つのは、「props や state の値に応じて再同期すべき外部処理」がある場合です。

```tsx
function ChatRoom({ roomId }: { roomId: string }) {
  useEffect(() => {
    const connection = createConnection(roomId)
    connection.connect()
    return () => connection.disconnect()
  }, [roomId])  // roomId が変わるたびに再接続

  return <p>Room: {roomId}</p>
}
```

`roomId` が `'general'` → `'travel'` に変わると React は次の順で動きます。

1. 前回の cleanup (`'general'` から disconnect) を呼ぶ
2. 新しい setup (`'travel'` に connect) を呼ぶ

## cleanup の考え方

cleanup は「setup がやったことを巻き戻す」関数です。公式は Effect をこう捉えることを勧めています。

> Instead, try to think about each Effect independently from your component's lifecycle. ... An Effect can only do two things: to start synchronizing something, and later to stop synchronizing it.
>
> 出典: [react.dev — Lifecycle of Reactive Effects](https://react.dev/learn/lifecycle-of-reactive-effects)

「マウント」「アンマウント」で考えるよりも、**start / stop のペア** で考えると間違いにくくなります。

- `addEventListener` → `removeEventListener`
- `setInterval` → `clearInterval`
- `connection.connect()` → `connection.disconnect()`
- fetch → AbortController による cancel

### 図 3.6.2 依存変化で Effect が再同期する流れ

```mermaid
sequenceDiagram
  participant R as React
  participant E as Effect
  participant X as 外部システム

  R->>E: 初回コミット後 setup
  E->>X: connect("general")
  Note over R,X: roomId が "travel" に変わる
  R->>E: 前回の cleanup
  E->>X: disconnect("general")
  R->>E: 新しい setup
  E->>X: connect("travel")
```

### ライフサイクルを step-through で眺める

sequence 図だけではピンと来にくいので、実際にステップを踏んでみるデモを用意しました。ボタンを **①→②→③** の順に押して、setup と cleanup がどのタイミングで呼ばれるかを観察してみてください。

<EffectLifecycleDemo />

ここが腑に落ちると、`useEffect` の挙動は怖くなくなります。「マウント時に setup、依存が変わると cleanup → setup の順で 1 往復、アンマウント時に最後の cleanup」の 3 パターンしかないんですね。

## よくある誤用 — Effect が不要なケース

初心者が最も消耗するのは、「本来 Effect でやるべきでないことを Effect でやってしまう」ケースです。react.dev には「You Might Not Need an Effect」という章があり、本書でもこれを強調します。

### 誤用 1 — 派生値を state + Effect で作る

```tsx
// NG
function Form({ firstName, lastName }: Props) {
  const [fullName, setFullName] = useState('')

  useEffect(() => {
    setFullName(firstName + ' ' + lastName)
  }, [firstName, lastName])

  return <p>{fullName}</p>
}
```

これは二重レンダーを引き起こします。1 回目で親から新しい props が来てレンダー、2 回目で Effect が `setFullName` を呼んでさらにレンダー、となります。

> When something can be calculated from the existing props or state, don't put it in state. Instead, calculate it during rendering.
>
> 出典: [react.dev — You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)

```tsx
// OK
function Form({ firstName, lastName }: Props) {
  const fullName = firstName + ' ' + lastName
  return <p>{fullName}</p>
}
```

派生値は **ふつうの変数** として計算するのが正解です。

### 誤用 2 — イベントの代わりに Effect を使う

```tsx
// NG: 購入時のロジックを Effect に入れている
useEffect(() => {
  if (product.isInCart) {
    showNotification(`Added ${product.name} to the shopping cart!`)
  }
}, [product])
```

購入という **ユーザーの操作** に伴う処理は、イベントハンドラに書くべきです。

> Use Effects only for code that should run because the component was displayed to the user.
>
> 出典: 同上

```tsx
// OK
function buyProduct() {
  addToCart(product)
  showNotification(`Added ${product.name} to the shopping cart!`)
}

<button onClick={buyProduct}>買う</button>
```

判断基準は **「その処理は、画面に映ったから起きるのか、ユーザーが何かしたから起きるのか」** です。後者ならイベントハンドラに書きます。

### 誤用 3 — props が変わったら state をリセットする

```tsx
// NG: userId が変わったらコメント欄を空にする
useEffect(() => {
  setComment('')
}, [userId])
```

これは `key` prop で表現するのが正解です。

> By passing `userId` as a `key` to the `Profile` component, you're asking React to treat two `Profile` components with different `userId` as two different components that should not share any state.
>
> 出典: 同上

```tsx
// OK
<Profile userId={userId} key={userId} />
```

`key` が変わるとコンポーネントは作り直されます (→ [3.7 リストと key](./07-lists-keys) で深掘りします)。

## 手を動かして確かめる

タイマーを `useEffect` で動かすサンプルです。cleanup をコメントアウトすると、開発時の StrictMode で二重登録になる様子も観察できます。

<iframe
  class="stackblitz-embed"
  src="https://stackblitz.com/edit/vitejs-vite-react-ts?file=src/App.tsx&embed=1&view=editor&hideNavigation=1"
  title="StackBlitz: useEffect タイマー"
  allow="cross-origin-isolated"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
></iframe>

[StackBlitz で開く](https://stackblitz.com/edit/vitejs-vite-react-ts?file=src/App.tsx)

## まとめ

- `useEffect` は「外部システムと React を同期させる」ためのフック。
- 書き方は setup / cleanup / dependencies の 3 点セット。
- start / stop のペアで Effect を考えると安定する。
- 派生値・イベント処理・state リセットの多くは Effect を使わずに書ける。
- 迷ったら「You Might Not Need an Effect」のページを読み返す。

## さらに深く学ぶには

- [react.dev — Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects) — 3 ステップの詳しい説明。
- [react.dev — You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect) — 誤用パターンの網羅的なリスト。
- [react.dev — Lifecycle of Reactive Effects](https://react.dev/learn/lifecycle-of-reactive-effects) — 依存変化時の再同期の考え方。
- [react.dev — useEffect Reference](https://react.dev/reference/react/useEffect) — 完全な API リファレンス。

## 参照ソース

- [react.dev — useEffect Reference](https://react.dev/reference/react/useEffect)
- [react.dev — Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)
- [react.dev — You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [react.dev — Lifecycle of Reactive Effects](https://react.dev/learn/lifecycle-of-reactive-effects)
