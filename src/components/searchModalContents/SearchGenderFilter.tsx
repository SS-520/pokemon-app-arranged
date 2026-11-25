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
    <section
      className='areaAppBase searchGenderArea'
      id='searchGenderArea'
      role='group'
      aria-labelledby='searchGenderTitle'
    >
      <h3 className='areaAppTitle genderTitle' id='searchGenderTitle'>
        <IoMdMale role='img' aria-label='オス' />
        <IoMdFemale role='img' aria-label='メス' />
        情報
      </h3>
      <div
        className='areaAppContents genderContents'
        role='radiogroup'
        aria-label='性別情報選択'
      >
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
          />{' '}
          差分無
        </label>
        <label className='method'>
          <input
            type='radio'
            name='gender'
            checked={genderData === 'maleOnly'}
            onChange={() => onGenderDataChange('maleOnly')}
          />
          <IoMdMale role='img' aria-label='オス' />
          のみ
        </label>
        <label className='method'>
          <input
            type='radio'
            name='gender'
            checked={genderData === 'femaleOnly'}
            onChange={() => onGenderDataChange('femaleOnly')}
          />
          <IoMdFemale role='img' aria-label='メス' />
          のみ
        </label>
        <label className='method'>
          <input
            type='radio'
            name='gender'
            checked={genderData === 'unknown'}
            onChange={() => onGenderDataChange('unknown')}
          />
          不明
        </label>
      </div>
    </section>
  );
};

export default SearchGenderFilter;
