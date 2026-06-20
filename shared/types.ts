export interface Vector2 {
  x: number;
  y: number;
}

export interface BallStart {
  position: Vector2;
}

export interface TargetHole {
  position: Vector2;
  radius: number;
}

export interface Barrier {
  position: Vector2;
  direction: 'horizontal' | 'vertical';
  length: number;
}

export interface LevelData {
  id: string;
  name: string;
  author: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  gridSize: {
    width: number;
    height: number;
  };
  cellSize: number;
  heightMap: number[][];
  grooves: Vector2[];
  barriers: Barrier[];
  ballStart: BallStart;
  targetHole: TargetHole;
  bestTrail?: Vector2[];
}

export interface LevelListItem {
  id: string;
  name: string;
  author: string;
  createdAt: string;
  gridSize: { width: number; height: number };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export type ToolType = 'height' | 'groove' | 'barrier' | 'target' | 'eraser' | 'ballStart';

export interface ToolConfig {
  type: ToolType;
  brushSize: number;
  heightValue: number;
  barrierDirection: 'horizontal' | 'vertical';
  barrierLength: number;
}
