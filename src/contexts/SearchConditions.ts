// 検索用カスタムフック

// 検索条件の型設定
export interface SearchConditions {
  keywordMatchType: 'name' | 'dexNo' | 'form'; // ワード検索の条件
  keyword: string;
  genderData:
    | 'all'
    | 'hasDiff'
    | 'noDiff'
    | 'maleOnly'
    | 'femaleOnly'
    | 'unknown'; // 性別情報
  types: number[]; // 選択されたタイプID一覧
  typeMatchType: 'AND' | 'OR'; // タイプ検索の条件
  regions: number[]; // 選択された地方ID一覧
  versions: number[]; // 選択されたバージョンID一覧
  generations: number[]; // 初出世代一覧
  isKeywordAllowed: boolean; // 検索NG状態かどうか（trueで検索OK）
}

// 検索条件の初期値
export const initialSearchConditions: SearchConditions = {
  keywordMatchType: 'name',
  keyword: '',
  genderData: 'all',
  types: [],
  typeMatchType: 'OR',
  regions: [],
  versions: [],
  generations: [],
  isKeywordAllowed: true,
};
