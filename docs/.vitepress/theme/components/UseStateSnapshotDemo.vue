<script setup lang="ts">
import { ref } from 'vue';

type LogLine = { text: string; tone: 'info' | 'snapshot' | 'result' };

const badCount = ref(0);
const goodCount = ref(0);
const badLog = ref<LogLine[]>([]);
const goodLog = ref<LogLine[]>([]);
const badBumpKey = ref(0);
const goodBumpKey = ref(0);

function bumpBad() {
  const snapshot = badCount.value;
  badLog.value = [
    { text: `この関数の中で読める count は ${snapshot} で固定`, tone: 'snapshot' },
    { text: `setCount(${snapshot} + 1)   // 次は ${snapshot + 1}`, tone: 'info' },
    { text: `setCount(${snapshot} + 1)   // 次も ${snapshot + 1}`, tone: 'info' },
    { text: `setCount(${snapshot} + 1)   // 次も ${snapshot + 1}`, tone: 'info' },
    { text: `次のレンダーの count = ${snapshot + 1}`, tone: 'result' },
  ];
  badCount.value = snapshot + 1;
  badBumpKey.value++;
}

function bumpGood() {
  const before = goodCount.value;
  goodLog.value = [
    { text: `この関数の中で読める count は ${before}（参考値）`, tone: 'snapshot' },
    { text: `setCount(c => c + 1)   // キュー: ${before} → ${before + 1}`, tone: 'info' },
    { text: `setCount(c => c + 1)   // キュー: ${before + 1} → ${before + 2}`, tone: 'info' },
    { text: `setCount(c => c + 1)   // キュー: ${before + 2} → ${before + 3}`, tone: 'info' },
    { text: `次のレンダーの count = ${before + 3}`, tone: 'result' },
  ];
  goodCount.value = before + 3;
  goodBumpKey.value++;
}

function reset() {
  badCount.value = 0;
  goodCount.value = 0;
  badLog.value = [];
  goodLog.value = [];
}
</script>

<template>
  <div class="usestate-demo">
    <div class="usestate-demo__panels">
      <div class="usestate-demo__panel usestate-demo__panel--bad">
        <div class="usestate-demo__panel-header">
          <span class="usestate-demo__badge usestate-demo__badge--bad">Bad</span>
          <code>setCount(count + 1) × 3</code>
        </div>
        <div class="usestate-demo__count-wrap">
          <div class="usestate-demo__count-label">count</div>
          <div class="usestate-demo__count" :key="badBumpKey">{{ badCount }}</div>
        </div>
        <button class="usestate-demo__button" @click="bumpBad">
          ボタンをクリック
        </button>
        <ul class="usestate-demo__log" :class="{ 'usestate-demo__log--empty': badLog.length === 0 }">
          <template v-if="badLog.length === 0">
            <li class="usestate-demo__log-line usestate-demo__log-line--empty">
              （ボタンを押すと関数の中の動きが表示されます）
            </li>
          </template>
          <template v-else>
            <li
              v-for="(line, i) in badLog"
              :key="i"
              class="usestate-demo__log-line"
              :class="`usestate-demo__log-line--${line.tone}`"
            >{{ line.text }}</li>
          </template>
        </ul>
        <p class="usestate-demo__note">関数の中では <code>count</code> がスナップショットで固定されるので、
        3 回呼んでも全部「次は同じ値」の予約になり、結果は 1 つぶんしか進みません。</p>
      </div>

      <div class="usestate-demo__panel usestate-demo__panel--good">
        <div class="usestate-demo__panel-header">
          <span class="usestate-demo__badge usestate-demo__badge--good">Good</span>
          <code>setCount(c => c + 1) × 3</code>
        </div>
        <div class="usestate-demo__count-wrap">
          <div class="usestate-demo__count-label">count</div>
          <div class="usestate-demo__count" :key="goodBumpKey">{{ goodCount }}</div>
        </div>
        <button class="usestate-demo__button" @click="bumpGood">
          ボタンをクリック
        </button>
        <ul class="usestate-demo__log" :class="{ 'usestate-demo__log--empty': goodLog.length === 0 }">
          <template v-if="goodLog.length === 0">
            <li class="usestate-demo__log-line usestate-demo__log-line--empty">
              （ボタンを押すと関数の中の動きが表示されます）
            </li>
          </template>
          <template v-else>
            <li
              v-for="(line, i) in goodLog"
              :key="i"
              class="usestate-demo__log-line"
              :class="`usestate-demo__log-line--${line.tone}`"
            >{{ line.text }}</li>
          </template>
        </ul>
        <p class="usestate-demo__note">関数型 <code>c => c + 1</code> にすると、<code>c</code> は
        「ここまでの更新が適用された最新の値」になります。3 回呼べば 3 つ積み上がります。</p>
      </div>
    </div>

    <div class="usestate-demo__footer">
      <button class="usestate-demo__reset" @click="reset">リセット</button>
      <span class="usestate-demo__hint">※ このページ上のデモです。同じ挙動は StackBlitz でも再現できます。</span>
    </div>
  </div>
