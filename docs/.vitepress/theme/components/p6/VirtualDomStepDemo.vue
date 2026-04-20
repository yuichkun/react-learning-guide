<script setup lang="ts">
import { ref, computed } from 'vue';

type Step = 0 | 1 | 2 | 3 | 4;

const count = ref(0);
const step = ref<Step>(0);

const stepLabels: Record<Step, string> = {
  0: '初期状態',
  1: 'state 更新がトリガー',
  2: '新しい Virtual DOM を作る',
  3: '前回との差分を計算',
  4: '差分だけ実 DOM に反映',
};

const stepDescriptions: Record<Step, string> = {
  0: 'ボタンを押すと、state が更新されて 4 つのステップが順番に進みます。',
  1: 'setCount(count + 1) が呼ばれ、React に「もう一度描き直してください」と伝わります。',
  2: 'コンポーネント関数が再実行され、メモリ上に新しい Virtual DOM ツリーができます。ここではまだ実 DOM には触っていません。',
  3: '前回の Virtual DOM と今回の Virtual DOM を比べて、変わった場所だけを洗い出します。今回は数字のテキストだけが変更されています。',
  4: '差分（テキストノードの書き換え）だけを実 DOM に反映します。ブラウザの描画もこのタイミングで動きます。',
};

function next() {
  if (step.value === 4) {
    step.value = 0;
    return;
  }
  if (step.value === 0) {
    count.value++;
  }
  step.value = (step.value + 1) as Step;
}

function reset() {
  step.value = 0;
  count.value = 0;
}

const prevVdomActive = computed(() => step.value >= 2);
const nextVdomActive = computed(() => step.value >= 2);
const diffActive = computed(() => step.value >= 3);
const domActive = computed(() => step.value >= 4);

const prevCount = computed(() => (step.value >= 4 ? count.value - 1 : count.value - (step.value > 0 ? 1 : 0)));
const nextCount = computed(() => count.value);
const domCount = computed(() => (step.value >= 4 ? count.value : count.value - (step.value > 0 ? 1 : 0)));
</script>

<template>
  <div class="vdom-demo">
    <div class="vdom-demo__header">
      <div class="vdom-demo__step-label">
        <span class="vdom-demo__step-num">Step {{ step }} / 4</span>
        <span class="vdom-demo__step-title">{{ stepLabels[step] }}</span>
      </div>
      <div class="vdom-demo__controls">
        <button class="vdom-demo__button" @click="next">
          {{ step === 4 ? 'もう一度' : step === 0 ? 'ボタンをクリック（count + 1）' : '次のステップへ' }}
        </button>
        <button class="vdom-demo__reset" @click="reset">リセット</button>
      </div>
    </div>

    <div class="vdom-demo__stage">
      <div class="vdom-demo__col" :class="{ 'vdom-demo__col--dim': step === 4 }">
        <div class="vdom-demo__col-title">前回の Virtual DOM</div>
        <div class="vdom-demo__tree" :class="{ 'vdom-demo__tree--active': prevVdomActive }">
          <div class="vdom-demo__node">div</div>
          <div class="vdom-demo__children">
            <div class="vdom-demo__node vdom-demo__node--leaf">"{{ prevCount }}"</div>
          </div>
        </div>
      </div>

      <div class="vdom-demo__col">
        <div class="vdom-demo__col-title">新しい Virtual DOM</div>
        <div class="vdom-demo__tree" :class="{ 'vdom-demo__tree--active': nextVdomActive }">
          <div class="vdom-demo__node">div</div>
          <div class="vdom-demo__children">
            <div
              class="vdom-demo__node vdom-demo__node--leaf"
              :class="{ 'vdom-demo__node--changed': diffActive }"
            >"{{ nextCount }}"</div>
          </div>
        </div>
      </div>

      <div class="vdom-demo__col">
        <div class="vdom-demo__col-title">実 DOM</div>
        <div class="vdom-demo__dom" :class="{ 'vdom-demo__dom--updated': domActive }">
          <div class="vdom-demo__dom-tag">&lt;div&gt;</div>
          <div class="vdom-demo__dom-text">{{ domCount }}</div>
          <div class="vdom-demo__dom-tag">&lt;/div&gt;</div>
        </div>
      </div>
    </div>

    <div class="vdom-demo__description">
      {{ stepDescriptions[step] }}
    </div>

    <div class="vdom-demo__timeline">
      <div class="vdom-demo__dot" :class="{ 'vdom-demo__dot--active': step >= 1 }">1. trigger</div>
      <div class="vdom-demo__arrow">→</div>
      <div class="vdom-demo__dot" :class="{ 'vdom-demo__dot--active': step >= 2 }">2. render</div>
      <div class="vdom-demo__arrow">→</div>
      <div class="vdom-demo__dot" :class="{ 'vdom-demo__dot--active': step >= 3 }">3. diff</div>
      <div class="vdom-demo__arrow">→</div>
      <div class="vdom-demo__dot" :class="{ 'vdom-demo__dot--active': step >= 4 }">4. commit</div>
    </div>
  </div>
