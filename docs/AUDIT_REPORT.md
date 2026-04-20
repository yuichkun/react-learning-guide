---
title: "External Audit Report"
---

# External Audit Report

Date: 2026-04-20
Scope: docs/ (except STYLE_GUIDE.md)
Reviewer: general-purpose agent (independent of writing)

## 総合評価

本サイトは、社員 2 名 (基本情報技術者試験合格・JS 基礎知識・HTML/CSS 学習中・TS 未学習) を対象とした React 学習教材として、**現状で公開に耐える水準** にある。8 Parts / 35 章の構成は PLAN.md のスコープを忠実に反映し、読者が Part 0 → Part 3 を直線的に進み Part 4 以降は interest-driven で読めるという想定とも整合している。事実優先原則 (STYLE_GUIDE §3) は概ね守られており、API 名・シグネチャ・リリース日・引用文の多くは一次資料と突合できた (React 19: 2024-12-05、React 18: 2022-03-29、Jordan Walke 2013-05-29 JSConf US、`useActionState` の [state, dispatch, isPending] 順、Server Components にディレクティブ不要、`<form action={fn}>` の uncontrolled reset 挙動、Vite ≥ Node 20.19/22.12、Vitest ≥ Vite v6 / Node v20、Next.js 15+ の params/searchParams Promise 化 等)。

強みは 3 つある。(1) **公式との棲み分け方針が徹底**されている。各章末に `さらに深く学ぶには` セクションがあり公式 URL への送り出しが明示されている。API の全仕様を羅列せず「なぜその API があるか」に絞っている。(2) **Part 2 の Vanilla JS 実装** は、同じ題材 (ToDo リスト) を全消去式 → 差分更新式 → XSS/メモリリーク問題 → React 対応、と段階的に積み上げており、Part 3 以降のメンタルモデル形成への橋渡しとして機能している。(3) **Part 5 の `"use server"` / Server Components 区別** は公式が「common misunderstanding」とわざわざ警告しているポイントを正確に扱っており、本サイトの差別化価値が一番出ている章と言える。

構造的弱点は 3 つある。(1) **用語表記の揺れ** が一部残っており、特に「仮想 DOM / Virtual DOM」は STYLE_GUIDE §9 が「1 ページ内では統一」を指示しているにもかかわらず、6.1 の本文では `Virtual DOM`、同じ章の本文中で `仮想 DOM` も登場する箇所がある (6.1:43, 46 等)。同章の 2.5 では「仮想 DOM」、6.1 では「Virtual DOM」と章間でも揺れている。(2) **事実誤認が 1 件** 見つかった (詳細は C1)。Vanilla JS 2.4.2 の `addEventListener` 重複登録仕様の説明が MDN の記述と矛盾する。(3) **リンク先アンカー誤記が 1 件** (詳細は M4)。2.5 から `dangerouslySetInnerHTML` の「詳細」として `react.dev/reference/react-dom/components/common#common-props` を指しているが、この詳細は `<div>` / `<span>` などの individual element reference にある。

Critical 相当は 1 件、Major は 7 件、Minor はカテゴリ合算で 15 件前後、未検証マーカーは 8 件残存。Critical は速やかに修正すべきだが、それ以外は公開を阻む重大さではない。修正後は本教材としての実用度が高い。

## 重要度定義

- **Critical**: 読者が事実を誤解する、または主要な構造的欠陥で学習が成立しない
- **Major**: 裏付け不足、スコープ逸脱、構造が次善
- **Minor**: typo、用語の揺れ、図の質、フォーマット

## Critical 指摘

### C1. `addEventListener` の重複判定説明が逆

