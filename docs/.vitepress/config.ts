import { defineConfig } from "vitepress";
import { withMermaid } from "vitepress-plugin-mermaid";

export default withMermaid(
  defineConfig({
    title: "React 学習ガイド",
    description:
      "社員向けの React 学習サイト — 歴史・Vanilla JS との比較・基礎・最新機能・RSC・内部実装・案件への橋渡し",
    lang: "ja-JP",
    lastUpdated: true,
    cleanUrls: true,

    srcExclude: ["AUDIT_REPORT.md", "AUDIT_REPORT_ROUND2.md"],

    themeConfig: {
      nav: [
        { text: "ホーム", link: "/" },
        { text: "このサイトについて", link: "/00-intro/" },
        { text: "Part 1 歴史", link: "/01-history/" },
        { text: "Part 3 基礎", link: "/03-basics/" },
      ],
      sidebar: {
        "/": [
          {
            text: "序章",
            collapsed: false,
            items: [{ text: "0.1 このサイトの歩き方", link: "/00-intro/" }],
          },
          {
            text: "Part 1: React が生まれた理由",
            collapsed: false,
            items: [
              { text: "Part 1 概要", link: "/01-history/" },
              {
                text: "1.1 Web 開発の進化",
                link: "/01-history/01-web-evolution",
              },
              {
                text: "1.2 DOM を直接触る世界",
                link: "/01-history/02-jquery-era",
              },
              {
                text: "1.3 命令的 UI の限界",
                link: "/01-history/03-imperative-limits",
              },
              {
                text: "1.4 React の登場 (2013)",
                link: "/01-history/04-react-arrives",
              },
              {
                text: "1.5 エコシステムの現在地 (2026)",
                link: "/01-history/05-ecosystem-now",
              },
            ],
          },
          {
            text: "Part 2: Vanilla JS で書くとどうなるか",
            collapsed: false,
            items: [
              { text: "Part 2 概要", link: "/02-vanilla-js/" },
              { text: "2.1 題材設定", link: "/02-vanilla-js/01-spec" },
              {
                text: "2.2 Vanilla JS 実装",
                link: "/02-vanilla-js/02-first-implementation",
              },
              {
                text: "2.3 差分更新を手で書く",
                link: "/02-vanilla-js/03-diff-by-hand",
              },
              {
                text: "2.4 状態と DOM の同期バグ",
                link: "/02-vanilla-js/04-sync-bugs",
              },
              {
                text: "2.5 React が自動化する事",
                link: "/02-vanilla-js/05-what-react-automates",
              },
            ],
          },
          {
            text: "Part 3: React の基礎",
            collapsed: false,
            items: [
              { text: "Part 3 概要", link: "/03-basics/" },
              { text: "3.1 開発環境", link: "/03-basics/01-setup" },
              { text: "3.2 JSX の本質", link: "/03-basics/02-jsx" },
              {
                text: "3.3 コンポーネント",
                link: "/03-basics/03-components",
              },
              {
                text: "3.4 状態 (useState)",
                link: "/03-basics/04-usestate",
              },
              {
                text: "3.5 Props と単方向データフロー",
                link: "/03-basics/05-props",
              },
              {
                text: "3.6 副作用 (useEffect)",
                link: "/03-basics/06-useeffect",
              },
              {
                text: "3.7 リストと key",
                link: "/03-basics/07-lists-keys",
              },
              { text: "3.8 フォーム", link: "/03-basics/08-forms" },
            ],
          },
          {
            text: "Part 4: 最新の React (2026)",
            collapsed: false,
            items: [
              { text: "Part 4 概要", link: "/04-modern/" },
              {
                text: "4.1 React 19 概観",
                link: "/04-modern/01-react19-overview",
              },
              {
                text: "4.2 Actions / use / useOptimistic",
                link: "/04-modern/02-actions-use",
              },
              {
                text: "4.3 Suspense と非同期",
                link: "/04-modern/03-suspense",
              },
              { text: "4.4 Context", link: "/04-modern/04-context" },
              { text: "4.5 Refs", link: "/04-modern/05-refs" },
              {
                text: "4.6 パフォーマンス",
                link: "/04-modern/06-performance",
              },
            ],
          },
          {
            text: "Part 5: Server Components と Next.js",
            collapsed: false,
            items: [
              { text: "Part 5 概要", link: "/05-rsc-nextjs/" },
              {
                text: "5.1 なぜ RSC が生まれたか",
                link: "/05-rsc-nextjs/01-why-rsc",
              },
              {
                text: "5.2 Server vs Client Components",
                link: "/05-rsc-nextjs/02-server-vs-client",
              },
              {
                text: "5.3 Next.js App Router 入門",
                link: "/05-rsc-nextjs/03-nextjs-app-router",
              },
              {
                text: "5.4 Server Actions とフォーム",
                link: "/05-rsc-nextjs/04-server-actions",
              },
            ],
          },
          {
            text: "Part 6: React の内側 (おまけ)",
            collapsed: true,
            items: [
              { text: "Part 6 概要", link: "/06-internals/" },
              {
                text: "6.1 Virtual DOM",
                link: "/06-internals/01-virtual-dom",
              },
              {
                text: "6.2 Reconciliation と Fiber",
                link: "/06-internals/02-reconciliation-fiber",
              },
              {
                text: "6.3 Hook の仕組み",
                link: "/06-internals/03-hooks-internals",
              },
            ],
          },
          {
            text: "Part 7: 案件への橋渡し",
            collapsed: true,
            items: [
              { text: "Part 7 概要", link: "/07-bridge/" },
              {
                text: "7.1 エコシステム地図",
                link: "/07-bridge/01-ecosystem-map",
              },
              {
                text: "7.2 状態管理",
                link: "/07-bridge/02-state-management",
              },
              {
                text: "7.3 データフェッチ",
                link: "/07-bridge/03-data-fetching",
              },
              { text: "7.4 スタイリング", link: "/07-bridge/04-styling" },
              { text: "7.5 テスト入門", link: "/07-bridge/05-testing" },
              {
                text: "7.6 DevTools とデバッグ",
                link: "/07-bridge/06-devtools",
              },
              {
                text: "7.7 案件参加チェックリスト",
                link: "/07-bridge/07-checklist",
              },
            ],
          },
        ],
      },
      outline: { level: [2, 3], label: "このページの目次" },
      search: { provider: "local" },
      lastUpdatedText: "最終更新",
      docFooter: { prev: "前のページ", next: "次のページ" },
      darkModeSwitchLabel: "ダークモード",
      returnToTopLabel: "トップへ戻る",
      sidebarMenuLabel: "メニュー",
      socialLinks: [
        {
          icon: "github",
          link: "https://github.com/yuichkun/react-learning-guide",
        },
      ],
    },

    mermaid: {
      theme: "default",
    },
    mermaidPlugin: {
      class: "mermaid-wrapper",
    },

    vite: {
      optimizeDeps: {
        include: ["mermaid"],
      },
      ssr: {
        noExternal: ["mermaid"],
      },
    },
  }),
);
