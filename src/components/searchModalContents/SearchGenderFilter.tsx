// 性別差分検索

import React from 'react';

import { IoMdMale, IoMdFemale } from 'react-icons/io';
import type { SearchConditions } from '../../contexts/SearchConditions';

// props
interface SearchGenderFilterProps {
  genderData: SearchConditions['genderData'];
  onGenderDataChange: (newDiff: SearchConditions['genderData']) => void;
}

// 本体
const SearchGenderFilter = ({
  genderData,
  onGenderDataChange,
}: SearchGenderFilterProps): React.ReactNode => {
  return (
    <section className='areaAppBase searchGenderArea' id='searchGenderArea'>
      <h3 className='areaAppTitle genderTitle' id='searchGenderTitle'>
        <IoMdMale aria-hidden='true' />
        <IoMdFemale aria-hidden='true' />
        <span aria-hidden='true'>情報</span>
      </h3>
      <fieldset className='areaAppContents genderContents'>
        <legend className='visually-hidden'>性別情報選択</legend>
        <label className='method'>
          <input
            type='radio'
            name='gender'
            checked={genderData === 'all'}
            onChange={() => onGenderDataChange('all')}
          />
          全て
        </label>
        <label className='method'>
          <input
            type='radio'
            name='gender'
            checked={genderData === 'hasDiff'}
            onChange={() => onGenderDataChange('hasDiff')}
          />
          差分有
        </label>
        <label className='method'>
          <input
            type='radio'
            name='gender'
            checked={genderData === 'noDiff'}
            onChange={() => onGenderDataChange('noDiff')}
          />
          差分無
        </label>
        <label className='method'>
          <input
            type='radio'
            name='gender'
            checked={genderData === 'maleOnly'}
            onChange={() => onGenderDataChange('maleOnly')}
          />
          <IoMdMale aria-hidden='true' />
          <span className='visually-hidden'>オス</span>
          のみ
        </label>
        <label className='method'>
          <input
            type='radio'
            name='gender'
            checked={genderData === 'femaleOnly'}
            onChange={() => onGenderDataChange('femaleOnly')}
          />
          <IoMdFemale aria-hidden='true' />
          <span className='visually-hidden'>メス</span>
          のみ
        </label>
        <label className='method'>
          <input
            type='radio'
            name='gender'
            checked={genderData === 'unknown'}
            onChange={() => onGenderDataChange('unknown')}
          />
          性別不明
        </label>
      </fieldset>
    </section>
  );
};

export default SearchGenderFilter;
