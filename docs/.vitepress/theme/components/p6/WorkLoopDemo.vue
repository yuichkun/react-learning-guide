<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue';

type FiberState = 'pending' | 'processing' | 'done';
type Priority = 'low' | 'high';

type Fiber = {
  id: number;
  name: string;
  state: FiberState;
  priority: Priority;
};

const initialFibers = (): Fiber[] => [
  { id: 1, name: 'App', state: 'pending', priority: 'low' },
  { id: 2, name: 'Header', state: 'pending', priority: 'low' },
  { id: 3, name: 'List', state: 'pending', priority: 'low' },
  { id: 4, name: 'Item #1', state: 'pending', priority: 'low' },
  { id: 5, name: 'Item #2', state: 'pending', priority: 'low' },
  { id: 6, name: 'Footer', state: 'pending', priority: 'low' },
];

const fibers = ref<Fiber[]>(initialFibers());
const phase = ref<'idle' | 'render' | 'interrupted' | 'committing' | 'done'>('idle');
const log = ref<string[]>([]);
const interruptCount = ref(0);
const currentIndex = ref(-1);
const timerId = ref<number | null>(null);

function addLog(msg: string) {
  log.value = [...log.value.slice(-5), msg];
}

function stopTimer() {
  if (timerId.value !== null) {
    window.clearTimeout(timerId.value);
    timerId.value = null;
  }
}

function processNext() {
  if (phase.value !== 'render') return;
  currentIndex.value++;
  if (currentIndex.value >= fibers.value.length) {
    phase.value = 'committing';
    addLog('すべての Fiber を処理し終えた。Commit Phase へ。');
    timerId.value = window.setTimeout(() => {
      phase.value = 'done';
      addLog('Commit 完了。実 DOM に反映されました。');
    }, 900);
    return;
  }
  const f = fibers.value[currentIndex.value];
  f.state = 'processing';
  addLog(`${f.name} を処理中…`);
  timerId.value = window.setTimeout(() => {
    f.state = 'done';
    timerId.value = window.setTimeout(processNext, 400);
  }, 500);
}

function startRender() {
  stopTimer();
  fibers.value = initialFibers();
  currentIndex.value = -1;
  interruptCount.value = 0;
  phase.value = 'render';
  log.value = [];
  addLog('Render Phase 開始。work loop が Fiber を 1 つずつ処理します。');
  timerId.value = window.setTimeout(processNext, 400);
}

function interrupt() {
  if (phase.value !== 'render') return;
  stopTimer();
  phase.value = 'interrupted';
  interruptCount.value++;
  const currentFiber = fibers.value[currentIndex.value];
  if (currentFiber && currentFiber.state === 'processing') {
    // 処理途中だったものは pending に戻す（破棄して再試行のイメージ）
    currentFiber.state = 'pending';
    currentIndex.value--;
  }
  addLog('高優先の割り込み！ work-in-progress を保留して譲ります。');
}

function resume() {
  if (phase.value !== 'interrupted') return;
  phase.value = 'render';
  addLog('アイドル時間になったので続きから再開します。');
  timerId.value = window.setTimeout(processNext, 400);
}

function reset() {
  stopTimer();
  fibers.value = initialFibers();
  currentIndex.value = -1;
  interruptCount.value = 0;
  phase.value = 'idle';
  log.value = [];
}

onUnmounted(() => stopTimer());

const phaseLabel = computed(() => {
  switch (phase.value) {
    case 'idle': return '待機中';
    case 'render': return 'Render Phase 実行中';
    case 'interrupted': return '中断（他の仕事に譲り中）';
    case 'committing': return 'Commit Phase';
    case 'done': return '完了';
  }
});

const canInterrupt = computed(() => phase.value === 'render');
const canResume = computed(() => phase.value === 'interrupted');
const canStart = computed(() => phase.value === 'idle' || phase.value === 'done');
</script>

<template>
  <div class="workloop-demo">
    <div class="workloop-demo__header">
      <div class="workloop-demo__phase" :data-phase="phase">
        <span class="workloop-demo__phase-label">Phase</span>
        <span class="workloop-demo__phase-value">{{ phaseLabel }}</span>
      </div>
      <div class="workloop-demo__stats">
        <span>中断回数: {{ interruptCount }}</span>
      </div>
    </div>

    <div class="workloop-demo__controls">
      <button class="workloop-demo__btn workloop-demo__btn--primary" :disabled="!canStart" @click="startRender">
        Render 開始
      </button>
      <button class="workloop-demo__btn workloop-demo__btn--warn" :disabled="!canInterrupt" @click="interrupt">
        高優先の割り込み
      </button>
      <button class="workloop-demo__btn" :disabled="!canResume" @click="resume">
        再開
      </button>
      <button class="workloop-demo__btn workloop-demo__btn--ghost" @click="reset">リセット</button>
    </div>

    <div class="workloop-demo__fibers">
      <div
        v-for="(f, i) in fibers"
        :key="f.id"
        class="workloop-demo__fiber"
        :class="[
          `workloop-demo__fiber--${f.state}`,
          i === currentIndex && phase === 'render' ? 'workloop-demo__fiber--current' : null,
        ]"
      >
        <span class="workloop-demo__fiber-icon">
          <span v-if="f.state === 'done'">OK</span>
          <span v-else-if="f.state === 'processing'" class="workloop-demo__spinner"></span>
          <span v-else>-</span>
        </span>
        <span class="workloop-demo__fiber-name">{{ f.name }}</span>
      </div>
    </div>

    <div class="workloop-demo__log">
      <div class="workloop-demo__log-title">work loop のログ</div>
      <div class="workloop-demo__log-body" v-if="log.length">
        <div v-for="(line, i) in log" :key="i" class="workloop-demo__log-line">{{ line }}</div>
      </div>
      <div class="workloop-demo__log-empty" v-else>
        「Render 開始」を押すと、1 Fiber ずつ処理が流れます。途中で「高優先の割り込み」を押すと、work loop が中断します。
      </div>
    </div>
  </div>
