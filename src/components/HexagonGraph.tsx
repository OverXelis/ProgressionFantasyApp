import React, { useRef, useEffect } from 'react';
import {
  CharacterStats,
  Rank,
  HEXAGON_STAT_ORDER,
  STAT_COLORS,
  STAT_DISPLAY_NAMES,
  StatType
} from '../types';
import { getStatPercentage } from '../utils/statUtils';

interface HexagonGraphProps {
  stats: CharacterStats;
  rank: Rank;
  size?: number;
  showLabels?: boolean;
  inkStyle?: boolean;
}

export const HexagonGraph: React.FC<HexagonGraphProps> = ({
  stats,
  rank,
  size = 300,
  showLabels = true,
  inkStyle = true
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size with device pixel ratio for sharp rendering
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.scale(dpr, dpr);

    // Clear canvas
    ctx.clearRect(0, 0, size, size);

    const centerX = size / 2;
    const centerY = size / 2;
    const maxRadius = size * 0.38;
    const labelRadius = size * 0.46;

    // Draw background hex grid lines (for reference)
    drawHexGrid(ctx, centerX, centerY, maxRadius);

    // Draw the stat hexagon with ink-like fill
    drawStatHexagon(ctx, centerX, centerY, maxRadius, stats, rank, inkStyle);

    // Draw labels if enabled
    if (showLabels) {
      drawLabels(ctx, centerX, centerY, labelRadius);
    }
  }, [stats, rank, size, showLabels, inkStyle]);

  return (
    <canvas
      ref={canvasRef}
      className="hexagon-graph"
      style={{ display: 'block' }}
    />
  );
};

function drawHexGrid(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  maxRadius: number
) {
  // Draw concentric hex guides (at 25%, 50%, 75%, 100%)
  const guidePercentages = [0.25, 0.5, 0.75, 1.0];

  ctx.strokeStyle = 'rgba(139, 69, 19, 0.2)';
  ctx.lineWidth = 1;

  for (const pct of guidePercentages) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 2) - (i * Math.PI / 3);
      const x = centerX + maxRadius * pct * Math.cos(angle);
      const y = centerY - maxRadius * pct * Math.sin(angle);

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.closePath();
    ctx.stroke();
  }

  // Draw spoke lines from center to each vertex
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 2) - (i * Math.PI / 3);
    const x = centerX + maxRadius * Math.cos(angle);
    const y = centerY - maxRadius * Math.sin(angle);

    ctx.moveTo(centerX, centerY);
    ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawStatHexagon(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  maxRadius: number,
  stats: CharacterStats,
  rank: Rank,
  inkStyle: boolean
) {
  const points: { x: number; y: number; stat: StatType }[] = [];

  // Calculate points for each stat
  for (let i = 0; i < 6; i++) {
    const stat = HEXAGON_STAT_ORDER[i];
    const percentage = getStatPercentage(stats[stat], rank) / 100;
    const radius = maxRadius * Math.max(0.05, percentage); // Min 5% to show something

    // Angle: start from top (90°), go clockwise
    const angle = (Math.PI / 2) - (i * Math.PI / 3);
    const x = centerX + radius * Math.cos(angle);
    const y = centerY - radius * Math.sin(angle);

    points.push({ x, y, stat });
  }

  // Create gradient fill with ink-like appearance
  if (inkStyle) {
    // Draw filled area with semi-transparent gradient
    ctx.beginPath();
    points.forEach((point, i) => {
      if (i === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    });
    ctx.closePath();

    // Create radial gradient for ink-wash effect
    const gradient = ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, maxRadius
    );
    gradient.addColorStop(0, 'rgba(139, 69, 19, 0.1)');
    gradient.addColorStop(0.5, 'rgba(139, 69, 19, 0.25)');
    gradient.addColorStop(1, 'rgba(139, 69, 19, 0.4)');

    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw colored edges for each stat with ink-like strokes
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i < 6; i++) {
      const current = points[i];
      const next = points[(i + 1) % 6];
      const stat = HEXAGON_STAT_ORDER[i];

      // Create gradient between two stat colors
      const nextStat = HEXAGON_STAT_ORDER[(i + 1) % 6];
      const gradientLine = ctx.createLinearGradient(
        current.x, current.y,
        next.x, next.y
      );

      const color1 = hexToRgba(STAT_COLORS[stat], 0.8);
      const color2 = hexToRgba(STAT_COLORS[nextStat], 0.8);

      gradientLine.addColorStop(0, color1);
      gradientLine.addColorStop(1, color2);

      ctx.strokeStyle = gradientLine;
      ctx.beginPath();
      ctx.moveTo(current.x, current.y);
      ctx.lineTo(next.x, next.y);
      ctx.stroke();
    }

    // Draw vertex dots with stat colors
    for (let i = 0; i < 6; i++) {
      const point = points[i];
      const stat = HEXAGON_STAT_ORDER[i];
      const color = STAT_COLORS[stat];

      ctx.beginPath();
      ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(color, 0.9);
      ctx.fill();
      ctx.strokeStyle = hexToRgba(color, 1);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  } else {
    // Simple solid fill for non-ink style
    ctx.beginPath();
    points.forEach((point, i) => {
      if (i === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    });
    ctx.closePath();

    ctx.fillStyle = 'rgba(139, 69, 19, 0.3)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(139, 69, 19, 0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawLabels(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  labelRadius: number
) {
  ctx.font = '12px "IM Fell English", "Cormorant Garamond", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < 6; i++) {
    const stat = HEXAGON_STAT_ORDER[i];
    const angle = (Math.PI / 2) - (i * Math.PI / 3);
    const x = centerX + labelRadius * Math.cos(angle);
    const y = centerY - labelRadius * Math.sin(angle);

    const color = STAT_COLORS[stat];

    // Draw text with slight shadow for readability
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fillText(STAT_DISPLAY_NAMES[stat], x + 1, y + 1);

    ctx.fillStyle = color;
    ctx.fillText(STAT_DISPLAY_NAMES[stat], x, y);
  }
}

function hexToRgba(hex: string, alpha: number): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return `rgba(0, 0, 0, ${alpha})`;

  const r = parseInt(result[1], 16);
  const g = parseInt(result[2], 16);
  const b = parseInt(result[3], 16);

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default HexagonGraph;
