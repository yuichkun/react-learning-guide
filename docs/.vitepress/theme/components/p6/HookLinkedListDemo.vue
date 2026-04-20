<script setup lang="ts">
import { ref, computed } from 'vue';

const useConditional = ref(false);
const showName = ref(true);

type Call = {
  label: string;
  expected: string;
  actual: string;
  mismatch: boolean;
};

// 2 パターンのシミュレーション:
// A: 条件分岐なし → 常に [name, age, effect] の 3 個
// B: 条件分岐あり → showName=true のときだけ name を呼ぶ
// B かつ showName=false のとき: 呼び出しは [age] だけになるので、Hook #1 (name) が age として返ってしまう

// 各「意味」のスロット
const slots = [
  { key: 'name', label: 'useState("alice")', pretty: 'name' },
  { key: 'age', label: 'useState(30)', pretty: 'age' },
  { key: 'effect', label: 'useEffect(...)', pretty: 'effect' },
];

// 初回レンダーで確立されたリスト（常に name → age → effect）
const firstRenderList = slots.map((s, i) => ({
  index: i + 1,
  semantic: s.pretty,
}));

const currentCalls = computed<Call[]>(() => {
  const actualCalls: { semantic: string; callLabel: string }[] = [];
  if (!useConditional.value) {
    // 条件分岐なし
    actualCalls.push({ semantic: 'name', callLabel: 'useState("alice")' });
    actualCalls.push({ semantic: 'age', callLabel: 'useState(30)' });
    actualCalls.push({ semantic: 'effect', callLabel: 'useEffect(...)' });
  } else if (showName.value) {
    actualCalls.push({ semantic: 'name', callLabel: 'useState("alice")' });
    actualCalls.push({ semantic: 'age', callLabel: 'useState(30)' });
    actualCalls.push({ semantic: 'effect', callLabel: 'useEffect(...)' });
  } else {
    // showName=false: name が呼ばれない
    actualCalls.push({ semantic: 'age', callLabel: 'useState(30)' });
    actualCalls.push({ semantic: 'effect', callLabel: 'useEffect(...)' });
  }

  // 各呼び出しを、呼ばれた順でリストの i 番目と突き合わせる
  return actualCalls.map((c, i) => {
    const expectedSlot = firstRenderList[i];
    return {
      label: c.callLabel,
      expected: expectedSlot ? expectedSlot.semantic : '（範囲外）',
      actual: c.semantic,
      mismatch: expectedSlot ? expectedSlot.semantic !== c.semantic : true,
    };
  });
});

const hasMismatch = computed(() => currentCalls.value.some((c) => c.mismatch));

const codeLines = computed(() => {
  const lines: { text: string; highlight: boolean; hidden: boolean }[] = [];
  lines.push({ text: 'function Profile() {', highlight: false, hidden: false });
  if (useConditional.value) {
    lines.push({ text: '  if (showName) {', highlight: true, hidden: false });
    lines.push({
      text: '    const [name] = useState("alice");',
      highlight: true,
      hidden: !showName.value,
    });
    lines.push({ text: '  }', highlight: true, hidden: false });
  } else {
    lines.push({
      text: '  const [name] = useState("alice");',
      highlight: false,
      hidden: false,
    });
  }
  lines.push({ text: '  const [age] = useState(30);', highlight: false, hidden: false });
  lines.push({ text: '  useEffect(() => {}, []);', highlight: false, hidden: false });
  lines.push({ text: '  return <div>...</div>;', highlight: false, hidden: false });
  lines.push({ text: '}', highlight: false, hidden: false });
  return lines;
});

function toggleConditional() {
  useConditional.value = !useConditional.value;
}

function toggleShowName() {
  showName.value = !showName.value;
}

function reset() {
  useConditional.value = false;
  showName.value = true;
}
</script>

