import React, {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Pagination, Stack } from '@mui/material'; //ページング

// 呼び出し関数・型
import type {
  LsPokemon,
  MainModalHandle,
} from '../utilities/types/typesUtility';
import { showDetail } from '../utilities/function/renderFunction';
import { usePokemonData } from '../contexts/PokemonDataContext';

// CSS呼び出し
import {} from '../scss/Contents.scss';

// 呼び出しコンポーネント
import Card from './Card';
import Loading from './Loading';
// 必要な時に初めて読み込む遅延import対象
//  ⇒必要になるまで呼ばないので初期ロードが軽くなる
const MainModal = lazy(() => import('./MainModal'));

// props定義
interface ContentsProps {
  displayNum: number;
  displayType: boolean;
}
function Contents({ displayNum, displayType }: ContentsProps) {
  /* 各種設定宣言 */

  // contextでpokemonAllDataを取得
  const { displayPokemonData } = usePokemonData();

  // URLから取得する情報
  //  ページ番号
  const getPageFromUrl = (): number => {
    // URLパラメータを取得
    const params = new URLSearchParams(window.location.search);
    // 負の数や小数点が入ってきたら修正
    const paramPage = parseInt(params.get('page') ?? '1', 10);
    // 確実に1か渡ってきた数値を返す
    return isNaN(paramPage) || paramPage < 1 ? 1 : paramPage;
  };

  // ページ番号設定
  // URLパラメータのpage値があるならそれを設置
  // 最初の一回だけ実行⇒アロー関数でラップ
  const [page, setPage] = useState<number>(() => getPageFromUrl());

  // 総ページ数（派生ステートとして計算）
  const totalPages = Math.ceil((displayPokemonData.length || 0) / displayNum);

  // モーダル開閉ハンドラ
  const modalRef = useRef<MainModalHandle | null>(null);

  // モーダルに渡すポケモンの基本情報
  const [selectPokemon, setSelectPokemon] = useState<LsPokemon | null>(null);

  /**
   * ページ変更時のハンドラ
   * @param {React.ChangeEvent<unknown>} event
   * @param {number} value 新しいページ番号
   */
  const handleChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    console.log('start');
    //ページ番号をセット
    setPage(value);

    // 表示URLにページ番号のパラメータ付与
    const url = new URL(window.location.href);
    url.searchParams.set('page', value.toString());
    window.history.pushState({}, '', url);
  };

  //
  /* カード表示部分の中間処理 */
  // 描画処理の最適化のためメモ化する
  const pokemonListContent = useMemo(() => {
    // 表示開始の配列index（配列は0から開始なので-1する）
    const startNum: number = displayNum * (page - 1);
    // 表示終了のindex（配列は0から開始なので-1する）
    const endNum: number = displayNum * page;

    // ページ移動の時は開始番号を変更
    const currentDisplayData = (displayPokemonData || []).slice(
      startNum,
      endNum,
    );
    return currentDisplayData.map((pokemon: LsPokemon) => (
      <button
        key={pokemon.id}
        className='pokemonCard'
        data-id={pokemon.id}
        onClick={() => showDetail(modalRef, pokemon, setSelectPokemon)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            showDetail(modalRef, pokemon, setSelectPokemon);
          }
        }}
        aria-label={`${pokemon.name}の詳細を表示`}
      >
        <Card pokemon={pokemon} />
      </button>
    ));
  }, [displayPokemonData, page, modalRef, displayNum]);

  /* ページ遷移時の処理 */
  // 前回の表示件数と表示ポケモン群の値を保持して、本当に変わった時だけページ番号を1にリセットする
  // 後でrefの中身を変えるので変数にアノテーションを明示しない
  // ⇒RefObjectを明示するとreadOnlyになりビルドエラーになる
  const prevDisplayNumRef = useRef(displayNum);
  const prevDataRef = useRef(displayPokemonData);

  // 表示件数が変更/表示ポケモン変更⇒必ず最初のページに戻す（2回目以降のマウント）
  // ※ブラウザが描画する前に実行したい（旧画面のチラつき防止）→useLayoutEffect使用
  useLayoutEffect(() => {
    const isNumChanged: boolean = prevDisplayNumRef.current !== displayNum;
    const isDataChanged: boolean = prevDataRef.current !== displayPokemonData;

    // 初回は両方とも一致しているのでここをスルー
    // ⇒2回目以降に表示件数か表示ポケモン群に変更があったらページを1に戻す
    if (isNumChanged || isDataChanged) {
      prevDisplayNumRef.current = displayNum; // 表示件数のデータ更新
      prevDataRef.current = displayPokemonData; // 表示ポケモン群のデータ更新

      // ページ番号を1にリセット
      setPage(1);
    }
  }, [displayNum, displayPokemonData]);

  // ページが変わった時だけ画面トップに戻す
  useEffect(() => {
    document.getElementById('root')?.scrollIntoView({
      behavior: 'instant',
      block: 'start',
    });
  }, [page, displayNum]);

  /* 描画内容 */
  return (
    <React.Fragment>
      <main
        className={`pokemonCardContainer ${displayType ? 'list' : 'grid'}`}
        id='pokemonCardContainer'
      >
        {pokemonListContent}
      </main>
      <div className='btn' id='paging'>
        <Stack className='pagination'>
          {/* count: 総ページ数
              boundaryCount: 最初と最後に表示する数
              siblingCount: 現在のページの左右に表示する数
            */}
          <Pagination
            count={totalPages}
            page={page}
            onChange={handleChange}
            color='primary'
            size='medium'
            boundaryCount={1}
            siblingCount={1}
            showFirstButton
            showLastButton
            className='paginationNav'
          />
        </Stack>
      </div>

      {/* selectPokemonがnot nullならモーダル呼ぶ*/}
      {selectPokemon && (
        <Suspense fallback={<Loading />}>
          <MainModal
            ref={modalRef}
            pokemon={selectPokemon}
            onClose={() => setSelectPokemon(null)}
            onSelectPokemon={setSelectPokemon} // Modalの中でポケモンを選択した際にselectPokemonを更新(setSelectPokemon)するための関数を渡す
            key={selectPokemon.id}
          />
        </Suspense>
      )}
    </React.Fragment>
  );
}

export default Contents;
