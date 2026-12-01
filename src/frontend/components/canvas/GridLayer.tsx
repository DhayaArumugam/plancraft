"use client";

import React, { useMemo } from "react";
import { Layer, Line, Rect } from "react-konva";

interface GridLayerProps {
  width: number;
  height: number;
  gridSize: number;
  showGrid: boolean;
}

export function GridLayer({
  width,
  height,
  gridSize,
  showGrid,
}: GridLayerProps) {
  const { minorLines, majorLines } = useMemo(() => {
    const minor: number[][] = [];
    const major: number[][] = [];
    if (!showGrid || gridSize <= 0) return { minorLines: minor, majorLines: major };

    const majorStep = gridSize >= 100 ? gridSize : gridSize * 4;

    for (let x = 0; x <= width; x += gridSize) {
      if (x % majorStep === 0) {
        major.push([x, 0, x, height]);
      } else {
        minor.push([x, 0, x, height]);
      }
    }

    for (let y = 0; y <= height; y += gridSize) {
      if (y % majorStep === 0) {
        major.push([0, y, width, y]);
      } else {
        minor.push([0, y, width, y]);
      }
    }

    return { minorLines: minor, majorLines: major };
  }, [gridSize, height, showGrid, width]);

  return (
    <Layer listening={false}>
      <Rect
        x={0}
        y={0}
        width={width}
        height={height}
        fill="#ffffff"
        stroke="#cbd5e1"
        strokeWidth={2}
      />
      {minorLines.map((points, idx) => (
        <Line
          key={`min-${idx}`}
          points={points}
          stroke="#f1f5f9"
          strokeWidth={1}
        />
      ))}
      {majorLines.map((points, idx) => (
        <Line
          key={`maj-${idx}`}
          points={points}
          stroke="#e2e8f0"
          strokeWidth={1.2}
        />
      ))}
    </Layer>
  );
}