<template>
  <div class="hook-demo">
    <div class="hook-demo__controls">
      <label class="hook-demo__toggle">
        <input type="checkbox" :checked="useConditional" @change="toggleConditional" />
        <span>条件分岐で Hook を囲む（Rules of Hooks 違反）</span>
      </label>

      <label class="hook-demo__toggle" :class="{ 'hook-demo__toggle--disabled': !useConditional }">
        <input
          type="checkbox"
          :checked="showName"
          @change="toggleShowName"
          :disabled="!useConditional"
        />
        <span>showName（name 用の useState を呼ぶ）</span>
      </label>

      <button class="hook-demo__reset" @click="reset">リセット</button>
    </div>

    <div class="hook-demo__body">
      <div class="hook-demo__code">
        <div class="hook-demo__code-title">コンポーネントのコード</div>
        <pre class="hook-demo__code-block"><code><span
          v-for="(line, i) in codeLines"
          :key="i"
          class="hook-demo__code-line"
          :class="{
            'hook-demo__line--if': line.highlight,
            'hook-demo__line--hidden': line.hidden,
          }"
        >{{ line.text }}</span></code></pre>
      </div>

      <div class="hook-demo__list">
        <div class="hook-demo__list-title">Fiber.memoizedState に保存されている Hook リスト（初回レンダー時の確定）</div>
        <div class="hook-demo__list-inner">
          <div v-for="(hook, i) in firstRenderList" :key="hook.index" class="hook-demo__node">
            <div class="hook-demo__node-header">Hook #{{ hook.index }}</div>
            <div class="hook-demo__node-body">{{ hook.semantic }}</div>
            <div v-if="i < firstRenderList.length - 1" class="hook-demo__arrow">next →</div>
          </div>
        </div>
      </div>
    </div>

    <div class="hook-demo__calls">
      <div class="hook-demo__calls-title">
        再レンダー時の呼び出しを、リストと順番でつき合わせる
        <span v-if="hasMismatch" class="hook-demo__badge hook-demo__badge--error">ずれが発生</span>
        <span v-else class="hook-demo__badge hook-demo__badge--ok">整合</span>
      </div>
      <table class="hook-demo__table">
        <thead>
          <tr>
            <th>呼び出し順</th>
            <th>呼ばれたフック（開発者の意図）</th>
            <th>リストの i 番目（React が返すもの）</th>
            <th>結果</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(c, i) in currentCalls" :key="i" :class="{ 'hook-demo__row--mismatch': c.mismatch }">
            <td>{{ i + 1 }}</td>
            <td>
              <code>{{ c.label }}</code>
              <span class="hook-demo__semantic">意図: {{ c.actual }}</span>
            </td>
            <td>
              Hook #{{ i + 1 }}
              <span class="hook-demo__semantic">中身: {{ c.expected }}</span>
            </td>
            <td>
              <span v-if="c.mismatch" class="hook-demo__status hook-demo__status--error">
                {{ c.actual }} として使いたいのに {{ c.expected }} 用の state が返る
              </span>
              <span v-else class="hook-demo__status hook-demo__status--ok">一致</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="hook-demo__summary" :class="{ 'hook-demo__summary--error': hasMismatch }">
      <template v-if="!useConditional">
        Hook を無条件にトップレベルで呼んでいる状態です。再レンダーでも呼び出し順が変わらないので、リストはそのまま再利用できます。
      </template>
      <template v-else-if="showName">
        <code>if (showName)</code> が真なので、たまたま呼び出し数は 3 個で初回と一致しています。ただし次に <code>showName</code> が <code>false</code> になると、順番がずれて壊れます。
      </template>
      <template v-else>
        <code>if (showName)</code> が偽なので <code>useState("alice")</code> がスキップされました。
        React は先頭の Hook (<code>name</code>) を「2 つ目の呼び出し」と誤って紐付けてしまいます。以降の Hook が全部ひとつずつずれます。
      </template>
    </div>
  </div>
</template>

