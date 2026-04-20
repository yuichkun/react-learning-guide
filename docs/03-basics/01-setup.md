---
title: "3.1 開発環境 — Vite + React + TypeScript"
---

# 3.1 開発環境 — Vite + React + TypeScript

ここで掴んでほしいのは、「React アプリは 1 枚の HTML ファイルではなく、複数のファイルから成る **プロジェクト** である」という一点です。[Part 2](../02-vanilla-js/) までは 1 枚の HTML に `<script>` を書いて動かしていましたが、Part 3 からは Node.js 上のビルドツール (Vite) が JSX と TypeScript をまとめて変換し、ブラウザが読める形のコードを出力してくれます。

最初は環境構築の話が続くので地味に感じるかもしれませんが、ここを一度組んでしまえば、以降の章はこの上で動かせます。

## なぜ「開発環境」が必要なのか

ブラウザは素の JavaScript しか理解しません。一方、このサイトで扱う React のコード (JSX + TypeScript) は、そのままではブラウザに渡せません。両者の間を埋める仕事をするのが **ビルドツール** です。

- **JSX** (`<div>...</div>` のような記法) → JavaScript の関数呼び出しに変換
- **TypeScript** (`.ts` / `.tsx`) → 型チェックの後、JavaScript に変換
- **複数ファイル** (`import` / `export`) → ブラウザが読めるように束ねる

