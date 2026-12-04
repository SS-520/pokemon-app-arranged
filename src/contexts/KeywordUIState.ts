// 検索可否と連動する情報設定
export interface KeywordUIState {
  isNGKeyword: boolean;
  alertText: string;
  isKeywordAllowed: boolean; // 検索NG状態かどうか（trueで検索OK）
}

export const initialKeywordUIState: KeywordUIState = {
  isNGKeyword: false,
  alertText: '',
  isKeywordAllowed: true,
};
