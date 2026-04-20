<script setup lang="ts">
import { ref, computed } from 'vue';

type Todo = { id: number; text: string; completed: boolean };

// ========== Bug 1: Forgot to render ==========
const fbActualTodos = ref<Todo[]>([
  { id: 1, text: '牛乳を買う', completed: false },
  { id: 2, text: '課題を提出する', completed: false },
  { id: 3, text: 'React を読む', completed: false },
]);
// Snapshot of what the DOM is showing (simulates "画面はずれたまま")
const fbDisplayedTodos = ref<Todo[]>([
  { id: 1, text: '牛乳を買う', completed: false },
  { id: 2, text: '課題を提出する', completed: false },
  { id: 3, text: 'React を読む', completed: false },
]);
const fbLog = ref<string[]>([]);

function buggyCompleteAll() {
  // Mutates state but does NOT call render
  fbActualTodos.value = fbActualTodos.value.map((t) => ({ ...t, completed: true }));
  fbLog.value = [
    'todos = todos.map(t => ({ ...t, completed: true }))',
    '// render() を呼ぶのを忘れた',
    '→ 状態（todos 配列）: 全件 completed: true',
    '→ 画面（DOM）: 書き換えられていない',
  ];
}

function fixedCompleteAll() {
  // Properly re-render
  fbActualTodos.value = fbActualTodos.value.map((t) => ({ ...t, completed: true }));
  fbDisplayedTodos.value = fbActualTodos.value.map((t) => ({ ...t }));
  fbLog.value = [
    'todos = todos.map(t => ({ ...t, completed: true }))',
    'render()   // ← 忘れずに呼ぶ',
    '→ 状態と画面が一致',
  ];
}

function fbReset() {
  const init = [
    { id: 1, text: '牛乳を買う', completed: false },
    { id: 2, text: '課題を提出する', completed: false },
    { id: 3, text: 'React を読む', completed: false },
  ];
  fbActualTodos.value = init.map((t) => ({ ...t }));
  fbDisplayedTodos.value = init.map((t) => ({ ...t }));
  fbLog.value = [];
}

const fbDesync = computed(() => {
  if (fbActualTodos.value.length !== fbDisplayedTodos.value.length) return true;
  for (let i = 0; i < fbActualTodos.value.length; i++) {
    if (fbActualTodos.value[i].completed !== fbDisplayedTodos.value[i].completed) return true;
  }
  return false;
});

// ========== Bug 2: Double-registered handlers ==========
// We simulate the bug by keeping a "handler count" that grows on every render.
const dhRenderCount = ref(1);
const dhHandlerCount = ref(1);
const dhCallCount = ref(0);
const dhCascade = ref(0);

function dhRerender() {
  dhRenderCount.value++;
  // Bug: updateTodoLi re-registers on every render
  dhHandlerCount.value++;
}

function dhClickCheckbox() {
  // Each registered handler fires
  const fired = dhHandlerCount.value;
  dhCallCount.value += fired;
  // Each call triggers render → adds handler again
  // We simulate only the direct cascade (single level)
  dhCascade.value = fired;
  dhHandlerCount.value += fired;
  dhRenderCount.value += fired;
}

function dhReset() {
  dhRenderCount.value = 1;
  dhHandlerCount.value = 1;
  dhCallCount.value = 0;
  dhCascade.value = 0;
}
</script>

<template>
  <div class="sbd">
    <div class="sbd__section">
      <h4 class="sbd__title">
        <span class="sbd__num">Bug 1</span>
        状態だけ書き換えて画面更新を忘れる
      </h4>
      <div class="sbd__two">
        <div class="sbd__col">
          <div class="sbd__col-label">状態（todos 配列）</div>
          <ul class="sbd__list sbd__list--state">
            <li
              v-for="t in fbActualTodos"
              :key="`state-${t.id}`"
              :class="{ 'sbd__li--done': t.completed }"
            >
              <span class="sbd__check">{{ t.completed ? '☑' : '☐' }}</span>
              {{ t.text }}
            </li>
          </ul>
        </div>
        <div class="sbd__col">
          <div class="sbd__col-label">画面（DOM）</div>
          <ul class="sbd__list sbd__list--dom">
            <li
              v-for="t in fbDisplayedTodos"
              :key="`dom-${t.id}`"
              :class="{ 'sbd__li--done': t.completed }"
            >
              <span class="sbd__check">{{ t.completed ? '☑' : '☐' }}</span>
              {{ t.text }}
            </li>
          </ul>
        </div>
      </div>
      <div
        class="sbd__status"
        :class="{ 'sbd__status--warn': fbDesync, 'sbd__status--ok': !fbDesync }"
      >
        {{ fbDesync ? '状態と画面がずれています' : '状態と画面は一致しています' }}
      </div>
      <div class="sbd__controls">
        <button class="sbd__btn sbd__btn--bad" @click="buggyCompleteAll">
          「全完了」ボタン（render 呼び忘れ版）
        </button>
        <button class="sbd__btn sbd__btn--good" @click="fixedCompleteAll">
          「全完了」ボタン（正しい版）
        </button>
        <button class="sbd__btn sbd__btn--reset" @click="fbReset">リセット</button>
      </div>
      <ul v-if="fbLog.length > 0" class="sbd__logs">
        <li v-for="(line, i) in fbLog" :key="i">{{ line }}</li>
      </ul>
    </div>

    <div class="sbd__section">
      <h4 class="sbd__title">
        <span class="sbd__num">Bug 2</span>
        更新のたびに addEventListener を重ね掛け
      </h4>
      <div class="sbd__metrics">
        <div class="sbd__metric">
          <div class="sbd__metric-label">render() 回数</div>
          <div class="sbd__metric-value">{{ dhRenderCount }}</div>
        </div>
        <div class="sbd__metric sbd__metric--warn">
          <div class="sbd__metric-label">登録されたハンドラ数</div>
          <div class="sbd__metric-value">{{ dhHandlerCount }}</div>
        </div>
        <div class="sbd__metric">
          <div class="sbd__metric-label">累計ハンドラ呼び出し</div>
          <div class="sbd__metric-value">{{ dhCallCount }}</div>
        </div>
      </div>
      <p class="sbd__desc">
        再描画するたびに、<code>updateTodoLi</code> 内の
        <code>addEventListener</code> が呼ばれ、匿名関数は毎回別参照なので
        ハンドラが重なっていきます。1 度のクリックで
        <strong>登録されているハンドラ数ぶん</strong>処理が走ります。
      </p>
      <div class="sbd__controls">
        <button class="sbd__btn" @click="dhRerender">再描画をトリガ</button>
        <button class="sbd__btn sbd__btn--bad" @click="dhClickCheckbox">
          チェックボックスをクリック
        </button>
        <button class="sbd__btn sbd__btn--reset" @click="dhReset">リセット</button>
      </div>
      <div v-if="dhCascade > 0" class="sbd__cascade">
        直前の 1 クリックで <strong>{{ dhCascade }} 個</strong> のハンドラが発火し、
        連鎖で同数の再描画とハンドラ登録が起きました。
      </div>
    </div>
  </div>
