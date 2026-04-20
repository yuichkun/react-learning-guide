---
title: "2.5 React が自動化していること"
---

# 2.5 React が自動化していること

ここまでの [2.2](./02-first-implementation) / [2.3](./03-diff-by-hand) / [2.4](./04-sync-bugs) で、ToDo リストを素の JavaScript で実装してきました。全消去式から差分更新式に書き換え、さらに「同期バグ」の例を見ました。

この章では、そこで書いた仕事と、つまずいたポイントを整理します。それぞれが React のどの機能に対応するのかを先取りするのが目的です。Part 3 以降で新しい用語を見たときに、「ああ、あの面倒の代替だ」と位置づけられるようにしておきましょう。

## 2.5.1 手書きで書いた仕事の一覧

Part 2 を通じて、次の 5 つを自分の手で書きました。

| 手書きした仕事 | 登場した章 | 何を書いたか |
|--------------|----------|------------|
| 1. 状態 → DOM のマッピング | 2.2 / 2.3 | `render` 関数の中で `todos` 配列を走査し、`li` を作る |
| 2. 差分計算 | 2.3 | 既存 `li` と新しい `todos` を `id` で突き合わせて挿入・更新・削除 |
| 3. イベントハンドラの寿命管理 | 2.3 / 2.4 | 作成時に 1 度だけ登録、更新時は登録しない |
| 4. 状態更新後の再描画トリガ | 2.2 / 2.4 | 状態を変えた各所で `render()` を呼ぶ |
| 5. 安全なテキスト挿入 | 2.4 | `innerHTML` ではなく `textContent` / `createElement` を使う |

これらは 1 行コードではなく、ルールや習慣の集合です。ルールを破ると同期バグに直結します。ここがしんどいところですね。

## 2.5.2 それぞれが React のどの機能に置き換わるか

上の 5 つが React では何に対応するのかを見ていきます。各項目は Part 3 以降で詳しく扱うので、ここではリンクと 1〜2 文の要約に留めます。

### (1) 状態 → DOM のマッピング → JSX

`render` 関数の中で `createElement("li")` を延々と呼んでいた箇所は、React では **JSX** で書きます。

```tsx
// React の場合（Part 3 で登場）
function TodoItem({ todo, onToggle, onDelete }) {
  return (
    <li className={todo.completed ? "completed" : ""}>
      <input type="checkbox" checked={todo.completed} onChange={onToggle} />
      <span>{todo.text}</span>
      <button onClick={onDelete}>x</button>
    </li>
  );
}
```

見た目は HTML に似ていますが、実体は `React.createElement(...)` への関数呼び出しに変換されます。DOM を作る命令を自分で書かず、**「UI はこうあるべき」という宣言** を書くだけにします。詳細は [3.2 JSX の本質](../03-basics/02-jsx) で扱います。

### (2) 差分計算 → Virtual DOM と Reconciliation

2.3 で手書きした「既存要素との突き合わせ」は、React では内部の **Virtual DOM** と **Reconciliation** が担当します。

- 開発者はレンダーのたびに「今こう見えるべき」を返すだけ
- React は前回の結果と今回の結果を比較し、差分だけを実 DOM に反映する

React 公式 legacy ブログ（2013）は、この考え方を次のように説明しています。

> The data returned from render is neither a string nor a DOM node — it's a lightweight description of what the DOM should look like.
> （render が返すのは文字列でも DOM ノードでもない。DOM がどうあるべきかの軽量な記述である）

差分計算はアルゴリズムと内部データ構造に踏み込むテーマです。概念的な骨格は [6.1 Virtual DOM のアイデア](../06-internals/01-virtual-dom) と [6.2 Reconciliation と Fiber](../06-internals/02-reconciliation-fiber) で扱います。

なお、リスト描画で「どの要素を同じとみなすか」は React でも自分で伝える必要があります。2.3 で `li.dataset.id` に `todo.id` を書き込んだのと同じ発想が、React では `key` プロパティに対応します。詳細は [3.7 リストと key — なぜ必要か](../03-basics/07-lists-keys) にあります。

