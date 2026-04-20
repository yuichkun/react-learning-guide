<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';

const inputEl = ref<HTMLInputElement | null>(null);
const showInput = ref(true);
const logs = ref<{ kind: 'attach' | 'detach' | 'action'; text: string }[]>([]);
const text = ref('');

// Vue の template ref は React の ref とは別物ですが、
// マウント / アンマウントのタイミングで「attach / detach」を記録し、
// ref コールバックの cleanup の感覚を伝えるために watch を使います。
watch(inputEl, (el, prev) => {
  if (prev && !el) {
    logs.value.push({ kind: 'detach', text: 'detach: ref コールバックの cleanup が呼ばれるタイミング' });
  }
  if (el && !prev) {
    logs.value.push({ kind: 'attach', text: `attach: ref.current に ${el.tagName} がセットされた` });
  }
}, { flush: 'post' });

async function focusInput() {
  if (!inputEl.value) {
    logs.value.push({ kind: 'action', text: 'focus 試行: ref.current が null のためスキップ' });
    return;
  }
  inputEl.value.focus();
  logs.value.push({ kind: 'action', text: 'inputRef.current.focus() を呼んだ' });
}

async function selectInput() {
  if (!inputEl.value) return;
  inputEl.value.select();
  logs.value.push({ kind: 'action', text: 'inputRef.current.select() を呼んだ' });
}

async function toggleMount() {
  showInput.value = !showInput.value;
  await nextTick();
}

function clearLogs() {
  logs.value = [];
}
</script>

<template>
  <div class="ref-demo">
    <div class="ref-demo__controls">
      <button class="ref-demo__button" @click="focusInput">focus()</button>
      <button class="ref-demo__button" @click="selectInput">select()</button>
      <button class="ref-demo__button ref-demo__button--ghost" @click="toggleMount">
        {{ showInput ? 'アンマウント' : '再マウント' }}
      </button>
      <button class="ref-demo__reset" @click="clearLogs">ログをクリア</button>
    </div>

    <div class="ref-demo__stage">
      <label class="ref-demo__label">お試し input（{{ showInput ? 'マウント中' : 'アンマウント中' }}）</label>
      <input
        v-if="showInput"
        ref="inputEl"
        v-model="text"
        class="ref-demo__input"
        placeholder="ここに何か入力してから focus / select を押す"
      />
      <div v-else class="ref-demo__ghost">（input はアンマウントされています）</div>
    </div>

    <div class="ref-demo__log">
      <div class="ref-demo__log-title">ref のライフサイクル</div>
      <ul v-if="logs.length > 0">
        <li
          v-for="(l, i) in logs"
          :key="i"
          class="ref-demo__log-line"
          :class="`ref-demo__log-line--${l.kind}`"
        >
          {{ l.text }}
        </li>
      </ul>
      <p v-else class="ref-demo__log-empty">（ボタンを押すと ref の付け外しと操作が記録されます）</p>
    </div>

    <p class="ref-demo__note">
      input がマウントされると <strong>attach</strong>、アンマウント時に <strong>detach</strong> のログが出ます。
      React 19 の <code>ref</code> コールバックで返した cleanup 関数は、この detach のタイミングで呼ばれます。
      focus / select はイベントハンドラの中から <code>ref.current</code> を触る例です。
    </p>
  </div>
</template>

<style scoped>
.ref-demo {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.ref-demo__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 0.6rem;
}

.ref-demo__button {
  padding: 0.35rem 0.9rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: #fff;
  cursor: pointer;
  font-size: 0.85rem;
}

.ref-demo__button--ghost {
  background: transparent;
  color: var(--vp-c-brand-1);
}

.ref-demo__reset {
  padding: 0.35rem 0.8rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.85rem;
}

.ref-demo__stage {
  background: var(--vp-c-bg);
  padding: 0.75rem;
  border-radius: 8px;
  margin-bottom: 0.6rem;
}

.ref-demo__label {
  display: block;
  font-size: 0.8rem;
  opacity: 0.75;
  margin-bottom: 0.3rem;
}

.ref-demo__input {
  width: 100%;
  padding: 0.45rem 0.6rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 0.9rem;
}

.ref-demo__input:focus {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}

.ref-demo__ghost {
  padding: 0.5rem;
  font-size: 0.85rem;
  opacity: 0.6;
  font-style: italic;
}

.ref-demo__log {
  padding: 0.6rem 0.75rem;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
}

.ref-demo__log-title {
  font-size: 0.8rem;
  font-weight: 600;
  margin-bottom: 0.3rem;
  opacity: 0.85;
}

.ref-demo__log ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.78rem;
}

.ref-demo__log-line--attach {
  color: #27ae60;
}

.ref-demo__log-line--detach {
  color: #c0392b;
}

.ref-demo__log-line--action {
  opacity: 0.8;
}

.ref-demo__log-empty {
  margin: 0;
  font-size: 0.78rem;
  opacity: 0.55;
  font-style: italic;
}

.ref-demo__note {
  margin: 0.75rem 0 0 0;
  font-size: 0.8rem;
  line-height: 1.6;
  opacity: 0.85;
}

.ref-demo__note code {
  font-size: 0.8rem;
}
</style>
