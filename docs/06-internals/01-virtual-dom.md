---
title: "6.1 Virtual DOM のアイデア"
---

<script setup>
import VirtualDomStepDemo from '../.vitepress/theme/components/p6/VirtualDomStepDemo.vue'
</script>

# 6.1 Virtual DOM のアイデア

React の説明で必ず出てくる「Virtual DOM」という言葉。この章ではこの言葉を、**何のためにあるのか** と **何をしていないのか** の両面から、肩の力を抜いて整理していきます。

## Virtual DOM とは何か

ひとことで言うと、**Virtual DOM は UI を JavaScript のオブジェクトツリーとして表現したもの** です。React は実際の DOM に直接書き込む代わりに、まずメモリ上にこの軽い表現を作り、それを元に実 DOM を更新します。

React 公式の初期ブログには、こんな一文があります。

> The data returned from `render` is neither a string nor a DOM node — it's a lightweight description of what the DOM should look like.
> （`render` の戻り値は文字列でも DOM ノードでもなく、DOM がどうあるべきかの軽量な記述である）
> — [Why did we build React? (2013)](https://legacy.reactjs.org/blog/2013/06/05/why-react.html)

React で `<div>Hello</div>` と書いたとき、その裏側では次のような「React Element」というプレーンな JavaScript オブジェクトが作られています。

```js
// 擬似的な React Element のイメージ
{
  type: 'div',
  props: { children: 'Hello' },
  key: null
}
```

コンポーネントを使った場合は、`type` に関数自身が入ります。

```js
{
  type: MyButton,          // 関数参照
  props: { label: '押す' },
  key: null
}
```

この「タグやコンポーネントをオブジェクトに変えたもの」が木構造でつながっているもの、それが React における Virtual DOM の実体です。

### 図 6.1.1 実 DOM と Virtual DOM の対比

<svg viewBox="0 0 720 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="左は実 DOM のノードが重い様子、右は Virtual DOM のオブジェクトが軽い様子" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <!-- 左: 実 DOM -->
  <text x="180" y="28" text-anchor="middle" font-size="15" font-weight="bold" fill="currentColor">実 DOM（ブラウザが持つ）</text>

  <rect x="100" y="45" width="160" height="55" rx="6" fill="#c0392b" opacity="0.15" stroke="currentColor" stroke-opacity="0.55" />
  <text x="180" y="68" text-anchor="middle" font-size="13" fill="currentColor">HTMLDivElement</text>
  <text x="180" y="87" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">レイアウト・スタイル・子要素</text>

  <line x1="180" y1="100" x2="110" y2="130" stroke="currentColor" stroke-opacity="0.4" />
  <line x1="180" y1="100" x2="250" y2="130" stroke="currentColor" stroke-opacity="0.4" />

  <rect x="40" y="130" width="140" height="45" rx="6" fill="#c0392b" opacity="0.15" stroke="currentColor" stroke-opacity="0.55" />
  <text x="110" y="152" text-anchor="middle" font-size="12" fill="currentColor">HTMLSpanElement</text>
  <text x="110" y="168" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.7">+ 多数の属性</text>

  <rect x="190" y="130" width="120" height="45" rx="6" fill="#c0392b" opacity="0.15" stroke="currentColor" stroke-opacity="0.55" />
  <text x="250" y="152" text-anchor="middle" font-size="12" fill="currentColor">TextNode</text>
  <text x="250" y="168" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.7">+ 参照多数</text>

  <text x="180" y="210" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">1 つ触ると連鎖的な処理が走りがち</text>
  <text x="180" y="228" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">（レイアウト・描画）</text>

  <!-- 区切り -->
  <line x1="360" y1="30" x2="360" y2="260" stroke="currentColor" opacity="0.2" stroke-dasharray="4 4" />

  <!-- 右: Virtual DOM -->
  <text x="540" y="28" text-anchor="middle" font-size="15" font-weight="bold" fill="currentColor">Virtual DOM（React が持つ）</text>

  <rect x="460" y="45" width="160" height="55" rx="6" fill="#3498db" opacity="0.15" stroke="currentColor" stroke-opacity="0.55" />
  <text x="540" y="68" text-anchor="middle" font-size="13" fill="currentColor">{ type: 'div' }</text>
  <text x="540" y="87" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">ただのオブジェクト</text>

  <line x1="540" y1="100" x2="470" y2="130" stroke="currentColor" stroke-opacity="0.4" />
  <line x1="540" y1="100" x2="610" y2="130" stroke="currentColor" stroke-opacity="0.4" />

  <rect x="400" y="130" width="140" height="45" rx="6" fill="#3498db" opacity="0.15" stroke="currentColor" stroke-opacity="0.55" />
  <text x="470" y="152" text-anchor="middle" font-size="11" fill="currentColor">{ type: 'span' }</text>
  <text x="470" y="168" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.7">軽量</text>

  <rect x="550" y="130" width="120" height="45" rx="6" fill="#3498db" opacity="0.15" stroke="currentColor" stroke-opacity="0.55" />
  <text x="610" y="152" text-anchor="middle" font-size="11" fill="currentColor">"Hello"</text>
  <text x="610" y="168" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.7">ただの値</text>

  <text x="540" y="210" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">比較は単純なメモリ上の処理だけ</text>
  <text x="540" y="228" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">（ブラウザは関知しない）</text>
</svg>

左がブラウザの世界、右が React の世界と覚えておくと、これから先の話がすっきりします。

## なぜ 2 つ持つのか

実 DOM と Virtual DOM、なぜわざわざ 2 つ持つのでしょうか。答えは **差分を計算するため** です。

実 DOM には、ブラウザがレイアウト計算やスタイル計算と結びつけて管理している情報がぎっしり詰まっています。1 つの属性を書き換えただけでも、連鎖的に処理が走ることがあります。一方で、プレーンな JavaScript オブジェクトの比較は単なるメモリ上の処理で済みます。軽いものどうしで差分を取ってから、重い方には最小限しか触らない、というアイデアです。

React は以下の流れで動きます。

1. コンポーネントを呼び出して、新しい Virtual DOM ツリーを作る
2. 前回の Virtual DOM ツリーと比較して、差分を計算する
3. 差分 **だけ** を実 DOM に反映する

[Part 2](../02-vanilla-js/) で Vanilla JS の画面更新を手で書いたのを覚えているでしょうか。あのとき「どこをどう書き換えるか」を毎回自分で考えていたはずです。Virtual DOM は、この「どこを書き換えるか」を React に任せるための中間表現なのです。

### 図 6.1.2 Virtual DOM が仲介する更新フロー

```mermaid
flowchart LR
  A[コンポーネント関数] -->|呼び出し| B[新 Virtual DOM ツリー]
  C[前回の Virtual DOM ツリー] --> D{差分計算}
  B --> D
  D -->|差分だけ| E[実 DOM]
```

### 触って確かめる: 再レンダーの 4 ステップ

文字だけだと抽象的なので、下のデモで実際に 1 ステップずつ進めてみてください。ボタンを押すと「state 更新 → 新しい Virtual DOM → 差分 → 実 DOM 更新」の順に、真ん中のステージで動きが見えるはずです。

<VirtualDomStepDemo />

4 つのステップのうち、ブラウザの表示が実際に変わるのは最後の 1 つだけ、という点に注目してみてください。残りの 3 ステップはぜんぶメモリ上の話です。

## よくある誤解: 「Virtual DOM だから速い」

「Virtual DOM があるから React は速い」という説明を見かけることがありますが、これは少し正確ではありません。メモリ上にツリーを作って差分を取る処理は、**純粋に速度を稼ぐためのテクニックではない** ので、むしろ実 DOM を直接触るより処理ステップは増えているとも言えます。

Virtual DOM が担っているのは、主に次の 3 つです。

- **宣言的 UI を可能にする**: 開発者は「こういう結果の UI を見せたい」と書けばよく、手順を書かなくて済む
- **バッチ更新**: 複数の状態更新をまとめて、1 回の描画に合流させる
- **差分適用**: 毎回全体を作り直さず、変わった部分だけを DOM に反映する

つまり Virtual DOM は「速くするため」というより、**手続き的に書いていた UI 同期処理を、宣言的に書けるようにするための仕掛け** と捉えるのが正確です。手書きで最小の DOM 操作ができる熟練者なら、特定のケースで React より速いコードを書けることは十分あり得ます。

ここはけっこう誤解されがちなので、「宣言的 UI のための仕掛け」と覚えておくと、後でチーム内での会話でも迷いにくくなると思います。

## 差分アルゴリズムの考え方

2 つの木を厳密に比較するアルゴリズムは、計算量が O(n³) になることが知られています。React 公式ドキュメント (legacy) にはこう書かれています。

> the state of the art algorithms have a complexity in the order of O(n^3) where n is the number of elements in the tree.
> — [Reconciliation (legacy docs)](https://legacy.reactjs.org/docs/reconciliation.html)

n が 1000 なら 10 億回の比較です。画面更新のたびにこれを回していたら、現実的な速さになりません。React はこれを O(n) に抑えるため、2 つのヒューリスティクス（経験則）を採用しています。

> React implements a heuristic O(n) algorithm based on two assumptions:
> 1. Two elements of different types will produce different trees.
> 2. The developer can hint at which child elements may be stable across different renders with a `key` prop.

日本語で言い直すと、こんな感じです。

1. **型が違う要素は、subtree を丸ごと作り直す**
   たとえば `<div>` から `<span>` に変わったら、その下にぶらさがる子孫はすべて破棄して作り直します。中身が似ていても、型が違えば同じものとはみなしません。
2. **リストは `key` で同一性を判断する**
   配列で並ぶ要素は、`key` が同じなら「同じもの」、違えば「別物」とみなします。`key` がないと、React は位置だけを頼りにするため、先頭に挿入したときにすべての子を作り直してしまいます。

この挙動の詳細は [3.7 リストと key](../03-basics/07-lists-keys) と [4.4 Context](../04-modern/04-context) の周辺で扱った通りです。内部実装としては、この 2 つの仮定が現実的な時間計算量を支える土台になっています。

## Render Phase と Commit Phase

React の画面更新は、大きく 2 つのフェーズに分かれています。

> 1. **Triggering** a render (delivering the guest's order to the kitchen)
> 2. **Rendering** the component (preparing the order in the kitchen)
> 3. **Committing** to the DOM (placing the order on the table)
> — [Render and Commit](https://react.dev/learn/render-and-commit)

- **Render Phase**: コンポーネント関数を呼び出し、新しい Virtual DOM を計算するフェーズ。**副作用を起こしてはいけない純粋な計算** として扱われます
- **Commit Phase**: 計算結果を実 DOM に反映するフェーズ。ここで初めてブラウザの見た目が変わります

Render Phase の純粋性について、公式はこう述べています。

> Same inputs, same output. Given the same inputs, a component should always return the same JSX.
> It minds its own business. It should not change any objects or variables that existed before rendering.

この分離があるおかげで React は、Render Phase を **やり直したり、途中で破棄したり** できます。結果が気に入らなければ捨てて描き直せばよい、という自由度は、次章で扱う Fiber アーキテクチャの前提でもあります。

### 図 6.1.3 レンダーサイクルの 2 フェーズ

```mermaid
sequenceDiagram
  participant U as ユーザー操作 / state 更新
  participant R as Render Phase
  participant D as 差分計算
  participant C as Commit Phase
  participant DOM as 実 DOM

  U->>R: 再レンダー要求
  R->>R: コンポーネント関数を呼ぶ (純粋)
  R->>D: 新しい Virtual DOM
  D->>D: 前回との差分を計算
  D->>C: 変更リスト
  C->>DOM: 差分を適用 (副作用)
```

## まとめ

- Virtual DOM は **UI を JavaScript オブジェクトで表した軽量な記述** です
- `{type, props, key}` の木構造として表現されます
- 2 つ持つのは **差分を計算して、実 DOM への書き込みを最小化する** ため
- 「Virtual DOM = 速い」ではなく、本質は **宣言的 UI・バッチ更新・差分適用** の仕掛け
- 差分アルゴリズムは O(n³) ではなく、2 つのヒューリスティクスで O(n) に抑えている
- レンダーは **Render Phase（純粋）** と **Commit Phase（副作用）** の 2 段階

次章では、この差分計算を実際に担うエンジンである **Reconciler** と、その内部構造 **Fiber** を見ていきます。

## 参照ソース

- [Why did we build React? — legacy.reactjs.org (2013-06-05)](https://legacy.reactjs.org/blog/2013/06/05/why-react.html)
- [Render and Commit — react.dev](https://react.dev/learn/render-and-commit)
- [Preserving and Resetting State — react.dev](https://react.dev/learn/preserving-and-resetting-state)
- [Reconciliation — legacy.reactjs.org](https://legacy.reactjs.org/docs/reconciliation.html)
- 補助資料: Dan Abramov, [React as a UI Runtime](https://overreacted.io/react-as-a-ui-runtime/) — React コアメンテナによる解説