### (3) イベントハンドラの寿命管理 → 合成イベントと宣言的登録

React では `<button onClick={handleClick}>` と JSX に書くだけで済み、`addEventListener` と `removeEventListener` のペアを自分で揃える必要はありません。ハンドラの登録・解除は React が要素の生成・破棄に合わせて自動で行います。

React 内部ではイベントは **合成イベント（SyntheticEvent）** としてルートで 1 度だけ受け、適切なハンドラへ振り分けます。これは Part 4 / Part 6 で触れますが、読者の側から見える振る舞いは「JSX に書くだけで済む」という点に尽きます。

二重登録や、DOM から外した要素にハンドラが残る問題は、そもそも開発者が登録を書かないので起きません。

### (4) 状態更新後の再描画トリガ → `useState` とレンダースケジューリング

Vanilla JS では「状態を変えたら最後に `render()`」というルールを人間が守りました。React では、**状態を更新する API を呼ぶことが、そのままレンダーの依頼になる** 設計です。

```tsx
// Part 3 で登場
const [todos, setTodos] = useState([]);

function addTodo(text) {
  setTodos([...todos, { id: nextId++, text, completed: false }]);
  // この呼び出しが自動で再レンダーをスケジュールする。自分で render を呼ばない
}
```

詳細は [3.4 状態 (state) — Reactに再レンダーを依頼する唯一の方法](../03-basics/04-usestate) にあります。再レンダーのタイミング制御（バッチ処理、優先度）までは内部実装なので、[6.2 Reconciliation と Fiber](../06-internals/02-reconciliation-fiber) でまとめます。

### (5) 安全なテキスト挿入 → JSX のエスケープ

React は JSX の `{expression}` に入った文字列を、デフォルトで HTML エスケープします。

```tsx
// 安全: どんな文字列が入っても HTML として解釈されない
<span>{todo.text}</span>
```

`<img src=x onerror=...>` という形の文字列が `todo.text` に入っても、画面にはその文字列が **そのまま表示されるだけ** です。スクリプトとして実行はされません。Vanilla JS で `innerHTML` に頼ろうとした瞬間に背負う XSS リスクを、React では既定で回避できます。

（ただし React にも、意図的に危険な挿入をする `dangerouslySetInnerHTML` という API があります。名前が長いのは「使うときは一度立ち止まる」という合図だと捉えてください。[`dangerouslySetInnerHTML` の詳細](https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html) は公式リファレンスに譲ります。）

## 2.5.3 対応表

### 図 2.5.1 Vanilla JS で手書きした仕事と React の対応

```mermaid
flowchart LR
    subgraph Vanilla["Vanilla JS で手書き"]
        V1["createElement<br/>+ appendChild"]
        V2["dataset.id で<br/>差分突き合わせ"]
        V3["add/removeEventListener"]
        V4["render 関数を<br/>自分で呼ぶ"]
        V5["textContent で<br/>エスケープ"]
    end
    subgraph React["React が担当"]
        R1["JSX"]
        R2["Virtual DOM +<br/>Reconciliation + key"]
        R3["JSX の onXxx<br/>＝自動登録"]
        R4["useState / setState<br/>＝レンダー依頼"]
        R5["JSX の {} は<br/>自動エスケープ"]
    end
    V1 --> R1
    V2 --> R2
    V3 --> R3
    V4 --> R4
    V5 --> R5
```

上の図を、もう少し「見て腑に落ちる」形に並べ直したのが次の図です。左が Part 2 で手で書いた仕事、右が Part 3 以降で React が引き受ける仕事。線が 1 本ずつ対応しています。

### 図 2.5.2 手作業と自動化の対応（視覚版）

