---
title: "5.1 なぜ Server Components が生まれたか"
---

# 5.1 なぜ Server Components が生まれたか

Part 3 と Part 4 で見てきた React は、ブラウザの中で動く SPA（Single Page Application）の形でした。最初の HTML はほぼ空で、JavaScript を読み込んでから画面を描き始める、というやり方です。これはこれで柔軟な仕組みなのですが、アプリの規模が大きくなってくると、ちょっと困ったことがいくつか顔を出してきます。Server Components（以降 RSC）は、その困りごとをまた別の角度から片付けるための仕組みだと思ってください。

この章では RSC の仕様そのものよりも、まず **「なぜ必要になったのか」** の方を先に押さえておきます。API の具体的な使い方は [5.2 Server vs Client](./02-server-vs-client)、[5.3 Next.js App Router](./03-nextjs-app-router) で扱います。

## 5.1.1 SPA で起きる 4 つの困りごと

SPA というスタイルを選んだ時点で、ほぼ自動的についてくる問題がいくつかあります。一つずつ見ていきましょう。

### (1) 初回表示までの時間

SPA では、ブラウザが次のステップを順番にこなす必要があります。

1. HTML を受け取る（中身はほぼ空）
2. JavaScript バンドルをダウンロードする
3. JavaScript を parse / compile する
4. React が実行され、コンポーネントをレンダーする
5. `fetch` でデータを取りに行く
6. 受け取ったデータで再レンダーして、ようやく画面が埋まる

ユーザーが「内容が読める」 状態になるまでに踏む段数が多く、バンドルが大きくなるほど各段階の時間が積み重なっていきます。

### (2) クライアントに届く JavaScript の量

SPA では、画面を作るために必要なコードは **全部クライアントに届きます**。Markdown レンダラーやシンタックスハイライトのような「重いけれど 1 回表示するためだけに使うライブラリ」も、すべてユーザーのブラウザにダウンロードされます。その結果、通信量もメモリも増えてしまいます。

### (3) SEO と SNS プレビュー

SPA では最初の HTML がほぼ空なので、検索エンジンや SNS のクローラーは「まだ中身がない」 状態の HTML を読むことになります。クローラーが JavaScript を実行してくれるケースもあるにはあるのですが、挙動はクローラーごとにまちまちです。サーバー側で HTML を組み立ててから返す方が、中身は確実に伝わります。

### (4) データ取得のウォーターフォール

SPA ではコンポーネントがレンダーされて初めて `useEffect` の中で `fetch` が走ります。親が先に読まれ、親の結果を使って子がさらに次を読む、という形になると **ネットワーク通信が直列につながっていく** ことになります。

### 図 5.1.1 SPA のデータ取得ウォーターフォール

```mermaid
sequenceDiagram
    participant Browser
    participant CDN as CDN (HTML/JS)
    participant API as API サーバー

    Browser->>CDN: 1. HTML を要求
    CDN-->>Browser: 空に近い HTML
    Browser->>CDN: 2. JS バンドル
    CDN-->>Browser: バンドル本体
    Note over Browser: parse / execute / render
    Browser->>API: 3. 親のデータを fetch
    API-->>Browser: データ
    Note over Browser: 親が再レンダー → 子が初めて動く
    Browser->>API: 4. 子のデータを fetch
    API-->>Browser: データ
    Note over Browser: ようやく画面が完成
```

縦方向の段数がそのまま、ユーザーの待ち時間に変わっていきます。

### 図 5.1.2 SPA と RSC の表示パイプライン比較

SPA と RSC では、「最初の表示が画面に出るまで」 のパイプラインがずいぶん違います。時間軸で並べると、違いがより見やすくなります。

