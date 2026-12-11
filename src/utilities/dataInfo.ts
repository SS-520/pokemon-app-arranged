// 各種アイテムデータまとめ
// 頻繁に変わるものじゃないのでAPIの情報を事前にまとめておく

import type {
  TypeDetails,
  BallDetails,
  EggDetails,
} from './types/typesUtility';

// ポケモンAPIのURL
export const apiURL: string = 'https://pokeapi.co/api/v2/';

// 土台になるポケモンAPIのURLを指定
export const initialURL: string = `${apiURL}pokemon?limit=100000&offset=0`;

// 図鑑・バージョン情報のURL
export const pokedexURL: string = `${apiURL}version?offset=0&limit=500`;

// 特性情報のURL
export const abilityURL: string = `${apiURL}ability?offset=0&limit=500`;

// 画像URLの共通部分
export const commonImgURL: string = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/`;

// タイプ画像の共通部分
const commonTypeImgURL: string =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/types/generation-ix/scarlet-violet/';

// ボール
export const balls: BallDetails[] = [
  {
    number: 0,
    name: ``,
    imgURL: ``,
  },
  {
    number: 1,
    name: `マスターボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/master-ball.png`,
  },
  {
    number: 2,
    name: `ハイパーボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/ultra-ball.png`,
  },
  {
    number: 3,
    name: `スーパーボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/great-ball.png`,
  },
  {
    number: 4,
    name: `モンスターボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png`,
  },
  {
    number: 5,
    name: `サファリボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/safari-ball.png`,
  },
  {
    number: 6,
    name: `ネットボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/net-ball.png`,
  },
  {
    number: 7,
    name: `ダイブボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/dive-ball.png`,
  },
  {
    number: 8,
    name: `ネストボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/nest-ball.png`,
  },
  {
    number: 9,
    name: `リピートボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/repeat-ball.png`,
  },
  {
    number: 10,
    name: `タイマーボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/timer-ball.png`,
  },
  {
    number: 11,
    name: `ゴージャスボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/luxury-ball.png`,
  },
  {
    number: 12,
    name: `プレミアボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/premier-ball.png`,
  },
  {
    number: 13,
    name: `ダークボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/dusk-ball.png`,
  },
  {
    number: 14,
    name: `ヒールボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/heal-ball.png`,
  },
  {
    number: 15,
    name: `クイックボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/quick-ball.png`,
  },
  {
    number: 16,
    name: `プレシャスボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/cherish-ball.png`,
  },
  {
    number: 449,
    name: `ルアーボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/lure-ball.png`,
  },
  {
    number: 450,
    name: `レベルボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/level-ball.png`,
  },
  {
    number: 451,
    name: `ムーンボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/moon-ball.png`,
  },
  {
    number: 452,
    name: `ヘビーボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/heavy-ball.png`,
  },
  {
    number: 453,
    name: `スピードボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/fast-ball.png`,
  },
  {
    number: 454,
    name: `フレンドボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/friend-ball.png`,
  },
  {
    number: 455,
    name: `ラブラブボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/love-ball.png`,
  },
  {
    number: 617,
    name: `ドリームボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/dream-ball.png`,
  },
  {
    number: 887,
    name: `ウルトラボール`,
    imgURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/beast-ball.png`,
  },
];

// タイプ
export const types: TypeDetails[] = [
  {
    number: 1,
    name: `ノーマル`,
    imgURL: `${commonTypeImgURL}1.png`,
  },
  {
    number: 2,
    name: `かくとう`,
    imgURL: `${commonTypeImgURL}2.png`,
  },
  {
    number: 3,
    name: `ひこう`,
    imgURL: `${commonTypeImgURL}3.png`,
  },
  {
    number: 4,
    name: `どく`,
    imgURL: `${commonTypeImgURL}4.png`,
  },
  {
    number: 5,
    name: `じめん`,
    imgURL: `${commonTypeImgURL}5.png`,
  },
  {
    number: 6,
    name: `いわ`,
    imgURL: `${commonTypeImgURL}6.png`,
  },
  {
    number: 7,
    name: `むし`,
    imgURL: `${commonTypeImgURL}7.png`,
  },
  {
    number: 8,
    name: `ゴースト`,
    imgURL: `${commonTypeImgURL}8.png`,
  },
  {
    number: 9,
    name: `はがね`,
    imgURL: `${commonTypeImgURL}9.png`,
  },
  {
    number: 10,
    name: `ほのお`,
    imgURL: `${commonTypeImgURL}10.png`,
  },
  {
    number: 11,
    name: `みず`,
    imgURL: `${commonTypeImgURL}11.png`,
  },
  {
    number: 12,
    name: `くさ`,
    imgURL: `${commonTypeImgURL}12.png`,
  },
  {
    number: 13,
    name: `でんき`,
    imgURL: `${commonTypeImgURL}13.png`,
  },
  {
    number: 14,
    name: `エスパー`,
    imgURL: `${commonTypeImgURL}14.png`,
  },
  {
    number: 15,
    name: `こおり`,
    imgURL: `${commonTypeImgURL}15.png`,
  },
  {
    number: 16,
    name: `ドラゴン`,
    imgURL: `${commonTypeImgURL}16.png`,
  },
  {
    number: 17,
    name: `あく`,
    imgURL: `${commonTypeImgURL}17.png`,
  },
  {
    number: 18,
    name: `フェアリー`,
    imgURL: `${commonTypeImgURL}18.png`,
  },
];

// 卵グループ
export const eggs: EggDetails[] = [
  { number: 1, name: 'かいじゅう' },
  { number: 10, name: 'こうぶつ' },
  { number: 7, name: 'しょくぶつ' },
  { number: 2, name: 'すいちゅう１' },
  { number: 12, name: 'すいちゅう２' },
  { number: 9, name: 'すいちゅう３' },
  { number: 14, name: 'ドラゴン' },
  { number: 4, name: 'ひこう' },
  { number: 8, name: 'ひとがた' },
  { number: 11, name: 'ふていけい' },
  { number: 3, name: 'むし' },
  { number: 6, name: 'ようせい' },
  { number: 5, name: 'りくじょう' },
  { number: 13, name: 'メタモン' },
  { number: 15, name: 'みはっけん' },
];