<svg viewBox="0 0 780 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Vanilla JS で手書きした 5 つの仕事と、React でそれが置き換わる機能を左右に並べた対応図" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <defs>
    <marker id="p25-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" opacity="0.55" />
    </marker>
  </defs>

  <!-- Left header -->
  <rect x="20" y="10" width="300" height="36" rx="6" fill="#c0392b" fill-opacity="0.1" stroke="#c0392b" opacity="0.7" />
  <text x="170" y="34" text-anchor="middle" font-size="14" font-weight="bold" fill="currentColor">Vanilla JS で手書き</text>

  <!-- Right header -->
  <rect x="460" y="10" width="300" height="36" rx="6" fill="#27ae60" fill-opacity="0.1" stroke="#27ae60" opacity="0.7" />
  <text x="610" y="34" text-anchor="middle" font-size="14" font-weight="bold" fill="currentColor">React が自動で担当</text>

  <!-- Row 1 -->
  <rect x="20" y="66" width="300" height="46" rx="6" fill="none" stroke="currentColor" opacity="0.5" />
  <text x="40" y="86" font-size="12" font-weight="bold" fill="currentColor">1. 状態 → DOM のマッピング</text>
  <text x="40" y="104" font-size="11" fill="currentColor" opacity="0.7">createElement + appendChild を延々と</text>

  <line x1="325" y1="89" x2="455" y2="89" stroke="currentColor" opacity="0.55" marker-end="url(#p25-arrow)" />

  <rect x="460" y="66" width="300" height="46" rx="6" fill="none" stroke="currentColor" opacity="0.5" />
  <text x="480" y="86" font-size="12" font-weight="bold" fill="currentColor">JSX</text>
  <text x="480" y="104" font-size="11" fill="currentColor" opacity="0.7">「こう見えるべき」を書くだけ</text>

  <!-- Row 2 -->
  <rect x="20" y="122" width="300" height="46" rx="6" fill="none" stroke="currentColor" opacity="0.5" />
  <text x="40" y="142" font-size="12" font-weight="bold" fill="currentColor">2. 差分計算</text>
  <text x="40" y="160" font-size="11" fill="currentColor" opacity="0.7">dataset.id で突合 / 60 行手書き</text>

  <line x1="325" y1="145" x2="455" y2="145" stroke="currentColor" opacity="0.55" marker-end="url(#p25-arrow)" />

  <rect x="460" y="122" width="300" height="46" rx="6" fill="none" stroke="currentColor" opacity="0.5" />
  <text x="480" y="142" font-size="12" font-weight="bold" fill="currentColor">Virtual DOM + Reconciliation</text>
  <text x="480" y="160" font-size="11" fill="currentColor" opacity="0.7">key プロパティで要素を識別</text>

  <!-- Row 3 -->
  <rect x="20" y="178" width="300" height="46" rx="6" fill="none" stroke="currentColor" opacity="0.5" />
  <text x="40" y="198" font-size="12" font-weight="bold" fill="currentColor">3. ハンドラの寿命管理</text>
  <text x="40" y="216" font-size="11" fill="currentColor" opacity="0.7">add / remove の対を自分で揃える</text>

  <line x1="325" y1="201" x2="455" y2="201" stroke="currentColor" opacity="0.55" marker-end="url(#p25-arrow)" />

  <rect x="460" y="178" width="300" height="46" rx="6" fill="none" stroke="currentColor" opacity="0.5" />
  <text x="480" y="198" font-size="12" font-weight="bold" fill="currentColor">JSX の onXxx（自動登録）</text>
  <text x="480" y="216" font-size="11" fill="currentColor" opacity="0.7">合成イベントでルートに集約</text>

  <!-- Row 4 -->
  <rect x="20" y="234" width="300" height="46" rx="6" fill="none" stroke="currentColor" opacity="0.5" />
  <text x="40" y="254" font-size="12" font-weight="bold" fill="currentColor">4. 再描画のトリガ</text>
  <text x="40" y="272" font-size="11" fill="currentColor" opacity="0.7">各所で render() を呼ぶ（忘れがち）</text>

  <line x1="325" y1="257" x2="455" y2="257" stroke="currentColor" opacity="0.55" marker-end="url(#p25-arrow)" />

  <rect x="460" y="234" width="300" height="46" rx="6" fill="none" stroke="currentColor" opacity="0.5" />
  <text x="480" y="254" font-size="12" font-weight="bold" fill="currentColor">useState / setState</text>
  <text x="480" y="272" font-size="11" fill="currentColor" opacity="0.7">呼ぶこと自体が再レンダー依頼</text>

  <!-- Row 5 -->
  <rect x="20" y="290" width="300" height="46" rx="6" fill="none" stroke="currentColor" opacity="0.5" />
  <text x="40" y="310" font-size="12" font-weight="bold" fill="currentColor">5. 安全なテキスト挿入</text>
  <text x="40" y="328" font-size="11" fill="currentColor" opacity="0.7">innerHTML 禁止のルール徹底</text>

  <line x1="325" y1="313" x2="455" y2="313" stroke="currentColor" opacity="0.55" marker-end="url(#p25-arrow)" />

  <rect x="460" y="290" width="300" height="46" rx="6" fill="none" stroke="currentColor" opacity="0.5" />
  <text x="480" y="310" font-size="12" font-weight="bold" fill="currentColor">JSX の {} は自動エスケープ</text>
  <text x="480" y="328" font-size="11" fill="currentColor" opacity="0.7">意図的な危険挿入だけ別名 API</text>
