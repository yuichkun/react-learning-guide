---
title: "2.1 題材設定 — ToDo リストの仕様"
---

# 2.1 題材設定 — ToDo リストの仕様

この Part では React を一切使わず、素の JavaScript で小さなアプリを作っていきます。題材は **ToDo リスト** です。「タスクを足す・消す・完了にする・種類ごとに絞り込む」という、どこの案件でも一度は書く形の UI ですね。

地味な題材に見えるかもしれません。でも、ToDo リストは **状態と DOM の同期** という一番厄介な問題を最短で見せてくれる、ちょうどいい大きさの題材です。ここで手を動かして積み上げる「面倒」のリストは、Part 3 以降で React のコードを読むときに「これは React が肩代わりしている仕事だ」という視点に変わります。

## 2.1.1 機能仕様

作るアプリの機能は次の 5 つです。これ以上は広げません。

1. **タスク追加** — テキスト入力にタスク名を打ち、Enter またはボタンで追加
2. **タスク削除** — 各タスク行の削除ボタンを押すと消える
3. **完了チェック** — 各タスク行のチェックボックスで、完了・未完了を切り替え
4. **フィルタ** — 「all / active / completed」の 3 つから 1 つを選ぶと、表示するタスクがその条件で絞り込まれる
5. **件数表示** — 未完了タスクの件数を画面下部に表示

完成形の見た目は次のようなイメージです。どこかで見たことがある形だと思います。

### 図 2.1.1 ToDo リストの完成イメージ

<svg viewBox="0 0 480 380" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ToDo アプリの完成形。入力欄、タスク 3 件、フィルタボタン、件数表示を上から順に配置" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <!-- outer frame -->
  <rect x="20" y="20" width="440" height="340" rx="10" fill="none" stroke="currentColor" opacity="0.45" />

  <!-- title -->
  <text x="40" y="55" font-size="18" font-weight="bold" fill="currentColor">ToDo</text>

  <!-- input + button -->
  <rect x="40" y="75" width="290" height="32" rx="4" fill="none" stroke="currentColor" opacity="0.5" />
  <text x="54" y="96" font-size="13" fill="currentColor" opacity="0.45">タスクを入力</text>
  <rect x="340" y="75" width="80" height="32" rx="4" fill="currentColor" fill-opacity="0.12" stroke="currentColor" opacity="0.45" />
  <text x="380" y="96" text-anchor="middle" font-size="13" fill="currentColor">追加</text>

  <!-- list items -->
  <!-- item 1: unchecked -->
  <rect x="40" y="125" width="16" height="16" rx="2" fill="none" stroke="currentColor" opacity="0.6" />
  <text x="66" y="138" font-size="13" fill="currentColor">牛乳を買う</text>
  <text x="410" y="138" text-anchor="middle" font-size="13" fill="currentColor" opacity="0.5">x</text>
  <line x1="40" y1="155" x2="420" y2="155" stroke="currentColor" opacity="0.15" />

  <!-- item 2: checked -->
  <rect x="40" y="167" width="16" height="16" rx="2" fill="currentColor" opacity="0.7" />
  <path d="M 43 175 L 47 179 L 53 170" stroke="#fff" stroke-width="2" fill="none" />
  <text x="66" y="180" font-size="13" fill="currentColor" opacity="0.5" text-decoration="line-through">課題を提出する</text>
  <line x1="66" y1="176" x2="175" y2="176" stroke="currentColor" opacity="0.5" />
  <text x="410" y="180" text-anchor="middle" font-size="13" fill="currentColor" opacity="0.5">x</text>
  <line x1="40" y1="197" x2="420" y2="197" stroke="currentColor" opacity="0.15" />

  <!-- item 3: unchecked -->
  <rect x="40" y="209" width="16" height="16" rx="2" fill="none" stroke="currentColor" opacity="0.6" />
  <text x="66" y="222" font-size="13" fill="currentColor">React の章を読む</text>
  <text x="410" y="222" text-anchor="middle" font-size="13" fill="currentColor" opacity="0.5">x</text>
  <line x1="40" y1="239" x2="420" y2="239" stroke="currentColor" opacity="0.15" />

  <!-- filter buttons -->
  <rect x="40" y="262" width="60" height="28" rx="4" fill="currentColor" fill-opacity="0.18" stroke="currentColor" opacity="0.55" />
  <text x="70" y="280" text-anchor="middle" font-size="12" font-weight="bold" fill="currentColor">all</text>

  <rect x="108" y="262" width="70" height="28" rx="4" fill="none" stroke="currentColor" opacity="0.4" />
  <text x="143" y="280" text-anchor="middle" font-size="12" fill="currentColor" opacity="0.75">active</text>

  <rect x="186" y="262" width="100" height="28" rx="4" fill="none" stroke="currentColor" opacity="0.4" />
  <text x="236" y="280" text-anchor="middle" font-size="12" fill="currentColor" opacity="0.75">completed</text>

  <!-- count -->
  <text x="40" y="325" font-size="13" fill="currentColor" opacity="0.75">未完了: 2 件</text>

  <!-- legend note -->
  <text x="240" y="350" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.5">※ スタイルは最小限。機能の把握が目的のモックアップです。</text>
</svg>

## 2.1.2 データ構造

画面に出るもののうち、ユーザー操作で変わる情報（＝状態）は 2 つだけです。

- **タスクの配列**
- **選ばれているフィルタ**