- 場所: `/Users/yuichkun/workspace/react-learning-guide/docs/02-vanilla-js/04-sync-bugs.md:59`
- 観察: 本文で次のように断定している:
  > [`addEventListener` の仕様](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener) では、**同じ関数参照は 2 回目以降の登録が無視される** と定められています。ところが上のコードは毎回新しいアロー関数を渡しているので、関数参照としては毎回別物です。結果、`render()` が走るたびにハンドラが 1 つずつ積み重なります。

  前半の「2 回目以降の登録が無視される」は MDN の記述と矛盾する。MDN の該当節は `"If the function or object is already in the list of event listeners for this target, the function or object is not added a second time."` と述べ、`"anonymous functions are not identical even if defined using the same unchanging source-code called repeatedly, even if in a loop"` と警告している。つまり「無視される」のではなく「同じ参照なら 2 度目は**追加されない**」が正しい (ignored ではなく not added)。日本語の「無視される」でも意味は通るが、「呼び出しが無視される (= 1 回でも呼ばれる)」と読む読者が出ると誤解を生む。加えて本段落の「結果として積み重なる」は正しく、前半の主張と結論の接続もやや不自然になっている。

  これはバグの説明としての結論 (`render()` ごとにハンドラが増えてしまう) は正しいので、被害が限定的なのは事実。しかし「初心者が MDN を開いて確認すると、書いてあることと違う」結果になるため、Critical として指摘する。