</svg>

この図が、Part 2 の全体を 1 枚にまとめた見取り図です。Part 3 以降を読んでいて「あれ、これ何のためにあるんだっけ」と迷ったら、この図に戻ってきてもらえればと思います。

## 2.5.4 宣言的 UI という言い方

ここまでの 5 点をひとことでまとめると「宣言的 UI」になります。

- **命令的 (imperative)** — 「どう動かすか」を 1 手ずつ書く。`createElement` → `appendChild` → `addEventListener` → ...
- **宣言的 (declarative)** — 「今こう見えるべきだ」を書く。その状態に DOM を合わせるのは、フレームワーク側の仕事。

Vanilla JS で UI を書き始めると、最初はコード量が少なく見えます。でも機能が増えるにつれて **状態と DOM の同期ロジック** が膨らみ、ほとんどのバグがそこから出てきます。React はその同期を自動化することで、開発者の注意を「状態の設計」と「状態からの UI 記述」に集中させる、という発想のフレームワークです。

## 2.5.5 Vanilla JS 版の完成形を手元で走らせる

比較の基準として、Part 2 で作った Vanilla JS 版の完成コード（2.3 の差分更新版）を手元で動かしておくことをおすすめします。手順は単純です。

1. 任意のフォルダに `index.html` を作る
2. [2.2 Vanilla JS 実装](./02-first-implementation) と [2.3 差分更新を手で書く](./03-diff-by-hand) のコードを貼り込む（HTML 本体と、末尾に `<script>` タグで JavaScript）
3. ブラウザでそのファイルを直接開く（ダブルクリックで十分）

ビルドツールやサーバーは不要です。`index.html` 1 枚で完結します。以降の章で React 側のコードと並べて比較する際、この Vanilla JS 版を開き直せるようにしておくと便利です。

## 2.5.6 次の Part へ

Part 3 では環境セットアップから始めて、React の最小構成を書きます。ここまでで感じた「面倒」の 1 つずつが消えていく様子を確かめてください。まずは [3.1 開発環境 — Vite + React + TypeScript](../03-basics/01-setup) から進みましょう。

## 参照ソース

- [Why did we build React? (React 公式 legacy ブログ、2013)](https://legacy.reactjs.org/blog/2013/06/05/why-react.html)
- [MDN — `Element.innerHTML`（XSS についての警告）](https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML)
- [MDN — `EventTarget.addEventListener`](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener)
- [MDN — `Document.createElement`](https://developer.mozilla.org/en-US/docs/Web/API/Document/createElement)
