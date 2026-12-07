# Vitest 単体テスト設計図

DOM（画面）に依存しない純粋関数・ロジックを高速に検証するための単体テスト設計書です。

## 1. ディレクトリ・ファイル構成案

テストファイルは対象モジュールと同じ階層、または `src/__tests__/utilities/` 配下に配置します。

```text
src/
└── utilities/
    └── function/
        ├── __tests__/
        │   ├── searchPokemonFunction.test.ts
        │   ├── utilityFunction.string.test.ts   # 文字列変換・バリデーション
        │   ├── utilityFunction.data.test.ts     # データ抽出・整形・マージ
        │   ├── utilityFunction.storage.test.ts  # localStorage関連
        │   ├── mainModalFunction.test.ts        # mergePokemonDetails
        │   └── fetchFunction.test.ts            # checkResponseAndParseJson, parseJsonBody
```

---

## 2. テストケース設計マトリクス

### A. 検索ロジック (`searchPokemonFunction.test.ts`)
対象: `searchPokemon(allData, pokedexData, condition)`

| カテゴリ | テストケース | 入力 / 条件 | 期待結果 |
| :--- | :--- | :--- | :--- |
| **基本・境界値** | 全条件が空（デフォルト） | `keyword: ''`, 他すべて空 | `allData` が全件そのまま返る |
| | `allData` が空配列 | `allData: []` | `[]` が返る |
| | 条件に合うポケモンが0件 | 存在しないキーワード等 | `[]` が返る |
| **キーワード（名前）** | 前方一致でヒット | `keyword: 'ピカ'`, `keywordMatchType: 'name'` | ピカチュウ等がヒット（部分一致・後方一致は除外） |
| | 前後の空白をトリム | `keyword: '  ピカ  '` | トリムされてヒット |
| | ひらがな→カタカナ変換 | `keyword: 'ぴか'` | `ピカチュウ` がヒット |
| | 半角カナ→全角カナ変換 | `keyword: 'ﾋﾟｶ'` | `ピカチュウ` がヒット |
| | 不正データ（`name` 欠損） | `pokemon.name` が空/未定義 | エラーにならず除外される |
| | 禁止文字が含まれる | `keyword: 'ピカ!'` (`isOKSearchString` が `false`) | `[]`（0件） |
| **キーワード（図鑑番号）** | 数値文字列で一致 | `keyword: '25'`, `keywordMatchType: 'dexNo'` | `pokedex === 25` のみヒット |
| | 余計な文字を除去 | `cleanNumber` 対象の文字混入 | 数値部分で比較されヒット |
| **キーワード（フォーム名）** | フォーム名ありのみ対象 | `difNm` が `''` または `null` | 除外される |
| | ひらがな/半角カナ変換 | `keyword: 'あろーら'` | `アローラ` 等のフォームがヒット |
| **オスメス差分** | 不問 / 差分あり / 差分なし | `isGen === 1` 等で切り替え | 指定パターンのみ残る |
| **タイプ検索** | AND検索（1タイプ） | 1タイプのみ指定 | ソロタイプとして判定される |
| | AND検索（2タイプ） | 2タイプ指定 | 両方を持つポケモンのみ残る |
| | OR検索 | 複数タイプ指定 | いずれかを持つポケモンがすべて残る |
| **地方・世代・バージョン** | 世代フィルタ | `generations` に世代番号を指定 | `pokedexData` の `vGroup` から対象IDが抽出され絞り込まれる |
| | 地方・バージョンOR検索 | 複数指定 | いずれかに該当するポケモンが残る |
| **複合条件** | 複数条件のAND結合 | キーワード＋タイプ＋地方＋オスメス差分 | すべてを満たすポケモンのみ残る |

---

### B. 文字列変換・バリデーション (`utilityFunction.string.test.ts`)

| 対象関数 | テストケース | 入力例 | 期待結果 |
| :--- | :--- | :--- | :--- |
| `hiraToKana` | ひらがな変換 | `'ぴかちゅう'` | `'ピカチュウ'` |
| | カタカナ・数字・空文字 | `'ピカ123'`, `''` | そのまま維持される |
| `halfToFull` / `FullToHalf` | 半角⇔全角変換 | `'ﾋﾟｶﾁｭｳ'`, `'１２３'` | 正しく相互変換される |
| | 空文字・濁点混在 | `''`, `'ｶﾞｷﾞ'` | 崩れず変換・維持される |
| `cleanNumber` | 数字以外の除去 | `'025abc'` / テンキー余分文字 | 数字のみ抽出される |
| `isOnlyAlphabet` | 半角英字のみ | `'Pikachu'` | `true` |
| | 日本語・数字・記号・空文字 | `'ピカ'`, `'123'`, `''` | `false` |
| `isOKSearchString` | 許可文字のみ | `'ピカチュウ'`, `'25'`, `'ポリゴン２'`, `'・ー：％%'` | `true` |
| | 禁止文字混入 | `'ピカ!'`, `'@test'`, `'漢字'`, `'abc'` | `false` |
| | 空文字 | `''` | 仕様通りの真偽値 |

---

### C. データ整形・抽出・マージ (`utilityFunction.data.test.ts` / `mainModalFunction.test.ts`)

| 対象関数 | テストケース | 観点 |
| :--- | :--- | :--- |
| `getJaData` / `getAllJaData` | 日本語データ抽出 | `ja` / `ja-Hrkt` の優先度、該当なし・空配列時のフォールバック |
| `getEndID` | URL末尾ID抽出 | URL配列から数値ID配列を抽出、空配列時は `[]` |
| `getNationalData` / `getPokedexNumber` | 全国図鑑番号抽出 | 正常データからの抽出、空配列時の挙動 |
| `getDisplayImg` | 表示画像URL取得 | スプライトの優先順位通りに取得、すべて `null` なら `null` |
| `createNullSpecies` | 初期Species生成 | 指定 `id` で欠損のないデフォルトオブジェクトが返る |
| `mergeAndUniqueById` | ID重複排除マージ | 重複IDが上書き/排除されユニーク配列になる、空配列とのマージ |
| `mergePokemonDetails` | 詳細データ統合 | 詳細・種族・図鑑データが1つの描画用オブジェクトに統合される |
| `getVersions` / `formatUniqueVersionList` | バージョン整形 | 重複排除とフラット化 |
| `convertVersionIdToJapan` | 日本版ID変換 | 対象IDの変換、対象外ID（境界値）の挙動 |
| `groupVersionsByGeneration` | 世代別グルーピング | 世代番号をキーとした `Record<number, ...>` への変換 |
| `formatUniqueRegionList` | 地方リスト整形 | 重複する地方のユニーク化 |

---

### D. APIレスポンス・ストレージ (`fetchFunction.test.ts` / `utilityFunction.storage.test.ts`)

| 対象関数 | テストケース | モック / 検証内容 |
| :--- | :--- | :--- |
| `checkResponseAndParseJson` | 正常レスポンス | `ok: true` + 有効JSON → `Ok(data)` が返る |
| | HTTPエラー | `ok: false` (404, 500) → `Err(FetchError)` が返る |
| `parseJsonBody` | JSONパース成功/失敗 | 正常JSON → `Ok` / 不正JSON → `Err(FetchError)` |
| `storageAvailable` | ストレージ利用可否 | 正常時は `true`、例外スロー時は `false` |
| `getLsData` | LocalStorage取得 | 有効な配列JSON → `Ok(T[])` / 未保存・不正JSON → エラー |
