<script setup lang="ts">
import { ref, computed } from 'vue';

type Item = { id: string; label: string };

function makeItems(): Item[] {
  return [
    { id: 'a', label: 'りんご' },
    { id: 'b', label: 'バナナ' },
    { id: 'c', label: 'ぶどう' },
    { id: 'd', label: 'メロン' },
  ];
}

// Each "item" has its own memo (to simulate the child's internal state).
const indexItems = ref<Item[]>(makeItems());
const indexNotes = ref<string[]>(['', '', '', '']); // stored by POSITION
// Which item id the indexed note was originally typed for.
// After a reorder, if this no longer matches the item at the same position,
// we can surface the "drift" message.
const indexNoteOwner = ref<Array<string | null>>([null, null, null, null]);
const idItems = ref<Item[]>(makeItems());
const idNotes = ref<Record<string, string>>({ a: '', b: '', c: '', d: '' }); // stored by ID

function onIndexInput(pos: number, value: string) {
  indexNotes.value[pos] = value;
  if (value.trim() === '') {
    indexNoteOwner.value[pos] = null;
  } else if (indexNoteOwner.value[pos] === null) {
    indexNoteOwner.value[pos] = indexItems.value[pos].id;
  }
}

function shuffleBoth() {
  const perm = [3, 1, 0, 2]; // same permutation for both
  indexItems.value = perm.map((i) => indexItems.value[i]);
  // indexNotes and indexNoteOwner stay by position — this mirrors the React bug
  // (notes do NOT follow the reordered item; they stay at the same slot).
  idItems.value = perm.map((i) => idItems.value[i]);
  // idNotes is keyed by id, so notes automatically stay with the same item.
}

function resetAll() {
  indexItems.value = makeItems();
  indexNotes.value = ['', '', '', ''];
  indexNoteOwner.value = [null, null, null, null];
  idItems.value = makeItems();
  idNotes.value = { a: '', b: '', c: '', d: '' };
}

const indexDrift = computed(() => {
  return indexItems.value.some((it, pos) => {
    const owner = indexNoteOwner.value[pos];
    return owner !== null && owner !== it.id;
  });
});
</script>

<template>
  <div class="key-demo">
    <div class="key-demo__intro">
      <p>
        4 つの項目の各行にメモ欄があります。いくつかに文字を入れたあと
        <strong>「並べ替え」</strong> ボタンを押して、メモが正しい項目に付いていくか比べてみてください。
      </p>
    </div>

    <div class="key-demo__panels">
      <section class="key-demo__panel key-demo__panel--bad">
        <header class="key-demo__panel-header">
          <span class="key-demo__badge key-demo__badge--bad">key={{ '{i}' }}</span>
          <code>index を key に使う</code>
        </header>
        <ul class="key-demo__list">
          <li
            v-for="(item, i) in indexItems"
            :key="i"
            class="key-demo__row"
          >
            <span class="key-demo__label">{{ item.label }}</span>
            <input
              class="key-demo__input"
              :value="indexNotes[i]"
              @input="onIndexInput(i, ($event.target as HTMLInputElement).value)"
              placeholder="メモ（例: 美味しい）"
            />
          </li>
        </ul>
        <p class="key-demo__warning" v-if="indexDrift">
          メモが別の項目に残っています。これが index を key にした時の典型的なバグです。
        </p>
        <p class="key-demo__hint" v-else>
          入力して並べ替えると、メモが「位置」に残って項目とずれます。
        </p>
      </section>

      <section class="key-demo__panel key-demo__panel--good">
        <header class="key-demo__panel-header">
          <span class="key-demo__badge key-demo__badge--good">key={{ '{item.id}' }}</span>
          <code>安定した id を key に使う</code>
        </header>
        <ul class="key-demo__list">
          <li
            v-for="item in idItems"
            :key="item.id"
            class="key-demo__row"
          >
            <span class="key-demo__label">{{ item.label }}</span>
            <input
              class="key-demo__input"
              v-model="idNotes[item.id]"
              placeholder="メモ（例: 美味しい）"
            />
          </li>
        </ul>
        <p class="key-demo__hint">
          並べ替えてもメモは項目とセットでついていきます。
        </p>
      </section>
    </div>

    <div class="key-demo__controls">
      <button class="key-demo__button key-demo__button--primary" @click="shuffleBoth">
        並べ替え（両方同時）
      </button>
      <button class="key-demo__button" @click="resetAll">リセット</button>
      <span class="key-demo__note">
        ※ 両パネルに同じ順序で並べ替えが起きます。違いは「key に何を使うか」だけです。
      </span>
    </div>
  </div>
</template>

<style scoped>
.key-demo {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.key-demo__intro p {
  margin: 0 0 0.9rem;
  font-size: 0.9rem;
  line-height: 1.6;
}

.key-demo__panels {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.8rem;
}

@media (max-width: 720px) {
  .key-demo__panels {
    grid-template-columns: 1fr;
  }
}

.key-demo__panel {
  padding: 0.9rem;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.key-demo__panel--bad {
  border-left: 3px solid #c0392b;
}
.key-demo__panel--good {
  border-left: 3px solid #27ae60;
}

.key-demo__panel-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
}
.key-demo__panel-header code {
  font-size: 0.8rem;
  padding: 2px 6px;
  background: var(--vp-c-bg-soft);
  border-radius: 4px;
}

.key-demo__badge {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  color: #fff;
  font-family: var(--vp-font-family-mono);
}
.key-demo__badge--bad {
  background: #c0392b;
}
.key-demo__badge--good {
  background: #27ae60;
}

.key-demo__list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.key-demo__row {
  display: grid;
  grid-template-columns: 5rem 1fr;
  gap: 0.5rem;
  align-items: center;
  padding: 0.35rem 0.5rem;
  background: var(--vp-c-bg-soft);
  border-radius: 6px;
}

.key-demo__label {
  font-size: 0.88rem;
  font-weight: 600;
}

.key-demo__input {
  padding: 0.3rem 0.5rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  font-size: 0.85rem;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  min-width: 0;
}
.key-demo__input:focus {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 0;
}

.key-demo__warning {
  margin: 0;
  font-size: 0.8rem;
  padding: 0.4rem 0.6rem;
  color: #c0392b;
  background: rgba(192, 57, 43, 0.08);
  border-radius: 4px;
  line-height: 1.5;
}
.key-demo__hint {
  margin: 0;
  font-size: 0.8rem;
  opacity: 0.7;
  line-height: 1.5;
}

.key-demo__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin-top: 0.9rem;
  align-items: center;
}

.key-demo__button {
  padding: 0.4rem 0.9rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
}
.key-demo__button:hover {
  border-color: var(--vp-c-brand-1);
}
.key-demo__button--primary {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: #fff;
}
.key-demo__button--primary:hover {
  background: var(--vp-c-brand-2);
}

.key-demo__note {
  font-size: 0.78rem;
  opacity: 0.7;
}
</style>
