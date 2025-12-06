import React from 'react';
import { StatType, Rank, STAT_COLORS, STAT_DISPLAY_NAMES } from '../types';
import { getMaxStatValue, getStatDescriptor, getStatPercentage } from '../utils/statUtils';

interface StatSliderProps {
  stat: StatType;
  value: number;
  rank: Rank;
  onChange: (stat: StatType, value: number) => void;
}

export const StatSlider: React.FC<StatSliderProps> = ({
  stat,
  value,
  rank,
  onChange
}) => {
  const maxValue = getMaxStatValue(rank);
  const descriptor = getStatDescriptor(value, rank);
  const percentage = getStatPercentage(value, rank);
  const color = STAT_COLORS[stat];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseInt(e.target.value, 10);
    onChange(stat, newValue);
  };

  return (
    <div className="stat-slider">
      <div className="stat-slider-header">
        <span className="stat-name" style={{ color }}>
          {STAT_DISPLAY_NAMES[stat]}
        </span>
        <span className="stat-value">
          {value} / {maxValue}
        </span>
      </div>

      <input
        type="range"
        min={1}
        max={maxValue}
        value={value}
        onChange={handleChange}
        className="stat-range"
        style={{
          '--stat-color': color,
          '--stat-percentage': `${percentage}%`
        } as React.CSSProperties}
      />

      <div className="stat-descriptor">
        {descriptor} ({percentage.toFixed(0)}%)
      </div>
    </div>
  );
};

interface StatSlidersProps {
  stats: {
    mind: number;
    body: number;
    spirit: number;
    skill: number;
    presence: number;
    insight: number;
  };
  rank: Rank;
  onChange: (stat: StatType, value: number) => void;
}

export const StatSliders: React.FC<StatSlidersProps> = ({
  stats,
  rank,
  onChange
}) => {
  const statOrder: StatType[] = ['body', 'mind', 'spirit', 'skill', 'presence', 'insight'];

  return (
    <div className="stat-sliders">
      <h3>Attributes</h3>
      <div className="sliders-grid">
        {statOrder.map(stat => (
          <StatSlider
            key={stat}
            stat={stat}
            value={stats[stat]}
            rank={rank}
            onChange={onChange}
          />
        ))}
      </div>
    </div>
  );
};

export default StatSliders;