</template>

<style scoped>
.vdom-demo {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.vdom-demo__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.vdom-demo__step-label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.vdom-demo__step-num {
  font-size: 0.8rem;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--vp-c-brand-1);
  color: #fff;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.vdom-demo__step-title {
  font-weight: 700;
  font-size: 1rem;
}

.vdom-demo__controls {
  display: flex;
  gap: 0.5rem;
}

.vdom-demo__button {
  padding: 0.5rem 1rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  transition: background 120ms;
}
.vdom-demo__button:hover {
  background: var(--vp-c-brand-2);
}

.vdom-demo__reset {
  padding: 0.4rem 0.9rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.85rem;
}
.vdom-demo__reset:hover {
  border-color: var(--vp-c-text-1);
}

.vdom-demo__stage {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 0.75rem;
  padding: 1rem;
  background: var(--vp-c-bg);
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
}

@media (max-width: 720px) {
  .vdom-demo__stage {
    grid-template-columns: 1fr;
  }
}

.vdom-demo__col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  transition: opacity 300ms;
}
.vdom-demo__col--dim {
  opacity: 0.35;
}

.vdom-demo__col-title {
  font-size: 0.85rem;
  font-weight: 700;
  opacity: 0.75;
}

.vdom-demo__tree {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.75rem;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 6px;
  min-height: 7rem;
  width: 100%;
  opacity: 0.4;
  transition: opacity 300ms, border-color 300ms;
}
.vdom-demo__tree--active {
  opacity: 1;
  border-color: var(--vp-c-brand-1);
  border-style: solid;
}

.vdom-demo__node {
  padding: 0.35rem 0.75rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.85rem;
  margin-bottom: 0.5rem;
}

.vdom-demo__children {
  display: flex;
  gap: 0.4rem;
  position: relative;
}
.vdom-demo__children::before {
  content: '';
  position: absolute;
  top: -0.5rem;
  left: 50%;
  width: 1px;
  height: 0.5rem;
  background: var(--vp-c-divider);
}

.vdom-demo__node--leaf {
  margin-bottom: 0;
  transition: background 300ms, border-color 300ms, transform 300ms;
}
.vdom-demo__node--changed {
  background: rgba(251, 191, 36, 0.2);
  border-color: #f59e0b;
  transform: scale(1.1);
}

.vdom-demo__dom {
  padding: 0.75rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  font-family: var(--vp-font-family-mono);
  font-size: 0.9rem;
  min-height: 7rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 0.25rem;
  width: 100%;
  transition: background 300ms, border-color 300ms;
}
.vdom-demo__dom--updated {
  background: rgba(39, 174, 96, 0.15);
  border-color: #27ae60;
}

.vdom-demo__dom-tag {
  opacity: 0.6;
}

.vdom-demo__dom-text {
  font-size: 1.5rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  transition: color 300ms;
}
.vdom-demo__dom--updated .vdom-demo__dom-text {
  color: #27ae60;
}

.vdom-demo__description {
  padding: 0.75rem 1rem;
  background: var(--vp-c-bg);
  border-radius: 6px;
  border-left: 3px solid var(--vp-c-brand-1);
  font-size: 0.9rem;
  line-height: 1.6;
  min-height: 3.5rem;
}

.vdom-demo__timeline {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  font-size: 0.8rem;
  font-family: var(--vp-font-family-mono);
}

.vdom-demo__dot {
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  opacity: 0.5;
  transition: background 200ms, color 200ms, opacity 200ms, border-color 200ms;
}
.vdom-demo__dot--active {
  background: var(--vp-c-brand-1);
  color: #fff;
  border-color: var(--vp-c-brand-1);
  opacity: 1;
}

.vdom-demo__arrow {
  opacity: 0.4;
}
</style>
