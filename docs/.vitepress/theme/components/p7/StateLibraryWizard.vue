<script setup lang="ts">
import { ref, computed } from 'vue';

type Answer = 'yes' | 'no' | null;

const isServerState = ref<Answer>(null);
const isShared = ref<Answer>(null);
const isFrequent = ref<Answer>(null);
const needsTimeTravel = ref<Answer>(null);

type Recommendation = {
  label: string;
  code: string;
  detail: string;
  tone: 'neutral' | 'blue' | 'green' | 'purple' | 'gray';
};

const recommendation = computed<Recommendation | null>(() => {
  if (isServerState.value === 'yes') {
    return {
      label: 'サーバー状態はクライアント状態管理ライブラリの管轄外です',
      code: 'TanStack Query / SWR',
      detail: 'キャッシュ・再取得・重複排除が標準で手に入ります。7.3 を参照してください。',
      tone: 'gray',
    };
  }
  if (isServerState.value === 'no' && isShared.value === 'no') {
    return {
      label: 'コンポーネント内で閉じるなら、そもそも何もいりません',
      code: 'useState / useReducer',
      detail: 'React 標準のフックだけで足ります。無理に外部ライブラリを入れる必要はありません。',
      tone: 'neutral',
    };
  }
  if (
    isServerState.value === 'no' &&
    isShared.value === 'yes' &&
    isFrequent.value === 'no'
  ) {
    return {
      label: '更新頻度が高くないなら、公式推奨のゼロ依存の組み合わせが一番軽いです',
      code: 'Context + useReducer',
      detail: 'ライブラリを足さずに済みます。テーマ・認証情報・モーダル開閉など、機能単位で閉じた状態に向きます。',
      tone: 'blue',
    };
  }
  if (
    isServerState.value === 'no' &&
    isShared.value === 'yes' &&
    isFrequent.value === 'yes' &&
    needsTimeTravel.value === 'no'
  ) {
    return {
      label: 'Provider 不要でセレクタによる再レンダー最適化が効きます',
      code: 'Zustand',
      detail: '学習コストが低く、中規模 SPA にフィットします。Redux Toolkit ほどの規約は必要ないが Context では再レンダー範囲が気になる、という中間層で選ばれます。',
      tone: 'green',
    };
  }
  if (
    isServerState.value === 'no' &&
    isShared.value === 'yes' &&
    isFrequent.value === 'yes' &&
    needsTimeTravel.value === 'yes'
  ) {
    return {
      label: 'タイムトラベルデバッグとチーム標準化が効く規模の案件です',
      code: 'Redux Toolkit',
      detail: '学習コストは 3 つの中で最も高いですが、state 遷移が複雑な大規模案件で真価を発揮します。',
      tone: 'purple',
    };
  }
  return null;
});

function reset() {
  isServerState.value = null;
  isShared.value = null;
  isFrequent.value = null;
  needsTimeTravel.value = null;
}

function pick(key: 'server' | 'shared' | 'frequent' | 'time', value: Answer) {
  if (key === 'server') {
    isServerState.value = value;
    isShared.value = null;
    isFrequent.value = null;
    needsTimeTravel.value = null;
  } else if (key === 'shared') {
    isShared.value = value;
    isFrequent.value = null;
    needsTimeTravel.value = null;
  } else if (key === 'frequent') {
    isFrequent.value = value;
    needsTimeTravel.value = null;
  } else if (key === 'time') {
    needsTimeTravel.value = value;
  }
}
</script>

