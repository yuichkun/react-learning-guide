---
title: "Part 4 — 最新の React (2026)"
---

# Part 4 — 最新の React (2026)

Part 3 では、JSX・コンポーネント・`useState`・`useEffect` といった React の土台を見てきました。ここからの Part 4 では、React 19（2024 年 12 月 5 日リリース）で導入された機能と、案件で避けて通れないテーマ（Suspense、Context、Refs、パフォーマンス）をまとめて扱います。

この Part のねらいは、API 名を暗記することではありません。**「なぜその API が必要になったのか」を理解して、目の前のコードで適切に選べるようになる** ことを目指しましょう。シグネチャや全オプションの列挙は公式リファレンスが丁寧に書いてくれているので、このサイトではメンタルモデルと判断材料の方を厚めに書いていきます。

## 全体像

### 図 4.0.1 Part 4 で扱うテーマの全体像

<svg viewBox="0 0 780 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Part 4 で扱う 6 つの章（19 概観、Actions、Suspense、Context、Refs、パフォーマンス）の関係図" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <!-- 中心 -->
  <circle cx="390" cy="150" r="52" fill="none" stroke="currentColor" opacity="0.7" />
  <text x="390" y="144" text-anchor="middle" font-size="14" font-weight="bold" fill="currentColor">React 19</text>
  <text x="390" y="162" text-anchor="middle" font-size="12" fill="currentColor" opacity="0.8">(2024-12-05)</text>

  <!-- 上: 4.1 -->
  <rect x="310" y="18" width="160" height="48" rx="8" fill="none" stroke="currentColor" opacity="0.7" />
  <text x="390" y="38" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">4.1 概観</text>
  <text x="390" y="56" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">追加 API の一覧</text>
  <line x1="390" y1="66" x2="390" y2="98" stroke="currentColor" opacity="0.35" />

  <!-- 左上: 4.2 -->
  <rect x="30" y="40" width="200" height="56" rx="8" fill="none" stroke="currentColor" opacity="0.7" />
  <text x="130" y="60" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">4.2 Actions / use</text>
  <text x="130" y="78" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">フォームと楽観的更新</text>
  <line x1="230" y1="80" x2="340" y2="130" stroke="currentColor" opacity="0.35" />

  <!-- 左下: 4.3 -->
  <rect x="30" y="210" width="200" height="56" rx="8" fill="none" stroke="currentColor" opacity="0.7" />
  <text x="130" y="230" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">4.3 Suspense</text>
  <text x="130" y="248" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">非同期データの境界</text>
  <line x1="230" y1="228" x2="340" y2="175" stroke="currentColor" opacity="0.35" />

  <!-- 右上: 4.4 -->
  <rect x="550" y="40" width="200" height="56" rx="8" fill="none" stroke="currentColor" opacity="0.7" />
  <text x="650" y="60" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">4.4 Context</text>
  <text x="650" y="78" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">共有値の伝達</text>
  <line x1="550" y1="80" x2="440" y2="130" stroke="currentColor" opacity="0.35" />

  <!-- 右下: 4.5 -->
  <rect x="550" y="135" width="200" height="56" rx="8" fill="none" stroke="currentColor" opacity="0.7" />
  <text x="650" y="155" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">4.5 Refs</text>
  <text x="650" y="173" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">エスケープハッチ</text>
  <line x1="550" y1="162" x2="442" y2="152" stroke="currentColor" opacity="0.35" />

  <!-- 下: 4.6 -->
  <rect x="260" y="240" width="260" height="52" rx="8" fill="none" stroke="currentColor" opacity="0.7" />
  <text x="390" y="261" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">4.6 パフォーマンス</text>
  <text x="390" y="279" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">memo / useMemo / useCallback / Compiler</text>
  <line x1="390" y1="240" x2="390" y2="202" stroke="currentColor" opacity="0.35" />
</svg>

## この Part の章一覧

- [4.1 React 19 概観](./01-react19-overview) — リリースされた機能の全体像と、アップグレードで気にかけたい点
- [4.2 Actions / use / useOptimistic — フォームと楽観的更新](./02-actions-use) — `<form action={fn}>`、`useActionState`、`useFormStatus`、`useOptimistic`、`use`
- [4.3 Suspense と非同期データ](./03-suspense) — `<Suspense>`、`React.lazy`、Error Boundary との組み合わせ
- [4.4 Context — 使いどころと避けどころ](./04-context) — `createContext`、React 19 の `<Context value={...}>` 省略記法、`useReducer` との組み合わせ
- [4.5 Refs — エスケープハッチ](./05-refs) — `useRef`、DOM 参照、React 19 の ref-as-prop と cleanup
- [4.6 パフォーマンス — memo, useMemo, useCallback, React Compiler](./06-performance) — 計測を先に、最適化を後に。`useTransition` と `useDeferredValue`

## この Part を読み終えると

- React 19 で導入された API を、「何のために作られたか」「いつ選ぶか」という観点から理解できるようになります。
- `<Suspense>` と Error Boundary、Context と props、Ref と state の使い分けを、自分の頭で判断できるようになります。
- 「とりあえず `useMemo`」「とりあえず `useCallback`」と手癖で書く前に、**計測してから決める** という発想が身につきます。
- Server Components への接続点（Part 5 で本格的に扱います）を把握できます。

## 読み進め方

4.1 → 4.2 → 4.3 の順で読むと流れが自然です。4.4 / 4.5 / 4.6 は互いに独立しているので、興味のある順に読んで構いません。Server Components と絡む話題（`use(promise)`、Server Actions）は概観だけ触れ、本題は [Part 5](../05-rsc-nextjs/) で扱います。
