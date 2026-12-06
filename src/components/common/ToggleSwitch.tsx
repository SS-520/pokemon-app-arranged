// 切り替えトグルスイッチ

import React from 'react';

// スタイル
import '../../scss/ToggleSwitch.scss';

// props
interface ToggleSwitchProps {
  isChecked: boolean;
  onToggle: () => void;
  ariaLabel: string;
  beforeIcon: React.ReactNode;
  afterIcon: React.ReactNode;
}

const ToggleSwitch = ({
  isChecked,
  onToggle,
  ariaLabel,
  beforeIcon,
  afterIcon,
}: ToggleSwitchProps): React.ReactNode => {
  return (
    <div className='switchArea'>
      <span className='iconWrap before'>{beforeIcon}</span>
      <label className={`switchBox toggle ${isChecked ? 'checked' : ''}`}>
        <span className='visually-hidden'>{ariaLabel}</span>
        <input
          className='switch'
          type='checkbox'
          name='check'
          checked={isChecked}
          onChange={onToggle}
        />
      </label>
      <span className='iconWrap after'>{afterIcon}</span>
    </div>
  );
};

export default ToggleSwitch;
