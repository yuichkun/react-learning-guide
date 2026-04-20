<script setup lang="ts">
import { ref, computed } from 'vue';

type Todo = { id: number; text: string; completed: boolean };

const initialTodos: Todo[] = [
  { id: 1, text: '牛乳を買う', completed: false },
  { id: 2, text: '課題を提出する', completed: false },
  { id: 3, text: 'React の章を読む', completed: true },
  { id: 4, text: '犬の散歩', completed: false },
  { id: 5, text: 'メール返信', completed: false },
];

const todos = ref<Todo[]>([...initialTodos]);
const nextId = ref(6);

// Full-redraw counters
const fullCreate = ref(initialTodos.length);
const fullRemove = ref(0);
const fullUpdate = ref(0);

// Diff-update counters
const diffCreate = ref(initialTodos.length);
const diffRemove = ref(0);
const diffUpdate = ref(0);

// Simulated DOM flash highlights. fullFlashKey bumps to remount li and
// replay the red flash animation on every interaction.
const fullFlashKey = ref(0);
const flashDiff = ref<Set<number>>(new Set());

function doToggle(id: number) {
  const t = todos.value.find((x) => x.id === id);
  if (!t) return;
  t.completed = !t.completed;

  // Full-redraw: remove all, create all
  fullRemove.value += todos.value.length;
  fullCreate.value += todos.value.length;
  fullFlashKey.value++;

  // Diff-update: only the changed li is updated
  diffUpdate.value += 1;
  flashDiff.value = new Set([id]);
  setTimeout(() => {
    flashDiff.value = new Set();
  }, 600);
}

function doAdd() {
  const id = nextId.value++;
  todos.value.push({
    id,
    text: `新しいタスク ${id}`,
    completed: false,
  });

  // Full-redraw: remove all old, create all new (inc new one)
  fullRemove.value += todos.value.length - 1;
  fullCreate.value += todos.value.length;
  fullFlashKey.value++;

  // Diff-update: create only one
  diffCreate.value += 1;
  flashDiff.value = new Set([id]);
  setTimeout(() => {
    flashDiff.value = new Set();
  }, 600);
}

function doDelete(id: number) {
  todos.value = todos.value.filter((t) => t.id !== id);

  // Full-redraw: remove all old, create all remaining
  fullRemove.value += todos.value.length + 1;
  fullCreate.value += todos.value.length;
  fullFlashKey.value++;

  // Diff-update: remove one
  diffRemove.value += 1;
}

function reset() {
  todos.value = [...initialTodos];
  nextId.value = 6;
  fullCreate.value = initialTodos.length;
  fullRemove.value = 0;
  fullUpdate.value = 0;
  diffCreate.value = initialTodos.length;
  diffRemove.value = 0;
  diffUpdate.value = 0;
  fullFlashKey.value = 0;
  flashDiff.value = new Set();
}

const fullTotal = computed(() => fullCreate.value + fullRemove.value + fullUpdate.value);
const diffTotal = computed(() => diffCreate.value + diffRemove.value + diffUpdate.value);
</script>

