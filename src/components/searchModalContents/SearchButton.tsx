// 検索・リセットボタン

import React from 'react';
import type { LsPokemon } from '../../utilities/types/typesUtility';

import { usePokemonData } from '../../contexts/PokemonDataContext';
import { searchPokemon } from '../../utilities/function/searchPokemonFunction';
import type { SearchConditions } from '../../contexts/SearchConditions';
import type { KeywordUIState } from '../../contexts/KeywordUIState';

// プロップス型定義
interface SearchButtonProps {
  condition: SearchConditions;
  isSearchAllowed: KeywordUIState['isKeywordAllowed'];
  onClose?: () => void; // モーダルを閉じる関数(親コンポーネントで定義済)
  onReset?: () => void; // フォームの選択状態を全初期化する関数
}

// コンポーネント本体
const SearchButton = ({
  condition,
  isSearchAllowed,
  onClose,
  onReset,
}: SearchButtonProps): React.ReactNode => {
  // contextでデータを受け取る
  const { pokemonAllData, pokedexData, setSearchResults } = usePokemonData();

  /* リセットボタン押下処理 */
  const handleResetClick = (): void => {
    // フォームの入力・選択を初期化する親の関数を実行
    if (onReset) {
      onReset();
    }
  };

  /* 検索ボタン押下処理 */
  const handleSearchClick = (): void => {
    // 0. NG文字はないかな？
    if (!isSearchAllowed) {
      // ある⇒input#searchKeywordにジャンプ
      const targetInput: HTMLElement | null =
        document.getElementById('searchKeyword');

      // targetInputが間違いなく存在してる
      if (targetInput) {
        targetInput.focus(); // NG箇所にジャンプして注釈を見せる
      }
      return; // 検索NGなのでここで終了
    }

    // 1. フィルタリング実行
    const results: LsPokemon[] = searchPokemon(
      pokemonAllData,
      pokedexData,
      condition,
    );

    // 2. 結果の有無（配列の中身の有無）で処理分岐
    // --- 該当ポケモン有 ---
    if (results.length > 0) {
      // 2-1. 結果をcontextに保存・更新
      //  ⇒App.tsxのdisplayPokemonDataが更新される
      setSearchResults(results);

      // 2-2. モーダルを閉じる（引数で受け取った関数を呼び出し）
      if (onClose) {
        onClose();
      }
    } else {
      // 註だけ表示して何もしない
      alert('該当するポケモン無し');
    }
  };

  // 描画内容
  return (
    <div className='buttonArea'>
      <button className='resetButton' type='button' onClick={handleResetClick}>
        全リセット
      </button>
      <button
        className={`searchButton ${isSearchAllowed ? '' : 'is-disabled'}`}
        type='button'
        onClick={handleSearchClick}
      >
        検索
      </button>
    </div>
  );
};

export default SearchButton;
