---
title: "7.4 スタイリング — Tailwind / CSS Modules / styled-components"
---

# 7.4 スタイリング — Tailwind / CSS Modules / styled-components

React 本体はスタイルの貼り方を規定していません。インラインの `style` 属性にオブジェクトを渡す書き方も、普通の CSS ファイルを `import "./app.css"` で読み込むのも、どちらも動きます。

```tsx
<div style={{ color: "red" }}>Hello</div>
```

ただしアプリが大きくなると、「CSS のスコープ管理」「デザインシステムとの統合」「サーバーコンポーネント (RSC) 対応」などの課題が出てきて、何らかの仕組みが欲しくなります。

案件でよく出会う選択肢は 3 つです。

1. **Tailwind CSS** — Utility First。HTML にクラスを並べるだけで済みます。
2. **CSS Modules** — 素の CSS + 自動スコープ化。Vite にビルトインです。
3. **styled-components (CSS-in-JS)** — JS の中に CSS を書きます。コンポーネントと 1:1 で対応します。

どれが「正解」というわけではなく、案件のデザインシステム、既存コード、チームの好み、RSC を使うかどうかで判断することになります。

### 図 7.4.1 スタイルを書く「場所」が 3 つのアプローチで違う

<svg viewBox="0 0 720 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Tailwind は HTML の className に、CSS Modules は別 CSS ファイルに、styled-components は JS の中にスタイルを書くという 3 つのアプローチの比較" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <rect x="20" y="30" width="220" height="220" fill="none" stroke="currentColor" opacity="0.6" rx="10" />
  <text x="130" y="54" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">Tailwind CSS</text>
  <text x="130" y="74" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">HTML の className に書く</text>
  <rect x="40" y="90" width="180" height="110" fill="#888" opacity="0.1" stroke="currentColor" rx="6" />
  <text x="130" y="114" text-anchor="middle" font-size="11" fill="currentColor">&lt;h1</text>
  <text x="130" y="134" text-anchor="middle" font-size="11" fill="currentColor">  className=</text>
  <text x="130" y="154" text-anchor="middle" font-size="11" fill="#3498db">  "text-3xl</text>
  <text x="130" y="172" text-anchor="middle" font-size="11" fill="#3498db">   font-bold"</text>
  <text x="130" y="190" text-anchor="middle" font-size="11" fill="currentColor">/&gt;</text>
  <text x="130" y="232" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">ファイル切り替えなし</text>

  <rect x="250" y="30" width="220" height="220" fill="none" stroke="currentColor" opacity="0.6" rx="10" />
  <text x="360" y="54" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">CSS Modules</text>
  <text x="360" y="74" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">別 CSS ファイル</text>
  <rect x="270" y="90" width="180" height="50" fill="#888" opacity="0.1" stroke="currentColor" rx="6" />
  <text x="360" y="108" text-anchor="middle" font-size="10" fill="currentColor">Button.module.css</text>
  <text x="360" y="128" text-anchor="middle" font-size="11" fill="#3498db">.primary { ... }</text>
  <rect x="270" y="150" width="180" height="50" fill="#888" opacity="0.1" stroke="currentColor" rx="6" />
  <text x="360" y="168" text-anchor="middle" font-size="10" fill="currentColor">Button.tsx</text>
  <text x="360" y="188" text-anchor="middle" font-size="11" fill="#3498db">className={styles.primary}</text>
  <text x="360" y="232" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">素の CSS を書く</text>

  <rect x="480" y="30" width="220" height="220" fill="none" stroke="currentColor" opacity="0.6" rx="10" />
  <text x="590" y="54" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">styled-components</text>
  <text x="590" y="74" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">JS の中に書く</text>
  <rect x="500" y="90" width="180" height="110" fill="#888" opacity="0.1" stroke="currentColor" rx="6" />
  <text x="590" y="112" text-anchor="middle" font-size="11" fill="currentColor">const Title =</text>
  <text x="590" y="132" text-anchor="middle" font-size="11" fill="currentColor">  styled.h1`</text>
  <text x="590" y="152" text-anchor="middle" font-size="11" fill="#3498db">    font-size:</text>
  <text x="590" y="170" text-anchor="middle" font-size="11" fill="#3498db">    1.5em;</text>
  <text x="590" y="190" text-anchor="middle" font-size="11" fill="currentColor">  `;</text>
  <text x="590" y="232" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">コンポーネントと 1:1</text>
</svg>

どこにスタイルを書くか、という設計判断の違いが、ぱっと見で伝わると思います。あとは「この書き方で自分のチームが運用していけるか」が決め手になります。

## Tailwind CSS

Tailwind CSS (`tailwindcss.com/docs`) は、ユーティリティクラスを大量に提供する CSS フレームワークです。`text-3xl`、`font-bold`、`bg-blue-500` のようなクラスを HTML に直接並べてスタイルを組み立てます。

### Vite での導入

公式の Vite 向けガイド (`tailwindcss.com/docs/installation/using-vite`) に沿った導入は次のようになります。

```ts
// vite.config.ts
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
});
```