<style scoped>
.hook-demo {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.hook-demo__controls {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.hook-demo__toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  cursor: pointer;
  user-select: none;
}
.hook-demo__toggle--disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.hook-demo__reset {
  padding: 0.4rem 0.9rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.85rem;
  margin-left: auto;
}
.hook-demo__reset:hover {
  border-color: var(--vp-c-text-1);
}

.hook-demo__body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

@media (max-width: 820px) {
  .hook-demo__body {
    grid-template-columns: 1fr;
  }
}

.hook-demo__code,
.hook-demo__list {
  padding: 0.75rem;
  background: var(--vp-c-bg);
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
}

.hook-demo__code-title,
.hook-demo__list-title {
  font-size: 0.8rem;
  font-weight: 700;
  opacity: 0.7;
  margin-bottom: 0.5rem;
}

.hook-demo__code-block {
  margin: 0;
  padding: 0.5rem;
  background: var(--vp-code-block-bg, var(--vp-c-bg-soft));
  border-radius: 6px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.8rem;
  line-height: 1.6;
  white-space: pre;
  overflow-x: auto;
}

.hook-demo__code-line {
  display: block;
  transition: color 200ms, opacity 200ms;
}

.hook-demo__line--if {
  color: #f59e0b;
}
.hook-demo__line--hidden {
  opacity: 0.3;
  text-decoration: line-through;
}

.hook-demo__list-inner {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.hook-demo__node {
  padding: 0.4rem 0.6rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.85rem;
}

.hook-demo__node-header {
  font-size: 0.7rem;
  opacity: 0.65;
  font-weight: 700;
}

.hook-demo__node-body {
  font-weight: 700;
}

.hook-demo__arrow {
  text-align: center;
  font-size: 0.7rem;
  opacity: 0.55;
  margin: 0.1rem 0;
  font-family: var(--vp-font-family-mono);
}

.hook-demo__calls {
  padding: 0.75rem;
  background: var(--vp-c-bg);
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
}

.hook-demo__calls-title {
  font-size: 0.9rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.hook-demo__badge {
  font-size: 0.7rem;
  padding: 2px 8px;
  border-radius: 999px;
  color: #fff;
  font-weight: 700;
  letter-spacing: 0.03em;
}
.hook-demo__badge--ok {
  background: #27ae60;
}
.hook-demo__badge--error {
  background: #c0392b;
}

.hook-demo__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.82rem;
}

.hook-demo__table thead th {
  text-align: left;
  padding: 0.4rem 0.6rem;
  border-bottom: 1px solid var(--vp-c-divider);
  font-weight: 700;
  opacity: 0.7;
  font-size: 0.75rem;
}

.hook-demo__table tbody td {
  padding: 0.4rem 0.6rem;
  vertical-align: top;
  border-bottom: 1px dashed var(--vp-c-divider);
}

.hook-demo__table tbody tr:last-child td {
  border-bottom: none;
}

.hook-demo__row--mismatch {
  background: rgba(192, 57, 43, 0.08);
}

.hook-demo__table code {
  font-size: 0.8rem;
  font-family: var(--vp-font-family-mono);
}

.hook-demo__semantic {
  display: block;
  font-size: 0.72rem;
  opacity: 0.65;
  margin-top: 2px;
}

.hook-demo__status {
  display: inline-block;
  font-size: 0.78rem;
  padding: 2px 6px;
  border-radius: 4px;
}
.hook-demo__status--ok {
  color: #27ae60;
}
.hook-demo__status--error {
  color: #c0392b;
  font-weight: 600;
}

.hook-demo__summary {
  padding: 0.75rem 1rem;
  border-radius: 6px;
  background: var(--vp-c-bg);
  border-left: 3px solid var(--vp-c-brand-1);
  font-size: 0.88rem;
  line-height: 1.6;
}
.hook-demo__summary--error {
  border-left-color: #c0392b;
  background: rgba(192, 57, 43, 0.06);
}
.hook-demo__summary code {
  font-size: 0.82rem;
}
</style>
