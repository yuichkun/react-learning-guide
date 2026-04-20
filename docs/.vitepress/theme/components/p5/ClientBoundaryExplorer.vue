<script setup lang="ts">
import { ref, computed } from 'vue';

type NodeKind = 'server-default' | 'client-toggleable' | 'client-forced';

type TreeNode = {
  id: string;
  name: string;
  kind: NodeKind;
  depth: number;
  note: string;
};

// ツリーの各ノード。depth はインデント段数
const nodes: TreeNode[] = [
  { id: 'layout', name: 'app/layout.tsx', kind: 'server-default', depth: 0, note: 'root layout（Server）' },
  { id: 'page', name: 'app/page.tsx', kind: 'server-default', depth: 1, note: 'トップページ（Server）' },
  { id: 'postlist', name: 'PostList', kind: 'server-default', depth: 2, note: 'DB 読み込みをする' },
  { id: 'postitem', name: 'PostItem', kind: 'server-default', depth: 3, note: 'タイトル表示のみ' },
  { id: 'likebutton', name: 'LikeButton', kind: 'client-toggleable', depth: 3, note: 'クリックで数字が増える' },
  { id: 'sidebar', name: 'Sidebar', kind: 'server-default', depth: 2, note: '静的なリンク一覧' },
  { id: 'search', name: 'SearchBox', kind: 'client-forced', depth: 3, note: '入力とキーダウンを扱う' },
];

// ユーザーが切り替えられるのは LikeButton のみ（例として 1 つに絞る）
const likeButtonIsClient = ref(true);

function isClient(node: TreeNode): boolean {
  if (node.kind === 'client-forced') return true;
  if (node.kind === 'client-toggleable' && node.id === 'likebutton') return likeButtonIsClient.value;
  return false;
}

// 各ノードが「直接の import 親」
const parentMap: Record<string, string | null> = {
  layout: null,
  page: 'layout',
  postlist: 'page',
  postitem: 'postlist',
  likebutton: 'postitem',
  sidebar: 'page',
  search: 'sidebar',
};

// 「祖先のどこかに Client 境界があるか」を判定
function insideClientBoundary(nodeId: string): boolean {
  let cur: string | null = parentMap[nodeId];
  while (cur) {
    const parent = nodes.find((n) => n.id === cur);
    if (!parent) break;
    if (isClient(parent)) return true;
    cur = parentMap[cur];
  }
  return false;
}

// 最終的にクライアントバンドルに入るか（自分が Client か、祖先が Client か）
function shipsToBrowser(node: TreeNode): boolean {
  return isClient(node) || insideClientBoundary(node.id);
}

const bundleSize = computed(() => nodes.filter(shipsToBrowser).length);

function labelFor(node: TreeNode): string {
  if (isClient(node)) return '"use client"';
  if (insideClientBoundary(node.id)) return '（Client 扱い）';
  return 'Server';
}

function colorFor(node: TreeNode): string {
  if (isClient(node) || insideClientBoundary(node.id)) return 'cb-node--client';
  return 'cb-node--server';
}

function canToggle(node: TreeNode): boolean {
  return node.kind === 'client-toggleable';
}

function toggle(node: TreeNode) {
  if (node.id === 'likebutton') likeButtonIsClient.value = !likeButtonIsClient.value;
}
</script>

