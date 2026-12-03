// 進化系統セクション

import React from 'react';
import type { EvoObj } from '../../utilities/types/typesUtility';
import { commonImgURL } from '../../utilities/dataInfo';

// アイコン
import { PiArrowFatLinesRight } from 'react-icons/pi';

// プロップスの型定義
interface ModalEvolutionProps {
  evolutions: EvoObj[];
}

// 本体
const ModalEvolution = ({
  evolutions,
}: ModalEvolutionProps): React.ReactNode => {
  // 進化系統の描画処理
  const evolutionDisplay = (evolutions: EvoObj[]): React.ReactNode => {
    // 進化無しの場合：evolutions.length=1⇒本人だけ
    if (evolutions.length <= 1) {
      return <div className='evolutionDetail'>進化無し</div>;
    } else {
      // 進化有の場合（メイン）

      // 進化分岐の有無判定
      //  配列evolutionsに対してsomeを使用して条件に合致する要素があればその時点で処理終了（return）する（全部は見ない）
      //  結果はbooleanで返却
      const hasBranch = evolutions.some((evo, index) => {
        // 最初の要素は対象外
        if (index === 0) return false;

        // 2番目以降の要素に対して、「1つ前の要素-1」と進化段階が同じ場合は進化分岐ありと判定（trueを返す）
        return evo.level === evolutions[index - 1].level;
      });

      // 分岐の有無からクラス名を作成
      const evoBranch = hasBranch ? 'branch' : 'straight';

      // 描画
      return (
        <React.Fragment>
          <div className='evolutionDetail'>
            {evolutions.map((evo, index) => {
              // 前後周との進化段階比較
              const preLevel = index > 0 ? evolutions[index - 1] : null;
              const nextLevel = index > 0 ? evolutions[index + 1] : null;

              // 同じ段階があるかないか判定
              let onlyLevel = '';
              if (preLevel?.level === evo.level) {
                onlyLevel = 'notOnly';
              } else if (nextLevel?.level === evo.level) {
                onlyLevel = 'notOnly';
              } else {
                onlyLevel = 'only';
              }

              // 接続記号を設定
              let connector = null;
              if (preLevel) {
                // 2周目以降はコネクタを挟む
                connector = (
                  <span
                    className={`connecter level${evo.level} ${onlyLevel} ${evoBranch}`}
                  >
                    <PiArrowFatLinesRight />
                  </span>
                );
              }
              return (
                <React.Fragment key={evo.id}>
                  {connector}
                  <figure
                    className={`evoPokemon level${evo.level} ${onlyLevel} ${evoBranch}`}
                    data-id={evo.id}
                  >
                    <figcaption className='evoForm'>
                      {preLevel?.level !== evo.level ? evo.evoForm : ''}
                    </figcaption>
                    <img
                      className='evoImg'
                      src={commonImgURL + evo.img}
                      alt={`${evo.name}の画像`}
                      width={475}
                      height={475}
                      loading='lazy' // 表示されるまで読み込まない
                      decoding='async' // 裏で準備するからメイン処理を邪魔しない
                    />
                    <figcaption className='name'>{evo.name}</figcaption>
                  </figure>
                </React.Fragment>
              );
            })}
          </div>
          <p className='annotation'>
            ※通常／リージョンフォームが混在する場合があります
          </p>
        </React.Fragment>
      );
    }
  };

  // 描画
  return (
    <section className='evolution maskingTapeStyleBase'>
      <h3 className='evolutionTitle title maskingTapeStyleTitle'>進化の流れ</h3>
      {evolutionDisplay(evolutions)}
    </section>
  );
};

export default ModalEvolution;
