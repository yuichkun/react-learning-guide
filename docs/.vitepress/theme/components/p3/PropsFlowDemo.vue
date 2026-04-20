<script setup lang="ts">
import { ref } from 'vue';

const parentCount = ref(0);
const inFlight = ref(false);
const lastSent = ref<number | null>(null);

async function bump() {
  parentCount.value += 1;
  inFlight.value = true;
  lastSent.value = parentCount.value;
  await new Promise((r) => setTimeout(r, 550));
  inFlight.value = false;
}

function reset() {
  parentCount.value = 0;
  inFlight.value = false;
  lastSent.value = null;
}
</script>

<template>
  <div class="props-flow">
    <div class="props-flow__stage">
      <div class="props-flow__node props-flow__node--parent">
        <div class="props-flow__node-title">親コンポーネント App</div>
        <div class="props-flow__node-body">
          <div class="props-flow__state">
            <span class="props-flow__label">state</span>
            <code>count = {{ parentCount }}</code>
          </div>
          <button class="props-flow__button" @click="bump">
            count を +1 して子に渡す
          </button>
        </div>
      </div>

      <div class="props-flow__wire" aria-hidden="true">
        <svg
          viewBox="0 0 200 120"
          preserveAspectRatio="none"
          role="img"
          aria-label="親から子への props の流れ"
        >
          <path
            d="M 20 20 Q 100 20 100 60 Q 100 100 180 100"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            opacity="0.35"
            stroke-dasharray="4 4"
          />
          <circle
            v-if="inFlight"
            cx="20"
            cy="20"
            r="8"
            fill="#3498db"
          >
            <animateMotion
              dur="0.55s"
              repeatCount="1"
              path="M 0 0 Q 80 0 80 40 Q 80 80 160 80"
            />
          </circle>
        </svg>
        <div class="props-flow__wire-label">
          <span class="props-flow__code">count={{ "{" }}count{{ "}" }}</span>
          <span class="props-flow__direction">props で流れる</span>
        </div>
      </div>

      <div class="props-flow__node props-flow__node--child">
        <div class="props-flow__node-title">子コンポーネント Display</div>
        <div class="props-flow__node-body">
          <div class="props-flow__state props-flow__state--readonly">
            <span class="props-flow__label">props</span>
            <code>count = {{ parentCount }}</code>
          </div>
          <p class="props-flow__readonly-note">
            子は props を読むだけ。書き換える手段はありません。
          </p>
        </div>
      </div>
    </div>

    <div class="props-flow__log">
      <template v-if="lastSent === null">
        <span class="props-flow__log-empty">
          （親のボタンを押すと、新しい値が props として子に流れます）
        </span>
      </template>
      <template v-else>
        最後に親 → 子に渡った値: <code>count={{ lastSent }}</code>
      </template>
    </div>

    <div class="props-flow__footer">
      <button class="props-flow__reset" @click="reset">リセット</button>
      <span class="props-flow__hint">
        ※ 子のボタンを作ろうとしても、子自身で <code>count</code> を変えることはできません。
      </span>
    </div>
  </div>
</template>

<style scoped>
.props-flow {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.props-flow__stage {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 0.8rem;
  align-items: stretch;
}

@media (max-width: 720px) {
  .props-flow__stage {
    grid-template-columns: 1fr;
  }
}

.props-flow__node {
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.props-flow__node--parent {
  border-left: 3px solid #3498db;
}
.props-flow__node--child {
  border-left: 3px solid #27ae60;
}

.props-flow__node-title {
  font-weight: 700;
  font-size: 0.9rem;
}

.props-flow__node-body {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.props-flow__state {
  padding: 0.5rem 0.75rem;
  background: var(--vp-c-bg-soft);
  border-radius: 6px;
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  font-size: 0.9rem;
}
.props-flow__state--readonly {
  border: 1px dashed var(--vp-c-divider);
}
.props-flow__label {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  opacity: 0.7;
}

.props-flow__button {
  padding: 0.5rem 0.9rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}
.props-flow__button:hover {
  background: var(--vp-c-brand-2);
}

.props-flow__readonly-note {
  margin: 0;
  font-size: 0.78rem;
  opacity: 0.75;
  line-height: 1.5;
}

.props-flow__wire {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  color: var(--vp-c-text-2);
  min-width: 140px;
}
.props-flow__wire svg {
  width: 100%;
  max-width: 160px;
  height: 80px;
}
.props-flow__wire-label {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
  font-size: 0.78rem;
}
.props-flow__code {
  font-family: var(--vp-font-family-mono);
  font-size: 0.78rem;
  padding: 2px 6px;
  background: var(--vp-c-bg);
  border-radius: 4px;
}
.props-flow__direction {
  opacity: 0.7;
}

@media (max-width: 720px) {
  .props-flow__wire svg {
    transform: rotate(90deg);
    height: 60px;
  }
}

.props-flow__log {
  margin-top: 1rem;
  padding: 0.6rem 0.9rem;
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-size: 0.85rem;
  border: 1px solid var(--vp-c-divider);
}
.props-flow__log-empty {
  opacity: 0.6;
  font-style: italic;
}

.props-flow__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  margin-top: 0.9rem;
}
.props-flow__reset {
  padding: 0.4rem 0.9rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.85rem;
}
.props-flow__reset:hover {
  border-color: var(--vp-c-text-1);
}
.props-flow__hint {
  font-size: 0.78rem;
  opacity: 0.7;
}
</style>
