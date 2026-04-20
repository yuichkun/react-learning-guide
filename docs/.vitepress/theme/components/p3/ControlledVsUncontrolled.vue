<script setup lang="ts">
import { ref } from 'vue';

// Controlled side: React-style state holds the value.
const controlledValue = ref('');
const controlledUpperOnly = ref(false);
function onControlledInput(e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  // "state drives the input" is the point — we can transform live
  controlledValue.value = controlledUpperOnly.value ? raw.toUpperCase() : raw;
}

// Uncontrolled side: DOM holds the value. We only peek at submit.
const uncontrolledRef = ref<HTMLInputElement | null>(null);
const uncontrolledSnapshot = ref<string | null>(null);
function readUncontrolled() {
  uncontrolledSnapshot.value = uncontrolledRef.value?.value ?? '';
}

function resetAll() {
  controlledValue.value = '';
  controlledUpperOnly.value = false;
  if (uncontrolledRef.value) uncontrolledRef.value.value = '';
  uncontrolledSnapshot.value = null;
}
</script>

<template>
  <div class="form-demo">
    <div class="form-demo__panels">
      <section class="form-demo__panel form-demo__panel--controlled">
        <header class="form-demo__panel-header">
          <span class="form-demo__badge form-demo__badge--controlled">制御</span>
          <code>value + onChange</code>
        </header>

        <label class="form-demo__field">
          <span class="form-demo__field-label">入力</span>
          <input
            class="form-demo__input"
            type="text"
            :value="controlledValue"
            @input="onControlledInput"
            placeholder="文字を入力してみてください"
          />
        </label>

        <label class="form-demo__toggle">
          <input type="checkbox" v-model="controlledUpperOnly" />
          <span>入力中に大文字化する</span>
        </label>

        <div class="form-demo__state">
          <span class="form-demo__state-label">React の state が持っている値</span>
          <code>{{ controlledValue || '""' }}</code>
        </div>

        <p class="form-demo__note">
          state が「唯一の真実」。ユーザーの 1 キー入力ごとに state が更新され、
          再レンダーで input の <code>value</code> が反映されます。だから入力中の変換もリアクティブに効きます。
        </p>
      </section>

      <section class="form-demo__panel form-demo__panel--uncontrolled">
        <header class="form-demo__panel-header">
          <span class="form-demo__badge form-demo__badge--uncontrolled">非制御</span>
          <code>defaultValue のみ</code>
        </header>

        <label class="form-demo__field">
          <span class="form-demo__field-label">入力</span>
          <input
            ref="uncontrolledRef"
            class="form-demo__input"
            type="text"
            placeholder="ここは DOM が値を持っています"
          />
        </label>

        <button class="form-demo__button" @click="readUncontrolled">
          送信ボタン相当（ref で値を読む）
        </button>

        <div class="form-demo__state">
          <span class="form-demo__state-label">最後に読み出した値</span>
          <code>
            {{
              uncontrolledSnapshot === null
                ? '(まだ読んでいません)'
                : uncontrolledSnapshot === ''
                  ? '""'
                  : uncontrolledSnapshot
            }}
          </code>
        </div>

        <p class="form-demo__note">
          React は初期値を与えるだけで、以降は DOM に任せます。
          値が必要になったタイミング（送信時など）で <code>ref</code> を使って読み出します。
          入力中の変換や検証はやりにくくなります。
        </p>
      </section>
    </div>

    <div class="form-demo__footer">
      <button class="form-demo__reset" @click="resetAll">リセット</button>
      <span class="form-demo__hint">
        ※ 左は入力中でもリアクティブ、右は明示的に読み出すまで React は値を知りません。
      </span>
    </div>
  </div>
</template>

<style scoped>
.form-demo {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.form-demo__panels {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.8rem;
}

@media (max-width: 720px) {
  .form-demo__panels {
    grid-template-columns: 1fr;
  }
}

.form-demo__panel {
  padding: 0.9rem;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.form-demo__panel--controlled {
  border-left: 3px solid #27ae60;
}
.form-demo__panel--uncontrolled {
  border-left: 3px solid #8e44ad;
}

.form-demo__panel-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
}
.form-demo__panel-header code {
  font-size: 0.8rem;
  padding: 2px 6px;
  background: var(--vp-c-bg-soft);
  border-radius: 4px;
}

.form-demo__badge {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  color: #fff;
  letter-spacing: 0.04em;
}
.form-demo__badge--controlled {
  background: #27ae60;
}
.form-demo__badge--uncontrolled {
  background: #8e44ad;
}

.form-demo__field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}
.form-demo__field-label {
  font-size: 0.78rem;
  opacity: 0.75;
}

.form-demo__input {
  padding: 0.45rem 0.6rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  font-size: 0.95rem;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}
.form-demo__input:focus {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 0;
}

.form-demo__toggle {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.82rem;
  cursor: pointer;
  user-select: none;
}

.form-demo__button {
  align-self: flex-start;
  padding: 0.4rem 0.8rem;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: #fff;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.85rem;
}
.form-demo__button:hover {
  background: var(--vp-c-brand-2);
}

.form-demo__state {
  padding: 0.5rem 0.7rem;
  background: var(--vp-c-bg-soft);
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.form-demo__state-label {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  opacity: 0.7;
}
.form-demo__state code {
  font-size: 0.88rem;
  font-variant-numeric: tabular-nums;
  word-break: break-all;
}

.form-demo__note {
  margin: 0;
  font-size: 0.78rem;
  opacity: 0.85;
  line-height: 1.6;
}
.form-demo__note code {
  font-size: 0.78rem;
}

.form-demo__footer {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  flex-wrap: wrap;
  margin-top: 0.9rem;
}
.form-demo__reset {
  padding: 0.4rem 0.9rem;
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-1);
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
}
.form-demo__reset:hover {
  border-color: var(--vp-c-text-1);
}
.form-demo__hint {
  font-size: 0.78rem;
  opacity: 0.7;
}
</style>
