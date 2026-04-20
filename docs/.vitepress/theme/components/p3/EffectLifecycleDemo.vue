<script setup lang="ts">
import { computed, ref } from 'vue';

type Phase = 'idle' | 'mount' | 'running' | 'depsChange' | 'unmount';
type LogLine = { text: string; tone: 'setup' | 'cleanup' | 'info' };

const roomId = ref('general');
const phase = ref<Phase>('idle');
const log = ref<LogLine[]>([]);
const connected = computed(() => phase.value === 'running' || phase.value === 'depsChange');
const connectedRoom = ref<string | null>(null);

function push(line: LogLine) {
  log.value = [...log.value, line];
}

async function mount() {
  if (phase.value !== 'idle' && phase.value !== 'unmount') return;
  phase.value = 'mount';
  push({ text: '① 初回コミット後に setup が呼ばれる', tone: 'info' });
  await delay(350);
  push({ text: `connection.connect("${roomId.value}")`, tone: 'setup' });
  connectedRoom.value = roomId.value;
  phase.value = 'running';
}

async function changeRoom() {
  if (phase.value !== 'running') return;
  const next = roomId.value === 'general' ? 'travel' : 'general';
  phase.value = 'depsChange';
  push({ text: `② roomId が "${roomId.value}" → "${next}" に変わる`, tone: 'info' });
  await delay(300);
  push({ text: `connection.disconnect("${connectedRoom.value}")`, tone: 'cleanup' });
  connectedRoom.value = null;
  await delay(300);
  roomId.value = next;
  push({ text: `connection.connect("${next}")`, tone: 'setup' });
  connectedRoom.value = next;
  phase.value = 'running';
}

async function unmount() {
  if (phase.value !== 'running') return;
  phase.value = 'unmount';
  push({ text: '③ コンポーネントがアンマウントされる', tone: 'info' });
  await delay(300);
  push({ text: `connection.disconnect("${connectedRoom.value}")`, tone: 'cleanup' });
  connectedRoom.value = null;
  phase.value = 'idle';
}

function reset() {
  phase.value = 'idle';
  roomId.value = 'general';
  log.value = [];
  connectedRoom.value = null;
}

function delay(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}
</script>

<template>
  <div class="effect-demo">
    <div class="effect-demo__header">
      <div class="effect-demo__code">
        <pre><code>useEffect(() => {
  const c = createConnection(roomId)
  c.connect()
  return () => c.disconnect()
}, [roomId])</code></pre>
      </div>
      <div class="effect-demo__status" :class="`effect-demo__status--${connected ? 'on' : 'off'}`">
        <span class="effect-demo__status-dot" />
        <span>外部システム: {{ connected ? `接続中 (${connectedRoom})` : '切断' }}</span>
      </div>
    </div>

    <div class="effect-demo__controls">
      <button
        class="effect-demo__button effect-demo__button--primary"
        :disabled="phase !== 'idle' && phase !== 'unmount'"
        @click="mount"
      >
        ① マウント（setup を実行）
      </button>
      <button
        class="effect-demo__button"
        :disabled="phase !== 'running'"
        @click="changeRoom"
      >
        ② roomId を切り替え（cleanup → setup）
      </button>
      <button
        class="effect-demo__button effect-demo__button--danger"
        :disabled="phase !== 'running'"
        @click="unmount"
      >
        ③ アンマウント（cleanup を実行）
      </button>
    </div>

    <ul class="effect-demo__log" :class="{ 'effect-demo__log--empty': log.length === 0 }">
      <li v-if="log.length === 0" class="effect-demo__log-line effect-demo__log-line--placeholder">
        （ボタンを順番に押して、setup と cleanup がどう呼ばれるか観察してみてください）
      </li>
      <li
        v-for="(line, i) in log"
        :key="i"
        class="effect-demo__log-line"
        :class="`effect-demo__log-line--${line.tone}`"
      >
        <span class="effect-demo__log-tag">
          {{ line.tone === 'setup' ? 'setup' : line.tone === 'cleanup' ? 'cleanup' : 'phase' }}
        </span>
        <span>{{ line.text }}</span>
      </li>
    </ul>

    <div class="effect-demo__footer">
      <button class="effect-demo__reset" @click="reset">リセット</button>
      <span class="effect-demo__hint">
        依存配列が <code>[roomId]</code> なので、mount 時と roomId 変化時、unmount 時の 3 タイミングだけ Effect が動きます。
      </span>
    </div>
  </div>
</template>

<style scoped>
.effect-demo {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.effect-demo__header {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.8rem;
  align-items: center;
  margin-bottom: 0.9rem;
}

@media (max-width: 720px) {
  .effect-demo__header {
    grid-template-columns: 1fr;
  }
}

.effect-demo__code pre {
  margin: 0;
  padding: 0.7rem;
  background: var(--vp-code-block-bg, var(--vp-c-bg));
  border-radius: 6px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.8rem;
  overflow-x: auto;
}

.effect-demo__status {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.8rem;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  font-size: 0.85rem;
  font-variant-numeric: tabular-nums;
}
.effect-demo__status-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #bbb;
}
.effect-demo__status--on {
  border-color: #27ae60;
}
.effect-demo__status--on .effect-demo__status-dot {
  background: #27ae60;
  box-shadow: 0 0 0 4px rgba(39, 174, 96, 0.2);
}

.effect-demo__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.9rem;
}

.effect-demo__button {
  padding: 0.5rem 0.9rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 120ms, background 120ms;
}
.effect-demo__button:hover:not(:disabled) {
  border-color: var(--vp-c-brand-1);
}
.effect-demo__button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.effect-demo__button--primary:not(:disabled) {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: #fff;
}
.effect-demo__button--danger:not(:disabled) {
  border-color: #c0392b;
  color: #c0392b;
}

.effect-demo__log {
  list-style: none;
  padding: 0.6rem 0.8rem;
  margin: 0;
  font-family: var(--vp-font-family-mono);
  font-size: 0.82rem;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  min-height: 9rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.effect-demo__log--empty {
  justify-content: center;
  align-items: center;
}
.effect-demo__log-line {
  display: flex;
  gap: 0.6rem;
  align-items: baseline;
  line-height: 1.5;
}
.effect-demo__log-line--placeholder {
  font-family: inherit;
  justify-content: center;
  opacity: 0.6;
  font-style: italic;
}
.effect-demo__log-tag {
  flex: 0 0 70px;
  text-align: center;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 2px 6px;
  border-radius: 4px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
}
.effect-demo__log-line--setup .effect-demo__log-tag {
  background: #27ae60;
  color: #fff;
}
.effect-demo__log-line--cleanup .effect-demo__log-tag {
  background: #c0392b;
  color: #fff;
}
.effect-demo__log-line--info .effect-demo__log-tag {
  background: #3498db;
  color: #fff;
}

.effect-demo__footer {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
  margin-top: 0.9rem;
}
.effect-demo__reset {
  padding: 0.4rem 0.9rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.85rem;
}
.effect-demo__reset:hover {
  border-color: var(--vp-c-text-1);
}
.effect-demo__hint {
  font-size: 0.78rem;
  line-height: 1.5;
  opacity: 0.75;
}
.effect-demo__hint code {
  font-size: 0.78rem;
}
</style>
