import { useRef } from 'react';
import {
  CharacterProfile,
  StatType,
  STAT_DISPLAY_NAMES,
  HEXAGON_STAT_ORDER,
  STAT_COLORS
} from '../types';
import { getStatDescriptor, getStatPercentage } from '../utils/statUtils';
import { exportToPng, generateFilename } from '../utils/exportUtils';

interface ParchmentExportProps {
  profile: CharacterProfile;
  onExport?: () => void;
}

export const ParchmentExport: React.FC<ParchmentExportProps> = ({
  profile,
  onExport
}) => {
  const parchmentRef = useRef<HTMLDivElement>(null);

  const handleExport = async () => {
    if (!parchmentRef.current) return;

    const filename = generateFilename(profile, 'png');
    const success = await exportToPng(parchmentRef.current, filename);

    if (success && onExport) {
      onExport();
    }
  };

  return (
    <div className="parchment-export-container">
      <button onClick={handleExport} className="btn-export">
        Generate Parchment Image
      </button>

      <div className="parchment-preview-wrapper">
        <div ref={parchmentRef} className="parchment-document">
          {/* Left side - Hexagon Graph */}
          <div className="parchment-left">
            <ParchmentHexagon stats={profile.stats} rank={profile.rank} />
          </div>

          {/* Right side - Text content */}
          <div className="parchment-right">
            <h2 className="parchment-title">Assessment Record</h2>

            <div className="parchment-metadata">
              <p><strong>Subject:</strong> {profile.name}</p>
              <p><strong>Rank:</strong> {profile.rank}</p>
              <p><strong>Age:</strong> {profile.age} years</p>
              <p><strong>Class:</strong> {profile.classOccupation}</p>
              <p><strong>Affiliation:</strong> {profile.affiliation}</p>
            </div>

            <h3 className="parchment-section-title">Attribute Assessment</h3>

            <div className="parchment-stats">
              {(['mind', 'body', 'spirit', 'skill', 'presence', 'insight'] as StatType[]).map(stat => (
                <div key={stat} className="parchment-stat-row">
                  <span
                    className="parchment-stat-name"
                    style={{ color: STAT_COLORS[stat] }}
                  >
                    {STAT_DISPLAY_NAMES[stat]}:
                  </span>
                  <span className="parchment-stat-value">
                    {getStatDescriptor(profile.stats[stat], profile.rank)}
                  </span>
                </div>
              ))}
            </div>

            <div className="parchment-footer">
              <p><strong>Date:</strong> {profile.assessment.date}</p>
              <p><strong>Assessed by:</strong> {profile.assessment.assessingMage}</p>
              <p className="parchment-seal">[{profile.assessment.mageSeal}]</p>
            </div>
          </div>

          {/* Margin notes */}
          {profile.assessment.notes && (
            <div className="parchment-margin-notes">
              {profile.assessment.notes}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// SVG-based hexagon for parchment export (more reliable than canvas for html-to-image)
interface ParchmentHexagonProps {
  stats: CharacterProfile['stats'];
  rank: CharacterProfile['rank'];
}

const ParchmentHexagon: React.FC<ParchmentHexagonProps> = ({ stats, rank }) => {
  const size = 280;
  const centerX = size / 2;
  const centerY = size / 2;
  const maxRadius = size * 0.38;
  const labelRadius = size * 0.46;

  // Calculate hex points for grid
  const getHexPoints = (radius: number): string => {
    const points: string[] = [];
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 2) - (i * Math.PI / 3);
      const x = centerX + radius * Math.cos(angle);
      const y = centerY - radius * Math.sin(angle);
      points.push(`${x},${y}`);
    }
    return points.join(' ');
  };

  // Calculate stat polygon points
  const getStatPoints = (): string => {
    const points: string[] = [];
    for (let i = 0; i < 6; i++) {
      const stat = HEXAGON_STAT_ORDER[i];
      const percentage = getStatPercentage(stats[stat], rank) / 100;
      const radius = maxRadius * Math.max(0.05, percentage);
      const angle = (Math.PI / 2) - (i * Math.PI / 3);
      const x = centerX + radius * Math.cos(angle);
      const y = centerY - radius * Math.sin(angle);
      points.push(`${x},${y}`);
    }
    return points.join(' ');
  };

  // Get spoke lines
  const getSpokeLines = () => {
    const lines = [];
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 2) - (i * Math.PI / 3);
      const x = centerX + maxRadius * Math.cos(angle);
      const y = centerY - maxRadius * Math.sin(angle);
      lines.push({ x1: centerX, y1: centerY, x2: x, y2: y });
    }
    return lines;
  };

  // Get label positions
  const getLabelPositions = () => {
    const positions = [];
    for (let i = 0; i < 6; i++) {
      const stat = HEXAGON_STAT_ORDER[i];
      const angle = (Math.PI / 2) - (i * Math.PI / 3);
      const x = centerX + labelRadius * Math.cos(angle);
      const y = centerY - labelRadius * Math.sin(angle);
      positions.push({ stat, x, y });
    }
    return positions;
  };

  // Get vertex dot positions
  const getVertexDots = () => {
    const dots = [];
    for (let i = 0; i < 6; i++) {
      const stat = HEXAGON_STAT_ORDER[i];
      const percentage = getStatPercentage(stats[stat], rank) / 100;
      const radius = maxRadius * Math.max(0.05, percentage);
      const angle = (Math.PI / 2) - (i * Math.PI / 3);
      const x = centerX + radius * Math.cos(angle);
      const y = centerY - radius * Math.sin(angle);
      dots.push({ stat, x, y });
    }
    return dots;
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="parchment-hexagon-svg"
    >
      {/* Grid lines - concentric hexagons */}
      {[0.25, 0.5, 0.75, 1.0].map((pct, idx) => (
        <polygon
          key={idx}
          points={getHexPoints(maxRadius * pct)}
          fill="none"
          stroke="rgba(139, 69, 19, 0.25)"
          strokeWidth="1"
        />
      ))}

      {/* Spoke lines */}
      {getSpokeLines().map((line, idx) => (
        <line
          key={idx}
          x1={line.x1}
          y1={line.y1}
          x2={line.x2}
          y2={line.y2}
          stroke="rgba(139, 69, 19, 0.25)"
          strokeWidth="1"
        />
      ))}

      {/* Stat polygon fill */}
      <polygon
        points={getStatPoints()}
        fill="rgba(139, 69, 19, 0.2)"
        stroke="rgba(139, 69, 19, 0.6)"
        strokeWidth="2"
      />

      {/* Vertex dots */}
      {getVertexDots().map((dot, idx) => (
        <circle
          key={idx}
          cx={dot.x}
          cy={dot.y}
          r="5"
          fill={STAT_COLORS[dot.stat]}
          fillOpacity="0.9"
          stroke={STAT_COLORS[dot.stat]}
          strokeWidth="1"
        />
      ))}

      {/* Labels */}
      {getLabelPositions().map((pos, idx) => (
        <text
          key={idx}
          x={pos.x}
          y={pos.y}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={STAT_COLORS[pos.stat]}
          fontSize="12"
          fontFamily="'IM Fell English', 'Cormorant Garamond', serif"
        >
          {STAT_DISPLAY_NAMES[pos.stat]}
        </text>
      ))}
    </svg>
  );
};

export default ParchmentExport;
