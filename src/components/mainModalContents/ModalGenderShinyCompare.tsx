// 画像比較（切り替え）セクション

import React from 'react';

// コンポーネント
import CompareImagesShiny from '../../components/mainModalContents/CompareImagesShiny';
import CompareImagesAll from '../../components/mainModalContents/CompareImagesAll';
import type { ImageObj, LsPokemon } from '../../utilities/types/typesUtility';

// props
interface ModalGenderShinyCompareProps {
  image: ImageObj;
  pokemon: LsPokemon;
}

// 本体
const ModalGenderShinyCompare = ({
  image,
  pokemon,
}: ModalGenderShinyCompareProps): React.ReactNode => {
  const compareImage = (
    image: ImageObj,
    pokemon: LsPokemon,
  ): React.ReactNode => {
    // メス画像有＋性別差分有（メス100%じゃない）
    if (image.femaleImg && pokemon.isGen) {
      return (
        <section className='compareDiff maskingTapeStyleBase'>
          <h3 className='compareDiffTitle maskingTapeStyleTitle'>
            重ねて比較！
          </h3>
          <div className='maskingTapeStyleContents'>
            <CompareImagesAll images={image} name={pokemon.name} />
          </div>
        </section>
      );
    } else if (image.shinyImg) {
      return (
        <section className='compareDiff maskingTapeStyleBase'>
          <h3 className='compareDiffTitle maskingTapeStyleTitle'>
            重ねて比較！
          </h3>
          <div className='maskingTapeStyleContents'>
            <CompareImagesShiny images={image} name={pokemon.name} />
          </div>
        </section>
      );
    } else {
      <React.Fragment></React.Fragment>;
    }
  };

  return <>{compareImage(image, pokemon)}</>;
};

export default ModalGenderShinyCompare;
