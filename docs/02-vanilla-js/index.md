---
title: "Part 2 — Vanilla JS で書くとどうなるか"
---

# Part 2 — Vanilla JS で書くとどうなるか

ここから数章は、あえて React を使わず、素の JavaScript（Vanilla JS）だけで小さな ToDo アプリを作ります。なぜ寄り道するかというと、**React が代わりに引き受けてくれる「面倒」を、自分の手で一度書いておくと、あとで React の仕組みがずっと腑に落ちるから** です。

手を動かして「つらい」と感じるところがゴールです。つらさが分かれば、Part 3 以降で「これは React が肩代わりしている仕事だな」と見分けが付くようになります。

この Part のコードは Node.js や npm を使いません。ブラウザと任意のテキストエディタさえあれば動きます。TypeScript もまだ使わず、`.html` と `.js` だけで完結させます（TypeScript の導入は [3.1 開発環境](../03-basics/01-setup) から）。

### 図 2.0.1 Part 2 の歩き方

<svg viewBox="0 0 760 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="2.1 題材設定から 2.5 React への対応づけまでの流れ" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
  <defs>
    <marker id="p2idx-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" opacity="0.55" />
    </marker>
  </defs>

  <!-- Step boxes -->
  <g>
    <rect x="20" y="60" width="130" height="80" rx="8" fill="none" stroke="currentColor" opacity="0.55" />
    <text x="85" y="85" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">2.1</text>
    <text x="85" y="108" text-anchor="middle" font-size="12" fill="currentColor">題材設定</text>
    <text x="85" y="126" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">ToDo の仕様</text>
  </g>

  <g>
    <rect x="175" y="60" width="130" height="80" rx="8" fill="none" stroke="currentColor" opacity="0.55" />
    <text x="240" y="85" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">2.2</text>
    <text x="240" y="108" text-anchor="middle" font-size="12" fill="currentColor">最初の実装</text>
    <text x="240" y="126" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">全消去 + 全描画</text>
  </g>

  <g>
    <rect x="330" y="60" width="130" height="80" rx="8" fill="none" stroke="currentColor" opacity="0.55" />
    <text x="395" y="85" text-anchor="middle" font-size="13" font-weight="bold" fill="currentColor">2.3</text>
    <text x="395" y="108" text-anchor="middle" font-size="12" fill="currentColor">差分更新</text>
    <text x="395" y="126" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">手で書く</text>
  </g>

  <g>
    <rect x="485" y="60" width="130" height="80" rx="8" fill="#c0392b" fill-opacity="0.08" stroke="#c0392b" opacity="0.85" />
    <text x="550" y="85" text-anchor="middle" font-size="13" font-weight="bold" fill="#c0392b">2.4</text>
    <text x="550" y="108" text-anchor="middle" font-size="12" fill="currentColor">同期バグ</text>
    <text x="550" y="126" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">痛みの発生源</text>
  </g>

  <g>
    <rect x="640" y="60" width="110" height="80" rx="8" fill="#27ae60" fill-opacity="0.08" stroke="#27ae60" opacity="0.85" />
    <text x="695" y="85" text-anchor="middle" font-size="13" font-weight="bold" fill="#27ae60">2.5</text>
    <text x="695" y="108" text-anchor="middle" font-size="12" fill="currentColor">Reactとの</text>
    <text x="695" y="126" text-anchor="middle" font-size="12" fill="currentColor">対応づけ</text>
  </g>

  <!-- Arrows -->
  <line x1="150" y1="100" x2="175" y2="100" stroke="currentColor" opacity="0.55" marker-end="url(#p2idx-arrow)" />
  <line x1="305" y1="100" x2="330" y2="100" stroke="currentColor" opacity="0.55" marker-end="url(#p2idx-arrow)" />
  <line x1="460" y1="100" x2="485" y2="100" stroke="currentColor" opacity="0.55" marker-end="url(#p2idx-arrow)" />
  <line x1="615" y1="100" x2="640" y2="100" stroke="currentColor" opacity="0.55" marker-end="url(#p2idx-arrow)" />

  <!-- Bottom caption -->
  <text x="380" y="30" text-anchor="middle" font-size="13" fill="currentColor" opacity="0.85">Vanilla JS で書いて苦しむ → React の恩恵が見える</text>
  <text x="380" y="190" text-anchor="middle" font-size="12" fill="currentColor" opacity="0.7">手を動かす章は 2.2 / 2.3 / 2.4、その整理が 2.5</text>
  <text x="380" y="212" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.55">Part 3 以降で React を見たとき、ここでの「面倒」と対になって理解が深まります</text>
</svg>

## この Part の章一覧

- [2.1 題材設定 — ToDo リストの仕様](./01-spec)
- [2.2 Vanilla JS 実装 — 最初のバージョン](./02-first-implementation)
- [2.3 差分更新を手で書く — DOM 同期の実装](./03-diff-by-hand)
- [2.4 状態と DOM の同期バグ — 何が起きるか](./04-sync-bugs)
- [2.5 React が自動化していること](./05-what-react-automates)

## この Part を読み終えると

- React がない世界で UI を書くときの限界を、体で分かるようになります
- 「Virtual DOM」「宣言的」「単方向データフロー」といった言葉の価値が、単なる用語ではなく **実感** として残ります
- Part 3 以降で React のコードを読むときに「これは Vanilla で書くと何行になるだろう」と比べる視点が身につきます

急がなくて大丈夫です。手を動かして、つまずいて、それから次に進みましょう。

## 参照ソース

- [MDN Web Docs — `Document` インターフェース](https://developer.mozilla.org/en-US/docs/Web/API/Document)
- [MDN Web Docs — `Element` インターフェース](https://developer.mozilla.org/en-US/docs/Web/API/Element)
- [MDN Web Docs — `EventTarget` インターフェース](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget)
- [MDN Web Docs — `Node` インターフェース](https://developer.mozilla.org/en-US/docs/Web/API/Node)