</template>

<style scoped>
.usestate-demo {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.usestate-demo__panels {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

@media (max-width: 720px) {
  .usestate-demo__panels {
    grid-template-columns: 1fr;
  }
}

.usestate-demo__panel {
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.usestate-demo__panel--bad {
  border-left: 3px solid #c0392b;
}
.usestate-demo__panel--good {
  border-left: 3px solid #27ae60;
}

.usestate-demo__panel-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
}

.usestate-demo__panel-header code {
  font-size: 0.85rem;
  background: var(--vp-c-bg-soft);
  padding: 2px 6px;
  border-radius: 4px;
}

.usestate-demo__badge {
  font-size: 0.75rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  color: #fff;
  letter-spacing: 0.05em;
}
.usestate-demo__badge--bad { background: #c0392b; }
.usestate-demo__badge--good { background: #27ae60; }

.usestate-demo__count-wrap {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: var(--vp-c-bg-soft);
  border-radius: 6px;
}
.usestate-demo__count-label {
  font-size: 0.85rem;
  opacity: 0.7;
}
.usestate-demo__count {
  font-size: 2rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  animation: usestate-pop 280ms ease-out;
}

@keyframes usestate-pop {
  0% { transform: scale(1); color: var(--vp-c-brand-1); }
  40% { transform: scale(1.3); color: var(--vp-c-brand-1); }
  100% { transform: scale(1); }
}

.usestate-demo__button {
  padding: 0.5rem 1rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  transition: background 120ms;
}
.usestate-demo__button:hover {
  background: var(--vp-c-brand-2);
}

.usestate-demo__log {
  list-style: none;
  padding: 0.5rem 0.75rem;
  margin: 0;
  font-family: var(--vp-font-family-mono);
  font-size: 0.8rem;
  background: var(--vp-code-block-bg, var(--vp-c-bg-soft));
  border-radius: 6px;
  min-height: 7.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.usestate-demo__log--empty {
  justify-content: center;
  align-items: center;
}
.usestate-demo__log-line {
  padding: 2px 0;
}
.usestate-demo__log-line--empty {
  opacity: 0.55;
  font-style: italic;
  text-align: center;
}
.usestate-demo__log-line--snapshot {
  color: var(--vp-c-brand-1);
}
.usestate-demo__log-line--info {
  opacity: 0.85;
}
.usestate-demo__log-line--result {
  font-weight: 700;
  border-top: 1px dashed var(--vp-c-divider);
  padding-top: 6px;
  margin-top: 4px;
}

.usestate-demo__note {
  margin: 0;
  font-size: 0.8rem;
  line-height: 1.5;
  opacity: 0.85;
}
.usestate-demo__note code {
  font-size: 0.8rem;
}

.usestate-demo__footer {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1rem;
  flex-wrap: wrap;
}
.usestate-demo__reset {
  padding: 0.4rem 0.9rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.85rem;
}
.usestate-demo__reset:hover {
  border-color: var(--vp-c-text-1);
}
.usestate-demo__hint {
  font-size: 0.8rem;
  opacity: 0.6;
}
</style>
