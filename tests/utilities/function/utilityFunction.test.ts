// vitest からテスト用の関数をインポートする
import { describe, test, expect, beforeEach, vi } from 'vitest';

// テストしたい関数をインポートする
import {
  storageAvailable,
  getLsData,
  getEndID,
  getJaData,
  getAllJaData,
  getNationalData,
  getPokedexNumber,
  getDisplayImg,
  createNullSpecies,
  mergeAndUniqueById,
  isOnlyAlphabet,
  getVersions,
  formatUniqueVersionList,
  convertVersionIdToJapan,
  groupVersionsByGeneration,
  formatUniqueRegionList,
  hiraToKana,
  halfToFull,
  FullToHalf,
  cleanNumber,
  isOKSearchString,
} from '@/utilities/function/utilityFunction';
import { commonImgURL } from '@/utilities/dataInfo';
import type {
  AbilityDetail,
  NameAndURL,
  PokemonDetail,
  PokemonSpeciesDetail,
} from '@/utilities/types/typesFetch';
import type { LsPokemon, PokedexData } from '@/utilities/types/typesUtility';

describe('utilityFunction の単体テスト', () => {
  // 関数ごとに更にdescribeを分割
  //
  // --- storageAvailable() ---
  describe('storageAvailable', () => {
    // このdescribeのテスト前にストレージを初期化し、テスト同士の状態汚染を防ぐ
    beforeEach(() => {
      window.localStorage.clear();
      // spyOnやsetItemのモックを元に戻す
      vi.restoreAllMocks();
    });

    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('localStorage が利用可能な場合、true を返しテスト用キーを残さない', () => {
        // Arrange（準備）
        const type: 'localStorage' = 'localStorage';

        // Act（実行）
        const result: boolean = storageAvailable(type);

        // Assert（検証）: expect(実際の結果).toBe(期待する結果)
        expect(result).toBe(true);
        expect(window.localStorage.getItem('__storage_test__')).toBeNull();
      });
    });

    // -- 境界値・クォータ例外のテスト --
    describe('境界値・クォータ例外の扱い', () => {
      // - case1 -
      test('容量オーバー（QuotaExceededError (name)） が発生し、ストレージに既存データがある場合は true を返す', () => {
        // Arrange（準備）
        // localstorageに値をセット（QuotaExceededError (name)用）
        window.localStorage.setItem('existingKey', 'existingValue');
        const quotaError = new DOMException(
          'Quota exceeded',
          'QuotaExceededError', // 容量オーバーのエラー
        );
        // setItemを監視＋storageAvailableコール時の動作をquotaErrorエラー出し（throw）にすり替える指示
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
          throw quotaError;
        });

        // Act（実行）
        // storageAvailableをコール
        const result: boolean = storageAvailable('localStorage');

        // Assert（検証）: expect(実際の結果).toBe(期待する結果)
        // 容量オーバーしてるだけ⇒storage自体は使える⇒関数としてはtrue
        expect(result).toBe(true);
      });

      // - case2 -
      test('QuotaExceededError が発生しても、ストレージが空 (length === 0) の場合は false を返す', () => {
        // Arrange（準備）
        // localstorageに値をセットしてない状況にする
        const quotaError = new DOMException(
          'Quota exceeded',
          'QuotaExceededError', // 容量オーバーエラー
        );
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
          throw quotaError;
        });

        // Act（実行）
        const result: boolean = storageAvailable('localStorage');

        // Assert（検証）: expect(実際の結果).toBe(期待する結果)
        // 容量オーバー＋そもそもstorageに何もない⇒storage使用不可判定
        expect(result).toBe(false);
      });

      // - case3 -
      test('Firefox 向けの NS_ERROR_DOM_QUOTA_REACHED で既存データがある場合は true を返す', () => {
        // Arrange（準備）
        window.localStorage.setItem('k', 'v');
        const firefoxQuotaError = new DOMException(
          'Quota reached',
          'NS_ERROR_DOM_QUOTA_REACHED',
        );
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
          throw firefoxQuotaError;
        });

        // Act（実行）
        const result: boolean = storageAvailable('localStorage');

        // Assert（検証）: expect(実際の結果).toBe(期待する結果)
        expect(result).toBe(true);
      });

      // - case4 -
      test('レガシーな e.code === 22 を持つ DOMException で既存データがある場合は true を返す', () => {
        // Arrange
        window.localStorage.setItem('k', 'v'); // 既存データ準備
        const legacyError = new DOMException('Legacy quota error');
        Object.defineProperty(legacyError, 'code', { value: 22 });
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
          throw legacyError;
        });

        // Act
        const result: boolean = storageAvailable('localStorage');

        // Assert
        // エラーはあるけどstorageに既存データあるから判定はtrue
        expect(result).toBe(true);
      });

      // - case5 -
      test('空文字や未対応のストレージ種別が渡された場合、クラッシュせず false を返す', () => {
        // Arrange
        const invalidType: string = '';

        // Act
        const result: boolean = storageAvailable(invalidType);

        // Assert
        expect(result).toBe(false);
      });
    });

    // -- 異常系・エラーハンドリングのテスト --
    describe('異常系・エラーハンドリング', () => {
      // - case1 -
      test('QuotaExceededError 以外の DOMException（例: SecurityError）が発生した場合は false を返す', () => {
        // Arrange
        window.localStorage.setItem('k', 'v');
        const securityError = new DOMException(
          'Access denied',
          'SecurityError', // セキュリティエラー
        );
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
          throw securityError;
        });

        // Act
        const result = storageAvailable('localStorage');

        // Assert
        // セキュリティエラーが起きてるから使用不可判定
        expect(result).toBe(false);
      });

      // - case2 -
      test('DOMException ではない一般的な Error が発生した場合は false を返す', () => {
        // Arrange
        window.localStorage.setItem('k', 'v');
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
          throw new Error('Unexpected failure');
        });

        // Act
        const result = storageAvailable('localStorage');

        // Assert
        // 一般エラーが起きてる⇒storage使用NG
        expect(result).toBe(false);
      });
    });
  });

  // --- getLsData() ---
  describe('getLsData', () => {
    beforeEach(() => {
      window.localStorage.clear();
      vi.restoreAllMocks();
    });

    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('localStorage に有効なJSON配列が保存されている場合、Ok(配列) を返す', () => {
        // Arrange
        const key = 'test_pokemon_list';
        const mockData = [{ id: 1, name: 'フシギダネ' }];
        window.localStorage.setItem(key, JSON.stringify(mockData));

        // Act
        const result = getLsData<{ id: number; name: string }>(key);

        // Assert
        expect(result.isOk()).toBe(true);
        expect(result._unsafeUnwrap()).toEqual(mockData);
      });
    });

    // -- 境界値テスト --
    describe('境界値', () => {
      // - case1 -
      test('対象キーが localStorage に存在しない場合、Ok([]) を返す', () => {
        // Arrange
        const key = 'non_existent_key';

        // Act
        const result = getLsData<{ id: number }>(key);

        // Assert
        expect(result.isOk()).toBe(true);
        expect(result._unsafeUnwrap()).toEqual([]);
      });

      // - case2 -
      test('対象キーの値が空文字 "" の場合、Ok([]) を返す', () => {
        // Arrange
        const key = 'empty_string_key';
        window.localStorage.setItem(key, '');

        // Act
        const result = getLsData<{ id: number }>(key);

        // Assert
        expect(result.isOk()).toBe(true);
        expect(result._unsafeUnwrap()).toEqual([]);
      });
    });

    // -- 異常系・エラーハンドリングのテスト --
    describe('異常系・エラーハンドリング', () => {
      // - case1 -
      test('保存されている文字列が不正なJSONの場合、Err(FetchError) を返す', () => {
        // Arrange
        const key = 'broken_json_key';
        window.localStorage.setItem(key, '{ broken json ');

        // Act
        const result = getLsData<{ id: number }>(key);

        // Assert
        expect(result.isErr()).toBe(true);
        const err = result._unsafeUnwrapErr();
        expect(err).toBeDefined();
      });
    });
  });

  // --- getEndID() ---
  describe('getEndID', () => {
    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('URL末尾のスラッシュ直前のIDを数値配列として抽出できる', () => {
        // Arrange
        const input: NameAndURL[] = [
          { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
          { name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon/25/' },
        ];
        const snapshot = structuredClone(input);

        // Act
        const result = getEndID(input);

        // Assert
        expect(result).toEqual([1, 25]);
        // 元の配列が変更されていないこと（イミュータビリティ）
        expect(input).toEqual(snapshot);
      });
    });

    // -- 境界値テスト --
    describe('境界値', () => {
      // - case1 -
      test('空配列が渡された場合、空配列を返す', () => {
        // Arrange
        const input: NameAndURL[] = [];

        // Act
        const result = getEndID(input);

        // Assert
        expect(result).toEqual([]);
      });
    });

    // -- 異常系・エラーハンドリングのテスト --
    describe('異常系・エラーハンドリング', () => {
      // - case1 -
      test('配列要素に null / undefined が含まれていてもクラッシュせず 0 を返す', () => {
        // Arrange
        const input = [
          null as unknown as NameAndURL,
          { name: 'mew', url: 'https://pokeapi.co/api/v2/pokemon/151/' },
        ];

        // Act
        const result = getEndID(input);

        // Assert
        expect(result).toEqual([0, 151]);
      });

      // - case2 -
      test('URL末尾が数値でない場合、NaN を返す', () => {
        // Arrange
        const input: NameAndURL[] = [
          { name: 'invalid', url: 'https://pokeapi.co/api/v2/pokemon/abc/' },
        ];

        // Act
        const result = getEndID(input);

        // Assert
        expect(Number.isNaN(result[0])).toBe(true);
      });
    });
  });

  // --- getJaData() ---
  describe('getJaData', () => {
    const makeItem = (lang: string, label: string) => ({
      language: { name: lang, url: '' },
      label,
    });

    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('ja が含まれる場合、他の日本語表記より優先して ja の1要素配列を返す', () => {
        // Arrange
        const input = [
          makeItem('en', 'Bulbasaur'),
          makeItem('ja-Hrkt', 'フシギダネ(Hrkt)'),
          makeItem('ja', 'フシギダネ'),
        ];

        // Act
        const result = getJaData(input);

        // Assert
        expect(result).toEqual([makeItem('ja', 'フシギダネ')]);
      });

      // - case2 -
      test('ja が無く ja-Hrkt がある場合、ja-Hrkt を返す', () => {
        // Arrange
        const input = [
          makeItem('en', 'Bulbasaur'),
          makeItem('ja-hrkt', 'ふしぎだね(lower)'),
          makeItem('ja-Hrkt', 'フシギダネ(Hrkt)'),
        ];

        // Act
        const result = getJaData(input);

        // Assert
        expect(result).toEqual([makeItem('ja-Hrkt', 'フシギダネ(Hrkt)')]);
      });

      // - case3 -
      test('ja も ja-Hrkt も無く ja-hrkt がある場合、ja-hrkt を返す', () => {
        // Arrange
        const input = [
          makeItem('en', 'Bulbasaur'),
          makeItem('ja-hrkt', 'ふしぎだね'),
        ];

        // Act
        const result = getJaData(input);

        // Assert
        expect(result).toEqual([makeItem('ja-hrkt', 'ふしぎだね')]);
      });
    });

    // -- 境界値テスト --
    describe('境界値', () => {
      // - case1 -
      test('日本語データが存在しない場合、空配列を返す', () => {
        // Arrange
        const input = [
          makeItem('en', 'Bulbasaur'),
          makeItem('fr', 'Bulbizarre'),
        ];

        // Act
        const result = getJaData(input);

        // Assert
        expect(result).toEqual([]);
      });

      // - case2 -
      test('空配列が渡された場合、空配列を返す', () => {
        // Arrange
        const input: { language: NameAndURL }[] = [];

        // Act
        const result = getJaData(input);

        // Assert
        expect(result).toEqual([]);
      });
    });
  });

  // --- getAllJaData() ---
  describe('getAllJaData', () => {
    type SpeciesFlavor = PokemonSpeciesDetail['flavor_text_entries'][number];
    type AbilityFlavor = AbilityDetail['flavor_text_entries'][number];

    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('ja のフレーバーテキストのみ抽出し、改行を全角スペースに変換して同一テキストのバージョンIDをまとめる', () => {
        // Arrange
        const input: SpeciesFlavor[] = [
          {
            flavor_text: 'あいう\nえお',
            language: { name: 'ja', url: '' },
            version: {
              name: 'red',
              url: 'https://pokeapi.co/api/v2/version/1/',
            },
          },
          {
            flavor_text: 'あいう\nえお',
            language: { name: 'ja', url: '' },
            version: {
              name: 'blue',
              url: 'https://pokeapi.co/api/v2/version/2/',
            },
          },
          {
            flavor_text: 'English text',
            language: { name: 'en', url: '' },
            version: {
              name: 'red',
              url: 'https://pokeapi.co/api/v2/version/1/',
            },
          },
        ];

        // Act
        const result = getAllJaData(input);

        // Assert
        expect(result).toEqual([{ flavor_text: 'あいう　えお', id: [1, 2] }]);
      });

      // - case2 -
      test('version_group を持つ AbilityDetail 形式でもIDを抽出できる', () => {
        // Arrange
        const input: AbilityFlavor[] = [
          {
            flavor_text: '特性の説明',
            language: { name: 'ja', url: '' },
            version_group: {
              name: 'scarlet-violet',
              url: 'https://pokeapi.co/api/v2/version-group/25/',
            },
          },
        ];

        // Act
        const result = getAllJaData(input);

        // Assert
        expect(result).toEqual([{ flavor_text: '特性の説明', id: [25] }]);
      });

      // - case3 -
      test('同じフレーバーテキストに同一バージョンIDが重複していてもID配列は重複しない', () => {
        // Arrange
        const input: SpeciesFlavor[] = [
          {
            flavor_text: '同じ説明',
            language: { name: 'ja', url: '' },
            version: {
              name: 'red',
              url: 'https://pokeapi.co/api/v2/version/1/',
            },
          },
          {
            flavor_text: '同じ説明',
            language: { name: 'ja', url: '' },
            version: {
              name: 'red',
              url: 'https://pokeapi.co/api/v2/version/1/',
            },
          },
        ];

        // Act
        const result = getAllJaData(input);

        // Assert
        expect(result).toEqual([{ flavor_text: '同じ説明', id: [1] }]);
      });
    });

    // -- 境界値テスト --
    describe('境界値', () => {
      // - case1 -
      test('空配列や ja 以外のデータのみの場合、空配列を返す', () => {
        // Arrange
        const input: SpeciesFlavor[] = [];

        // Act
        const result = getAllJaData(input);

        // Assert
        expect(result).toEqual([]);
      });
    });
  });

  // --- getNationalData() ---
  describe('getNationalData', () => {
    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('pokedex.name === "national" の要素を1件だけ配列で返す', () => {
        // Arrange
        const input: PokemonSpeciesDetail['pokedex_numbers'] = [
          { entry_number: 1, pokedex: { name: 'kanto', url: '.../2/' } },
          { entry_number: 25, pokedex: { name: 'national', url: '.../1/' } },
        ];

        // Act
        const result = getNationalData(input);

        // Assert
        expect(result).toEqual([
          { entry_number: 25, pokedex: { name: 'national', url: '.../1/' } },
        ]);
      });
    });

    // -- 境界値テスト --
    describe('境界値', () => {
      // - case1 -
      test('national が存在しない場合、空配列を返す', () => {
        // Arrange
        const input: PokemonSpeciesDetail['pokedex_numbers'] = [
          { entry_number: 1, pokedex: { name: 'kanto', url: '.../2/' } },
        ];

        // Act
        const result = getNationalData(input);

        // Assert
        expect(result).toEqual([]);
      });
    });
  });

  // --- getPokedexNumber() ---
  describe('getPokedexNumber', () => {
    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('national を除外し、残りの図鑑URL末尾のIDを数値配列で返す', () => {
        // Arrange
        const input: PokemonSpeciesDetail['pokedex_numbers'] = [
          {
            entry_number: 1,
            pokedex: {
              name: 'national',
              url: 'https://pokeapi.co/api/v2/pokedex/1/',
            },
          },
          {
            entry_number: 1,
            pokedex: {
              name: 'kanto',
              url: 'https://pokeapi.co/api/v2/pokedex/2/',
            },
          },
          {
            entry_number: 22,
            pokedex: {
              name: 'johto',
              url: 'https://pokeapi.co/api/v2/pokedex/3/',
            },
          },
        ];

        // Act
        const result = getPokedexNumber(input);

        // Assert
        expect(result).toEqual([2, 3]);
      });
    });

    // -- 境界値テスト --
    describe('境界値', () => {
      // - case1 -
      test('national のみ、または空配列の場合、空配列を返す', () => {
        // Arrange
        const input: PokemonSpeciesDetail['pokedex_numbers'] = [
          {
            entry_number: 1,
            pokedex: {
              name: 'national',
              url: 'https://pokeapi.co/api/v2/pokedex/1/',
            },
          },
        ];

        // Act
        const result = getPokedexNumber(input);

        // Assert
        expect(result).toEqual([]);
      });
    });
  });

  // --- getDisplayImg() ---
  describe('getDisplayImg', () => {
    const createBaseSprites = (): PokemonDetail['sprites'] =>
      ({
        front_default: null,
        other: {
          'official-artwork': { front_default: null },
          home: { front_default: null },
          showdown: { front_default: null },
        },
        versions: {},
      }) as unknown as PokemonDetail['sprites'];

    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('official-artwork がある場合、最優先で commonImgURL 以降を返す', () => {
        // Arrange
        const sprites = createBaseSprites();
        sprites.other['official-artwork'].front_default =
          `${commonImgURL}official/1.png`;
        sprites.other.home.front_default = `${commonImgURL}home/1.png`;
        sprites.front_default = `${commonImgURL}1.png`;

        // Act
        const result = getDisplayImg(sprites);

        // Assert
        expect(result).toBe('official/1.png');
      });

      // - case2 -
      test('official-artwork が null で home がある場合、home を返す', () => {
        // Arrange
        const sprites = createBaseSprites();
        sprites.other.home.front_default = `${commonImgURL}home/25.png`;
        sprites.front_default = `${commonImgURL}25.png`;

        // Act
        const result = getDisplayImg(sprites);

        // Assert
        expect(result).toBe('home/25.png');
      });

      // - case3 -
      test('other が無く直下の front_default がある場合、front_default を返す', () => {
        // Arrange
        const sprites = createBaseSprites();
        sprites.front_default = `${commonImgURL}151.png`;

        // Act
        const result = getDisplayImg(sprites);

        // Assert
        expect(result).toBe('151.png');
      });

      // - case4 -
      test('front_default も null で showdown がある場合、showdown を返す', () => {
        // Arrange
        const sprites = createBaseSprites();
        sprites.other.showdown.front_default = `${commonImgURL}showdown/6.gif`;

        // Act
        const result = getDisplayImg(sprites);

        // Assert
        expect(result).toBe('showdown/6.gif');
      });
    });

    // -- 境界値テスト --
    describe('境界値', () => {
      // - case1 -
      test('全ての画像が null の場合、null を返す', () => {
        // Arrange
        const sprites = createBaseSprites();

        // Act
        const result = getDisplayImg(sprites);

        // Assert
        expect(result).toBeNull();
      });
    });
  });

  // --- getFirstValidImage() ---
  // ※ getFirstValidImage は非公開関数のため、getDisplayImg の versions 再帰探索経由で検証する
  describe('getFirstValidImage', () => {
    const createEmptyOtherSprites = (): PokemonDetail['sprites'] =>
      ({
        front_default: null,
        other: {
          'official-artwork': { front_default: null },
          home: { front_default: null },
          showdown: { front_default: null },
        },
        versions: {},
      }) as unknown as PokemonDetail['sprites'];

    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('versions 内を再帰探索し、back より front を含むキーを優先して返す', () => {
        // Arrange
        const sprites = createEmptyOtherSprites();
        sprites.versions = {
          'generation-i': {
            'red-blue': {
              back_default: `${commonImgURL}versions/back.png`,
              front_default: `${commonImgURL}versions/front.png`,
            },
          },
        } as unknown as PokemonDetail['sprites']['versions'];

        // Act
        const result = getDisplayImg(sprites);

        // Assert
        expect(result).toBe('versions/front.png');
      });
    });

    // -- 境界値テスト --
    describe('境界値', () => {
      // - case1 -
      test('versions 内に空文字や null しか無い場合、null を返す', () => {
        // Arrange
        const sprites = createEmptyOtherSprites();
        sprites.versions = {
          'generation-i': {
            'red-blue': {
              front_default: '',
              back_default: null,
            },
          },
        } as unknown as PokemonDetail['sprites']['versions'];

        // Act
        const result = getDisplayImg(sprites);

        // Assert
        expect(result).toBeNull();
      });
    });
  });

  // --- createNullSpecies() ---
  describe('createNullSpecies', () => {
    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('指定した id を持ち、必須プロパティが初期値で埋められたオブジェクトを返す', () => {
        // Arrange
        const targetId = 999;

        // Act
        const result = createNullSpecies(targetId);

        // Assert
        expect(result.id).toBe(targetId);
        expect(result.name).toBe('');
        expect(result.habitat).toBeNull();
        expect(result.flavor_text_entries).toEqual([]);
        expect(result.pokedex_numbers).toEqual([]);
        expect(result.names).toHaveLength(1);
        expect(result.genera).toHaveLength(1);
      });
    });
  });

  // --- mergeAndUniqueById() ---
  describe('mergeAndUniqueById', () => {
    const makeLsPokemon = (
      id: number,
      showOder: number,
      sp: number | null,
      name = `poke-${id}`,
    ): LsPokemon =>
      ({
        id,
        showOder,
        sp,
        name,
        img: null,
        type: [],
      }) as unknown as LsPokemon; // spのnull許容エラー解消のため型アサーション

    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('2つの配列を結合し、id の重複を除いて showOder -> sp -> id の昇順にソートする', () => {
        // Arrange
        const current = [
          makeLsPokemon(25, 2, 10, 'old-pikachu'),
          makeLsPokemon(1, 1, 5),
        ];
        const add = [
          makeLsPokemon(25, 2, 10, 'new-pikachu'), // 重複ID（既存が優先される）
          makeLsPokemon(4, 1, 2),
          makeLsPokemon(7, 1, 5),
        ];
        const currentSnapshot = structuredClone(current);
        const addSnapshot = structuredClone(add);

        // Act
        const result = mergeAndUniqueById(current, add);

        // Assert
        expect(result.map((p) => p.id)).toEqual([4, 1, 7, 25]);
        expect(result.find((p) => p.id === 25)?.name).toBe('old-pikachu');
        // イミュータビリティの確認
        expect(current).toEqual(currentSnapshot);
        expect(add).toEqual(addSnapshot);
      });
    });

    // -- 境界値テスト --
    describe('境界値', () => {
      // - case1 -
      test('sp が null を含む場合でも id 昇順で安全にソートされる', () => {
        // Arrange
        const current = [makeLsPokemon(10, 1, null)];
        const add = [makeLsPokemon(2, 1, null)];

        // Act
        const result = mergeAndUniqueById(current, add);

        // Assert
        expect(result.map((p) => p.id)).toEqual([2, 10]);
      });

      // - case2 -
      test('両方とも空配列の場合、空配列を返す', () => {
        // Arrange / Act
        const result = mergeAndUniqueById([], []);

        // Assert
        expect(result).toEqual([]);
      });
    });
  });

  // --- isOnlyAlphabet() ---
  describe('isOnlyAlphabet', () => {
    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('半角英字・アンダースコア・ハイフンのみで構成される場合、true を返す', () => {
        // Arrange / Act / Assert
        expect(isOnlyAlphabet('Pikachu')).toBe(true);
        expect(isOnlyAlphabet('mr-mime_test')).toBe(true);
      });
    });

    // -- 境界値・異常系テスト --
    describe('境界値・異常系', () => {
      // - case1 -
      test('空文字、空白、数字、日本語が含まれる場合、false を返す', () => {
        // Arrange / Act / Assert
        expect(isOnlyAlphabet('')).toBe(false);
        expect(isOnlyAlphabet('pika chu')).toBe(false);
        expect(isOnlyAlphabet('pikachu1')).toBe(false);
        expect(isOnlyAlphabet('ピカチュウ')).toBe(false);
      });
    });
  });

  // --- getVersions() ---
  describe('getVersions', () => {
    const samplePokedexes: PokedexData[] = [
      {
        id: 1,
        name: 'kanto',
        isMain: true,
        region: { id: 1, name: 'kanto', mainGene: 1 },
        vGroup: [
          {
            id: 1,
            version: [
              { id: 1, name: 'red', generation: 1 },
              { id: 44, name: 'red-jp', generation: 1 },
              { id: 45, name: 'green-jp', generation: 1 },
            ],
          },
          {
            id: 3,
            version: [{ id: 4, name: 'gold', generation: 2 }],
          },
        ],
      },
    ];

    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('指定した vGroup ID に該当するバージョンを抽出し、日本版変換・ソート・重複排除して返す', () => {
        // Arrange
        const snapshot = structuredClone(samplePokedexes);

        // Act
        const result = getVersions(samplePokedexes, [1, 3]);

        // Assert
        expect(result.map((v) => v.id)).toEqual([0, 1, 4]);
        // 元の配列が変更されていないこと
        expect(samplePokedexes).toEqual(snapshot);
      });
    });

    // -- 境界値テスト --
    describe('境界値', () => {
      // - case1 -
      test('該当する vGroup ID がない場合、空配列を返す', () => {
        // Arrange / Act
        const result = getVersions(samplePokedexes, [999]);

        // Assert
        expect(result).toEqual([]);
      });
    });
  });

  // --- formatUniqueVersionList() ---
  describe('formatUniqueVersionList', () => {
    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('グローバル赤青(1,2)を除外し、日本版赤緑青(44,45,46)を0,1,2へ変換して世代・ID順かつ重複排除で返す', () => {
        // Arrange
        const input: PokedexData[] = [
          {
            id: 1,
            name: 'kanto',
            isMain: true,
            region: { id: 1, name: 'kanto', mainGene: 1 },
            vGroup: [
              {
                id: 1,
                version: [
                  { id: 1, name: 'red', generation: 1 },
                  { id: 2, name: 'blue', generation: 1 },
                  { id: 44, name: 'red-jp', generation: 1 },
                  { id: 46, name: 'blue-jp', generation: 1 },
                ],
              },
              {
                id: 2,
                version: [
                  { id: 44, name: 'red-jp', generation: 1 },
                  { id: 4, name: 'gold', generation: 2 },
                ],
              },
            ],
          },
        ];
        const snapshot = structuredClone(input);

        // Act
        const result = formatUniqueVersionList(input);

        // Assert
        expect(result.map((v) => v.id)).toEqual([0, 2, 4]);
        expect(input).toEqual(snapshot);
      });
    });

    // -- 境界値テスト --
    describe('境界値', () => {
      // - case1 -
      test('空配列が渡された場合、空配列を返す', () => {
        // Arrange / Act
        const result = formatUniqueVersionList([]);

        // Assert
        expect(result).toEqual([]);
      });
    });
  });

  // --- convertVersionIdToJapan() ---
  describe('convertVersionIdToJapan', () => {
    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('グローバル赤青(1, 2)は空配列、日本版赤緑青(44, 45, 46)は[0], [1], [2]、それ以外はそのまま配列で返す', () => {
        // Arrange / Act / Assert
        expect(convertVersionIdToJapan(1)).toEqual([]);
        expect(convertVersionIdToJapan(2)).toEqual([]);
        expect(convertVersionIdToJapan(44)).toEqual([0]);
        expect(convertVersionIdToJapan(45)).toEqual([1]);
        expect(convertVersionIdToJapan(46)).toEqual([2]);
        expect(convertVersionIdToJapan(10)).toEqual([10]);
      });
    });
  });

  // --- groupVersionsByGeneration() ---
  describe('groupVersionsByGeneration', () => {
    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('バージョン配列を generation ごとにグループ化したオブジェクトを返す', () => {
        // Arrange
        const versions: PokedexData['vGroup'][number]['version'] = [
          { id: 0, name: 'red', generation: 1 },
          { id: 4, name: 'gold', generation: 2 },
          { id: 1, name: 'green', generation: 1 },
        ];

        // Act
        const result = groupVersionsByGeneration(versions);

        // Assert
        expect(Object.keys(result)).toEqual(['1', '2']);
        expect(result[1]).toHaveLength(2);
        expect(result[2]).toHaveLength(1);
      });
    });

    // -- 境界値テスト --
    describe('境界値', () => {
      // - case1 -
      test('空配列が渡された場合、空オブジェクト {} を返す', () => {
        // Arrange / Act
        const result = groupVersionsByGeneration([]);

        // Assert
        expect(result).toEqual({});
      });
    });
  });

  // --- formatUniqueRegionList() ---
  describe('formatUniqueRegionList', () => {
    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('地方一覧から id 重複を排除した配列を返す', () => {
        // Arrange
        const input: PokedexData[] = [
          {
            id: 2,
            name: 'kanto',
            isMain: true,
            region: { id: 1, name: 'kanto', mainGene: 1 },
            vGroup: [],
          },
          {
            id: 3,
            name: 'original-johto',
            isMain: true,
            region: { id: 2, name: 'johto', mainGene: 2 },
            vGroup: [],
          },
          {
            id: 26,
            name: 'letsgo-kanto',
            isMain: true,
            region: { id: 1, name: 'kanto', mainGene: 1 },
            vGroup: [],
          },
        ];

        // Act
        const result = formatUniqueRegionList(input);

        // Assert
        expect(result).toEqual([
          { id: 1, name: 'kanto', mainGene: 1 },
          { id: 2, name: 'johto', mainGene: 2 },
        ]);
      });
    });

    // -- 境界値テスト --
    describe('境界値', () => {
      // - case1 -
      test('空配列が渡された場合、空配列を返す', () => {
        // Arrange / Act
        const result = formatUniqueRegionList([]);

        // Assert
        expect(result).toEqual([]);
      });
    });
  });

  // --- hiraToKana() ---
  describe('hiraToKana', () => {
    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('ひらがな（濁点・半濁点・小文字含む）をカタカナに変換する', () => {
        // Arrange
        const input = 'ぴかちゅう・がぶりあす・ぱっ';

        // Act
        const result = hiraToKana(input);

        // Assert
        expect(result).toBe('ピカチュウ・ガブリアス・パッ');
      });
    });

    // -- 境界値テスト --
    describe('境界値', () => {
      // - case1 -
      test('空文字や英数字・カタカナのみの場合、そのまま返す', () => {
        // Arrange / Act / Assert
        expect(hiraToKana('')).toBe('');
        expect(hiraToKana('ABC123カタカナ')).toBe('ABC123カタカナ');
      });
    });
  });

  // --- halfToFull() ---
  describe('halfToFull', () => {
    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('半角英数字・コロン・パーセントを大文字化し、NFKC正規化後の文字列を返す', () => {
        // Arrange
        const input = 'ab12:%';

        // Act
        const result = halfToFull(input);

        // Assert
        expect(result).toBe('AB12:%');
      });
    });

    // -- 境界値テスト --
    describe('境界値', () => {
      // - case1 -
      test('空文字や対象外文字（ひらがな・カタカナ）はそのまま保持する', () => {
        // Arrange / Act / Assert
        expect(halfToFull('')).toBe('');
        expect(halfToFull('ピカチュウ')).toBe('ピカチュウ');
      });
    });
  });

  // --- FullToHalf() ---
  describe('FullToHalf', () => {
    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('全角数字を半角数字に変換する', () => {
        // Arrange
        const input = '０１２３４５６７８９';

        // Act
        const result = FullToHalf(input);

        // Assert
        expect(result).toBe('0123456789');
      });
    });

    // -- 境界値テスト --
    describe('境界値', () => {
      // - case1 -
      test('空文字や全角数字以外の文字はそのまま返す', () => {
        // Arrange / Act / Assert
        expect(FullToHalf('')).toBe('');
        expect(FullToHalf('ＡＢあいう123')).toBe('ＡＢあいう123');
      });
    });
  });

  // --- cleanNumber() ---
  describe('cleanNumber', () => {
    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('全角数字を半角に変換し、数字以外の文字をすべて除去する', () => {
        // Arrange
        const input = 'No.０２５ ピカチュウ!';

        // Act
        const result = cleanNumber(input);

        // Assert
        expect(result).toBe('025');
      });
    });

    // -- 境界値テスト --
    describe('境界値', () => {
      // - case1 -
      test('数字が含まれない場合や空文字の場合、空文字を返す', () => {
        // Arrange / Act / Assert
        expect(cleanNumber('')).toBe('');
        expect(cleanNumber('ピカチュウabc')).toBe('');
      });
    });
  });

  // --- isOKSearchString() ---
  describe('isOKSearchString', () => {
    // -- 正常系テスト --
    describe('正常系', () => {
      // - case1 -
      test('英数字・ひらがな・カタカナ・許可記号（・ー：%％）のみで構成される場合、true を返す', () => {
        // Arrange / Act / Assert
        expect(isOKSearchString('ピカチュウ')).toBe(true);
        expect(isOKSearchString('ふしぎだね')).toBe(true);
        expect(isOKSearchString('Pikachu025')).toBe(true);
        expect(isOKSearchString('ポリゴン2・ー：%％')).toBe(true);
      });
    });

    // -- 境界値・異常系テスト --
    describe('境界値・異常系', () => {
      // - case1 -
      test('空文字、前後の空白、許可されていない記号や漢字が含まれる場合、false を返す', () => {
        // Arrange / Act / Assert
        expect(isOKSearchString('')).toBe(false);
        expect(isOKSearchString(' ピカチュウ')).toBe(false);
        expect(isOKSearchString('ピカチュウ!')).toBe(false);
        expect(isOKSearchString('草タイプ')).toBe(false);
      });
    });
  });
});
