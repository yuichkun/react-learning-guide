<script setup lang="ts">
import { ref, computed } from 'vue';

type LogLine = { text: string; tone: 'op' | 'state' | 'note' };

// 命令的スタイル (jQuery 風): 画面の見た目に直接対応する変数を複数持ち、
// イベントハンドラの中で「何を、どう書き換えるか」を 1 行ずつ書く。
const impCount = ref(0);
const impStatus = ref('');
const impDisabled = ref(false);
const impLog = ref<LogLine[]>([]);

function impClick() {
  const lines: LogLine[] = [];
  if (impDisabled.value) return;

  // 命令的: 「今の値に +1 してセットする」と、DOM 操作に相当する手順を全部書く
  impCount.value = impCount.value + 1;
  lines.push({ text: `$("#count").text(${impCount.value})`, tone: 'op' });

  if (impCount.value >= 10) {
    impStatus.value = 'Thanks!';
    impDisabled.value = true;
    lines.push({ text: `$("#status").text("Thanks!")`, tone: 'op' });
    lines.push({ text: `$("#btn").prop("disabled", true)`, tone: 'op' });
  } else {
    lines.push({ text: `(10 未満なので status / disabled は変更しない)`, tone: 'note' });
  }

  impLog.value = lines;
}

function impReset() {
  impCount.value = 0;
  impStatus.value = '';
  impDisabled.value = false;
  impLog.value = [];
}

// 宣言的スタイル (React 風): 「この状態ならこう見える」を計算で書く。
// イベントハンドラは count を 1 上げるだけで、見た目の計算は宣言的に行われる。
const decCount = ref(0);
const decDisabled = computed(() => decCount.value >= 10);
const decStatus = computed(() => (decCount.value >= 10 ? 'Thanks!' : ''));
const decLog = ref<LogLine[]>([]);

function decClick() {
  if (decDisabled.value) return;
  decCount.value = decCount.value + 1;
  decLog.value = [
    { text: `setCount(${decCount.value})  // 状態を 1 増やす`, tone: 'state' },
    {
      text: `render() が返す JSX は count=${decCount.value} の見た目に自動追従`,
      tone: 'note',
    },
  ];
}

function decReset() {
  decCount.value = 0;
  decLog.value = [];
}
</script>

<template>
  <div class="imp-dec-demo">
    <div class="imp-dec-demo__panels">
      <!-- 命令的 -->
      <div class="imp-dec-demo__panel imp-dec-demo__panel--imp">
        <div class="imp-dec-demo__panel-header">
          <span class="imp-dec-demo__badge imp-dec-demo__badge--imp">命令的</span>
          <code>jQuery 風</code>
        </div>

        <div class="imp-dec-demo__preview">
          <button
            class="imp-dec-demo__like"
            :disabled="impDisabled"
            @click="impClick"
          >
            いいね ({{ impCount }})
          </button>
          <div class="imp-dec-demo__status">{{ impStatus }}</div>
        </div>

        <ul
          class="imp-dec-demo__log"
          :class="{ 'imp-dec-demo__log--empty': impLog.length === 0 }"
        >
          <template v-if="impLog.length === 0">
            <li class="imp-dec-demo__log-line imp-dec-demo__log-line--empty">
              （ボタンを押すと、ハンドラが書く DOM 操作が表示されます）
            </li>
          </template>
          <template v-else>
            <li
              v-for="(line, i) in impLog"
              :key="i"
              class="imp-dec-demo__log-line"
              :class="`imp-dec-demo__log-line--${line.tone}`"
            >
              {{ line.text }}
            </li>
          </template>
        </ul>

        <p class="imp-dec-demo__note">
          ハンドラが <strong>見た目を 3 箇所</strong> 同期して書き換えています。
          状態が増えると、この書き換え分岐がどんどん膨らみます。
        </p>

        <button class="imp-dec-demo__reset" @click="impReset">
          リセット
        </button>
      </div>

      <!-- 宣言的 -->
      <div class="imp-dec-demo__panel imp-dec-demo__panel--dec">
        <div class="imp-dec-demo__panel-header">
          <span class="imp-dec-demo__badge imp-dec-demo__badge--dec">宣言的</span>
          <code>React 風</code>
        </div>

        <div class="imp-dec-demo__preview">
          <button
            class="imp-dec-demo__like"
            :disabled="decDisabled"
            @click="decClick"
          >
            いいね ({{ decCount }})
          </button>
          <div class="imp-dec-demo__status">{{ decStatus }}</div>
        </div>

        <ul
          class="imp-dec-demo__log"
          :class="{ 'imp-dec-demo__log--empty': decLog.length === 0 }"
        >
          <template v-if="decLog.length === 0">
            <li class="imp-dec-demo__log-line imp-dec-demo__log-line--empty">
              （ボタンを押すと、状態の動きが表示されます）
            </li>
          </template>
          <template v-else>
            <li
              v-for="(line, i) in decLog"
              :key="i"
              class="imp-dec-demo__log-line"
              :class="`imp-dec-demo__log-line--${line.tone}`"
            >
              {{ line.text }}
            </li>
          </template>
        </ul>

        <p class="imp-dec-demo__note">
          ハンドラは <strong>count を 1 増やすだけ</strong>。「10 以上なら
          disabled」「10 以上なら Thanks!」の見た目は、状態から計算される
          JSX が自動で決めます。
        </p>

        <button class="imp-dec-demo__reset" @click="decReset">
          リセット
        </button>
      </div>
    </div>
    <p class="imp-dec-demo__footer-hint">
      ※ このデモは Vue で動いていますが、右側は「もし React で同じ画面を書いたら」という
      挙動を模倣しています。イベントハンドラに書く量の違いに注目してみてください。
    </p>
  </div>