<svg viewBox="0 0 760 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="SPA では HTML 空、JS 配信、parse、レンダー、fetch、再レンダーと段数が多く、RSC ではサーバーで HTML を組み立ててから配信するため段数が少ない比較図" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <!-- 時間軸 -->
  <text x="20" y="22" font-size="12" fill="currentColor" opacity="0.6">時間 →</text>
  <line x1="20" y1="30" x2="740" y2="30" stroke="currentColor" opacity="0.2" />

  <!-- SPA 行 -->
  <text x="20" y="70" font-size="14" font-weight="bold" fill="currentColor">SPA</text>
  <text x="20" y="88" font-size="11" fill="currentColor" opacity="0.7">（ユーザーが内容を読めるまで）</text>

  <rect x="110" y="52" width="85" height="34" rx="4" fill="#888" opacity="0.18" stroke="currentColor" />
  <text x="152" y="74" text-anchor="middle" font-size="12" fill="currentColor">空 HTML</text>

  <rect x="200" y="52" width="110" height="34" rx="4" fill="#888" opacity="0.18" stroke="currentColor" />
  <text x="255" y="74" text-anchor="middle" font-size="12" fill="currentColor">JS ダウンロード</text>

  <rect x="315" y="52" width="90" height="34" rx="4" fill="#888" opacity="0.18" stroke="currentColor" />
  <text x="360" y="74" text-anchor="middle" font-size="12" fill="currentColor">parse</text>

  <rect x="410" y="52" width="90" height="34" rx="4" fill="#888" opacity="0.18" stroke="currentColor" />
  <text x="455" y="74" text-anchor="middle" font-size="12" fill="currentColor">レンダー</text>

  <rect x="505" y="52" width="100" height="34" rx="4" fill="#888" opacity="0.18" stroke="currentColor" />
  <text x="555" y="74" text-anchor="middle" font-size="12" fill="currentColor">fetch</text>

  <rect x="610" y="52" width="110" height="34" rx="4" fill="#3498db" opacity="0.25" stroke="currentColor" />
  <text x="665" y="74" text-anchor="middle" font-size="12" fill="currentColor">再レンダー</text>

  <text x="665" y="105" text-anchor="middle" font-size="11" fill="#3498db">ここで読める</text>

  <!-- 区切り線 -->
  <line x1="20" y1="140" x2="740" y2="140" stroke="currentColor" opacity="0.15" stroke-dasharray="4 4" />

  <!-- RSC 行 -->
  <text x="20" y="180" font-size="14" font-weight="bold" fill="currentColor">RSC</text>
  <text x="20" y="198" font-size="11" fill="currentColor" opacity="0.7">（ユーザーが内容を読めるまで）</text>

  <rect x="110" y="162" width="200" height="34" rx="4" fill="#27ae60" opacity="0.22" stroke="currentColor" />
  <text x="210" y="184" text-anchor="middle" font-size="12" fill="currentColor">サーバーでレンダー＋fetch</text>

  <rect x="315" y="162" width="180" height="34" rx="4" fill="#3498db" opacity="0.25" stroke="currentColor" />
  <text x="405" y="184" text-anchor="middle" font-size="12" fill="currentColor">中身入り HTML を配信</text>

  <text x="405" y="215" text-anchor="middle" font-size="11" fill="#3498db">ここで読める</text>

  <rect x="500" y="162" width="135" height="34" rx="4" fill="#888" opacity="0.18" stroke="currentColor" stroke-dasharray="3 3" />
  <text x="567" y="184" text-anchor="middle" font-size="12" fill="currentColor">Client JS（必要な分だけ）</text>

  <text x="567" y="215" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.65">インタラクション用</text>

  <!-- 注釈 -->
  <line x1="20" y1="250" x2="740" y2="250" stroke="currentColor" opacity="0.15" />
  <text x="20" y="275" font-size="12" fill="currentColor" opacity="0.8">・SPA は「JS が走り終わってから fetch、そこからさらに再レンダー」 で段数が増えます</text>
  <text x="20" y="295" font-size="12" fill="currentColor" opacity="0.8">・RSC はサーバーでレンダーとデータ取得が済んでから HTML が届くため、読める時点が早く来ます</text>
  <text x="20" y="315" font-size="12" fill="currentColor" opacity="0.8">・RSC でも「触れる」 部分には Client JS が必要ですが、バンドルは必要最小限で済みます</text>
</svg>

## 5.1.2 RSC のアイデア

RSC は、上の問題に対して「コンポーネントの **一部** をサーバーで実行して、その結果だけをブラウザに送る」 という切り口で答えを出します。

react.dev では次のように説明されています。

> Server Components are a new type of Component that renders ahead of time, before bundling, in an environment separate from your client app or SSR server.（react.dev / Server Components）

ポイントは **バンドルされる前に**、 しかも **別の環境で** レンダーされる、というところです。従来の SSR（Server-Side Rendering）が「同じコンポーネントをサーバーで 1 回、クライアントでもう 1 回実行する」 ものだったのに対し、Server Components は **そもそもクライアントでは動かない** コンポーネントを用意する、という発想です。

整理すると、コンポーネントは次の 2 種類に分かれます。

| 種類 | 走る場所 | バンドルに含まれる？ |
|------|---------|---------------------|
| Server Component | サーバー（ビルド時 or リクエスト時） | 含まれない |
| Client Component | サーバー（初回 HTML）+ ブラウザ | 含まれる |

Server Component は、最終的に「レンダー済みの結果」 だけがブラウザに届きます。コンポーネントのロジックや、ロジックが使っていたライブラリ（たとえば Markdown パーサー）は、クライアントのバンドルには一切入りません。

