<script setup lang="ts">
import { ref, computed } from 'vue';

type Todo = { id: number; text: string; completed: boolean };
type Filter = 'all' | 'active' | 'completed';

const todos = ref<Todo[]>([
  { id: 1, text: '牛乳を買う', completed: false },
  { id: 2, text: '課題を提出する', completed: true },
  { id: 3, text: 'React の章を読む', completed: false },
]);
const filter = ref<Filter>('all');
const inputText = ref('');
const nextId = ref(4);
const renderCount = ref(1);
const lastCreateCount = ref(3);

const visible = computed(() => {
  if (filter.value === 'active') return todos.value.filter((t) => !t.completed);
  if (filter.value === 'completed') return todos.value.filter((t) => t.completed);
  return todos.value;
});

const activeCount = computed(() => todos.value.filter((t) => !t.completed).length);

function render() {
  renderCount.value++;
  lastCreateCount.value = visible.value.length;
}

function addTodo() {
  const text = inputText.value.trim();
  if (!text) return;
  todos.value.push({ id: nextId.value++, text, completed: false });
  inputText.value = '';
  render();
}

function toggleTodo(id: number) {
  const t = todos.value.find((x) => x.id === id);
  if (t) t.completed = !t.completed;
  render();
}

function deleteTodo(id: number) {
  todos.value = todos.value.filter((t) => t.id !== id);
  render();
}

function changeFilter(f: Filter) {
  filter.value = f;
  render();
}

function reset() {
  todos.value = [
    { id: 1, text: '牛乳を買う', completed: false },
    { id: 2, text: '課題を提出する', completed: true },
    { id: 3, text: 'React の章を読む', completed: false },
  ];
  filter.value = 'all';
  nextId.value = 4;
  renderCount.value = 1;
  lastCreateCount.value = 3;
}
</script>

<template>
  <div class="vtd">
    <div class="vtd__left">
      <div class="vtd__app">
        <h4 class="vtd__app-title">ToDo（Vanilla JS と同じ挙動）</h4>
        <form class="vtd__form" @submit.prevent="addTodo">
          <input
            v-model="inputText"
            class="vtd__input"
            type="text"
            placeholder="タスクを入力"
          />
          <button type="submit" class="vtd__add">追加</button>
        </form>

        <ul class="vtd__list">
          <li
            v-for="t in visible"
            :key="t.id"
            class="vtd__item"
            :class="{ 'vtd__item--done': t.completed }"
          >
            <input
              type="checkbox"
              :checked="t.completed"
              @change="toggleTodo(t.id)"
            />
            <span class="vtd__text">{{ t.text }}</span>
            <button class="vtd__del" @click="deleteTodo(t.id)">x</button>
          </li>
          <li v-if="visible.length === 0" class="vtd__empty">
            （該当するタスクがありません）
          </li>
        </ul>

        <div class="vtd__filters">
          <button
            v-for="f in (['all', 'active', 'completed'] as Filter[])"
            :key="f"
            class="vtd__filter"
            :class="{ 'vtd__filter--active': filter === f }"
            @click="changeFilter(f)"
          >
            {{ f }}
          </button>
        </div>

        <p class="vtd__count">未完了: {{ activeCount }} 件</p>
      </div>
    </div>

    <div class="vtd__right">
      <div class="vtd__metric">
        <div class="vtd__metric-label">render() 呼び出し回数</div>
        <div class="vtd__metric-value">{{ renderCount }}</div>
      </div>
      <div class="vtd__metric">
        <div class="vtd__metric-label">直前の createElement(li) 数</div>
        <div class="vtd__metric-value">{{ lastCreateCount }}</div>
      </div>
      <p class="vtd__hint">
        どんな操作をしても、画面を更新するたびに
        <code>list.innerHTML = ""</code> で全消去し、全ての
        <code>&lt;li&gt;</code> を作り直します。チェックを 1 つ入れただけでも、
        見えている行の数ぶんだけ DOM ノードを作り直すのがこの実装の特徴です。
      </p>
      <button class="vtd__reset" @click="reset">リセット</button>
    </div>
  </div>
</template>

<style scoped>
.vtd {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

@media (max-width: 720px) {
  .vtd {
    grid-template-columns: 1fr;
  }
}

.vtd__left,
.vtd__right {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.vtd__app {
  padding: 1rem;
  background: var(--vp-c-bg);
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.vtd__app-title {
  margin: 0;
  font-size: 0.95rem;
  opacity: 0.85;
}

.vtd__form {
  display: flex;
  gap: 0.4rem;
}

.vtd__input {
  flex: 1;
  padding: 0.35rem 0.6rem;
  border-radius: 4px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 0.9rem;
}

.vtd__add {
  padding: 0.35rem 0.8rem;
  border-radius: 4px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: #fff;
  cursor: pointer;
  font-size: 0.85rem;
}

.vtd__list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-height: 4rem;
}

.vtd__item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.2rem 0;
  font-size: 0.9rem;
}

.vtd__item--done .vtd__text {
  text-decoration: line-through;
  opacity: 0.55;
}

.vtd__text {
  flex: 1;
}

.vtd__del {
  padding: 0.1rem 0.45rem;
  border-radius: 4px;
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-2);
  cursor: pointer;
  font-size: 0.8rem;
}
.vtd__del:hover {
  border-color: #c0392b;
  color: #c0392b;
}

.vtd__empty {
  opacity: 0.5;
  font-size: 0.85rem;
  padding: 0.3rem 0;
}

.vtd__filters {
  display: flex;
  gap: 0.3rem;
}

.vtd__filter {
  padding: 0.2rem 0.6rem;
  border-radius: 4px;
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-2);
  cursor: pointer;
  font-size: 0.8rem;
}
.vtd__filter--active {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.vtd__count {
  margin: 0;
  font-size: 0.85rem;
  opacity: 0.75;
}

.vtd__metric {
  padding: 0.75rem 1rem;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
}

.vtd__metric-label {
  font-size: 0.8rem;
  opacity: 0.7;
  margin-bottom: 0.25rem;
}

.vtd__metric-value {
  font-size: 1.8rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-brand-1);
}

.vtd__hint {
  margin: 0;
  font-size: 0.8rem;
  line-height: 1.6;
  opacity: 0.85;
}

.vtd__hint code {
  font-size: 0.78rem;
  padding: 1px 5px;
  background: var(--vp-c-bg-soft);
  border-radius: 3px;
}

.vtd__reset {
  align-self: flex-start;
  padding: 0.3rem 0.8rem;
  border-radius: 4px;
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.8rem;
}
.vtd__reset:hover {
  border-color: var(--vp-c-text-1);
}
</style>