```css
/* src/index.css */
@import "tailwindcss";
```

```tsx
function Title() {
  return <h1 className="text-3xl font-bold underline">Hello world!</h1>;
}
```

`@import "tailwindcss"` 一行で Tailwind のスタイル基盤を取り込めます。ビルド時に使用中のクラスだけが抽出されるため、本番 CSS は小さく保たれます（公式ガイドに「zero-runtime」「静的 CSS ファイルを生成」と明記されています）。

### フィットする場面と、向かない場面

フィットする場面:

- デザインシステムが `spacing-4` / `color-blue-500` のようなトークン体系で整っている。Tailwind の仕組みと親和性が高いケースです。
- スタイル命名の議論（`button-primary` か `primary-button` か）を避けたい。
- RSC でも問題なく動きます（クライアントランタイムが要りません）。

向かない場面:

- デザイン要件が複雑で、ユーティリティクラスが長大になり可読性が落ちる。
- デザイナーが CSS ファイルで書きたいワークフロー。
- チームが Tailwind 未経験で、学習コストを許容できない。

クラスが長くなる点はよく指摘される欠点ですが、`@apply` や小さなコンポーネントへの切り出しで緩和する運用が一般的です。

## CSS Modules

CSS Modules は「CSS ファイルを書き、インポートしたクラス名が自動でローカルスコープになる」仕組みです。Vite はビルトインで対応しています (`vite.dev/guide/features.html#css-modules`)。

### Vite の命名規則

Vite は `*.module.css`（または `.module.scss` など）で終わるファイルを CSS Modules として扱います。インポートすると、クラス名 → スコープ付き識別子のマッピングオブジェクトが得られます。

```css
/* Button.module.css */
.primary {
  background: blue;
  color: white;
}
```

```tsx
// Button.tsx
import styles from "./Button.module.css";

export function Button() {
  return <button className={styles.primary}>送信</button>;
}
```

ビルド後、`.primary` は `_primary_xxxxx_1` のようにハッシュ付きに変換されるため、別ファイルの `.primary` と衝突しません。

Vite の設定で `css.modules.localsConvention: "camelCaseOnly"` を指定すると、`apply-color` のようなケバブケースのクラス名を `applyColor` として名前付きインポートできます（公式 Guide より）。

### フィットする場面と、向かない場面

フィットする場面:

- 素の CSS を書きたい。既存 CSS 資産を取り込みたい。
- RSC でも問題なく使えます（ランタイム JS を足しません）。
- 追加ライブラリを入れたくない。Vite だけで完結します。

向かない場面:

- 小さな条件分岐（hover 時の色変えなど）を何度も書くのが面倒に感じる。
- デザイントークンを JS 側から参照したい。

## styled-components (CSS-in-JS)

styled-components (`styled-components.com/docs`) は「actual CSS code を書いてコンポーネントにバインドする」CSS-in-JS ライブラリです。タグ付きテンプレートリテラルで CSS を書きます。

### 最小例

```tsx
// styled-components.com/docs/basics のパターン
import styled from "styled-components";

const Title = styled.h1`
  font-size: 1.5em;
  color: #bf4f74;
`;

const Button = styled.button<{ $primary?: boolean }>`
  background: ${(props) => (props.$primary ? "#BF4F74" : "white")};
  color: ${(props) => (props.$primary ? "white" : "#BF4F74")};
  padding: 0.5em 1em;
  border: 2px solid #bf4f74;
`;

// 既存のコンポーネントを拡張する
const TomatoButton = styled(Button)`
  color: tomato;
`;

export function Page() {
  return (
    <>
      <Title>こんにちは</Title>
      <Button>通常</Button>
      <Button $primary>強調</Button>
    </>
  );
}
```

公式ドキュメントは「Define your styled components outside of the render method, otherwise it will be recreated on every single render pass」と注意しています。ファイル上部など **コンポーネント外** で定義するのが定跡です。

### フィットする場面と、向かない場面

フィットする場面:

- コンポーネントと CSS を 1 ファイル / 1 対にして凝集度を上げたい。
- props ベースの動的スタイルを頻繁に書く（テーマや状態に応じて色を変える等）。

向かない場面:

- **React Server Components との相性**: styled-components のランタイムは **Client Component 側に配置するのが定跡** です。Next.js App Router で使う場合は、`styled-components@6+` と、[Next.js 公式ガイドの CSS-in-JS](https://nextjs.org/docs/app/guides/css-in-js#styled-components) で紹介されている「Style Registry を Client Component で作って root layout をラップする」パターンを適用します。Server Component の JSX 内で直接 `styled.xxx` を呼ぶことはできないので、スタイルを使うコンポーネントは `'use client'` 側に切り出す判断が必要です。
- ランタイムコストを減らしたい場合（CSS 抽出型 / zero-runtime の CSS-in-JS を選ぶ余地があります。vanilla-extract、Linaria など）。

Emotion も styled-components と同系統の CSS-in-JS で、API が似ています。どちらを使うかは案件の選定に従いましょう。

## RSC との相性

Part 5 で扱った Server Components（[5.2 Server vs Client Components](../05-rsc-nextjs/02-server-vs-client)）は、コンポーネントがサーバー上でレンダーされてクライアントには HTML（+ 必要最小限の JS）が届く仕組みです。このとき「クライアントで実行される JS」を持たないコンポーネントに、ランタイム CSS-in-JS を適用することはできません。

| スタイリング手段 | RSC との相性 |
|---|---|
| Tailwind CSS | 問題なし（ビルド時に静的 CSS を生成するため） |
| CSS Modules | 問題なし（同上） |
| グローバル CSS ファイル | 問題なし |
| styled-components（従来型ランタイム） | Client Component でのみ使用可 |
| Emotion（従来型ランタイム） | 同上 |
| vanilla-extract / Linaria など zero-runtime 系 | ビルド時に CSS を抽出するため RSC で使える |

### 図 7.4.2 RSC とスタイルの相性早見

<svg viewBox="0 0 720 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ビルド時に静的 CSS を吐くアプローチは RSC と相性がよく、ランタイム CSS-in-JS は Client Component 側に寄せる必要があることを示す図" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <rect x="30" y="30" width="310" height="170" fill="none" stroke="currentColor" opacity="0.6" rx="10" />
  <text x="185" y="54" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">ビルド時に静的 CSS を生成</text>
  <text x="185" y="74" text-anchor="middle" font-size="11" fill="#27ae60">→ RSC と素直に同居できる</text>

  <rect x="50" y="90" width="270" height="28" fill="#27ae60" opacity="0.14" stroke="currentColor" rx="4" />
  <text x="185" y="109" text-anchor="middle" font-size="12" fill="currentColor">Tailwind CSS</text>

  <rect x="50" y="124" width="270" height="28" fill="#27ae60" opacity="0.14" stroke="currentColor" rx="4" />
  <text x="185" y="143" text-anchor="middle" font-size="12" fill="currentColor">CSS Modules</text>

  <rect x="50" y="158" width="270" height="28" fill="#27ae60" opacity="0.14" stroke="currentColor" rx="4" />
  <text x="185" y="177" text-anchor="middle" font-size="12" fill="currentColor">vanilla-extract / Linaria</text>

  <rect x="380" y="30" width="310" height="170" fill="none" stroke="currentColor" opacity="0.6" rx="10" />
  <text x="535" y="54" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">ランタイム CSS-in-JS</text>
  <text x="535" y="74" text-anchor="middle" font-size="11" fill="#c0392b">→ Client Component 側で使う</text>

  <rect x="400" y="90" width="270" height="28" fill="#c0392b" opacity="0.14" stroke="currentColor" rx="4" />
  <text x="535" y="109" text-anchor="middle" font-size="12" fill="currentColor">styled-components（従来型）</text>

  <rect x="400" y="124" width="270" height="28" fill="#c0392b" opacity="0.14" stroke="currentColor" rx="4" />
  <text x="535" y="143" text-anchor="middle" font-size="12" fill="currentColor">Emotion（従来型）</text>

  <rect x="400" y="158" width="270" height="28" fill="#888" opacity="0.12" stroke="currentColor" rx="4" />
  <text x="535" y="177" text-anchor="middle" font-size="12" fill="currentColor">'use client' + Style Registry が必要</text>
</svg>

RSC 中心の構成（Next.js App Router）を選ぶなら、Tailwind か CSS Modules が第一候補になります。CSS-in-JS を使いたい場合は Client Component に区切りを入れるか、zero-runtime 系を選ぶ判断が必要です。

### 図 7.4.3 スタイリング選定フロー

```mermaid
flowchart TD
  Start["スタイリング手段を選ぶ"] --> Q1{"既存の選択が<br/>あるか？"}
  Q1 -->|Yes| Existing["既存を尊重"]
  Q1 -->|No| Q2{"RSC を使うか？"}
  Q2 -->|Yes| Q3{"デザインシステムが<br/>整っているか？"}
  Q3 -->|Yes, トークン体系あり| Tailwind
  Q3 -->|No / 素の CSS を書きたい| CSSMod["CSS Modules"]
  Q2 -->|No, SPA 中心| Q4{"コンポーネントと<br/>スタイルを 1 対にしたいか？"}
  Q4 -->|Yes| SC["styled-components / Emotion"]
  Q4 -->|No| Q3
```

## 参照ソース

- [Tailwind CSS — Installing using Vite](https://tailwindcss.com/docs/installation/using-vite)
- [Tailwind CSS — Documentation](https://tailwindcss.com/docs)
- [Vite — CSS Modules](https://vite.dev/guide/features.html#css-modules)
- [styled-components — Docs](https://styled-components.com/docs)
- [styled-components — Basics](https://styled-components.com/docs/basics)
- [Next.js Docs — How to use CSS-in-JS libraries](https://nextjs.org/docs/app/guides/css-in-js)（styled-components を App Router で使う際の Style Registry パターン）
- 本サイト: [5.2 Server vs Client Components](../05-rsc-nextjs/02-server-vs-client)
