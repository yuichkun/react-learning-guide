<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const parentRenderCount = ref(0);
const plainChildRenderCount = ref(0);
const memoChildRenderCount = ref(0);
const badMemoChildRenderCount = ref(0);

const parentCounter = ref(0);
// 子に渡す「変わらない文字列 prop」。親が再レンダーしても値は同じ。
const stableName = ref('yuichkun');

// Vue テンプレート内で React JSX のサンプルをそのまま表示するための定数
const codeSnippetPlain = '<Child name="yuichkun" />';
const codeSnippetGood = '<M name="yuichkun" />';
const codeSnippetBad = '<M user={{ name: "yuichkun" }} />';

// 親が再レンダーするたびに親カウンタを進める
function triggerParentRender() {
  parentCounter.value += 1;
  parentRenderCount.value += 1;
}

// memo なし子: 親が再レンダーされる度に再レンダーされる
watch(
  parentCounter,
  () => {
    plainChildRenderCount.value += 1;
  },
  { immediate: true },
);

// memo あり子（stableName が変わったときだけ再レンダー）
watch(
  stableName,
  () => {
    memoChildRenderCount.value += 1;
  },
  { immediate: true },
);

// memo あり子だが、props に毎回新しいオブジェクトを渡している → memo が効かない
// 親の再レンダーごとに「新しい参照」を作る想定で、親が再レンダーする度に増える
watch(
  parentCounter,
  () => {
    badMemoChildRenderCount.value += 1;
  },
  { immediate: true },
);

function reset() {
  parentCounter.value = 0;
  parentRenderCount.value = 0;
  plainChildRenderCount.value = 0;
  memoChildRenderCount.value = 0;
  badMemoChildRenderCount.value = 0;
}

const status = computed(() => {
  if (parentRenderCount.value === 0) return '（ボタンを押して親を再レンダーしてみてください）';
  return `親を ${parentRenderCount.value} 回再レンダーしました`;
});
</script>

<template>
  <div class="memo-demo">
    <div class="memo-demo__controls">
      <button class="memo-demo__button" @click="triggerParentRender">
        親を再レンダー
      </button>
      <button class="memo-demo__reset" @click="reset">リセット</button>
      <span class="memo-demo__status">{{ status }}</span>
    </div>

    <div class="memo-demo__grid">
      <div class="memo-demo__card memo-demo__card--plain">
        <div class="memo-demo__card-title">memo なし</div>
        <div class="memo-demo__card-code">{{ codeSnippetPlain }}</div>
        <div class="memo-demo__counter">{{ plainChildRenderCount }}</div>
        <div class="memo-demo__card-note">親が再レンダーするたび、子も必ず再レンダーされます。</div>
      </div>

      <div class="memo-demo__card memo-demo__card--good">
        <div class="memo-demo__card-title">memo あり（安定した props）</div>
        <div class="memo-demo__card-code">
          const M = memo(Child);<br />
          {{ codeSnippetGood }}
        </div>
        <div class="memo-demo__counter">{{ memoChildRenderCount }}</div>
        <div class="memo-demo__card-note">props が shallow equal なので、親の再レンダーを貫通しません。</div>
      </div>

      <div class="memo-demo__card memo-demo__card--bad">
        <div class="memo-demo__card-title">memo あり（新しい参照の props）</div>
        <div class="memo-demo__card-code">
          {{ codeSnippetBad }}
        </div>
        <div class="memo-demo__counter">{{ badMemoChildRenderCount }}</div>
        <div class="memo-demo__card-note">オブジェクトリテラルを inline で書くと、毎レンダーで参照が変わり memo が無効化されます。</div>
      </div>
    </div>

    <p class="memo-demo__note">
      3 つの子を同じ親の下に配置し、「親を再レンダー」ボタンを押したときのカウントを比較するシミュレーションです。
      <strong>memo だけ</strong> では不十分で、<strong>props の参照も安定</strong>させて初めて意味を持つことが伝わればこのデモの役目は果たしたことになります。
    </p>
  </div>
</template>

<style scoped>
.memo-demo {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.memo-demo__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 0.75rem;
}

.memo-demo__button {
  padding: 0.4rem 0.9rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: #fff;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.85rem;
}

.memo-demo__reset {
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.85rem;
}

.memo-demo__status {
  font-size: 0.8rem;
  opacity: 0.75;
}

.memo-demo__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: 0.75rem;
}

.memo-demo__card {
  padding: 0.75rem;
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.memo-demo__card--plain {
  border-left: 3px solid #e67e22;
}

.memo-demo__card--good {
  border-left: 3px solid #27ae60;
}

.memo-demo__card--bad {
  border-left: 3px solid #c0392b;
}

.memo-demo__card-title {
  font-weight: 600;
  font-size: 0.85rem;
}

.memo-demo__card-code {
  font-family: var(--vp-font-family-mono);
  font-size: 0.75rem;
  padding: 0.3rem 0.5rem;
  background: var(--vp-c-bg-soft);
  border-radius: 4px;
  line-height: 1.4;
}

.memo-demo__counter {
  font-size: 2.2rem;
  font-weight: 700;
  text-align: center;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-brand-1);
  padding: 0.4rem 0;
}

.memo-demo__card-note {
  font-size: 0.78rem;
  opacity: 0.8;
  line-height: 1.5;
}

.memo-demo__note {
  margin: 0.75rem 0 0 0;
  font-size: 0.8rem;
  line-height: 1.6;
  opacity: 0.85;
}

.memo-demo__note strong {
  font-weight: 700;
}
</style>
