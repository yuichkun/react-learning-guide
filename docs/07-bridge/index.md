---
title: "Part 7 — 案件への橋渡し"
---

# Part 7 — 案件への橋渡し

ここまで学んだ React を、実際の受託案件に持ち込むときには、React 本体だけでは足りない周辺技術たちと出会います。Part 7 では、その周辺技術を **地図のように俯瞰** して、「何のために」「いつ使うか」が頭に入った状態で現場に出られるようにしていきます。

個々のライブラリの細かい使い方は公式ドキュメントに任せ、本 Part は **判断軸** に集中します。焦らず、自分の案件で使いそうな章から読んでみてください。

### 図 7.0.1 Part 7 が埋める「隙間」

<svg viewBox="0 0 720 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="React 本体と実務案件の間に、Part 7 が扱う 7 つのカテゴリが橋として架かっている図" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <rect x="20" y="80" width="140" height="60" fill="none" stroke="currentColor" opacity="0.7" rx="8" />
  <text x="90" y="108" text-anchor="middle" font-size="14" font-weight="bold" fill="currentColor">React 本体</text>
  <text x="90" y="128" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">Part 3〜6 で学んだ</text>

  <rect x="560" y="80" width="140" height="60" fill="none" stroke="currentColor" opacity="0.7" rx="8" />
  <text x="630" y="108" text-anchor="middle" font-size="14" font-weight="bold" fill="currentColor">実務案件</text>
  <text x="630" y="128" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">あなたが入る場所</text>

  <path d="M 160 110 L 560 110" stroke="currentColor" opacity="0.35" stroke-dasharray="4 4" fill="none" />

  <rect x="185" y="30" width="350" height="160" fill="none" stroke="currentColor" opacity="0.55" rx="10" />
  <text x="360" y="52" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">Part 7 が扱う 7 つのカテゴリ</text>

  <rect x="200" y="64" width="100" height="24" fill="#888" opacity="0.15" stroke="currentColor" rx="4" />
  <text x="250" y="80" text-anchor="middle" font-size="11" fill="currentColor">エコシステム</text>

  <rect x="310" y="64" width="100" height="24" fill="#888" opacity="0.15" stroke="currentColor" rx="4" />
  <text x="360" y="80" text-anchor="middle" font-size="11" fill="currentColor">状態管理</text>

  <rect x="420" y="64" width="100" height="24" fill="#888" opacity="0.15" stroke="currentColor" rx="4" />
  <text x="470" y="80" text-anchor="middle" font-size="11" fill="currentColor">データフェッチ</text>

  <rect x="200" y="96" width="100" height="24" fill="#888" opacity="0.15" stroke="currentColor" rx="4" />
  <text x="250" y="112" text-anchor="middle" font-size="11" fill="currentColor">スタイリング</text>

  <rect x="310" y="96" width="100" height="24" fill="#888" opacity="0.15" stroke="currentColor" rx="4" />
  <text x="360" y="112" text-anchor="middle" font-size="11" fill="currentColor">テスト</text>

  <rect x="420" y="96" width="100" height="24" fill="#888" opacity="0.15" stroke="currentColor" rx="4" />
  <text x="470" y="112" text-anchor="middle" font-size="11" fill="currentColor">DevTools</text>

  <rect x="255" y="128" width="210" height="24" fill="#888" opacity="0.15" stroke="currentColor" rx="4" />
  <text x="360" y="144" text-anchor="middle" font-size="11" fill="currentColor">案件参加時のチェックリスト</text>

  <text x="360" y="176" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">どれも「選ぶ軸」を持つことが目的</text>
</svg>

## この Part の章一覧

- [7.1 エコシステム地図](./01-ecosystem-map)
- [7.2 状態管理 — Context / Zustand / Redux Toolkit](./02-state-management)
- [7.3 データフェッチ — TanStack Query / SWR](./03-data-fetching)
- [7.4 スタイリング — Tailwind / CSS Modules / styled-components](./04-styling)
- [7.5 テスト入門 — Vitest + React Testing Library](./05-testing)
- [7.6 DevTools とデバッグ](./06-devtools)
- [7.7 案件参加に向けたチェックリスト](./07-checklist)

## この Part を読み終えると

- 新規案件の `package.json` を開いたときに、主要ライブラリの役割がすぐ説明できるようになります。
- 「この問題は状態管理ライブラリで解くべきなのか？」のような設計判断の入り口に立てます。
- 案件に合流した初日、まず何を確認すべきかが頭に入った状態になります。

ここから先は、個々のライブラリの使い方を暗記する場所ではありません。**選ぶための地図** を手に入れる場所です。気楽に読み進めてみてください。
