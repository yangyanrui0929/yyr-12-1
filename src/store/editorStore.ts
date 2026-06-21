import { create } from 'zustand';
import type { LevelData, ToolType, ToolConfig, Vector2, Barrier } from '@shared/types.js';

interface HistoryState {
  heightMap: number[][];
  grooves: Vector2[];
  barriers: Barrier[];
  ballStart: { position: Vector2 };
  targetHole: { position: Vector2; radius: number };
}

interface EditorState {
  levelData: LevelData | null;
  currentTool: ToolType;
  toolConfig: ToolConfig;
  isSimulating: boolean;
  ballPosition: Vector2 | null;
  ballVelocity: Vector2;
  trail: Vector2[];
  simulationStatus: 'idle' | 'running' | 'success' | 'failed';
  history: HistoryState[];
  historyIndex: number;
  viewMode: 'top' | 'isometric';
  zoom: number;
  offset: Vector2;
  hoveredCell: Vector2 | null;
  showSaveDialog: boolean;
  showLoadDialog: boolean;

  setLevelData: (data: LevelData) => void;
  setCurrentTool: (tool: ToolType) => void;
  setToolConfig: (config: Partial<ToolConfig>) => void;
  updateHeightMap: (x: number, y: number, value: number) => void;
  addGroove: (x: number, y: number) => void;
  removeGroove: (x: number, y: number) => void;
  addBarrier: (barrier: Barrier) => void;
  removeBarrier: (index: number) => void;
  setBallStart: (position: Vector2) => void;
  setTargetHole: (position: Vector2) => void;
  startSimulation: () => void;
  stopSimulation: () => void;
  setBallPosition: (pos: Vector2) => void;
  setBallVelocity: (vel: Vector2) => void;
  addTrailPoint: (pos: Vector2) => void;
  setSimulationStatus: (status: 'idle' | 'running' | 'success' | 'failed') => void;
  resetSimulation: () => void;
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
  setViewMode: (mode: 'top' | 'isometric') => void;
  setZoom: (zoom: number) => void;
  setOffset: (offset: Vector2) => void;
  setHoveredCell: (cell: Vector2 | null) => void;
  setShowSaveDialog: (show: boolean) => void;
  setShowLoadDialog: (show: boolean) => void;
  createNewLevel: (width?: number, height?: number) => void;
}

function createEmptyHeightMap(width: number, height: number): number[][] {
  return Array(height).fill(null).map(() => Array(width).fill(5));
}

function cloneHistoryState(level: LevelData | null): HistoryState | null {
  if (!level) return null;
  return {
    heightMap: level.heightMap.map((row) => [...row]),
    grooves: level.grooves.map((g) => ({ ...g })),
    barriers: level.barriers.map((b) => ({ ...b, position: { ...b.position } })),
    ballStart: { position: { ...level.ballStart.position } },
    targetHole: {
      position: { ...level.targetHole.position },
      radius: level.targetHole.radius,
    },
  };
}

