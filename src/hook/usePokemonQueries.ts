// App.tsxで使用するデータ取得とEffect

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import type {
  AbilityData,
  LsPokemon,
  PokedexData,
} from '../utilities/types/typesUtility';
import { loadPokemonProcess } from '../utilities/function/loadPokemonFunction';
import { loadPokedexProcess } from '../utilities/function/loadPokedexFunction';
import { loadAbilityProcess } from '../utilities/function/loadAbilityFunction';

export const usePokemonQueries = (): {
  pokemonAllData: LsPokemon[];
  pokedexData: PokedexData[];
  abilityData: AbilityData[];
  isBgLoading: boolean;
  isLoading: boolean;
} => {
  /** ローディング判定 **/
  // バックグラウンドでデータ取得中かの判定
  const [isBgLoading, setIsBgLoading] = useState<boolean>(false);

  //
  //
  ///* fetchでポケモンデータを取得 *///
  // 画面に表示するポケモンデータ
  const queryClient = useQueryClient();

  //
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

  //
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

  //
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

  // 取得結果・状態を返す
  return {
    pokemonAllData,
    pokedexData,
    abilityData,
    isBgLoading,
    isLoading: isMainLoading || isPokedexLoading || isAbilityLoading, // 全てtrueでisLoadingがtrue
  };
};
