// ポケモン検索関数
import type { SearchConditions } from '../../contexts/SearchConditions';
import type {
  LsPokemon,
  PokedexData,
  PokedexNumber,
} from '../types/typesUtility';
import {
  cleanNumber,
  groupPokedexIdsByRegion,
  halfToFull,
  hiraToKana,
  isOKSearchString,
} from './utilityFunction';

/**
 * 検索ボックス関連
 * ・数値・ひらがな・カタカナ以外を弾く
 * ・ひらがな→カタカナ変換して検索する⇒文字数分繰り返す
 */

/**
 * オスメス差分検索
 * ・不問（デフォルト）、差分あり、差分なしの３パターン
 * ・ラジオボタンで確定単一選択
 * ・pokemonAllDataのisGenが1⇒差分あり
 */

/**
 * タイプ検索関連
 * ・datainfoからタイプ取得
 * ・AND検索は最大２タイプ
 * ・AND検索の１タイプのみはソロタイプとみなす
 * ・OR検索はいくつでもOK
 * ・選択対象はグレー化＋チェックアイコンを上に表示
 * ・リセットボタンでタイプの選択解除
 */

/**
 * 地方検索
 * ・OR検索のみ
 * ・pokedexDataから情報展開
 * ・選択対象はグレー化＋チェックアイコンを上に表示
 * ・リセットボタンで地方の選択解除
 */

/**
 * バージョン検索
 * ・OR検索のみ
 * ・pokedexDataから情報展開
 * ・選択対象はグレー化＋チェックアイコンを上に表示
 * ・リセットボタンでバージョンの選択解除
 */

/**
 * ポケモンフィルタリング処理
 * @param allData 全ポケモンデータ
 * @param pokedexData 図鑑情報
 * @param conditions 検索条件
 * @returns 絞り込まれた LsPokemon[] 配列
 */