### 図 5.1.3 Server Component が返すもの

```mermaid
flowchart LR
    subgraph Server["サーバー"]
        SC["Server Component<br/>(DB 読み込み等を含む)"]
        Lib["重いライブラリ<br/>(marked 等)"]
        SC --> Lib
    end
    subgraph Browser["ブラウザ"]
        Payload["RSC Payload<br/>(描画結果 + Client Component の参照)"]
        CC["Client Component<br/>(バンドル済 JS)"]
    end
    SC -->|シリアライズして送信| Payload
    Payload --> CC
```

Client Component のコードは、これまで通りブラウザに届きます。違うのは「Server Component の実装と、その依存ライブラリは送らない」 という点です。

## 5.1.3 Server Component で何ができるか

サーバー側で実行される以上、サーバー側のリソースを直に使えます。react.dev から引くと、Server Component は次のようなことができます。

- データベースやファイルシステムに直接アクセスする
- CMS や API からデータを取る
- 秘密情報（API キー・認証トークン）を扱う
- 重いライブラリをサーバー側でだけ使って、結果を返す

これらは **クライアントにコードが届かない** ので、セキュリティとバンドルサイズの両方に効いてきます。

逆に、Server Component でできないこともあります。

- `useState` や `useEffect` などの「クライアント用フック」
- `onClick` のようなイベントハンドラ
- `window` や `document` などのブラウザ API

これらは実行される場所が「ブラウザ」 のものなので、サーバーでは意味を持ちません。インタラクションが要る部分は、Client Component として分けて書くことになります。境界の設計は [5.2](./02-server-vs-client) で詳しく扱います。

## 5.1.4 React 19 と RSC の関係

[react.dev/blog/2024/12/05/react-19](https://react.dev/blog/2024/12/05/react-19) には次のような記述があります。

> React 19 includes all of the React Server Components features included from the Canary channel.

つまり RSC は React 19 で **安定版に入った** 機能です。ただし同じ記事には、RSC を実装するためのフレームワーク向け API はセマンティックバージョニングに従わない可能性がある、という注意書きもあります。

> While React Server Components in React 19 are stable and will not break between minor versions, the underlying APIs used to implement a React Server Components bundler or framework do not follow semver and may break between minors in React 19.x.

この「フレームワーク向けには動く可能性がある」 という線引きは大事なポイントです。**アプリケーション開発者が直接 RSC のランタイム API を触ることはありません**。代わりにフレームワーク（代表は Next.js App Router）が RSC の仕組みを組み込んでくれていて、開発者は「この `page.tsx` は Server Component」「ここから下は Client Component」 という形で使っていきます。

RSC を実用するための主要な選択肢は、次の通りです。

| フレームワーク | 方針 |
|--------------|------|
| Next.js App Router | `app/` 以下が RSC ベース。この Part の後続章で扱います |
| Waku | 最小構成で RSC を体験できる |

本サイトでは Next.js App Router を基準にしていきますが、RSC そのものは React 側の概念なので、他のフレームワークでも用語はおおむね共通です。

## 5.1.5 RSC を使うと何が変わるか

最後に、冒頭で挙げた「SPA の 4 つの困りごと」 が RSC だとどう扱われるかを並べておきます。

| 困りごと | RSC の扱い |
|---------|-----------|
| 初回表示が遅い | 初期 HTML に内容が入った状態で届く（JS ダウンロード前に読める） |
| バンドルが大きい | Server Component とその依存はバンドルに入らない |
| SEO / SNS | サーバーが HTML を組み立てるため、クローラーが読める |
| ウォーターフォール | データ取得がサーバー側で閉じるため、ブラウザ ↔ API の往復が減る |

逆に、RSC が **苦手な** こともあります。

- 画面の大半がユーザー操作で動的に変わる UI（ダッシュボード、リアルタイムエディタなど）は、従来通り Client Component 中心で書く方が自然です
- サーバーを持たない完全静的サイトで、ビルド時に全部書き出す運用で済むなら、 SPA でも十分です

「とにかく RSC にすれば速い」 というものではなく、「画面のどこが静的に決まり、どこがユーザー操作で変わるか」 を切り分ける設計が必要になります。次の章では、その切り分け方を具体的に見ていきましょう。

## 参照ソース

- [React Server Components — react.dev](https://react.dev/reference/rsc/server-components)
- [React v19 (2024-12-05) — react.dev/blog](https://react.dev/blog/2024/12/05/react-19)
- [`'use client'` — react.dev](https://react.dev/reference/rsc/use-client)
- [Next.js Docs — Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
