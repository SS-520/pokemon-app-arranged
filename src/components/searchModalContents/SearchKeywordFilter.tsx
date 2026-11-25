// キーワード検索

import React, { useState } from 'react';
import {
  initialSearchConditions,
  type SearchConditions,
} from '../../contexts/SearchConditions';
import {
  allowedSymbols,
  cleanNumber,
  FullToHalf,
  isOKSearchString,
} from '../../utilities/function/utilityFunction';

// propsの型
interface SearchKeywordFilterProps {
  keyword: SearchConditions['keyword'];
  matchType: SearchConditions['keywordMatchType'];
  onKeywordChange: (newKeyword: SearchConditions['keyword']) => void;
  onMatchTypeChange: (
    newMatchType: SearchConditions['keywordMatchType'],
  ) => void;
  onKeywordAllowed: (newAllowed: SearchConditions['isKeywordAllowed']) => void;
}

// 本体
const SearchKeywordFilter = ({
  keyword,
  matchType,
  onKeywordChange,
  onMatchTypeChange,
  onKeywordAllowed,
}: SearchKeywordFilterProps): React.ReactNode => {
  //
  // キーワード検索の状態管理
  const defaultPlaceholder = 'フシギダネ ふしぎだね（ひら・カタ対応）';
  const [keywordPlaceholder, setKeywordPlaceholder] =
    useState<string>(defaultPlaceholder);

  // inputのタイプは番号とそれ以外で決まる
  //  モード切り替え時の再レンダリング時に反映される
  const inputPattern = matchType === 'dexNo' ? '[0-9]*' : undefined;
  const inputMode = matchType === 'dexNo' ? 'numeric' : 'text';

  // NG記号の注意表示
  const [isNGKeyword, setIsNGKeyword] = useState<boolean>(false); // NGが出たらtrue
  const [alertText, setAlertText] = useState<string>('');

  /**
   * キーワード初期化処理
   */
  const initializeKeyword = (): void => {
    setIsNGKeyword(false); // 注意表示解除
    setAlertText(''); // 注意表示初期化
    onKeywordChange(initialSearchConditions.keyword); // 検索モードを変えたので初期化
    onKeywordAllowed(true); // キーワードが空＝NGワードが無いので検索OK
  };

  /**
   * キーワード検索のモード変更
   */
  const changeKeywordMode = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.id === 'searchName') {
      setKeywordPlaceholder('フシギダネ ふしぎだね（ひら・カタ対応）');
      onMatchTypeChange('name'); // 検索タイプをNameに変更してSearchButtonに渡す情報と連動
      initializeKeyword(); // キーワード・注意を初期化
      //
    } else if (event.target.id === 'searchDexNo') {
      setKeywordPlaceholder('1');
      onMatchTypeChange('dexNo'); // 検索タイプをdexNoに変更してSearchButtonに渡す情報と連動
      initializeKeyword(); // キーワード・注意を初期化
      //
    } else if (event.target.id === 'searchFormName') {
      setKeywordPlaceholder('アローラ キョダイマックス メガ（ひら・カタ対応）');
      onMatchTypeChange('form'); // 検索タイプをFormに変更してSearchButtonに渡す情報と連動
      initializeKeyword(); // キーワード・注意を初期化
      //
    }
  };

  /**
   * 文字列チェック
   */
  const checkValidity = (val: string) => {
    // 検索でOKな文字列かチェック（全削除＝空もOK）
    if (val === '' || isOKSearchString(val)) {
      // 第一関門OK!

      // 図鑑番号なら数字以外NGのチェック
      if (matchType === 'dexNo') {
        // テンキーの＋－を除去
        const convertInputValue: string = cleanNumber(val);

        // 半角変換結果は「数字」かな？
        if (isNaN(Number(FullToHalf(convertInputValue)))) {
          // 数字じゃない！→NG
          setAlertText('図鑑番号は数字で入力してください');
          setIsNGKeyword(true);
          return onKeywordAllowed(false); //検索NGモード
        }
      }

      // 全部OKな文字列は検索条件に格納

      // onKeywordChange(val);
    } else {
      // NG
      setAlertText(
        `検索可能な文字列はひらがな/カタカナ/英数字/記号（${allowedSymbols.join(', ')}）です`,
      );
      setIsNGKeyword(true);
      return onKeywordAllowed(false); //検索NGモード
    }

    // ここまでNG無し（setIsNGKeyword:false）
    setIsNGKeyword(false); // 注意表示解除
    setAlertText(''); // 注意表示初期化
    return onKeywordAllowed(true); // 検索OKモード
  };

  /**
   * 検索文字列入力時の処理
   */
  const handleKeywordChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    const inputValue: string = event.target.value; // inputの値
    // 文字列が変換中かチェック
    const isComposing: boolean = (event.nativeEvent as InputEvent).isComposing; // 変換中？（変換中true）

    // 入力値はOKでもNG有でも一旦画面に表示する
    // ⇒変数keywordの中身変更
    onKeywordChange(inputValue);

    // 変換中じゃない（確定後）＋空欄じゃない⇒文字列チェック
    if (inputValue !== '' && !isComposing) {
      checkValidity(inputValue);
    }
  };

  // 描画内容
  return (
    <section
      className='areaAppBase searchKeywordArea'
      id='searchKeywordArea'
      role='group'
      aria-labelledby='searchKeywordTitle'
    >
      <h3 className='areaAppTitle keywordTitle' id='searchKeywordTitle'>
        名前／図鑑番号
      </h3>
      <div className='areaAppContents keywordContents'>
        <div role='radiogroup' aria-label='検索対象モード'>
          <label className='method'>
            <input
              type='radio'
              name='keywordSearchMode'
              id='searchName'
              checked={matchType === 'name'} // 親のmatchTypeが'Name'なら選択状態
              onChange={changeKeywordMode}
            />
            名前
          </label>
          <label className='method'>
            <input
              type='radio'
              name='keywordSearchMode'
              id='searchDexNo'
              checked={matchType === 'dexNo'} // 親のmatchTypeが'dexNo'なら選択状態
              onChange={changeKeywordMode}
            />
            全国図鑑番号
          </label>
          <label className='method'>
            <input
              type='radio'
              name='keywordSearchMode'
              id='searchFormName'
              checked={matchType === 'form'} // 親のmatchTypeが'Form'なら選択状態
              onChange={changeKeywordMode}
            />
            フォルム名
          </label>
        </div>
        <input
          id='searchKeyword'
          className='searchKeyword'
          type='text'
          aria-label='名前または図鑑番号のキーワード入力'
          placeholder={`例：${keywordPlaceholder}`}
          value={keyword}
          pattern={inputPattern}
          inputMode={inputMode}
          onChange={handleKeywordChange}
        />
        {isNGKeyword ? <p className='keywordAlert'>{alertText}</p> : null}
      </div>
    </section>
  );
};

export default SearchKeywordFilter;