</template>

<style scoped>
.workloop-demo {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.workloop-demo__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.workloop-demo__phase {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  font-size: 0.85rem;
}
.workloop-demo__phase[data-phase="render"] {
  border-color: var(--vp-c-brand-1);
  background: rgba(59, 130, 246, 0.1);
}
.workloop-demo__phase[data-phase="interrupted"] {
  border-color: #f59e0b;
  background: rgba(245, 158, 11, 0.1);
}
.workloop-demo__phase[data-phase="committing"] {
  border-color: #27ae60;
  background: rgba(39, 174, 96, 0.1);
}
.workloop-demo__phase[data-phase="done"] {
  border-color: #27ae60;
  background: rgba(39, 174, 96, 0.15);
}
.workloop-demo__phase-label {
  opacity: 0.7;
  font-weight: 700;
}
.workloop-demo__phase-value {
  font-weight: 700;
}

.workloop-demo__stats {
  font-size: 0.85rem;
  opacity: 0.75;
  font-family: var(--vp-font-family-mono);
}

.workloop-demo__controls {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.workloop-demo__btn {
  padding: 0.45rem 0.9rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  transition: opacity 150ms, background 150ms, border-color 150ms;
}
.workloop-demo__btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.workloop-demo__btn--primary {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: #fff;
}
.workloop-demo__btn--primary:not(:disabled):hover {
  background: var(--vp-c-brand-2);
}
.workloop-demo__btn--warn {
  border-color: #f59e0b;
  background: #f59e0b;
  color: #fff;
}
.workloop-demo__btn--warn:not(:disabled):hover {
  background: #d97706;
}
.workloop-demo__btn--ghost {
  border-style: dashed;
}
.workloop-demo__btn:not(:disabled):not(.workloop-demo__btn--primary):not(.workloop-demo__btn--warn):hover {
  border-color: var(--vp-c-text-1);
}

.workloop-demo__fibers {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  padding: 0.75rem;
  background: var(--vp-c-bg);
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
}

@media (max-width: 720px) {
  .workloop-demo__fibers {
    grid-template-columns: repeat(2, 1fr);
  }
}

.workloop-demo__fiber {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.7rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  font-size: 0.85rem;
  transition: background 200ms, border-color 200ms, transform 200ms;
}
.workloop-demo__fiber--processing {
  border-color: var(--vp-c-brand-1);
  background: rgba(59, 130, 246, 0.1);
  transform: scale(1.02);
}
.workloop-demo__fiber--done {
  border-color: #27ae60;
  background: rgba(39, 174, 96, 0.08);
  opacity: 0.85;
}
.workloop-demo__fiber--current {
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.3);
}

.workloop-demo__fiber-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.4rem;
  height: 1.4rem;
  border-radius: 999px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.7rem;
  font-weight: 700;
  background: var(--vp-c-divider);
  color: var(--vp-c-text-1);
  opacity: 0.75;
}
.workloop-demo__fiber--done .workloop-demo__fiber-icon {
  background: #27ae60;
  color: #fff;
  opacity: 1;
}
.workloop-demo__fiber--processing .workloop-demo__fiber-icon {
  background: var(--vp-c-brand-1);
  color: #fff;
  opacity: 1;
}

.workloop-demo__spinner {
  width: 10px;
  height: 10px;
  border: 2px solid #fff;
  border-top-color: transparent;
  border-radius: 50%;
  animation: workloop-spin 0.7s linear infinite;
}

@keyframes workloop-spin {
  to { transform: rotate(360deg); }
}

.workloop-demo__fiber-name {
  font-family: var(--vp-font-family-mono);
  font-weight: 600;
}

.workloop-demo__log {
  padding: 0.75rem;
  background: var(--vp-c-bg);
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
}

.workloop-demo__log-title {
  font-size: 0.8rem;
  font-weight: 700;
  opacity: 0.6;
  margin-bottom: 0.5rem;
}

.workloop-demo__log-body {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  font-family: var(--vp-font-family-mono);
  font-size: 0.8rem;
  max-height: 9rem;
  overflow-y: auto;
}

.workloop-demo__log-empty {
  font-size: 0.85rem;
  opacity: 0.6;
  line-height: 1.6;
  font-style: italic;
}

.workloop-demo__log-line {
  padding: 2px 0;
  opacity: 0.85;
}
.workloop-demo__log-line:last-child {
  opacity: 1;
  font-weight: 600;
}
</style>