<template>
  <div class="wizard">
    <p class="wizard__intro">
      質問に Yes / No で答えていくと、このあとの章で扱うどのライブラリを検討すべきかの出発点が表示されます。あくまで目安です。案件で既に採用されているものがあれば、そちらを優先してください。
    </p>

    <div class="wizard__questions">
      <div class="wizard__q" :class="{ 'wizard__q--active': isServerState === null, 'wizard__q--answered': isServerState !== null }">
        <div class="wizard__q-label">
          <span class="wizard__q-num">Q1</span>
          その状態は <strong>サーバーから取ってくるデータ</strong>（API レスポンスなど）ですか？
        </div>
        <div class="wizard__q-buttons">
          <button
            class="wizard__btn"
            :class="{ 'wizard__btn--picked': isServerState === 'yes' }"
            @click="pick('server', 'yes')"
          >Yes</button>
          <button
            class="wizard__btn"
            :class="{ 'wizard__btn--picked': isServerState === 'no' }"
            @click="pick('server', 'no')"
          >No</button>
        </div>
      </div>

      <div
        v-if="isServerState === 'no'"
        class="wizard__q"
        :class="{ 'wizard__q--active': isShared === null, 'wizard__q--answered': isShared !== null }"
      >
        <div class="wizard__q-label">
          <span class="wizard__q-num">Q2</span>
          その状態を <strong>複数のコンポーネントで共有</strong> しますか？
        </div>
        <div class="wizard__q-buttons">
          <button
            class="wizard__btn"
            :class="{ 'wizard__btn--picked': isShared === 'yes' }"
            @click="pick('shared', 'yes')"
          >Yes</button>
          <button
            class="wizard__btn"
            :class="{ 'wizard__btn--picked': isShared === 'no' }"
            @click="pick('shared', 'no')"
          >No（1 コンポーネント内で完結）</button>
        </div>
      </div>

      <div
        v-if="isServerState === 'no' && isShared === 'yes'"
        class="wizard__q"
        :class="{ 'wizard__q--active': isFrequent === null, 'wizard__q--answered': isFrequent !== null }"
      >
        <div class="wizard__q-label">
          <span class="wizard__q-num">Q3</span>
          その状態は <strong>更新頻度が高い</strong>（入力中に連動 / 画面をまたぐ頻繁な更新）ですか？
        </div>
        <div class="wizard__q-buttons">
          <button
            class="wizard__btn"
            :class="{ 'wizard__btn--picked': isFrequent === 'yes' }"
            @click="pick('frequent', 'yes')"
          >Yes</button>
          <button
            class="wizard__btn"
            :class="{ 'wizard__btn--picked': isFrequent === 'no' }"
            @click="pick('frequent', 'no')"
          >No（低〜中頻度）</button>
        </div>
      </div>

      <div
        v-if="isServerState === 'no' && isShared === 'yes' && isFrequent === 'yes'"
        class="wizard__q"
        :class="{ 'wizard__q--active': needsTimeTravel === null, 'wizard__q--answered': needsTimeTravel !== null }"
      >
        <div class="wizard__q-label">
          <span class="wizard__q-num">Q4</span>
          <strong>タイムトラベルデバッグ</strong>（アクションごとに state を巻き戻して再現）や、複雑な副作用ミドルウェアが欲しいですか？
        </div>
        <div class="wizard__q-buttons">
          <button
            class="wizard__btn"
            :class="{ 'wizard__btn--picked': needsTimeTravel === 'yes' }"
            @click="pick('time', 'yes')"
          >Yes</button>
          <button
            class="wizard__btn"
            :class="{ 'wizard__btn--picked': needsTimeTravel === 'no' }"
            @click="pick('time', 'no')"
          >No</button>
        </div>
      </div>
    </div>

    <div v-if="recommendation" class="wizard__result" :class="`wizard__result--${recommendation.tone}`">
      <div class="wizard__result-head">出発点の候補</div>
      <code class="wizard__result-code">{{ recommendation.code }}</code>
      <div class="wizard__result-label">{{ recommendation.label }}</div>
      <p class="wizard__result-detail">{{ recommendation.detail }}</p>
    </div>

    <div class="wizard__footer">
      <button class="wizard__reset" @click="reset">最初からやり直す</button>
      <span class="wizard__hint">※ 目安です。既存案件では現状の選択を優先してください。</span>
    </div>
  </div>
</template>

<style scoped>
.wizard {
  margin: 1.5rem 0;
  padding: 1.25rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.wizard__intro {
  margin: 0 0 1rem 0;
  font-size: 0.9rem;
  line-height: 1.6;
  opacity: 0.85;
}

.wizard__questions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.wizard__q {
  padding: 0.85rem 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  transition: border-color 150ms, opacity 150ms;
}

.wizard__q--active {
  border-color: var(--vp-c-brand-1);
}

.wizard__q--answered {
  opacity: 0.7;
}

.wizard__q-label {
  font-size: 0.92rem;
  line-height: 1.6;
  margin-bottom: 0.6rem;
}

.wizard__q-num {
  display: inline-block;
  padding: 2px 8px;
  margin-right: 0.5rem;
  border-radius: 999px;
  background: var(--vp-c-brand-1);
  color: #fff;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.05em;
}

.wizard__q-buttons {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.wizard__btn {
  padding: 0.45rem 1rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.88rem;
  transition: border-color 120ms, background 120ms;
}

.wizard__btn:hover {
  border-color: var(--vp-c-brand-1);
}

.wizard__btn--picked {
  background: var(--vp-c-brand-1);
  color: #fff;
  border-color: var(--vp-c-brand-1);
}

.wizard__result {
  margin-top: 1rem;
  padding: 1rem 1.2rem;
  border-radius: 8px;
  border-left: 3px solid currentColor;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
}

.wizard__result--neutral { border-left-color: #888; }
.wizard__result--blue { border-left-color: #3498db; }
.wizard__result--green { border-left-color: #27ae60; }
.wizard__result--purple { border-left-color: #8e5ab5; }
.wizard__result--gray { border-left-color: #7f8c8d; }

.wizard__result-head {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  opacity: 0.7;
  text-transform: uppercase;
  margin-bottom: 0.4rem;
}

.wizard__result-code {
  display: inline-block;
  font-size: 1.1rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 4px;
  background: var(--vp-c-bg-soft);
  margin-bottom: 0.5rem;
}

.wizard__result-label {
  font-size: 0.95rem;
  font-weight: 600;
  margin-bottom: 0.3rem;
}

.wizard__result-detail {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.6;
  opacity: 0.85;
}

.wizard__footer {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1rem;
  flex-wrap: wrap;
}

.wizard__reset {
  padding: 0.4rem 0.9rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.85rem;
}

.wizard__reset:hover {
  border-color: var(--vp-c-text-1);
}

.wizard__hint {
  font-size: 0.8rem;
  opacity: 0.6;
}
</style>