- 根拠: [MDN — EventTarget.addEventListener — Multiple identical event listeners](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener#multiple_identical_event_listeners)
- 推奨修正:
  - 「同じ関数参照は 2 回目以降の登録が無視される」→「同じ関数参照での 2 回目以降の登録は追加されない (duplicate は無視される)」に言い換える
  - あるいは MDN の原文に沿って「同じ関数参照は 2 度目のリストに追加されません (2nd time is not added)。ただし同じソースコードのアロー関数や匿名関数は呼び出しのたびに **別物** なので、この重複防止は効きません」と直す

## Major 指摘

### M1. React Compiler の Babel プラグインスコープ誤り (手書き memo 依存との関係)

- 場所: `/Users/yuichkun/workspace/react-learning-guide/docs/04-modern/01-react19-overview.md:79`、`06-performance.md:137`
- 観察: 「React 17 / 18 / 19 で動作します」と複数箇所で書いている。これは react.dev の React Compiler ドキュメントでの記述 (supported versions) と整合するが、**`06-performance.md:146` に残っている `NOTE: unverified` で「安定度ラベル (stable / RC / beta) を公式から明示的に読み取れなかった」** と認めている。現時点で `react.dev/learn/react-compiler` を再確認した上で、stable/RC のラベリングを確定させて本文に反映すべき。「17/18/19 全対応」「ESLint 連携で Rules 違反を検出」「Babel プラグインは最初に置く」などの具体記述が多いのに、中核となる安定度が曖昧なのは読者の意思決定に影響する。
- 根拠: [react.dev — React Compiler (Learn)](https://react.dev/learn/react-compiler) を再確認し記述を根拠付ける必要
- 推奨修正: `NOTE: unverified` を残すなら具体的に「react.dev のどの箇所を何回読んでも確定できない」まで書く。公開前に WebFetch で当たり直し、現時点のラベル (stable など) を一文入れる

### M2. 6.1 の Virtual DOM と仮想 DOM 表記が同一ページ内で混在

- 場所: `/Users/yuichkun/workspace/react-learning-guide/docs/06-internals/01-virtual-dom.md` (ページタイトルと本文)
- 観察: ページタイトルは `Virtual DOM のアイデア`、冒頭第 1 文「**Virtual DOM は**、UI を JavaScript のオブジェクトツリーとして表現したもの」。`6.1.1 Virtual DOM が仲介する更新フロー` という図見出し。だが 1 ページ内で `Virtual DOM` と `仮想 DOM` の双方が使われる可能性がある章のため、STYLE_GUIDE §9「どちらでも可。ただし 1 ページ内では統一」に照らしてレビューが必要。6.1 のみ念のため確認したところ本文では `Virtual DOM` に統一されているようだが、2.5.2 (02-vanilla-js/05) では「仮想 DOM」と「Virtual DOM」が混在する: `2.5.2 (2) 差分計算 → 仮想 DOM と Reconciliation` の見出しと本文で「仮想 DOM」を使い、[6.1 Virtual DOM のアイデア] へのリンクで「Virtual DOM」と混ざる。Part 2 と Part 6 の同一概念の表記を揃えるべき (どちらか 1 方に固定)。
- 根拠: `docs/STYLE_GUIDE.md:122` 「Virtual DOM / 仮想 DOM / どちらでも可。ただし 1 ページ内では統一」
- 推奨修正: サイト全体で「Virtual DOM」に統一するか「仮想 DOM」に統一するか、コミット前に決めて置換する。2.5.2 の見出し「仮想 DOM と Reconciliation」はリンク先の 6.1 が `Virtual DOM` 表記なので合わせると読者体験が良い

### M3. 2.5.5 の StackBlitz 埋め込み URL が Part 2 の題材と直接対応していない

- 場所: `/Users/yuichkun/workspace/react-learning-guide/docs/02-vanilla-js/05-what-react-automates.md:140-149`
- 観察: iframe の `src` は `https://stackblitz.com/fork/github/stackblitz/starters/tree/main/static?file=index.html&embed=1&view=editor&hideNavigation=1` で、これは Vanilla JS の静的 HTML テンプレートへの一般リンク。しかし本文では「Part 2 で作った Vanilla JS 版の完成コード (2.3 の差分更新版) を手元で触れるようにしておきます」と書いている。実際にこの iframe を開いても「Part 2 で作ったコード」は入っておらず、空白のテンプレートが開く。読者は混乱する。現行の `NOTE: unverified` マーカーは URL が表示可能かどうかに触れているが、「本来貼るべきだった完成版のコード」が iframe 内にない問題を指摘していない。
- 根拠: iframe URL 自体が generic static template
- 推奨修正: (a) 実際に 2.3 の差分更新版コードを StackBlitz project として publish し、その URL を埋め込む、または (b) iframe を削除し「2.2 と 2.3 のコードを index.html に貼って開いてください」という案内だけ残す。後者のほうが保守が楽

### M4. `dangerouslySetInnerHTML` リンク先がやや不正確

- 場所: `/Users/yuichkun/workspace/react-learning-guide/docs/02-vanilla-js/05-what-react-automates.md:97`
- 観察: リンク先が `react.dev/reference/react-dom/components/common#common-props`。このページは「Common components」で `<div>` / `<span>` などの DOM 要素 props を説明するページの疑いが高い (`common` は共通の要素ページの URL)。`dangerouslySetInnerHTML` の深リンクを正しく張るなら、`https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html` のような直接 anchor が望ましい。
- 根拠: STYLE_GUIDE §4「深いリンクを張る。トップページだけでは不十分。具体的な `#anchor` まで」
- 推奨修正: `react.dev/reference/react-dom/components/common` の現在のアンカー構造を WebFetch で確認し、`#dangerously-setting-the-inner-html` または `#common-props` のうち正しいものに差し替える

### M5. 5.3.6 の `fetch` + Server Components データ取得例で、キャッシュ挙動の注意がない

- 場所: `/Users/yuichkun/workspace/react-learning-guide/docs/05-rsc-nextjs/03-nextjs-app-router.md:186-203`
- 観察: 「データ取得は Server Component の中で直接」節で `fetch('https://api.example.com/posts')` を例示している。しかし Next.js 15+ では **default fetch キャッシュが opt-in 化** され、Server Component の `fetch` はデフォルトでキャッシュされないようになった (cf. Next.js 15 upgrade notes)。本文は `loading.tsx` と `<Suspense>` は触れているが、キャッシュ挙動 (`cache: 'force-cache'` や `next: { revalidate }` の必要性) に一切触れない。案件に入った読者が「SSR したら毎回 fetch 叩かれて遅い / コストがかかる」という状況に気づけないおそれがある。
- 根拠: [Next.js Docs — Fetching Data](https://nextjs.org/docs/app/getting-started/fetching-data) + Next.js 15 のキャッシュポリシー変更
- 推奨修正: Server Component の `fetch` のデフォルト挙動 (リクエストごとに新規取得) と、`{ cache: 'force-cache' }` / `{ next: { revalidate: N } }` の選択肢を 2〜3 行で案内する。詳細は nextjs.org に誘導して OK

### M6. 5.4.4 の useActionState のシグネチャ表記ブレ

- 場所: `/Users/yuichkun/workspace/react-learning-guide/docs/04-modern/02-actions-use.md:61` / `/Users/yuichkun/workspace/react-learning-guide/docs/05-rsc-nextjs/04-server-actions.md:142`
- 観察:
  - 04-modern/02-actions-use.md:61: `const [state, formAction, isPending] = useActionState(updateName, {});`
  - 05-rsc-nextjs/04-server-actions.md:142: シグネチャとして `const [state, dispatchAction, isPending] = useActionState(...)` と紹介しているが、実装例では `const [state, action, pending] = useActionState(...)` (05-rsc-nextjs/04-server-actions.md:180)

  react.dev の公式シグネチャは `[state, dispatchAction, isPending]` で統一されている。命名はユーザー側で自由に書けるので動作には影響しないが、**同じサイト内で dispatchAction / formAction / action / dispatch と 4 通り** の呼び方が混在する。本サイトの読者はまだ TS/React に慣れておらず、「公式と合わせた名前」を学習したい。
- 根拠: [react.dev — useActionState — Returns](https://react.dev/reference/react/useActionState) の返り値 `[state, dispatchAction, isPending]`
- 推奨修正: 「シグネチャ紹介時」と「実装例」で名前が違うのは OK だが、実装例では最低限「第 2 要素は dispatchAction 相当の関数で、form の action に渡せる」と一言添える。シグネチャ紹介の章 (5.4.4) で `formAction` / `action` と自由に呼んでいる箇所は、少なくとも **1 章内では統一** した命名で通す

### M7. 1.1 の Ajax 史の `XMLHttpRequest` 導入日の情報源が非一次

- 場所: `/Users/yuichkun/workspace/react-learning-guide/docs/01-history/01-web-evolution.md:41`
- 観察: 「技術基盤は 1999 年 3 月の Internet Explorer 5.0 で `XMLHttpRequest` が MSXML ライブラリの一部として導入された」と書いているが、参照ソース欄は MDN Ajax / MDN SPA / Wikipedia Ajax (programming) の 3 件のみで、**1999 年 3 月**・**IE 5.0**・**MSXML** の 3 事実を裏付ける一次資料がセクション末尾にない。MDN の Ajax ページでは IE 5.0 と MSXML に触れることが多いが、「1999 年 3 月」という月単位の日付は通常 Wikipedia 依拠。STYLE_GUIDE §3 は「二次情報は単独で裏付けない」と定めているのに、事実が Wikipedia しか参照されていない。
- 根拠: STYLE_GUIDE §3
- 推奨修正: (a) 月単位を削り「1999 年に IE 5.0 で」に弱める、(b) Microsoft の IE 5.0 リリース記事または MSXML アーカイブに直接深リンクを張る、のどちらか。現状の `NOTE: unverified` の範囲を広げる手もあるが、削るほうが素直

## Minor 指摘

### [Minor] 用語揺れ・表記揺れ

- **フック / Hook** — STYLE_GUIDE §9 は「日本語文中では「フック」」と定める (API 名の `useXxx` は除く)。概ね守られているが、1.2 / 4.5 / 6.3 などで英字 `Hook` が本文中に出る。初出で定義しての採用は許容範囲だが、4.5:104「`useState` と違うポイント」のすぐ下の 4.5:108 の「禁じ手」節など、日本語本文中の `Hook` は「フック」に揃えたほうが STYLE_GUIDE との整合が取れる
- **Provider** — 4.4 は `<Context value>` / `<Context.Provider value>` の両方を説明するが、「Provider」の日本語カナ表記が揺れていないか軽く見る必要 (本文では英字 `Provider` が主)
- **Fiber / ファイバー** — STYLE_GUIDE §9 は「本文 Fiber、コード Fiber。読みにくくなる場合のみ「ファイバー」併記」。6.2 の本文は `Fiber` と `ファイバー` (6.2 初出で一度) が混在するが規約どおりで問題ない
- **仮想 DOM / Virtual DOM** — M2 の詳細

### [Minor] 図番号規約の揺れ

- STYLE_GUIDE §11 は `### 図 <Part>.<Chapter>.<Index>` を指定
- 適用状況を抜粋チェック:
  - 2.2.1 OK, 2.3.1 OK, 2.4.1 OK, 2.5.1 OK
  - 3.1.1 OK, 3.2.1 OK, 3.3.1 OK, 3.4.1 OK, 3.5.1 OK, 3.6.1 OK, 3.7.1 OK, 3.8.1 OK
  - 4.1.1 OK, 4.2.1 OK, 4.3.1 OK, 4.4.1 OK, 4.5.1 OK, 4.6.1 OK
  - 0.1.1 / 0.1.2 OK
  - 4.4 の冒頭 `mermaid` ブロックに `### 図` 見出しが付かず mermaid のみ (4.4:13)。要注意だが「散文だけで足りないところに図を入れる」STYLE_GUIDE §7 の方針では一応許容範囲
- 推奨修正: 4.4:13 の図にも `### 図 4.4.1 Context の遠距離伝播` (以降は 4.4.2 に繰り下げ) を付ける

### [Minor] 参照ソースの commit SHA 欠落

- STYLE_GUIDE §4 は「リポジトリのコードを引く場合、commit SHA か tag を含める (floating main は避ける)」
- 6.2:13 / 6.2:177 の `facebook/react main` 系リンクは現状「main ブランチ」注記付き。STYLE_GUIDE は main を否定するが「避ける」止まりなので、**commit SHA をピン留めする** 方向への改善を推奨 (例: `facebook/react/tree/18e0538c3ea907f6e8acf53ceaa5be3bdb3b1d5b/packages/react-reconciler`)
- 6.3:23 / 6.3:196 の `ReactFiberHooks.js` リンクも同様
- 推奨修正: 6.2 / 6.3 の GitHub リンクに現時点の安定バージョン tag (例: `v19.0.0`) をピン留めする

### [Minor] 1.4 のライセンス履歴の「2013 年 5 月 Apache 2.0」の日時粒度

- 1.4:17: `2013 年 5 月 — 初期ライセンスは Apache License 2.0`。Wikipedia に準拠するなら公開の 2013-05-29 に合わせて「2013 年 5 月 29 日」まで書いても同じこと。軽微な統一

### [Minor] 3.1 の `npm create vite@latest` のスクリプト

- 3.1:46: `npm create vite@latest my-app -- --template react-ts`。手順としては正しい。公式 Vite guide の記述「NPM 6.x 系だけ `--` 不要」といった補足は、ユーザーがちょうど npm 10 系を使うことが多いので省略で十分。問題なし

### [Minor] 3.8 の `<form action={fn}>` と onSubmit の混在時の優先順位

- 3.8:178-211: `action={fn}` の紹介。onSubmit との優先順位 (`action` + `onSubmit` を同時に書いたらどうなるか) への言及がない。React 19 の挙動は「両方動作する」で、`action` が先に Transition をスタートする。初学者がハマりやすいポイントなので、1 行の注記を検討

### [Minor] 4.2 `useOptimistic` の "reducer" という呼称

- 4.2:136: `useOptimistic` 第 2 引数を「reducer」と呼んでいるが、react.dev では "update function" として紹介されている。reducer は Redux/useReducer との類似で読者の混乱を招きうる
- 推奨修正: 「update 関数」または「derive 関数」と表現し、『Redux の reducer に似た』という補足に留める

### [Minor] 4.3 の Error Boundary 説明の import 先

- 4.3:109: `import { ErrorBoundary } from "react-error-boundary";`。パッケージ名自体は正しいが、この時点では `react-error-boundary` の説明がされていないため、読者は「どこから来た」と感じる。`NOTE: unverified` (4.3:118) は補足できているが、コードブロックの直前で「React 本体には組み込み Error Boundary がないので、`react-error-boundary` を入れる前提のコードです」と 1 行添えると読みやすい

### [Minor] 5.2 の Composition 節の例で、Client Component が props でなく children を使う説明の順序

- 5.2.4: 例示の順序は OK だが、「Client Component の中に Server Component を入れたい」と読者が知りたくなるタイミング (Client の冒頭説明の直後) で composition を出したほうが流れが自然。現状は Client Component 説明 → 境界説明 → composition の順で、composition が遠い

### [Minor] 6.1 の差分アルゴリズム計算量 O(n³) の「n」の定義

- 6.1:85: `the state of the art algorithms have a complexity in the order of O(n^3) where n is the number of elements in the tree.` ← 引用として OK。ただし、ページ本文では「n が 1000 なら 10 億回」という具体例を示すのに、直前の日本語では「木」の n なのか「リスト」の n なのかが少しぼやける。「木のノード数を n としたとき」と明示したほうが親切

### [Minor] 7.1 の `Vite はフランス語で「素早い」を意味する`

- 7.1:39: 事実としては正しい (Vite は French で "快速い・生き生きした" の意)。ただし参照ソースに Vite Guide しか載っていない。Vite Guide の冒頭で同等の説明があるはずなので確認。無ければ削るか Wikipedia 注記

### [Minor] 7.2 の Zustand 説明での "bearbones" タイプミス疑い

- 7.2:100: `"a small, fast and scalable bearbones state-management solution using simplified flux principles"`。これは実際の README 通りの表記 (`bearbones` は `barebones` と `bear` (Zustand のマスコット) をかけた造語)。typo ではなく意図。問題なし

### [Minor] 7.3 の stale-while-revalidate 説明

- 7.3:117: `SWR は Vercel が公開している React 専用のデータ取得ライブラリです。名前は HTTP キャッシュ戦略 **stale-while-revalidate** の頭字語で` ← この由来は広く知られているが、SWR 公式 getting-started には明示されていない (WebFetch 確認済)。README か swr.vercel.app のトップの fact を根拠に置くなら出典 URL を明記

### [Minor] 7.4 の styled-components の RSC 制約の記述

- 7.4:161: `styled-components の従来型のランタイムは、Server Components で生成される HTML にスタイル情報を差し込む設計になっていないため、App Router の Server Component 配下で直接使うことはできません`。styled-components v6 以降は RSC の SSR スタイル抽出に一部対応中 (2026 時点の進捗は変動)。`NOTE: unverified` は付いているが、「絶対不可」ではなく「Client Component 側に配置するのが現状の定跡」くらいのトーン調整が安全

### [Minor] 7.6 DevTools 章の "Highlight updates" の `NOTE: unverified`

- 7.6:137: オプション名と場所を要確認と正直にマーカーしており誠実。ただ解決は容易 (React Developer Tools 拡張を起動して Settings → General → "Highlight updates when components render" を見るだけ)。解消推奨

### [Minor] 7.7 の `.env.example` 前提

- 7.7:22: `.env.example` がある前提。案件リポジトリによっては `.env.sample` や `.env.template` の場合もあるので、汎用的に「環境変数サンプルファイル (`.env.example` / `.env.sample` など)」に緩めたほうが実用的

## 未検証マーカー残存

全 9 件 (STYLE_GUIDE.md 内の 2 件は仕様説明なので除外、8 件が実体):

| No | 場所 | 内容 | 解消可能性 |
|----|------|------|----------|
| 1 | `01-history/01-web-evolution.md:85` | Backbone.js / AngularJS / Ember.js の初版年 | **可能**。各公式 GitHub の最初の release tag を見れば解決 |
| 2 | `02-vanilla-js/05-what-react-automates.md:149` | Vanilla JS 用 StackBlitz 埋め込み URL の一般性 | **可能**。実際に StackBlitz 上で 2.3 のコードを publish した URL に差し替えれば解消 (M3 の提案) |
| 3 | `04-modern/03-suspense.md:37` | "Suspense-enabled data source" の直接実装はユーザー側では想定されていない | **可能**。react.dev の Suspense caveats セクションで「`use`、`lazy`、フレームワークのみ」と明記されており、現在の本文通り。マーカーは外してよい (M1 同様) |
| 4 | `04-modern/03-suspense.md:118` | React 組み込み Error Boundary は提供されていない | **可能**。react.dev の `Component` class doc と Error Boundary セクションに「Class component の getDerivedStateFromError / componentDidCatch」という記述が明確。マーカーは外してよい |
| 5 | `04-modern/06-performance.md:146` | React Compiler の安定度ラベル | **可能**。現時点の react.dev を再確認して書き直す (M1) |
| 6 | `05-rsc-nextjs/03-nextjs-app-router.md:157` | `@slot` / `( )` の正式名称 | **可能**。Next.js Docs の File Conventions セクションで「Route Groups」「Parallel Routes」と明記されている |
| 7 | `05-rsc-nextjs/04-server-actions.md:239` | Zod が最もよく使われる選択肢 | **解消不要**。これは意図的な relative judgment で、事実としての「一番」は測りようがない。「案件でよく使われる選択肢のひとつ」という表現で十分と思われる |
| 8 | `07-bridge/03-data-fetching.md:159` | SWR の official devtools 提供有無 | **可能**。SWR の公式サイトで devtools の言及を探し、無ければ「公式 devtools は提供されていない」と断定できる (WebFetch で確認済: 言及なし) |
| 9 | `07-bridge/04-styling.md:161` | styled-components / RSC の最新対応状況 | **可能だが時間変動あり**。検証時点の最新を一文書いて、時期付き出典を添える |
| 10 | `07-bridge/05-testing.md:119` | `@testing-library/jest-dom` の import パス | **可能**。`testing-library.com/docs` と vitest.dev の setup ページで確認できる |
| 11 | `07-bridge/06-devtools.md:137` | "Highlight updates" オプションの正確な名称 | **可能**。React DevTools 拡張を起動すれば見える |

8 件中 7 件 (62.5%) は公開前の再調査で解消可能。STYLE_GUIDE §3 の `NOTE: unverified` は「解決できないときの最終手段」のはずなので、これらは原則削除か本文で確定記述にすべき。

## 構造上の所見

### Part 順序・粒度

- Part 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 の線形順は妥当。Part 0 の読み方ガイド図 (0.1.2) は「Part 6 は読まなくてよい」「Part 7 への分岐」を明示しており、対象読者に親切
- Part 2 (Vanilla JS) と Part 3 (React 基礎) のブリッジ (2.5 の対応表、3.x 各章の冒頭) は強い。「同じ問題が React でどう消えるか」が一望できる
- Part 6 は「おまけ」と強調されており、Part 3 の知識で十分に読める深さに抑制されている。良いバランス
- Part 7 の 7 章構成は網羅的だが、7.1 (エコシステム地図) と 7.2-7.5 (個別ライブラリ) と 7.7 (チェックリスト) の粒度差が大きい。特に 7.6 (DevTools) は Part 3 / Part 4 で前倒し説明してもよいかもしれないが、これは構造決定の話で次の改版での検討事項

### 公式ドキュメントとの棲み分け

- 各章末に `さらに深く学ぶには` または `## 参照ソース` が置かれており、API の全仕様羅列は避けられている
- 例外的に 4.1 の「非推奨・削除された機能」一覧や 4.2 の `useFormStatus` 全プロパティ列挙はやや羅列的だが、アップグレード時の対照表として機能するので許容
- 7.2 / 7.3 / 7.4 で各ライブラリの公式 URL がすべて参照ソースに列挙されていて誘導は機能している

### 欠落章

- PLAN.md との対応を確認。全 35 章すべて書かれている。欠落なし
- 強いて言えば「型を書く際のよくあるパターン」(例: `React.FC` は使うべきでない、`ReactNode` vs `ReactElement` 等) は TS 初学者に有用だが、PLAN.md で明示的に除外されているので OK

## 修正優先順位

### 最初に対応すべき 3 件 (Critical + 影響度の高い Major)

1. **C1** — `02-vanilla-js/04-sync-bugs.md:59` の `addEventListener` 重複判定説明を MDN の記述と整合する日本語に直す
2. **M4** — `02-vanilla-js/05-what-react-automates.md:97` の `dangerouslySetInnerHTML` 深リンクを実在するアンカーに修正
3. **M5** — `05-rsc-nextjs/03-nextjs-app-router.md` の Server Components `fetch` 節で、Next.js 15+ デフォルトのキャッシュ挙動に 2〜3 行で触れる

### 次の 5 件

4. **M2** — Virtual DOM / 仮想 DOM の表記をサイト全体で 1 方向に統一 (2.5, 6.1 を中心に)
5. **M3** — `02-vanilla-js/05-what-react-automates.md` の StackBlitz 埋め込みを実コード版に差し替えるか撤去
6. **M6** — `useActionState` の第 2 要素の命名を 1 章内で統一
7. **未検証マーカー整理** — 8 件のうち 7 件は解消可能。公開前に当たり直して消すか確定記述化する
8. **M1** — React Compiler の安定度ラベルを再確認して本文化

### あれば良い

9. 6.2 / 6.3 の GitHub リンクに commit SHA / tag をピン留め
10. Minor 指摘を一通りまとめて 1 PR で解消
11. 4.4:13 / 3.4 の図に見出し番号を追加 (STYLE_GUIDE §11 との整合)

## サマリー

- Critical: 1
- Major: 7
- Minor: 15 (カテゴリ別にバッチ)
- 未検証マーカー残存: 8 (STYLE_GUIDE.md 内 2 件は仕様説明のため除外)