タスク 1 件を表すオブジェクトはこんな形にします。

```js
{
  id: 1,              // タスクごとに一意な数値
  text: "牛乳を買う",   // 表示するテキスト
  completed: false,   // 完了フラグ
}
```

アプリ全体の状態は、次の 2 つの変数にまとめます。

```js
let todos = [];          // { id, text, completed } の配列
let filter = "all";      // "all" | "active" | "completed"
```

`id` はタスクごとに重複しない値です。配列内の位置（index）で識別すると、並び替えや削除で番号がずれて事故が起きやすいので、別に一意な番号を持たせます。ここでは単純に 1 からの連番で十分です。

### 図 2.1.2 状態と画面の関係

```mermaid
classDiagram
    class AppState {
        +todos: Todo[]
        +filter: "all" | "active" | "completed"
    }
    class Todo {
        +id: number
        +text: string
        +completed: boolean
    }
    class Screen {
        入力フィールド
        タスク一覧
        フィルタボタン
        件数表示
    }
    AppState --> Todo : 0..n
    AppState ..> Screen : 描画
```

「状態 → 画面」の向きは、理屈のうえでは一方通行です。ユーザー操作で状態を書き換え、それを元に画面を作り直せば、画面と状態はずれないはず。Part 2 では、この理屈が **素の JavaScript では素直に書けない** ことを、手を動かしながら確かめていきます。

## 2.1.3 なぜ ToDo リストか

案件で React を使う画面の多くは、次の要素の組み合わせでできています。

- **リストの表示** — API から取ってきたデータを並べる
- **要素の追加・削除・編集** — ユーザー操作で配列が増減する
- **絞り込み・並び替え** — 同じデータから見える形を切り替える
- **入力フォーム** — ユーザーからの文字入力を受けて状態に反映する

ToDo リストはこの 4 つをすべて含みます。規模が小さいので、1 ファイルで完結させても、UI 構築で出会う操作の大半が登場します。「小さすぎて現実味がない」と思われがちですが、**状態と DOM の同期** という最も厄介な問題を最短距離で露出させられる、良い題材なのです。

### 図 2.1.3 ToDo に含まれる UI 要素の種類

<svg viewBox="0 0 720 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="リスト表示・追加削除・絞り込み・入力フォームの 4 要素が ToDo に集約されている図" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <!-- center ToDo circle -->
  <circle cx="360" cy="110" r="54" fill="currentColor" fill-opacity="0.1" stroke="currentColor" opacity="0.6" />
  <text x="360" y="105" text-anchor="middle" font-size="15" font-weight="bold" fill="currentColor">ToDo</text>
  <text x="360" y="124" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">1 画面にすべて</text>

  <!-- four surrounding boxes -->
  <!-- top-left: list -->
  <rect x="40" y="20" width="180" height="60" rx="8" fill="none" stroke="currentColor" opacity="0.5" />
  <text x="130" y="44" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">リストの表示</text>
  <text x="130" y="65" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">配列 → 画面</text>

  <!-- top-right: add/delete -->
  <rect x="500" y="20" width="180" height="60" rx="8" fill="none" stroke="currentColor" opacity="0.5" />
  <text x="590" y="44" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">追加・削除・編集</text>
  <text x="590" y="65" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">配列の増減</text>

  <!-- bottom-left: filter -->
  <rect x="40" y="140" width="180" height="60" rx="8" fill="none" stroke="currentColor" opacity="0.5" />
  <text x="130" y="164" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">絞り込み</text>
  <text x="130" y="185" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">同じデータの見え方変更</text>

  <!-- bottom-right: input form -->
  <rect x="500" y="140" width="180" height="60" rx="8" fill="none" stroke="currentColor" opacity="0.5" />
  <text x="590" y="164" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">入力フォーム</text>
  <text x="590" y="185" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">文字入力 → 状態</text>

  <!-- connecting lines -->
  <line x1="220" y1="50" x2="308" y2="95" stroke="currentColor" opacity="0.35" />
  <line x1="500" y1="50" x2="412" y2="95" stroke="currentColor" opacity="0.35" />
  <line x1="220" y1="170" x2="308" y2="125" stroke="currentColor" opacity="0.35" />
  <line x1="500" y1="170" x2="412" y2="125" stroke="currentColor" opacity="0.35" />
</svg>

## 2.1.4 この Part の動かし方

これから書くコードはすべて、ブラウザだけで動きます。Node.js や npm は使いません。手元で試すには、任意のディレクトリに `index.html` を 1 つ作り、そのファイルをブラウザで開くだけで動作します。

```bash
# 動かし方（参考）
# 1. 任意のディレクトリに index.html を作る
# 2. ファイルを保存した状態で、ブラウザのアドレスバーに file:// のパスを打つ
#    もしくはファイルをダブルクリックする
```

章ごとに提示するコードは、特に断りがない限り `index.html` の中身を全面的に書き換える前提です。

次章から、まずは最も単純な「全部作り直す」方式で実装してみましょう。ここでは動くことを最優先にします。

## 参照ソース

- [MDN Web Docs — `Document` インターフェース](https://developer.mozilla.org/en-US/docs/Web/API/Document)
- [MDN Web Docs — `Element` インターフェース](https://developer.mozilla.org/en-US/docs/Web/API/Element)
- [MDN Web Docs — `Node` インターフェース](https://developer.mozilla.org/en-US/docs/Web/API/Node)