export const searchPokemon = (
  allData: LsPokemon[],
  pokedexData: PokedexData[],
  condition: SearchConditions,
): LsPokemon[] => {
  // 全ポケモンデータから条件に合致するものだけをreturn

  // 検索条件に地方がある
  // 地方idから図鑑id（pokedexData.id）の配列を取得する
  let targetRegionPokedexIds: number[] = [];
  if (condition.regions.length > 0) {
    // 地域に一致するバージョンid取得
    const pokedexIdsByRegion = groupPokedexIdsByRegion(pokedexData);

    // condition.regionsのregionId に対して pokedexIdsByRegion[regionId] を参照して平坦化（flat）
    targetRegionPokedexIds = condition.regions.flatMap(
      (regionId) => pokedexIdsByRegion[regionId] ?? [],
    );
  }

  // 検索条件に初出バージョンがある
  // ⇒pokedexDataの処理は共通なので最初にやる
  let targetGenerationVersionId: number[] = [];
  if (condition.generations.length > 0) {
    // 図鑑情報から、条件世代に合致するバージョンのIDを取得

    // 1. pokedexDataの１層目の配列をvGroupオブジェクトで平坦化
    const flattenedData = pokedexData.flatMap((data) => data.vGroup);

    // 2. 平坦化した配列から「version>generationが検索条件配列の中身を含んだ」データを取得して新規配列作成
    const filteredVersions = flattenedData.filter((vGroup) =>
      vGroup.version.some((version) =>
        condition.generations.includes(version.generation),
      ),
    );

    // 3. 抽出結果のオブジェクト配列から、idデータのみ抽出して数値配列化
    targetGenerationVersionId = filteredVersions.map((version) => version.id);
  }

  // --- ここから全ポケモンデータの配列を１匹ずつ周回処理 --- //

  const result: LsPokemon[] = allData.filter((pokemon) => {
    // 以下、全条件をtrueで突破したポケモンだけ残る
    // falseが出た時点で脱落
    //

    // --------------------------------------------------
    // 1. キーワード
    // --------------------------------------------------
    // キーワード欄は記入ある？
    //  入力値を変数に格納
    const rawKeyword: string = condition.keyword.trim();

    //  空欄⇒何もせず次へ
    //  中身有⇒詳細
    if (rawKeyword !== '') {
      // 無いはずないけど、周回データにname情報があるかチェック
      //  →なければこの周回を終わる（条件に一致するデータが無い）
      if (!pokemon.name) return false;

      // 入力値にNGが無いか最終チェック
      if (!isOKSearchString(rawKeyword)) {
        // NGがあったら脱落
        return false;
      }

      // 本格的なチェックはっじまるよー

      // nameとform共通の全角化処理
      //  カナ化＋全角化
      const normalizedKeyword = hiraToKana(halfToFull(rawKeyword)); // 入力値

      if (condition.keywordMatchType === 'name') {
        // --- 名前検索 ---

        // カナ化＋全角化
        const normalizedName = hiraToKana(halfToFull(pokemon.name)); // 名前

        // 入力値はポケモン名に対して前方一致してる？
        // 不一致ならfalseを返して脱落
        // 一致なら何もしないで次項目へ
        if (!normalizedName.startsWith(normalizedKeyword)) return false;
      } else if (condition.keywordMatchType === 'dexNo') {
        // --- 番号検索---

        // 番号にテンキーの余計な文字が含まれていたら削除
        const convertKeyword = cleanNumber(rawKeyword);
        // 周回ポケモンの全国図鑑番号と変換前の入力値の番号を比較
        // 不一致ならfalseを返して脱落
        // 一致なら何もしないで次項目へ
        if (pokemon.pokedex !== (Number(convertKeyword) as PokedexNumber))
          return false;
      } else {
        // --- フォーム名検索 ---

        // まずフォーム名ある？
        if (pokemon.difNm === '' || pokemon.difNm === null) {
          return false; // ない。脱落
        } else {
          // フォーム名がある！チェック続行

          // カナ化＋全角化
          const normalizedForm = hiraToKana(halfToFull(pokemon.difNm)); // フォーム名

          // 入力値はフォーム名に対して前方一致してる？
          // 不一致ならfalseを返して脱落
          // 一致なら何もしないで次項目へ
          if (!normalizedForm.startsWith(normalizedKeyword)) return false;
        }
      }
    }

    // --------------------------------------------------
    // 2. 性別差分
    // --------------------------------------------------
    // 差分の指定はある？
    // all⇒何もせず次へ
    // それ以外⇒絞り込み
    //    各項目、不一致ならfalseを返して脱落
    //    一致なら何もしないで次項目へ
    if (condition.genderData === 'hasDiff' && pokemon.isGen !== 1) {
      // 条件：差分有＋ポケモン：差分無
      return false;
    } else if (condition.genderData === 'noDiff' && pokemon.isGen !== 0) {
      // 条件：差分無＋ポケモン：差分有
      return false;
    } else if (condition.genderData === 'maleOnly' && pokemon.gRate !== 0) {
      // 条件：オスのみ＋ポケモン：オス以外もいる
      return false;
    } else if (condition.genderData === 'femaleOnly' && pokemon.gRate !== 8) {
      // 条件：メスのみ＋ポケモン：メス以外もいる
      return false;
    } else if (condition.genderData === 'unknown' && pokemon.gRate !== -1) {
      // 条件：性別不明＋ポケモン：性別がある
      return false;
    }

    // --------------------------------------------------
    // 3. タイプ
    // --------------------------------------------------
    // タイプ指定はある？
    // 無し⇒次へ
    if (condition.types.length > 0) {
      // ある⇒OR検索？AND（複合）検索？
      if (condition.typeMatchType === 'OR') {
        // --- OR検索 ---

        // 検索条件のタイプ配列の内1つでもポケモンのタイプと合致してたらtrue
        const isMatch: boolean = condition.types.some((type) =>
          pokemon.type.includes(type),
        );
        // isMatchがfalse ⇒ 条件を不一致。脱落。
        // isMatchがtrue ⇒ 条件一致。次項目へ。
        if (!isMatch) return;
      } else {
        // --- 複合タイプ ---

        //  1.検索条件とポケモンのタイプをそれぞれ昇順にソート
        //    検索条件
        const sortedConditionTypes: number[] = condition.types.sort(
          (typeA, typeB) => typeA - typeB,
        );

        //    ポケモンタイプ
        const sortedPokemonTypes: number[] = pokemon.type.sort(
          (typeA, typeB) => typeA - typeB,
        );

        //  2.検索タイプがポケモンタイプと一致してたらtrue
        //    検索条件が１つならポケモン側が１つでも含んでいたらtrue
        const isMatch: boolean = sortedConditionTypes.every((conditionType) =>
          sortedPokemonTypes.includes(conditionType),
        );

        // isMatchがfalse ⇒ 条件を不一致。脱落。
        // isMatchがtrue ⇒ 条件一致。次項目へ。
        if (!isMatch) return;
      }
    }

    // --------------------------------------------------
    // 4. 地方
    // --------------------------------------------------
    // 地方指定はある？
    // 無し⇒次へ
    // ある⇒絞り込み
    if (condition.regions.length > 0) {
      // 検索条件の地方配列の内1つでもポケモンの地方と合致してたらtrue
      // 地方配列は最初にtargetRegionPokedexIdsで取得済み

      const isMatch: boolean = targetRegionPokedexIds.some((pokedexId) =>
        pokemon.region.includes(pokedexId),
      );

      // isMatchがfalse ⇒ 条件を不一致。脱落。
      // isMatchがtrue ⇒ 条件一致。次項目へ。
      if (!isMatch) return;
    }
    // --------------------------------------------------
    // 5. バージョン
    // --------------------------------------------------
    // バージョン指定はある？
    // 無し⇒次へ
    // ある⇒絞り込み
    if (condition.versions.length > 0) {
      // 検索条件のバージョン配列の内1つでもポケモンのバージョンと合致してたらtrue
      const isMatch: boolean = condition.versions.some((version) =>
        pokemon.ve.includes(version),
      );

      // isMatchがfalse ⇒ 条件を不一致。脱落。
      // isMatchがtrue ⇒ 条件一致。次項目へ。
      if (!isMatch) return;
    }
    // --------------------------------------------------
    // 6. 初出世代
    // --------------------------------------------------
    // 世代指定はある？
    // 無し⇒終わり
    // ある⇒絞り込み
    if (condition.generations.length > 0) {
      // 検索条件のバージョン配列（targetGenerationVersionId）の内
      // 1つでもポケモンのバージョンと合致してたらtrue

      // 不一致ならfalseを返して脱落
      // 一致なら何もしないで次項目へ
      if (!targetGenerationVersionId.includes(pokemon.ge)) return false;
    }
    // --------------------------------------------------
    // final
    // --------------------------------------------------
    // 全部OK！検索対象確定！
    return true;
  });

  // 該当の有無を問わず結果を呼び出し元に返す
  // 中身の有無による分岐処理は呼び出し元側で行う
  return result;
};
