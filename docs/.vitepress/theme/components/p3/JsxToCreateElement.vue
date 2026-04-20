<script setup lang="ts">
import { computed, ref } from 'vue';

type Sample = {
  id: string;
  label: string;
  jsx: string;
  transformed: string;
  note: string;
};

const samples: Sample[] = [
  {
    id: 'simple',
    label: '単純なタグ',
    jsx: `const el = <h1 className="title">Hello</h1>`,
    transformed: `const el = React.createElement(
  'h1',
  { className: 'title' },
  'Hello'
)`,
    note: 'タグ名は文字列に、属性はオブジェクトに、子要素は第 3 引数以降に並びます。',
  },
  {
    id: 'nested',
    label: '入れ子',
    jsx: `const el = (
  <div>
    <h1>Title</h1>
    <p>Body</p>
  </div>
)`,
    transformed: `const el = React.createElement(
  'div',
  null,
  React.createElement('h1', null, 'Title'),
  React.createElement('p', null, 'Body')
)`,
    note: '子の JSX も再帰的に createElement に変換されます。入れ子がそのまま引数の並びになります。',
  },
  {
    id: 'expr',
    label: '{式} の埋め込み',
    jsx: `const name = 'React'
const el = <p>こんにちは、{name} さん</p>`,
    transformed: `const name = 'React'
const el = React.createElement(
  'p',
  null,
  'こんにちは、',
  name,
  ' さん'
)`,
    note: '{name} は文字列連結ではなく、独立した子要素として並びます。',
  },
  {
    id: 'component',
    label: 'コンポーネント呼び出し',
    jsx: `const el = <Greeting name="yuichkun" count={3} />`,
    transformed: `const el = React.createElement(
  Greeting,
  { name: 'yuichkun', count: 3 }
)`,
    note: '大文字で始まるタグは「文字列」ではなく「関数そのもの」が第 1 引数になります。',
  },
];

const activeId = ref<string>(samples[0].id);
const active = computed(
  () => samples.find((s) => s.id === activeId.value) ?? samples[0],
);
</script>

<template>
  <div class="jsx-demo">
    <div class="jsx-demo__tabs" role="tablist">
      <button
        v-for="s in samples"
        :key="s.id"
        class="jsx-demo__tab"
        :class="{ 'jsx-demo__tab--active': s.id === activeId }"
        role="tab"
        :aria-selected="s.id === activeId"
        @click="activeId = s.id"
      >
        {{ s.label }}
      </button>
    </div>

    <div class="jsx-demo__panels">
      <div class="jsx-demo__panel">
        <div class="jsx-demo__panel-title">
          <span class="jsx-demo__badge jsx-demo__badge--jsx">JSX</span>
          <span class="jsx-demo__panel-sub">書くもの</span>
        </div>
        <pre class="jsx-demo__code"><code>{{ active.jsx }}</code></pre>
      </div>

      <div class="jsx-demo__arrow" aria-hidden="true">
        <svg viewBox="0 0 40 40" role="img">
          <path
            d="M 6 20 L 30 20 M 22 12 L 30 20 L 22 28"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span>ビルド時に変換</span>
      </div>

      <div class="jsx-demo__panel">
        <div class="jsx-demo__panel-title">
          <span class="jsx-demo__badge jsx-demo__badge--js">JS</span>
          <span class="jsx-demo__panel-sub">実際に動くもの</span>
        </div>
        <pre class="jsx-demo__code"><code>{{ active.transformed }}</code></pre>
      </div>
    </div>

    <p class="jsx-demo__note">{{ active.note }}</p>
  </div>
</template>

<style scoped>
.jsx-demo {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.jsx-demo__tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 0.9rem;
}

.jsx-demo__tab {
  padding: 0.35rem 0.8rem;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 0.85rem;
  cursor: pointer;
  transition: border-color 120ms, background 120ms;
}
.jsx-demo__tab:hover {
  border-color: var(--vp-c-brand-1);
}
.jsx-demo__tab--active {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: #fff;
}

.jsx-demo__panels {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 0.75rem;
  align-items: stretch;
}

@media (max-width: 720px) {
  .jsx-demo__panels {
    grid-template-columns: 1fr;
  }
}

.jsx-demo__panel {
  padding: 0.75rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
}

.jsx-demo__panel-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.jsx-demo__badge {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 4px;
  color: #fff;
  letter-spacing: 0.05em;
}
.jsx-demo__badge--jsx {
  background: #3498db;
}
.jsx-demo__badge--js {
  background: #f39c12;
}

.jsx-demo__panel-sub {
  font-size: 0.78rem;
  opacity: 0.7;
}

.jsx-demo__code {
  margin: 0;
  padding: 0.75rem;
  background: var(--vp-code-block-bg, var(--vp-c-bg-soft));
  border-radius: 6px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.82rem;
  line-height: 1.6;
  overflow-x: auto;
  white-space: pre;
  min-height: 8rem;
}

.jsx-demo__arrow {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  color: var(--vp-c-text-2);
  font-size: 0.78rem;
  opacity: 0.75;
}
.jsx-demo__arrow svg {
  width: 32px;
  height: 32px;
}

@media (max-width: 720px) {
  .jsx-demo__arrow svg {
    transform: rotate(90deg);
  }
}

.jsx-demo__note {
  margin: 0.9rem 0 0;
  font-size: 0.85rem;
  line-height: 1.6;
  opacity: 0.85;
}
</style>
