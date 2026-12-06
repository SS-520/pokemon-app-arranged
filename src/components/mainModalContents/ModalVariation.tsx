// 別フォームセクション

import React from 'react';
import type {
  DiffForms,
  DiffFormsSpecies,
} from '../../utilities/types/typesUtility';
import { commonImgURL } from '../../utilities/dataInfo';
import noImage from '../../img/noImage.png';

// props
interface ModalVariationProps {
  variation: {
    variationResults: DiffFormsSpecies[];
    formsResults: DiffForms[];
  };
}

// 本体
const ModalVariation = ({
  variation,
}: ModalVariationProps): React.ReactNode => {
  // 引数を分解
  const variations: DiffFormsSpecies[] = variation.variationResults;
  const forms: DiffForms[] = variation.formsResults;

  // 対象の中身はある？
  const hasVariations = variations.length > 0;
  const hasForms = forms.length > 0;

  // 中身が無ければ何もしない
  if (!hasVariations && !hasForms) return null;

  // --- ここからは中身があるとき ---

  // 中身があったら描画
  return (
    <section className='variation maskingTapeStyleBase'>
      <h3 className='variationTitle title maskingTapeStyleTitle'>別フォーム</h3>
      <div className='variationDetail'>
        {/* hasVariationsがtrueなら描画（短絡評価を活用） */}
        {hasVariations && (
          <ul className='groupVariation'>
            {variations.map((variation, varIndex) => (
              <li key={varIndex}>
                <figure className='form enableClick' data-id={variation.id}>
                  <figcaption className='formName'>
                    {variation.formName}
                  </figcaption>
                  <img
                    src={
                      variation.img !== ''
                        ? commonImgURL + variation.img
                        : noImage
                    }
                    alt={`${variation.formName}の画像`}
                    className='formImg'
                    width={475}
                    height={475}
                    loading='lazy' // 表示されるまで読み込まない
                    decoding='async' // 裏で準備するからメイン処理を邪魔しない
                  />
                </figure>
              </li>
            ))}
          </ul>
        )}
        {/* hasVariations,hasForms両trueならhr描画 */}
        {hasVariations && hasForms && <hr />}
        {/* hasFormsがtrueなら描画 */}
        {hasForms && (
          <ul className='groupForm'>
            {forms.map((form, formIndex) => (
              <li key={formIndex}>
                <figure className='form' data-id-form={form.order}>
                  <figcaption className='formName'>{form.formName}</figcaption>
                  <img
                    src={form.img !== '' ? commonImgURL + form.img : noImage}
                    className='formImg'
                    alt={`${form.formName}の画像`}
                    width={96}
                    height={96}
                    loading='lazy' // 表示されるまで読み込まない
                    decoding='async' // 裏で準備するからメイン処理を邪魔しない
                  />
                </figure>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

export default ModalVariation;
