<script setup lang="ts">
import { computed, ref } from 'vue';

const depth = ref(3);
const theme = ref<'light' | 'dark'>('dark');
const mode = ref<'drilling' | 'context'>('drilling');

const layers = computed(() => {
  const result: number[] = [];
  for (let i = 1; i <= depth.value; i++) result.push(i);
  return result;
});

const drillingPath = computed(() => {
  return layers.value.map((i) => `L${i}`).join(' → ');
});

function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark';
}
</script>

<template>
  <div class="pd-demo" :data-theme="theme">
    <div class="pd-demo__controls">
      <div class="pd-demo__group">
        <label class="pd-demo__radio">
          <input type="radio" value="drilling" v-model="mode" />
          <span>prop drilling</span>
        </label>
        <label class="pd-demo__radio">
          <input type="radio" value="context" v-model="mode" />
          <span>Context</span>
        </label>
      </div>
      <div class="pd-demo__group">
        <label class="pd-demo__slider">
          階層の深さ: <strong>{{ depth }}</strong>
          <input type="range" min="1" max="6" v-model.number="depth" />
        </label>
      </div>
      <button class="pd-demo__button" @click="toggleTheme">
        テーマ切替（現在: {{ theme }}）
      </button>
    </div>

    <div class="pd-demo__stage">
      <div class="pd-demo__root" :class="`pd-demo__root--${theme}`">
        <div class="pd-demo__root-label">
          &lt;App&gt;
          <template v-if="mode === 'context'">
            &nbsp;<span class="pd-demo__pill pd-demo__pill--provider">&lt;ThemeContext value="{{ theme }}"&gt;</span>
          </template>
          <template v-else>
            &nbsp;<span class="pd-demo__pill">theme = "{{ theme }}"</span>
          </template>
        </div>

        <div class="pd-demo__chain">
          <div
            v-for="i in layers"
            :key="i"
            class="pd-demo__node"
          >
            <span class="pd-demo__node-name">&lt;Layer{{ i }}&gt;</span>
            <template v-if="mode === 'drilling'">
              <span class="pd-demo__prop">theme="{{ theme }}"</span>
              <span class="pd-demo__arrow">↓ props</span>
            </template>
            <template v-else>
              <span class="pd-demo__prop pd-demo__prop--passthrough">（theme を知らない）</span>
              <span class="pd-demo__arrow pd-demo__arrow--dim">↓</span>
            </template>
          </div>
        </div>

        <div
          class="pd-demo__leaf"
          :class="`pd-demo__leaf--${theme}`"
        >
          <span class="pd-demo__leaf-title">&lt;Button /&gt;</span>
          <template v-if="mode === 'drilling'">
            <span class="pd-demo__leaf-desc">
              props 経由で受け取った theme = <strong>{{ theme }}</strong>
            </span>
            <span class="pd-demo__leaf-path">経路: App → {{ drillingPath }} → Button</span>
          </template>
          <template v-else>
            <span class="pd-demo__leaf-desc">
              useContext(ThemeContext) で直接読んだ値 = <strong>{{ theme }}</strong>
            </span>
            <span class="pd-demo__leaf-path">経路: App ─ Context ──→ Button（中間は素通り）</span>
          </template>
        </div>
      </div>
    </div>

    <p class="pd-demo__note">
      階層を深くすると、prop drilling モードでは全ての中間 <code>Layer</code> に <code>theme</code> を書き渡す必要があることが伝わります。
      Context モードでは中間は素通りし、<code>Button</code> が直接値を読みます。
    </p>
  </div>
</template>

<style scoped>
.pd-demo {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.pd-demo__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
  margin-bottom: 0.75rem;
}

.pd-demo__group {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.85rem;
}

.pd-demo__radio {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  cursor: pointer;
}

.pd-demo__slider {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.pd-demo__slider input[type='range'] {
  width: 8rem;
}

.pd-demo__button {
  padding: 0.35rem 0.8rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: #fff;
  cursor: pointer;
  font-size: 0.85rem;
}

.pd-demo__stage {
  background: var(--vp-c-bg);
  padding: 1rem;
  border-radius: 8px;
}

.pd-demo__root {
  padding: 0.75rem 0.9rem;
  border: 2px solid var(--vp-c-brand-1);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}

.pd-demo__root-label {
  font-family: var(--vp-font-family-mono);
  font-size: 0.85rem;
  margin-bottom: 0.5rem;
}

.pd-demo__pill {
  display: inline-block;
  padding: 1px 6px;
  background: var(--vp-c-brand-soft, rgba(100, 108, 255, 0.15));
  border-radius: 4px;
  font-size: 0.8rem;
}

.pd-demo__pill--provider {
  background: rgba(39, 174, 96, 0.18);
  color: #1e8449;
}

.pd-demo__chain {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin: 0.5rem 0 0.75rem 0;
  padding-left: 1rem;
  border-left: 2px dashed var(--vp-c-divider);
}

.pd-demo__node {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
  font-family: var(--vp-font-family-mono);
  font-size: 0.8rem;
  padding: 4px 0;
}

.pd-demo__node-name {
  font-weight: 600;
}

.pd-demo__prop {
  background: rgba(52, 152, 219, 0.18);
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 0.78rem;
}

.pd-demo__prop--passthrough {
  background: transparent;
  opacity: 0.45;
  font-style: italic;
}

.pd-demo__arrow {
  opacity: 0.55;
  font-size: 0.75rem;
}

.pd-demo__arrow--dim {
  opacity: 0.25;
}

.pd-demo__leaf {
  padding: 0.7rem 0.9rem;
  border-radius: 8px;
  border: 2px solid var(--vp-c-brand-1);
  background: var(--vp-c-bg);
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.pd-demo__leaf--dark {
  background: #1f2937;
  color: #f1f5f9;
  border-color: #475569;
}

.pd-demo__leaf--light {
  background: #fefce8;
  color: #1f2937;
  border-color: #d4d4d4;
}

.pd-demo__leaf-title {
  font-family: var(--vp-font-family-mono);
  font-weight: 600;
}

.pd-demo__leaf-desc {
  font-size: 0.85rem;
}

.pd-demo__leaf-path {
  font-size: 0.75rem;
  opacity: 0.8;
  font-family: var(--vp-font-family-mono);
}

.pd-demo__note {
  margin: 0.75rem 0 0 0;
  font-size: 0.8rem;
  line-height: 1.6;
  opacity: 0.85;
}

.pd-demo__note code {
  font-size: 0.8rem;
}
</style>