export const useEditorStore = create<EditorState>((set, get) => ({
  levelData: null,
  currentTool: 'height',
  toolConfig: {
    type: 'height',
    brushSize: 1,
    heightValue: 5,
    barrierDirection: 'horizontal',
    barrierLength: 3,
  },
  isSimulating: false,
  ballPosition: null,
  ballVelocity: { x: 0, y: 0 },
  trail: [],
  simulationStatus: 'idle',
  history: [],
  historyIndex: -1,
  viewMode: 'top',
  zoom: 1,
  offset: { x: 0, y: 0 },
  hoveredCell: null,
  showSaveDialog: false,
  showLoadDialog: false,

  setLevelData: (data) => {
    const historyState = cloneHistoryState(data);
    set({
      levelData: data,
      history: historyState ? [historyState] : [],
      historyIndex: 0,
      isSimulating: false,
      ballPosition: null,
      ballVelocity: { x: 0, y: 0 },
      trail: [],
      simulationStatus: 'idle',
    });
  },

  setCurrentTool: (tool) =>
    set((state) => ({
      currentTool: tool,
      toolConfig: { ...state.toolConfig, type: tool },
    })),

  setToolConfig: (config) =>
    set((state) => ({
      toolConfig: { ...state.toolConfig, ...config },
    })),

  updateHeightMap: (x, y, value) =>
    set((state) => {
      if (!state.levelData) return state;
      const { brushSize } = state.toolConfig;
      const newHeightMap = state.levelData.heightMap.map((row) => [...row]);
      const { height, width } = state.levelData.gridSize;

      for (let dy = -brushSize + 1; dy < brushSize; dy++) {
        for (let dx = -brushSize + 1; dx < brushSize; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < brushSize) {
              const factor = 1 - dist / brushSize;
              const currentValue = newHeightMap[ny][nx];
              const targetValue = Math.max(0, Math.min(10, value));
              newHeightMap[ny][nx] = Math.round(
                currentValue + (targetValue - currentValue) * factor
              );
            }
          }
        }
      }

      return {
        levelData: { ...state.levelData, heightMap: newHeightMap },
      };
    }),

  addGroove: (x, y) =>
    set((state) => {
      if (!state.levelData) return state;
      const { brushSize } = state.toolConfig;
      const { height, width } = state.levelData.gridSize;
      const existingGrooves = [...state.levelData.grooves];

      for (let dy = -brushSize + 1; dy < brushSize; dy++) {
        for (let dx = -brushSize + 1; dx < brushSize; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < brushSize) {
              const exists = existingGrooves.some(
                (g) => g.x === nx && g.y === ny
              );
              if (!exists) {
                existingGrooves.push({ x: nx, y: ny });
              }
            }
          }
        }
      }

      return {
        levelData: {
          ...state.levelData,
          grooves: existingGrooves,
        },
      };
    }),

  removeGroove: (x, y) =>
    set((state) => {
      if (!state.levelData) return state;
      const { brushSize } = state.toolConfig;
      return {
        levelData: {
          ...state.levelData,
          grooves: state.levelData.grooves.filter((g) => {
            const dist = Math.sqrt((g.x - x) ** 2 + (g.y - y) ** 2);
            return dist >= brushSize;
          }),
        },
      };
    }),

  addBarrier: (barrier) =>
    set((state) => {
      if (!state.levelData) return state;
      return {
        levelData: {
          ...state.levelData,
          barriers: [...state.levelData.barriers, barrier],
        },
      };
    }),

  removeBarrier: (index) =>
    set((state) => {
      if (!state.levelData) return state;
      const newBarriers = [...state.levelData.barriers];
      newBarriers.splice(index, 1);
      return {
        levelData: {
          ...state.levelData,
          barriers: newBarriers,
        },
      };
    }),

  setBallStart: (position) =>
    set((state) => {
      if (!state.levelData) return state;
      return {
        levelData: {
          ...state.levelData,
          ballStart: { position },
        },
      };
    }),

  setTargetHole: (position) =>
    set((state) => {
      if (!state.levelData) return state;
      return {
        levelData: {
          ...state.levelData,
          targetHole: {
            ...state.levelData.targetHole,
            position,
          },
        },
      };
    }),

  startSimulation: () =>
    set((state) => {
      if (!state.levelData) return state;
      return {
        isSimulating: true,
        ballPosition: { ...state.levelData.ballStart.position },
        ballVelocity: { x: 0, y: 0 },
        trail: [{ ...state.levelData.ballStart.position }],
        simulationStatus: 'running',
      };
    }),

  stopSimulation: () =>
    set({
      isSimulating: false,
      simulationStatus: 'idle',
    }),

  setBallPosition: (pos) => set({ ballPosition: pos }),
  setBallVelocity: (vel) => set({ ballVelocity: vel }),

  addTrailPoint: (pos) =>
    set((state) => ({
      trail: [...state.trail, { ...pos }],
    })),

  setSimulationStatus: (status) => set({ simulationStatus: status }),

  resetSimulation: () =>
    set((state) => {
      if (!state.levelData) return state;
      return {
        isSimulating: false,
        ballPosition: null,
        ballVelocity: { x: 0, y: 0 },
        trail: [],
        simulationStatus: 'idle',
      };
    }),

  pushHistory: () =>
    set((state) => {
      const historyState = cloneHistoryState(state.levelData);
      if (!historyState) return state;

      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(historyState);

      return {
        history: newHistory,
        historyIndex: newHistory.length - 1,
      };
    }),

  undo: () =>
    set((state) => {
      if (state.historyIndex <= 0 || !state.levelData) return state;
      const newIndex = state.historyIndex - 1;
      const historyState = state.history[newIndex];
      return {
        historyIndex: newIndex,
        levelData: {
          ...state.levelData,
          heightMap: historyState.heightMap.map((row) => [...row]),
          grooves: historyState.grooves.map((g) => ({ ...g })),
          barriers: historyState.barriers.map((b) => ({
            ...b,
            position: { ...b.position },
          })),
          ballStart: { position: { ...historyState.ballStart.position } },
          targetHole: {
            position: { ...historyState.targetHole.position },
            radius: historyState.targetHole.radius,
          },
        },
      };
    }),

  redo: () =>
    set((state) => {
      if (
        state.historyIndex >= state.history.length - 1 ||
        !state.levelData
      )
        return state;
      const newIndex = state.historyIndex + 1;
      const historyState = state.history[newIndex];
      return {
        historyIndex: newIndex,
        levelData: {
          ...state.levelData,
          heightMap: historyState.heightMap.map((row) => [...row]),
          grooves: historyState.grooves.map((g) => ({ ...g })),
          barriers: historyState.barriers.map((b) => ({
            ...b,
            position: { ...b.position },
          })),
          ballStart: { position: { ...historyState.ballStart.position } },
          targetHole: {
            position: { ...historyState.targetHole.position },
            radius: historyState.targetHole.radius,
          },
        },
      };
    }),

  setViewMode: (mode) => set({ viewMode: mode }),
  setZoom: (zoom) => set({ zoom: Math.max(0.25, Math.min(3, zoom)) }),
  setOffset: (offset) => set({ offset }),
  setHoveredCell: (cell) => set({ hoveredCell: cell }),
  setShowSaveDialog: (show) => set({ showSaveDialog: show }),
  setShowLoadDialog: (show) => set({ showLoadDialog: show }),

  createNewLevel: (width = 12, height = 10) => {
    const newLevel: LevelData = {
      id: '',
      name: '未命名关卡',
      author: '',
      description: '',
      createdAt: '',
      updatedAt: '',
      gridSize: { width, height },
      cellSize: 50,
      heightMap: createEmptyHeightMap(width, height),
      grooves: [],
      barriers: [],
      ballStart: { position: { x: 1, y: 1 } },
      targetHole: { position: { x: width - 2, y: height - 2 }, radius: 0.8 },
    };
    get().setLevelData(newLevel);
  },
}));
