import DefaultTheme from "vitepress/theme";
import type { Theme } from "vitepress";
import UseStateSnapshotDemo from "./components/UseStateSnapshotDemo.vue";
import "./custom.css";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("UseStateSnapshotDemo", UseStateSnapshotDemo);
  },
} satisfies Theme;