</template>

<style scoped>
.imp-dec-demo {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.imp-dec-demo__panels {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

@media (max-width: 720px) {
  .imp-dec-demo__panels {
    grid-template-columns: 1fr;
  }
}

.imp-dec-demo__panel {
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.imp-dec-demo__panel--imp {
  border-left: 3px solid #c0392b;
}
.imp-dec-demo__panel--dec {
  border-left: 3px solid #27ae60;
}

.imp-dec-demo__panel-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
}
.imp-dec-demo__panel-header code {
  font-size: 0.85rem;
  background: var(--vp-c-bg-soft);
  padding: 2px 6px;
  border-radius: 4px;
}

.imp-dec-demo__badge {
  font-size: 0.75rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  color: #fff;
  letter-spacing: 0.05em;
}
.imp-dec-demo__badge--imp {
  background: #c0392b;
}
.imp-dec-demo__badge--dec {
  background: #27ae60;
}

.imp-dec-demo__preview {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  background: var(--vp-c-bg-soft);
  border-radius: 6px;
}

.imp-dec-demo__like {
  padding: 0.4rem 0.9rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  transition: background 120ms;
}
.imp-dec-demo__like:hover:enabled {
  background: var(--vp-c-brand-2);
}
.imp-dec-demo__like:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.imp-dec-demo__status {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}

.imp-dec-demo__log {
  list-style: none;
  padding: 0.5rem 0.75rem;
  margin: 0;
  font-family: var(--vp-font-family-mono);
  font-size: 0.8rem;
  background: var(--vp-code-block-bg, var(--vp-c-bg-soft));
  border-radius: 6px;
  min-height: 6rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.imp-dec-demo__log--empty {
  justify-content: center;
  align-items: center;
}
.imp-dec-demo__log-line {
  padding: 2px 0;
}
.imp-dec-demo__log-line--empty {
  opacity: 0.55;
  font-style: italic;
  text-align: center;
}
.imp-dec-demo__log-line--op {
  color: #c0392b;
}
.imp-dec-demo__log-line--state {
  color: #27ae60;
}
.imp-dec-demo__log-line--note {
  opacity: 0.7;
}

.imp-dec-demo__note {
  margin: 0;
  font-size: 0.8rem;
  line-height: 1.5;
  opacity: 0.85;
}

.imp-dec-demo__reset {
  align-self: flex-start;
  padding: 0.35rem 0.8rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.8rem;
}
.imp-dec-demo__reset:hover {
  border-color: var(--vp-c-text-1);
}

.imp-dec-demo__footer-hint {
  margin: 1rem 0 0 0;
  font-size: 0.8rem;
  opacity: 0.65;
}
</style>
