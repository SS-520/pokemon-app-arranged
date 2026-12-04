// 基本設定と拡張機能
import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

// 外部の関数・型定義ファイル
import type {
  AbilityData,
  LsPokemon,
  PokedexData,
  ViewSettings,
} from './utilities/types/typesUtility';
import { loadPokemonProcess } from './utilities/function/loadPokemonFunction';
import { loadPokedexProcess } from './utilities/function/loadPokedexFunction';
import { loadAbilityProcess } from './utilities/function/loadAbilityFunction';

import './scss/App.scss'; // viteがコンパイル時にcssに自動で処理するので、importはscssでOK

// 読み込むコンポーネント
import NavigationBar from './components/NavigationBar';
import Loading from './components/Loading';
import Contents from './components/Contents';
import Confirm from './components/Confirm';
import AppProgressBar from './components/parts/AppProgressBar';
import { PokemonDataProvider } from './contexts/PokemonDataContext';

// コンポーネントメイン記述
function App() {
  /** ローディング判定 **/

  // バックグラウンドでデータ取得中かの判定
  const [isBgLoading, setIsBgLoading] = useState<boolean>(false);

  // 検索結果のポケモンデータ定義
  //  null⇒検索前＝全件表示
  const [searchResults, setSearchResults] = useState<LsPokemon[] | null>(null);

  /** 画面表示 **/

  // URLから取得する情報（表示件数）
  const getDisplayNumFromUrl = (): number => {
    // URLパラメータを取得
    const params = new URLSearchParams(window.location.search);
    // 負の数や小数点が入ってきたら修正
    const displayNum = parseInt(params.get('Num') ?? '30', 10); // 10は10進数として処理⇒小数点なども整数に直す
    // 確実に1か渡ってきた数値を返す
    return isNaN(displayNum) || displayNum < 1 ? 1 : displayNum;
  };

  // URLから取得する情報（表示形式）
  const getDisplayTypeFromUrl = (): boolean => {
    // URLパラメータを取得
    const params = new URLSearchParams(window.location.search);
    // 負の数や小数点が入ってきたら修正
    const displayType: number = parseInt(params.get('Type') ?? '0', 10); // 10は10進数として処理⇒小数点なども整数に直す
    // false: grid, true: list
    // 'true'で渡ってきたとき以外は全てfalse扱いになる
    return Boolean(displayType);
  };

  // 表示設定をまとめたオブジェクト
  // 最初の一回だけ実行⇒アロー関数でラップ
  const [viewSettings, setViewSettings] = useState<ViewSettings>(() => ({
    displayNum: getDisplayNumFromUrl(), //初期値30
    displayType: getDisplayTypeFromUrl(), // false（初期値）: grid, true: list
  }));
  // setViewSettingの更新専用関数
  const updateViewSettings = (newVal: Partial<ViewSettings>): void => {
    setViewSettings((prev) => ({ ...prev, ...newVal }));
  };

  // 初回免責事項
  // useState の初期値の中で localStorage を見ることで、レンダリング中の副作用を回避
  const [isConfirm, setIsConfirm] = useState<boolean>(
    () => localStorage.getItem('confirm') === 'true',
  );

  //
  //
  ///* fetchでポケモンデータを取得 *///
  // 画面に表示するポケモンデータ
  const queryClient = useQueryClient();

  /* ポケモンデータ編 */
  // useQueryの結果を分割代入で受け取る
  const {
    // returnされたデータ（名前をuseStateの時と同じにすることで利用のリライトを防止）
    // []で初期値を設定することで、undefinedを回避
    data: pokemonAllData = [],
    // loadPokemonProcessを実行中か判定するフラグ
    // 実行中はtrue、終了後はfalse
    isLoading: isMainLoading, // 既存名と名前を分けて衝突を避ける
    isError: isMainError, // loadPokemonProcess内でthwrowがあったらtrueになるフラグ
    error: mainError, // loadPokemonProcess内でthwrowされたエラーの箱
  } = useQuery<LsPokemon[]>({
    queryKey: ['pokemon', 'all'], // unknown型配列
    queryFn: ({ signal }) =>
      loadPokemonProcess(queryClient, setIsBgLoading, signal), // promiseを返す関数を設定
    staleTime: Infinity,
  });

  // 一旦画面描画後にエラー処理
  useEffect(() => {
    if (isMainError) {
      console.error(mainError);
      alert('情報取得中にエラーが発生しました。\n再読み込みを試みます。');
      window.location.reload();
    }
  }, [isMainError, mainError]);

  /* Pokedex編 */
  const {
    // returnされたデータ（名前をuseStateの時と同じにすることで利用のリライトを防止）
    // []で初期値を設定することで、undefinedを回避
    data: pokedexData = [],
    // loadPokedexProcessを実行中か判定するフラグ
    // 実行中はtrue、終了後はfalse
    isLoading: isPokedexLoading, // 既存名と名前を分けて衝突を避ける
    isError: isPokedexError, // loadPokedexProcess内でthwrowがあったらtrueになるフラグ
    error: pokedexError, // loadPokedexProcess内でthwrowされたエラーの箱
    refetch: refetchPokedex, // 再取得用関数
  } = useQuery<PokedexData[]>({
    queryKey: ['pokedex', 'all'], // unknown型配列
    queryFn: ({ signal }) => loadPokedexProcess(signal), // promiseを返す関数を設定
    staleTime: Infinity,
  });

  // 一旦画面描画後にエラー処理
  useEffect(() => {
    if (isPokedexError) {
      console.error(pokedexError);
      refetchPokedex(); // エラー発生時に自動で再取得
    }
  }, [isPokedexError, pokedexError, refetchPokedex]);

  /* 特性編 */
  const {
    // returnされたデータ（名前をuseStateの時と同じにすることで利用のリライトを防止）
    // []で初期値を設定することで、undefinedを回避
    data: abilityData = [],
    // loadAbilityProcessを実行中か判定するフラグ
    // 実行中はtrue、終了後はfalse
    isLoading: isAbilityLoading, // 既存名と名前を分けて衝突を避ける
    isError: isAbilityError, // loadAbilityProcess内でthwrowがあったらtrueになるフラグ
    error: abilityError, // loadAbilityProcess内でthwrowされたエラーの箱
    refetch: refetchAbility, // 再取得用関数
  } = useQuery<AbilityData[]>({
    queryKey: ['ability', 'all'], // unknown型配列
    queryFn: ({ signal }) => loadAbilityProcess(signal), // promiseを返す関数を設定
    staleTime: Infinity,
  });

  // 一旦画面描画後にエラー処理
  useEffect(() => {
    if (isAbilityError) {
      console.error(abilityError);
      refetchAbility(); // エラー発生時に自動で再取得
    }
  }, [isAbilityError, abilityError, refetchAbility]);

  // 表示するポケモンデータ（検索結果があれば検索結果、なければ全件ポケモンデータ）
  const displayPokemonData =
    searchResults !== null ? searchResults : pokemonAllData;

  // 全ポケモンのID検索用Mapを1度だけ作成して使い回す
  // contextで使用
  // 処理が重いため明確にメモ化
  const pokemonMap = useMemo(() => {
    return new Map<number, LsPokemon>(
      (pokemonAllData || []).map((pokemon) => [pokemon.id, pokemon]),
    );
  }, [pokemonAllData]);

  // 描画内容
  //  内部呼び出しのコンポーネントにcontextを渡す
  //  ⇒contextのプロバイダーで包んで、contextを使用する
  return (
    <PokemonDataProvider
      value={{
        pokemonAllData,
        pokedexData,
        abilityData,
        pokemonMap,
        searchResults,
        setSearchResults,
        displayPokemonData,
      }}
    >
      <NavigationBar
        viewSettings={viewSettings}
        updateViewSettings={updateViewSettings}
        isBgLoading={isBgLoading}
      />
      <AppProgressBar isBgLoading={isBgLoading} />
      <div className='App'>
        {
          // 変数loadingの状態で画面の表示を変更⇒短いのでifを使用せず３項演算子で済ませる
          // 条件文 ? trueの処理 : falseの処理
          // すべてのロードが終わったら表示
          isMainLoading ||
          isPokedexLoading ||
          isAbilityLoading ||
          !isConfirm ? (
            <Loading />
          ) : (
            <Contents
              displayNum={viewSettings.displayNum}
              displayType={viewSettings.displayType}
            />
          )
        }
        {!isConfirm && <Confirm setIsConfirm={setIsConfirm} />}
      </div>
    </PokemonDataProvider>
  );
}

export default App;