<template>
  <div class="cb">
    <div class="cb__header">
      <div class="cb__title">`'use client'` を LikeButton に付ける／外す</div>
      <div class="cb__summary">
        クライアントバンドルに届くコンポーネント数:
        <strong>{{ bundleSize }} / {{ nodes.length }}</strong>
      </div>
    </div>

    <div class="cb__tree">
      <div
        v-for="node in nodes"
        :key="node.id"
        class="cb-node"
        :class="[colorFor(node), canToggle(node) ? 'cb-node--clickable' : '']"
        :style="{ paddingLeft: node.depth * 20 + 12 + 'px' }"
        @click="canToggle(node) && toggle(node)"
      >
        <span class="cb-node__arrow" v-if="node.depth > 0">└─</span>
        <span class="cb-node__name">{{ node.name }}</span>
        <span class="cb-node__label">{{ labelFor(node) }}</span>
        <span class="cb-node__note">{{ node.note }}</span>
        <span v-if="canToggle(node)" class="cb-node__hint">（クリックで切替）</span>
      </div>
    </div>

    <div class="cb__panels">
      <div class="cb__panel">
        <div class="cb__panel-title">今の状態</div>
        <ul class="cb__explain">
          <li v-if="likeButtonIsClient">
            <code>LikeButton</code> は Client（<code>onClick</code> が使えます）
          </li>
          <li v-else>
            <code>LikeButton</code> は Server（<code>onClick</code> を書くとエラーになります）
          </li>
          <li>
            <code>SearchBox</code> はこの例では常に Client（キー入力を扱うため）
          </li>
          <li>
            その他のコンポーネントは Server のまま
          </li>
        </ul>
      </div>
      <div class="cb__panel">
        <div class="cb__panel-title">バンドルへの影響</div>
        <ul class="cb__explain">
          <li v-if="likeButtonIsClient">
            <code>LikeButton</code> の JS がブラウザに送られます
          </li>
          <li v-else>
            <code>LikeButton</code> の JS はブラウザに届きません（サーバーのみ）
          </li>
          <li>
            <code>PostList</code> / <code>PostItem</code> は Server なので、バンドルには入りません
          </li>
          <li>
            Server → Client へは <code>props</code> として serializable な値を渡します
          </li>
        </ul>
      </div>
    </div>

    <p class="cb__note">
      ※ これはページ内のデモで、実際の Next.js ビルドを再現しているわけではありません。
      「どの境界を Client にすると、祖先ではなく自分と子孫がバンドルに入るか」 のイメージ用です。
    </p>
  </div>
</template>

<style scoped>
.cb {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.cb__header {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 0.75rem;
}

.cb__title {
  font-weight: 700;
  font-size: 0.95rem;
}

.cb__summary {
  font-size: 0.85rem;
  opacity: 0.85;
}

.cb__tree {
  font-family: var(--vp-font-family-mono);
  font-size: 0.85rem;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  padding: 0.5rem 0;
  margin-bottom: 0.75rem;
}

.cb-node {
  display: grid;
  grid-template-columns: 24px minmax(140px, 1fr) 140px 1fr auto;
  gap: 0.5rem;
  align-items: center;
  padding: 4px 12px 4px 0;
  border-left: 3px solid transparent;
  transition: background 120ms;
}

@media (max-width: 720px) {
  .cb-node {
    grid-template-columns: 24px 1fr;
    gap: 0.2rem;
  }
  .cb-node__label, .cb-node__note, .cb-node__hint {
    grid-column: 2 / -1;
    padding-left: 0;
  }
}

.cb-node--server {
  border-left-color: #27ae60;
}
.cb-node--client {
  border-left-color: #3498db;
  background: rgba(52, 152, 219, 0.07);
}

.cb-node--clickable {
  cursor: pointer;
}
.cb-node--clickable:hover {
  background: rgba(52, 152, 219, 0.15);
}

.cb-node__arrow {
  opacity: 0.4;
  font-size: 0.75rem;
}

.cb-node__name {
  font-weight: 600;
}

.cb-node__label {
  font-size: 0.75rem;
  font-family: var(--vp-font-family-mono);
  padding: 2px 8px;
  border-radius: 4px;
  text-align: center;
  white-space: nowrap;
}

.cb-node--server .cb-node__label {
  background: rgba(39, 174, 96, 0.15);
  color: #27ae60;
}
.cb-node--client .cb-node__label {
  background: rgba(52, 152, 219, 0.2);
  color: #3498db;
}

.cb-node__note {
  font-size: 0.78rem;
  opacity: 0.7;
  font-family: system-ui, sans-serif;
}

.cb-node__hint {
  font-size: 0.72rem;
  opacity: 0.55;
  font-family: system-ui, sans-serif;
  white-space: nowrap;
}

.cb__panels {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

@media (max-width: 720px) {
  .cb__panels {
    grid-template-columns: 1fr;
  }
}

.cb__panel {
  padding: 0.75rem;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
}

.cb__panel-title {
  font-weight: 700;
  font-size: 0.85rem;
  margin-bottom: 0.4rem;
  opacity: 0.9;
}

.cb__explain {
  margin: 0;
  padding-left: 1.1rem;
  font-size: 0.82rem;
  line-height: 1.55;
  opacity: 0.9;
}

.cb__explain li {
  margin: 2px 0;
}

.cb__explain code {
  font-size: 0.78rem;
  background: var(--vp-c-bg-soft);
  padding: 1px 5px;
  border-radius: 3px;
}

.cb__note {
  margin: 0.5rem 0 0;
  font-size: 0.75rem;
  opacity: 0.6;
  line-height: 1.5;
}
</style>