</template>

<style scoped>
.sbd {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.sbd__section {
  padding: 1rem;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.sbd__title {
  margin: 0;
  font-size: 0.95rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.sbd__num {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background: #c0392b;
  color: #fff;
  letter-spacing: 0.05em;
}

.sbd__two {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

@media (max-width: 720px) {
  .sbd__two {
    grid-template-columns: 1fr;
  }
}

.sbd__col {
  padding: 0.75rem;
  background: var(--vp-c-bg-soft);
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
}

.sbd__col-label {
  font-size: 0.75rem;
  opacity: 0.65;
  margin-bottom: 0.5rem;
  font-family: var(--vp-font-family-mono);
}

.sbd__list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  font-size: 0.85rem;
}

.sbd__list--state {
  color: var(--vp-c-brand-1);
}
.sbd__list--dom {
  color: var(--vp-c-text-1);
}

.sbd__li--done {
  text-decoration: line-through;
  opacity: 0.6;
}

.sbd__check {
  font-family: var(--vp-font-family-mono);
  margin-right: 0.3rem;
}

.sbd__status {
  padding: 0.5rem 0.8rem;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 600;
  text-align: center;
}

.sbd__status--warn {
  background: rgba(192, 57, 43, 0.12);
  color: #c0392b;
  border: 1px solid rgba(192, 57, 43, 0.3);
}

.sbd__status--ok {
  background: rgba(39, 174, 96, 0.12);
  color: #27ae60;
  border: 1px solid rgba(39, 174, 96, 0.3);
}

.sbd__controls {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.sbd__btn {
  padding: 0.35rem 0.8rem;
  border-radius: 4px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: #fff;
  cursor: pointer;
  font-size: 0.8rem;
}

.sbd__btn--bad {
  background: #c0392b;
  border-color: #c0392b;
}

.sbd__btn--good {
  background: #27ae60;
  border-color: #27ae60;
}

.sbd__btn--reset {
  background: transparent;
  color: var(--vp-c-text-1);
  border-color: var(--vp-c-divider);
}
.sbd__btn--reset:hover {
  border-color: var(--vp-c-text-1);
}

.sbd__logs {
  list-style: none;
  padding: 0.5rem 0.75rem;
  margin: 0;
  font-family: var(--vp-font-family-mono);
  font-size: 0.75rem;
  background: var(--vp-c-bg-soft);
  border-radius: 6px;
  line-height: 1.6;
}

.sbd__metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
}

@media (max-width: 720px) {
  .sbd__metrics {
    grid-template-columns: 1fr;
  }
}

.sbd__metric {
  padding: 0.6rem;
  background: var(--vp-c-bg-soft);
  border-radius: 6px;
  text-align: center;
}

.sbd__metric--warn {
  background: rgba(192, 57, 43, 0.08);
  border: 1px solid rgba(192, 57, 43, 0.3);
}

.sbd__metric-label {
  font-size: 0.72rem;
  opacity: 0.7;
  margin-bottom: 0.2rem;
}

.sbd__metric-value {
  font-size: 1.6rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.sbd__metric--warn .sbd__metric-value {
  color: #c0392b;
}

.sbd__desc {
  margin: 0;
  font-size: 0.82rem;
  line-height: 1.6;
  opacity: 0.9;
}

.sbd__desc code {
  font-size: 0.78rem;
  padding: 1px 5px;
  background: var(--vp-c-bg-soft);
  border-radius: 3px;
}

.sbd__cascade {
  padding: 0.5rem 0.8rem;
  background: rgba(243, 156, 18, 0.1);
  border-left: 3px solid #f39c12;
  font-size: 0.82rem;
  line-height: 1.5;
  border-radius: 4px;
}
</style>
