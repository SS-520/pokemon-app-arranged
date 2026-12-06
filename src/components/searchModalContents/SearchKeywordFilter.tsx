// キーワード検索

import React, { useRef, type Dispatch, type SetStateAction } from 'react';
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
import {
  initialKeywordUIState,
  type KeywordUIState,
} from '../../contexts/KeywordUIState';

// propsの型
interface SearchKeywordFilterProps {
  keywordUIState: KeywordUIState;
  setKeywordUIState: Dispatch<SetStateAction<KeywordUIState>>;
  keyword: SearchConditions['keyword'];
  matchType: SearchConditions['keywordMatchType'];
  onKeywordChange: (newKeyword: SearchConditions['keyword']) => void;
  onMatchTypeChange: (
    newMatchType: SearchConditions['keywordMatchType'],
  ) => void;
}

// 本体
const SearchKeywordFilter = ({
  keywordUIState,
  setKeywordUIState,
  keyword,
  matchType,
  onKeywordChange,
  onMatchTypeChange,
}: SearchKeywordFilterProps): React.ReactNode => {
  //
  // 検索ワード例設定
  const placeholderMap: {
    name: string;
    dexNo: string;
    form: string;
  } = {
    name: 'フシギダネ ふしぎだね（ひら・カタ対応）',
    dexNo: '1',
    form: 'アローラ キョダイマックス メガ（ひら・カタ対応）',
  };

  // inputのタイプは番号とそれ以外で決まる
  //  モード切り替え時の再レンダリング時に反映される
  const inputPattern = matchType === 'dexNo' ? '[0-9]*' : undefined;
  const inputMode = matchType === 'dexNo' ? 'numeric' : 'text';

  /**
   * キーワード初期化処理
   */
  const initializeKeyword = (type: 'mode' | 'value'): void => {
    setKeywordUIState(initialKeywordUIState);
    // 検索モードの切り替え時はキーワードの初期化も行う
    if (type === 'mode') {
      onKeywordChange(initialSearchConditions.keyword); // 検索モードを変えたので初期化
    }
  };

  /**
   * キーワード検索のモード変更
   */
  const changeKeywordMode = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.id === 'searchName') {
      onMatchTypeChange('name'); // 検索タイプをNameに変更してSearchButtonに渡す情報と連動
      initializeKeyword('mode'); // キーワード・注意を初期化
      //
    } else if (event.target.id === 'searchDexNo') {
      onMatchTypeChange('dexNo'); // 検索タイプをdexNoに変更してSearchButtonに渡す情報と連動
      initializeKeyword('mode'); // キーワード・注意を初期化
      //
    } else if (event.target.id === 'searchFormName') {
      onMatchTypeChange('form'); // 検索タイプをFormに変更してSearchButtonに渡す情報と連動
      initializeKeyword('mode'); // キーワード・注意を初期化
      //
    }
  };

  /**
   * 文字列チェック
   */
  const checkValidity = (val: string): void => {
    // 検索でOKな文字列かチェック（全削除＝空もOK）
    if (val === '') {
      // 空⇒NG処理のみ初期化して終了
      initializeKeyword('value');
      return;
    } else if (isOKSearchString(val)) {
      // 中身がある＋第一関門OK!

      // 図鑑番号なら数字以外NGのチェック
      if (matchType === 'dexNo') {
        // テンキーの＋－を除去
        const convertInputValue: string = cleanNumber(val);

        // 半角変換結果は「数字」かな？
        if (isNaN(Number(FullToHalf(convertInputValue)))) {
          // 数字じゃない！→NG処理して終了
          setKeywordUIState((prev) => ({
            ...prev,
            isNGKeyword: true,
            isKeywordAllowed: false,
            alertText: '図鑑番号は数字で入力してください',
          }));
          return;
        }
      }

      // 全部OKな文字列は検索条件に格納

      // onKeywordChange(val);
    } else {
      // NG処理して終了
      setKeywordUIState((prev) => ({
        ...prev,
        isNGKeyword: true,
        isKeywordAllowed: false,
        alertText: `検索可能な文字列はひらがな/カタカナ/英数字/記号（${allowedSymbols.join(', ')}）です`,
      }));
      return;
    }

    // ここまでNG無し（setIsNGKeyword:false）
    // NG処理の初期化
    initializeKeyword('value');
  };

  /**
   * 入力モード処理
   */

  // 同期的に変換状況のフラグの管理をするref設定
  //  false:変換状態じゃない true:変換中
  const isComposingRef = useRef<boolean>(false);

  // フラグを「変換中」に変更する関数
  const handleCompositionStart = () => {
    isComposingRef.current = true;
  };

  // フラグの「変換中」を終了＋文字列バリエーション処理
  const handleCompositionEnd = (
    event: React.CompositionEvent<HTMLInputElement>,
  ): void => {
    // 「変換中」解除
    isComposingRef.current = false;
    // 確定した文字列の中身をチェック
    //  発火したinputのvalueが引数
    //  ※valueが空でもcheckValidity内で初期化処理が行われるだけ
    checkValidity(event.currentTarget.value);
  };

  /**
   * 検索文字列入力時の処理
   */
  const handleKeywordChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    const inputValue: string = event.target.value; // inputの値

    // 入力値はOKでもNG有でも一旦画面に表示する
    // ⇒変数keywordの中身変更
    onKeywordChange(inputValue);

    // 変換中でない(false)⇒文字列チェック
    // ※valueが空⇒checkValidity内で初期化処理
    if (!isComposingRef.current) {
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
        <fieldset className='keywordModeGroup'>
          <legend className='visually-hidden'>検索対象モード</legend>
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
        </fieldset>
        <label className='visually-hidden' htmlFor='searchKeyword'>
          名前または図鑑番号のキーワード入力
        </label>
        <input
          id='searchKeyword'
          className='searchKeyword'
          type='text'
          placeholder={`例：${placeholderMap[matchType]}`} // matchTypeの値に合わせて内容を自動選択
          value={keyword}
          pattern={inputPattern}
          inputMode={inputMode}
          onChange={handleKeywordChange} // スマホ・直接入力・コピペ・削除
          onCompositionStart={handleCompositionStart} // 日本語変換開始時
          onCompositionEnd={handleCompositionEnd} // 日本語変換終了時
        />

        {keywordUIState.isNGKeyword ? (
          <p className='keywordAlert'>{keywordUIState.alertText}</p>
        ) : null}
      </div>
    </section>
  );
};

export default SearchKeywordFilter;
