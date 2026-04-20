<script setup lang="ts">
import { ref } from 'vue';

type Status = 'idle' | 'pending' | 'resolved' | 'rejected';

const profileStatus = ref<Status>('idle');
const postsStatus = ref<Status>('idle');

let profileTimer: number | undefined;
let postsTimer: number | undefined;

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

async function load(target: 'profile' | 'posts', delayMs: number, shouldFail = false) {
  if (target === 'profile') {
    profileStatus.value = 'pending';
  } else {
    postsStatus.value = 'pending';
  }
  await sleep(delayMs);
  const next: Status = shouldFail ? 'rejected' : 'resolved';
  if (target === 'profile') profileStatus.value = next;
  else postsStatus.value = next;
}

function startBoth() {
  clearTimers();
  profileStatus.value = 'idle';
  postsStatus.value = 'idle';
  load('profile', 900);
  load('posts', 1800);
}

function failPosts() {
  clearTimers();
  profileStatus.value = 'idle';
  postsStatus.value = 'idle';
  load('profile', 900);
  load('posts', 1500, true);
}

function reset() {
  clearTimers();
  profileStatus.value = 'idle';
  postsStatus.value = 'idle';
}

function clearTimers() {
  if (profileTimer) window.clearTimeout(profileTimer);
  if (postsTimer) window.clearTimeout(postsTimer);
  profileTimer = undefined;
  postsTimer = undefined;
}
</script>

<template>
  <div class="suspense-demo">
    <div class="suspense-demo__controls">
      <button class="suspense-demo__button" @click="startBoth">両方読み込み</button>
      <button class="suspense-demo__button suspense-demo__button--danger" @click="failPosts">
        Posts を失敗させる
      </button>
      <button class="suspense-demo__reset" @click="reset">リセット</button>
    </div>

    <div class="suspense-demo__tree">
      <div class="suspense-demo__boundary suspense-demo__boundary--outer">
        <div class="suspense-demo__label">&lt;ErrorBoundary fallback=エラー表示 &gt;</div>

        <div class="suspense-demo__boundary suspense-demo__boundary--inner">
          <div class="suspense-demo__label">&lt;Suspense fallback=ページ読み込み中... &gt;</div>

          <div class="suspense-demo__child">
            <span class="suspense-demo__child-name">&lt;Profile /&gt;</span>
            <template v-if="profileStatus === 'idle'">
              <span class="suspense-demo__placeholder">（ボタンで開始）</span>
            </template>
            <template v-else-if="profileStatus === 'pending'">
              <span class="suspense-demo__spinner">読み込み中... 900ms</span>
            </template>
            <template v-else-if="profileStatus === 'resolved'">
              <span class="suspense-demo__content">プロフィール：yuichkun</span>
            </template>
          </div>

          <div class="suspense-demo__boundary suspense-demo__boundary--nested">
            <div class="suspense-demo__label">&lt;Suspense fallback=投稿読み込み中... &gt;</div>
            <div class="suspense-demo__child">
              <span class="suspense-demo__child-name">&lt;Posts /&gt;</span>
              <template v-if="postsStatus === 'idle'">
                <span class="suspense-demo__placeholder">（ボタンで開始）</span>
              </template>
              <template v-else-if="postsStatus === 'pending'">
                <span class="suspense-demo__spinner">読み込み中... 1800ms</span>
              </template>
              <template v-else-if="postsStatus === 'resolved'">
                <ul class="suspense-demo__posts">
                  <li>はじめての記事</li>
                  <li>React 19 を触ってみた</li>
                </ul>
              </template>
              <template v-else>
                <span class="suspense-demo__error">Error Boundary に伝播</span>
              </template>
            </div>
          </div>
        </div>

        <div
          v-if="postsStatus === 'rejected'"
          class="suspense-demo__error-banner"
        >
          ErrorBoundary の fallback: 投稿の読み込みに失敗しました
        </div>
      </div>
    </div>

    <p class="suspense-demo__note">
      Profile が先に resolve すれば、Posts がまだ読み込み中でも Profile は見えます。Posts を失敗させると、最も近い
      <code>Suspense</code> ではなく外側の <code>ErrorBoundary</code> に伝播します。このデモは挙動を真似た模型です
      （実際に <code>use(promise)</code> を呼んでいるわけではありません）。
    </p>
  </div>
</template>

<style scoped>
.suspense-demo {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.suspense-demo__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.suspense-demo__button {
  padding: 0.4rem 0.9rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  font-size: 0.85rem;
}

.suspense-demo__button--danger {
  background: #c0392b;
  border-color: #c0392b;
}

.suspense-demo__reset {
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.85rem;
}

.suspense-demo__tree {
  background: var(--vp-c-bg);
  padding: 0.75rem;
  border-radius: 8px;
}

.suspense-demo__boundary {
  border: 1px dashed var(--vp-c-divider);
  border-radius: 8px;
  padding: 0.6rem 0.75rem;
  margin-bottom: 0.5rem;
}

.suspense-demo__boundary--outer {
  border-color: rgba(192, 57, 43, 0.55);
}

.suspense-demo__boundary--inner {
  border-color: rgba(52, 152, 219, 0.6);
  margin-top: 0.5rem;
}

.suspense-demo__boundary--nested {
  border-color: rgba(52, 152, 219, 0.4);
  margin-top: 0.5rem;
}

.suspense-demo__label {
  font-family: var(--vp-font-family-mono);
  font-size: 0.78rem;
  opacity: 0.8;
  margin-bottom: 0.4rem;
}

.suspense-demo__child {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.4rem 0.5rem;
  background: var(--vp-c-bg-soft);
  border-radius: 6px;
  margin-top: 0.3rem;
  flex-wrap: wrap;
}

.suspense-demo__child-name {
  font-family: var(--vp-font-family-mono);
  font-size: 0.8rem;
  font-weight: 600;
  opacity: 0.85;
}

.suspense-demo__placeholder {
  font-size: 0.8rem;
  opacity: 0.55;
  font-style: italic;
}

.suspense-demo__spinner {
  font-size: 0.8rem;
  color: var(--vp-c-brand-1);
  animation: suspense-pulse 1.2s ease-in-out infinite;
}

@keyframes suspense-pulse {
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
}

.suspense-demo__content {
  font-size: 0.85rem;
  color: #27ae60;
}

.suspense-demo__posts {
  margin: 0;
  padding: 0 0 0 1.1rem;
  font-size: 0.85rem;
  color: #27ae60;
}

.suspense-demo__error {
  font-size: 0.8rem;
  color: #c0392b;
  font-weight: 600;
}

.suspense-demo__error-banner {
  margin-top: 0.6rem;
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  background: rgba(192, 57, 43, 0.12);
  color: #c0392b;
  font-size: 0.8rem;
  border-left: 3px solid #c0392b;
}

.suspense-demo__note {
  margin: 0.75rem 0 0 0;
  font-size: 0.8rem;
  line-height: 1.6;
  opacity: 0.85;
}

.suspense-demo__note code {
  font-size: 0.8rem;
}
</style>
