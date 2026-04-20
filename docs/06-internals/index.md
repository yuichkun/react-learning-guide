---
title: "Part 6 — React の内側 (おまけ)"
---

# Part 6 — React の内側 (おまけ)

ここからは **おまけ** の Part です。肩の力を抜いて読んでください。React を使うだけなら Part 3〜5 と Part 7 があれば十分で、この Part を読まなくても困りません。

ただ、開発をしていると「Virtual DOM」「Fiber」「Hook の呼び出し順序」といった言葉が話題にのぼる場面があります。そのときに「ああ、中はこんな雰囲気だったな」と思い出せるだけで、デバッグやパフォーマンス議論でぐっと迷いにくくなります。本 Part はそのための地図だと思ってください。

本 Part は **概念レベル** に抑えています。React の内部実装はバージョンごとに変わるので、ソースコードの具体的な行番号や関数名には深入りしません。イメージが掴めればここでの目標は達成です。

## 3 つのレイヤーで眺める

この Part は、外側の「見えている概念」から内側の「実装の仕組み」に向かって、3 段階で降りていく構成になっています。

### 図 6.0.1 Part 6 で扱う 3 つのレイヤー

<svg viewBox="0 0 720 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Virtual DOM、Reconciliation と Fiber、Hook の仕組みという 3 層の関係" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <!-- 層1: Virtual DOM -->
  <rect x="40" y="30" width="640" height="60" rx="10" fill="#3498db" opacity="0.15" stroke="currentColor" stroke-opacity="0.55" />
  <text x="60" y="54" font-size="13" font-weight="bold" fill="currentColor">6.1 Virtual DOM</text>
  <text x="60" y="76" font-size="12" fill="currentColor" opacity="0.85">UI を JavaScript オブジェクトで表したもの。差分計算の入出力となる</text>

  <!-- 層2: Reconciliation + Fiber -->
  <rect x="40" y="100" width="640" height="60" rx="10" fill="#f59e0b" opacity="0.15" stroke="currentColor" stroke-opacity="0.55" />
  <text x="60" y="124" font-size="13" font-weight="bold" fill="currentColor">6.2 Reconciliation と Fiber</text>
  <text x="60" y="146" font-size="12" fill="currentColor" opacity="0.85">Virtual DOM を実 DOM に繋ぎ、中断・再開可能にするための内部ツリー</text>

  <!-- 層3: Hook -->
  <rect x="40" y="170" width="640" height="60" rx="10" fill="#27ae60" opacity="0.15" stroke="currentColor" stroke-opacity="0.55" />
  <text x="60" y="194" font-size="13" font-weight="bold" fill="currentColor">6.3 Hook の仕組み</text>
  <text x="60" y="216" font-size="12" fill="currentColor" opacity="0.85">Fiber ノードの中に作られる連結リスト。呼び出し順序が重要な理由</text>

  <!-- 左の縦ラベル -->
  <text x="18" y="130" font-size="11" fill="currentColor" opacity="0.5" transform="rotate(-90 18 130)">外側 → 内側</text>
</svg>

上の層ほど表面的な概念、下の層ほど実装に近い仕組みです。全部読むと「3.4 useState の順序ルールってそういうことか」「useTransition が中断できるのは Fiber のおかげか」と、Part 3〜4 で触れたルールの **理由** が腑に落ちるようになっています。

## この Part の章一覧

- [6.1 Virtual DOM のアイデア](./01-virtual-dom)
- [6.2 Reconciliation と Fiber](./02-reconciliation-fiber)
- [6.3 Hook はどう動いているか](./03-hooks-internals)

## この Part を読み終えると

- 「React が差分を効率的に計算できる」と言ったときの、内部でやっていることがイメージできるようになります
- Fiber アーキテクチャが **中断可能なレンダー** のために導入されたことが分かります
- `useState` の「呼び出し順序が重要」というルールが、なぜ必要なのかが腑に落ちます

> 何度でも繰り返しますが、この Part は **おまけ** です。読み飛ばしても Part 3〜5 と Part 7 の理解には影響しません。興味が向いたときに、好きな章から覗いてみてください。
