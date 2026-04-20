<script setup lang="ts">
import { ref } from 'vue';

type Message = {
  id: string;
  text: string;
  state: 'sending' | 'confirmed' | 'failed';
};

const messages = ref<Message[]>([
  { id: 'm0', text: 'こんにちは', state: 'confirmed' },
]);
const input = ref('');
const willFail = ref(false);
const busy = ref(false);

let counter = 1;

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

async function send() {
  const text = input.value.trim();
  if (!text || busy.value) return;

  busy.value = true;
  input.value = '';

  // 楽観的に、送信前に UI へ反映する
  const tempId = `tmp-${counter++}`;
  messages.value = [
    ...messages.value,
    { id: tempId, text, state: 'sending' },
  ];

  // 擬似的なサーバー応答
  await sleep(900);

  if (willFail.value) {
    // 失敗: 楽観的に追加したエントリを失敗状態にする
    messages.value = messages.value.map((m) =>
      m.id === tempId ? { ...m, state: 'failed' } : m,
    );
  } else {
    // 成功: 正式な id に差し替え、状態を confirmed に
    const finalId = `srv-${counter++}`;
    messages.value = messages.value.map((m) =>
      m.id === tempId ? { ...m, id: finalId, state: 'confirmed' } : m,
    );
  }
  busy.value = false;
}

function reset() {
  messages.value = [
    { id: 'm0', text: 'こんにちは', state: 'confirmed' },
  ];
  input.value = '';
  willFail.value = false;
  busy.value = false;
}
</script>

<template>
  <div class="optimistic-demo">
    <div class="optimistic-demo__header">
      <span class="optimistic-demo__title">楽観的更新のデモ（擬似サーバー）</span>
      <label class="optimistic-demo__toggle">
        <input type="checkbox" v-model="willFail" />
        <span>次の送信を失敗させる</span>
      </label>
    </div>

    <ul class="optimistic-demo__list">
      <li
        v-for="m in messages"
        :key="m.id"
        class="optimistic-demo__item"
        :class="`optimistic-demo__item--${m.state}`"
      >
        <span class="optimistic-demo__bubble">{{ m.text }}</span>
        <span class="optimistic-demo__status">
          <template v-if="m.state === 'sending'">送信中...</template>
          <template v-else-if="m.state === 'confirmed'">確定</template>
          <template v-else>失敗（ロールバックされる想定）</template>
        </span>
      </li>
    </ul>

    <form class="optimistic-demo__form" @submit.prevent="send">
      <input
        v-model="input"
        placeholder="メッセージを入力"
        class="optimistic-demo__input"
        :disabled="busy"
      />
      <button
        type="submit"
        class="optimistic-demo__button"
        :disabled="busy || !input.trim()"
      >
        {{ busy ? '送信中...' : '送信' }}
      </button>
      <button
        type="button"
        class="optimistic-demo__reset"
        @click="reset"
      >
        リセット
      </button>
    </form>

    <p class="optimistic-demo__note">
      送信ボタンを押すと、サーバー応答を待つ前に吹き出しが追加されます（<code>useOptimistic</code> の発想）。
      「失敗させる」にチェックを入れて送信すると、実装次第で <strong>失敗状態に置き換える</strong>
      （このデモの挙動）か、<strong>外側の state を更新しないことでそのまま消える</strong>
      （<code>useOptimistic</code> の自動ロールバックに相当）ことを観察できます。
    </p>
  </div>
</template>

<style scoped>
.optimistic-demo {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.optimistic-demo__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.optimistic-demo__title {
  font-weight: 600;
  font-size: 0.9rem;
}

.optimistic-demo__toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.85rem;
  opacity: 0.85;
  cursor: pointer;
}

.optimistic-demo__list {
  list-style: none;
  padding: 0.75rem;
  margin: 0 0 0.75rem 0;
  background: var(--vp-c-bg);
  border-radius: 8px;
  min-height: 7rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.optimistic-demo__item {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  transition: opacity 180ms ease, transform 180ms ease;
}

.optimistic-demo__item--sending {
  opacity: 0.55;
}

.optimistic-demo__item--failed {
  opacity: 0.9;
}

.optimistic-demo__bubble {
  padding: 4px 10px;
  border-radius: 12px;
  background: var(--vp-c-brand-soft, rgba(100, 108, 255, 0.15));
  font-size: 0.9rem;
}

.optimistic-demo__item--failed .optimistic-demo__bubble {
  background: rgba(192, 57, 43, 0.18);
  text-decoration: line-through;
}

.optimistic-demo__item--confirmed .optimistic-demo__bubble {
  background: rgba(39, 174, 96, 0.18);
}

.optimistic-demo__status {
  font-size: 0.75rem;
  opacity: 0.7;
}

.optimistic-demo__item--failed .optimistic-demo__status {
  color: #c0392b;
  opacity: 1;
}

.optimistic-demo__form {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.optimistic-demo__input {
  flex: 1 1 12rem;
  padding: 0.4rem 0.6rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 0.9rem;
}

.optimistic-demo__button {
  padding: 0.4rem 1rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  font-size: 0.85rem;
}

.optimistic-demo__button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.optimistic-demo__reset {
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.85rem;
}

.optimistic-demo__reset:hover {
  border-color: var(--vp-c-text-1);
}

.optimistic-demo__note {
  margin: 0.75rem 0 0 0;
  font-size: 0.8rem;
  line-height: 1.6;
  opacity: 0.85;
}

.optimistic-demo__note code {
  font-size: 0.8rem;
}
</style>