<template>
  <div class="duc">
    <div class="duc__controls">
      <button class="duc__btn" @click="doAdd">＋ 1 件追加</button>
      <button class="duc__btn duc__reset" @click="reset">リセット</button>
      <span class="duc__hint">
        下のリストのチェックや × ボタンで操作してください
      </span>
    </div>

    <div class="duc__panels">
      <div class="duc__panel duc__panel--full">
        <div class="duc__panel-header">
          <span class="duc__badge duc__badge--full">全消去 + 全再描画</span>
        </div>
        <ul class="duc__list">
          <li
            v-for="t in todos"
            :key="`full-${t.id}-${fullFlashKey}`"
            class="duc__li"
            :class="{
              'duc__li--done': t.completed,
              'duc__li--flash-full': fullFlashKey > 0,
            }"
          >
            <input
              type="checkbox"
              :checked="t.completed"
              @change="doToggle(t.id)"
            />
            <span class="duc__text">{{ t.text }}</span>
            <button class="duc__del" @click="doDelete(t.id)">x</button>
          </li>
        </ul>
        <div class="duc__stats">
          <div class="duc__stat">
            <span class="duc__stat-label">create</span>
            <span class="duc__stat-value">{{ fullCreate }}</span>
          </div>
          <div class="duc__stat">
            <span class="duc__stat-label">remove</span>
            <span class="duc__stat-value">{{ fullRemove }}</span>
          </div>
          <div class="duc__stat">
            <span class="duc__stat-label">update</span>
            <span class="duc__stat-value">{{ fullUpdate }}</span>
          </div>
          <div class="duc__stat duc__stat--total">
            <span class="duc__stat-label">合計</span>
            <span class="duc__stat-value">{{ fullTotal }}</span>
          </div>
        </div>
      </div>

      <div class="duc__panel duc__panel--diff">
        <div class="duc__panel-header">
          <span class="duc__badge duc__badge--diff">差分更新</span>
        </div>
        <ul class="duc__list">
          <li
            v-for="t in todos"
            :key="`diff-${t.id}`"
            class="duc__li"
            :class="{
              'duc__li--done': t.completed,
              'duc__li--flash-diff': flashDiff.has(t.id),
            }"
          >
            <input
              type="checkbox"
              :checked="t.completed"
              @change="doToggle(t.id)"
            />
            <span class="duc__text">{{ t.text }}</span>
            <button class="duc__del" @click="doDelete(t.id)">x</button>
          </li>
        </ul>
        <div class="duc__stats">
          <div class="duc__stat">
            <span class="duc__stat-label">create</span>
            <span class="duc__stat-value">{{ diffCreate }}</span>
          </div>
          <div class="duc__stat">
            <span class="duc__stat-label">remove</span>
            <span class="duc__stat-value">{{ diffRemove }}</span>
          </div>
          <div class="duc__stat">
            <span class="duc__stat-label">update</span>
            <span class="duc__stat-value">{{ diffUpdate }}</span>
          </div>
          <div class="duc__stat duc__stat--total">
            <span class="duc__stat-label">合計</span>
            <span class="duc__stat-value">{{ diffTotal }}</span>
          </div>
        </div>
      </div>
    </div>

    <p class="duc__note">
      左側の操作は全消去 + 全描き直しなので、1 つ触るだけで全行の
      <code>li</code> が作り直されます。右側の差分更新は、
      変わった 1 行だけに操作が閉じます（黄色く点滅した行が更新対象）。
    </p>
  </div>
</template>

<style scoped>
.duc {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.duc__controls {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.duc__btn {
  padding: 0.35rem 0.8rem;
  border-radius: 4px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: #fff;
  cursor: pointer;
  font-size: 0.85rem;
}

.duc__reset {
  border-color: var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-1);
}
.duc__reset:hover {
  border-color: var(--vp-c-text-1);
}

.duc__hint {
  font-size: 0.8rem;
  opacity: 0.65;
}

.duc__panels {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

@media (max-width: 720px) {
  .duc__panels {
    grid-template-columns: 1fr;
  }
}

.duc__panel {
  padding: 1rem;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.duc__panel--full {
  border-left: 3px solid #c0392b;
}
.duc__panel--diff {
  border-left: 3px solid #27ae60;
}

.duc__badge {
  font-size: 0.75rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  color: #fff;
  letter-spacing: 0.05em;
}
.duc__badge--full { background: #c0392b; }
.duc__badge--diff { background: #27ae60; }

.duc__list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-height: 9rem;
}

.duc__li {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.2rem 0.4rem;
  font-size: 0.85rem;
  border-radius: 4px;
  transition: background 500ms ease-out;
}

.duc__li--done .duc__text {
  text-decoration: line-through;
  opacity: 0.55;
}

.duc__li--flash-full {
  animation: duc-flash-red 500ms ease-out;
}

.duc__li--flash-diff {
  animation: duc-flash-yellow 600ms ease-out;
}

@keyframes duc-flash-red {
  0% { background: rgba(192, 57, 43, 0.3); }
  100% { background: transparent; }
}

@keyframes duc-flash-yellow {
  0% { background: rgba(243, 156, 18, 0.4); }
  100% { background: transparent; }
}

.duc__text {
  flex: 1;
}

.duc__del {
  padding: 0.1rem 0.4rem;
  border-radius: 3px;
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-2);
  cursor: pointer;
  font-size: 0.75rem;
}

.duc__stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.3rem;
  padding-top: 0.6rem;
  border-top: 1px dashed var(--vp-c-divider);
}

.duc__stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.3rem;
  background: var(--vp-c-bg-soft);
  border-radius: 4px;
}

.duc__stat--total {
  background: var(--vp-c-brand-soft, var(--vp-c-bg-soft));
  border: 1px solid var(--vp-c-brand-1);
}

.duc__stat-label {
  font-size: 0.7rem;
  opacity: 0.65;
  font-family: var(--vp-font-family-mono);
}

.duc__stat-value {
  font-size: 1.1rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.duc__note {
  margin: 1rem 0 0 0;
  font-size: 0.8rem;
  line-height: 1.6;
  opacity: 0.85;
}

.duc__note code {
  font-size: 0.78rem;
  padding: 1px 5px;
  background: var(--vp-c-bg);
  border-radius: 3px;
}
</style>