開発中は「ファイルを保存するたびにブラウザが自動で更新される」体験が欲しくなります。これを提供してくれるのが **開発サーバー** です。本サイトではこの役割を [Vite](https://vite.dev/) に任せます。

### 図 3.1.1 ブラウザが読めないものを、誰が翻訳してブラウザに届けるか

<svg viewBox="0 0 720 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="左側に TSX / TS / 複数ファイル、中央に Vite というビルドツール、右側にブラウザが並び、Vite が翻訳して届ける様子" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <!-- 左: 書くもの -->
  <text x="110" y="22" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">書くコード</text>
  <rect x="20" y="40" width="180" height="34" rx="5" fill="none" stroke="currentColor" opacity="0.55" />
  <text x="110" y="62" text-anchor="middle" font-size="12" fill="currentColor">TSX / JSX</text>
  <rect x="20" y="82" width="180" height="34" rx="5" fill="none" stroke="currentColor" opacity="0.55" />
  <text x="110" y="104" text-anchor="middle" font-size="12" fill="currentColor">TypeScript (.ts/.tsx)</text>
  <rect x="20" y="124" width="180" height="34" rx="5" fill="none" stroke="currentColor" opacity="0.55" />
  <text x="110" y="146" text-anchor="middle" font-size="12" fill="currentColor">複数ファイルの import</text>
  <text x="110" y="182" text-anchor="middle" font-size="11" fill="#c0392b" opacity="0.9">ブラウザはそのままでは読めない</text>

  <!-- 矢印 1 -->
  <path d="M 210 100 L 285 100" stroke="currentColor" fill="none" opacity="0.5" marker-end="url(#arrow-setup)" />

  <!-- 中央: Vite -->
  <rect x="290" y="60" width="140" height="80" rx="8" fill="currentColor" opacity="0.1" stroke="currentColor" />
  <text x="360" y="90" text-anchor="middle" font-size="14" font-weight="bold" fill="currentColor">Vite</text>
  <text x="360" y="110" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">JSX/TS を JS に変換</text>
  <text x="360" y="126" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">モジュールを解決</text>

  <!-- 矢印 2 -->
  <path d="M 435 100 L 510 100" stroke="currentColor" fill="none" opacity="0.5" marker-end="url(#arrow-setup)" />

  <!-- 右: ブラウザ -->
  <rect x="515" y="54" width="180" height="92" rx="6" fill="none" stroke="currentColor" opacity="0.6" />
  <rect x="515" y="54" width="180" height="18" rx="6" fill="currentColor" opacity="0.1" />
  <circle cx="527" cy="63" r="3" fill="currentColor" opacity="0.45" />
  <circle cx="537" cy="63" r="3" fill="currentColor" opacity="0.45" />
  <circle cx="547" cy="63" r="3" fill="currentColor" opacity="0.45" />
  <text x="605" y="107" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">ブラウザ</text>
  <text x="605" y="126" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">素の JS を実行</text>

  <defs>
    <marker id="arrow-setup" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" opacity="0.6" />
    </marker>
  </defs>
</svg>

## Node.js のインストール

Vite は Node.js 上で動きます。Vite 公式ドキュメントによれば動作要件は次の通りです。

> Vite requires Node.js version 20.19+, 22.12+.
>
> 出典: [vite.dev/guide](https://vite.dev/guide/)

Node.js の LTS (Long Term Support) 版を [nodejs.org](https://nodejs.org/) からダウンロードしてインストールしてください。複数の Node.js バージョンを切り替えて使う予定がある場合は、[Volta](https://volta.sh/) や [fnm](https://github.com/Schniz/fnm) のようなバージョンマネージャを検討するとよいでしょう。

インストールできたら確認します。

```bash
node -v
# v22.12.0 のようにバージョンが表示されれば OK

npm -v
# 10.x のようにバージョンが表示されれば OK
```

`npm` は Node.js に同梱されている **パッケージマネージャ** です。プロジェクトに必要なライブラリ (React など) をインストールし、管理するためのツールです。

## プロジェクトの作成

Vite + React + TypeScript のテンプレートでプロジェクトを作成します。

```bash
npm create vite@latest my-app -- --template react-ts
```

コマンドの意味を分解します。

- `npm create vite@latest` — `create-vite` というスキャフォルダ (雛形作成ツール) を、一時的にダウンロードして実行します。`@latest` は「最新版を使う」の意味です。
- `my-app` — 作成されるディレクトリ名です。好きな名前に変えて構いません。
- `--` — これ以降の引数を、`create-vite` にそのまま渡す印です。`npm` が横取りしないための区切りです。
- `--template react-ts` — 「React + TypeScript のテンプレートを使う」の指定です。

実行すると `my-app` ディレクトリが作られます。中に入って依存をインストールし、開発サーバーを起動します。

```bash
cd my-app
npm install
npm run dev
```

`npm install` は `package.json` に書かれた依存 (React 本体、Vite など) をダウンロードし、`node_modules` ディレクトリに配置します。`npm run dev` は Vite の開発サーバーを起動します。ターミナルに表示される URL (通常は `http://localhost:5173`) をブラウザで開くと、初期画面が表示されます。

## プロジェクト構造

作成直後のディレクトリ構成は次のようになります (抜粋)。

```
my-app/
├── index.html            # エントリーとなる HTML (Vite はこれをモジュールグラフの起点とする)
├── package.json          # 依存とスクリプトの定義
├── tsconfig.json         # TypeScript の設定
├── vite.config.ts        # Vite の設定
├── public/               # そのまま配信される静的ファイル
└── src/
    ├── main.tsx          # JS の起点。React を DOM に接続する
    ├── App.tsx           # 最初に表示されるコンポーネント
    └── ...
```

### 図 3.1.2 ソースからブラウザに届くまで

```mermaid
flowchart LR
  A["src/App.tsx<br/>(TSX + TS)"] --> B["Vite 開発サーバー<br/>変換 + モジュール解決"]
  C["src/main.tsx"] --> B
  D["index.html"] --> B
  B -->|HTTP| E["ブラウザ"]
  E -->|保存時に再取得| B
```

## エントリーポイントを読む

`index.html` には次のような記述があります。

```html
<!-- index.html -->
<div id="root"></div>
<script type="module" src="/src/main.tsx"></script>
```

`<div id="root"></div>` が React アプリの挿入先です。`main.tsx` がそこに React のツリーを接続します。

```tsx
// src/main.tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

`createRoot` が `#root` 要素を「React が管理する領域」に変え、そこに `<App />` をレンダーします。ここから先は React の世界です。

> `StrictMode` は開発時にコンポーネントを二重に呼び出すなどして、実装上の間違いを早めに見つけてくれる補助モードです。本番ビルドには影響しません。

## TypeScript の最小限

本サイトのコード例は原則 TypeScript (`.tsx` / `.ts`) で書きます。React で最初に出会う TypeScript の要素は、次の 2 つだけです。

### 型注釈 (type annotation)

変数や関数のパラメータに `: 型名` を書きます。

```ts
const count: number = 0
const name: string = 'React'

function add(a: number, b: number): number {
  return a + b
}
```

### interface / type (型の定義)

props の型など、オブジェクトの形を定義します。

```ts
interface User {
  id: number
  name: string
}

// type でも同じことができる
type User2 = {
  id: number
  name: string
}
```

`interface` と `type` の使い分けは、案件のコーディング規約に従えば十分です。本サイトでは `type` を主に使います。

TypeScript の公式ハンドブックは「TypeScript は JavaScript の静的型チェッカー」と位置づけています。

> The goal of TypeScript is to be a static typechecker for JavaScript programs - in other words, a tool that runs before your code runs (static) and ensures that the types of the program are correct (typechecked).
>
> 出典: [TypeScript Handbook — The TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

つまり、実行前にミスを検出してくれる補助ツールですね。React との組み合わせでは、props の型、state の型、イベントハンドラの引数の型などを書くことで、コンポーネントの契約がコードにそのまま表現されます。

## react.dev の推奨との関係

React の公式サイトは、プロジェクト作成時にフレームワーク ([Next.js](https://nextjs.org/) や [React Router v7](https://reactrouter.com/)) を使うことを推奨しています。

> If you want to build a new app or website with React, we recommend starting with a framework.
>
> 出典: [react.dev — Start a New React Project](https://react.dev/learn/start-a-new-react-project)

ただし本サイトの Part 3 では、「React の核となる概念」に集中したいので、ルーティングやサーバーサイドの仕組みを含まない Vite を選択します。Next.js などのフレームワークは [Part 5](../05-rsc-nextjs/) で扱います。

## さらに深く学ぶには

- [Vite — Getting Started](https://vite.dev/guide/) — Vite の公式ガイド。ビルド設定、プラグイン等の詳細。
- [react.dev — Start a New React Project](https://react.dev/learn/start-a-new-react-project) — フレームワークを使ったプロジェクト作成の推奨。
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) — TypeScript の入門。React と組み合わせる型の詳細は [react.dev — Using TypeScript](https://react.dev/learn/typescript) を参照。

## 参照ソース

- [Vite Guide — Getting Started (Node version requirements)](https://vite.dev/guide/#scaffolding-your-first-vite-project)
- [Vite Guide — Scaffolding Your First Vite Project](https://vite.dev/guide/#scaffolding-your-first-vite-project)
- [react.dev — Start a New React Project](https://react.dev/learn/start-a-new-react-project)
- [TypeScript Handbook — The TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
