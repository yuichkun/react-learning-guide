---
title: "Part 3 — React の基礎"
---

# Part 3 — React の基礎

ここからは React で SPA を書くうえで欠かせない最小限の概念と、その裏にあるメンタルモデルを 8 章で学んでいきます。Part 2 までは Vanilla JS の世界だったので、最初の数章は「同じことを React で書くとこう変わる」という視点で読んでみてください。

## この Part のねらい

公式の [react.dev/learn](https://react.dev/learn) は、手順を丁寧に追える素晴らしいガイドです。本 Part はそれを置き換えるものではなく、**「なぜそうなっているか」「どう考えれば使えるか」** を補う位置づけです。各章は次の構造で書かれています。

- 冒頭に「この章で理解してほしい 1 つのこと」を明示
- 公式ドキュメントの定義を引用しつつ、独自の短いコード例でメンタルモデルを補強
- 誤用しやすいパターンを明記
- 章末に公式の該当ページへのリンク

### 図 3.0.1 Part 3 の 8 章のつながり

<svg viewBox="0 0 760 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Part 3 の 8 章が、環境構築から JSX・コンポーネント・props・state・useEffect・リスト・フォームへと積み上がっていく構造" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <!-- 土台 -->
  <rect x="20" y="200" width="720" height="36" rx="6" fill="currentColor" opacity="0.08" />
  <text x="380" y="224" text-anchor="middle" font-size="13" fill="currentColor" opacity="0.7">3.1 開発環境 — Vite + React + TypeScript の土台</text>

  <!-- 2 段目: 基本構文 -->
  <rect x="20" y="140" width="220" height="48" rx="6" fill="none" stroke="currentColor" opacity="0.55" />
  <text x="130" y="164" text-anchor="middle" font-size="13" fill="currentColor">3.2 JSX</text>
  <text x="130" y="180" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">関数呼び出しの糖衣</text>

  <rect x="270" y="140" width="220" height="48" rx="6" fill="none" stroke="currentColor" opacity="0.55" />
  <text x="380" y="164" text-anchor="middle" font-size="13" fill="currentColor">3.3 コンポーネント</text>
  <text x="380" y="180" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">引数をとる関数</text>

  <rect x="520" y="140" width="220" height="48" rx="6" fill="none" stroke="currentColor" opacity="0.55" />
  <text x="630" y="164" text-anchor="middle" font-size="13" fill="currentColor">3.5 Props</text>
  <text x="630" y="180" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">単方向データフロー</text>

  <!-- 3 段目: 動的な部分 -->
  <rect x="20" y="78" width="220" height="48" rx="6" fill="none" stroke="currentColor" opacity="0.55" />
  <text x="130" y="102" text-anchor="middle" font-size="13" fill="currentColor">3.4 useState</text>
  <text x="130" y="118" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">再レンダーの引き金</text>

  <rect x="270" y="78" width="220" height="48" rx="6" fill="none" stroke="currentColor" opacity="0.55" />
  <text x="380" y="102" text-anchor="middle" font-size="13" fill="currentColor">3.6 useEffect</text>
  <text x="380" y="118" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">外部システムと同期</text>

  <rect x="520" y="78" width="220" height="48" rx="6" fill="none" stroke="currentColor" opacity="0.55" />
  <text x="630" y="102" text-anchor="middle" font-size="13" fill="currentColor">3.7 リストと key</text>
  <text x="630" y="118" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">差分計算の識別子</text>

  <!-- 4 段目: 応用 -->
  <rect x="270" y="16" width="220" height="48" rx="6" fill="none" stroke="currentColor" opacity="0.55" />
  <text x="380" y="40" text-anchor="middle" font-size="13" fill="currentColor">3.8 フォーム</text>
  <text x="380" y="56" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">制御コンポーネント</text>

  <!-- 支え矢印 -->
  <line x1="130" y1="200" x2="130" y2="188" stroke="currentColor" opacity="0.3" />
  <line x1="380" y1="200" x2="380" y2="188" stroke="currentColor" opacity="0.3" />
  <line x1="630" y1="200" x2="630" y2="188" stroke="currentColor" opacity="0.3" />
  <line x1="130" y1="140" x2="130" y2="126" stroke="currentColor" opacity="0.3" />
  <line x1="380" y1="140" x2="380" y2="126" stroke="currentColor" opacity="0.3" />
  <line x1="630" y1="140" x2="630" y2="126" stroke="currentColor" opacity="0.3" />
  <line x1="380" y1="78" x2="380" y2="64" stroke="currentColor" opacity="0.3" />
</svg>

下の段から上に向かって、それぞれの章が前の章に積み重なっていくイメージです。下が崩れると上が読みづらくなるので、前から順番にいくのがおすすめです。

## この Part の章一覧

- [3.1 開発環境 — Vite + React + TypeScript](./01-setup)
- [3.2 JSX の本質 — 関数呼び出しの糖衣](./02-jsx)
- [3.3 コンポーネント = 引数をとる関数](./03-components)
- [3.4 状態 (useState) — React に再レンダーを依頼する唯一の方法](./04-usestate)
- [3.5 Props と単方向データフロー](./05-props)
- [3.6 副作用 (useEffect) の考え方](./06-useeffect)
- [3.7 リストと key — なぜ必要か](./07-lists-keys)
- [3.8 フォーム — 制御コンポーネント](./08-forms)

## この Part を読み終えると

- 小規模な SPA を React + TypeScript で組み立てられる
- `useState` / `useEffect` / `props` の関係をメンタルモデルとして説明できる
- 公式 [react.dev/learn](https://react.dev/learn) を読み進める足場ができる
