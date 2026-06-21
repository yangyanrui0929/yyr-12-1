import { useRef, useEffect, useCallback } from 'react';
import { useEditorStore } from '../store/editorStore.js';
import {
  drawGrid,
  drawBall,
  drawTrail,
  drawHoverIndicator,
  screenToGrid,
} from '../engine/renderer.js';
import {
  stepPhysics,
  checkGoal,
  isSimulationStopped,
  defaultPhysicsConfig,
} from '../engine/physics.js';
import type { Vector2 } from '@shared/types.js';

export function EditorCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const renderAnimationRef = useRef<number>();
  const physicsAnimationRef = useRef<number>();
  const isDraggingRef = useRef(false);
  const lastEditCellRef = useRef<Vector2 | null>(null);
  const physicsStateRef = useRef<{
    position: Vector2;
    velocity: Vector2;
  } | null>(null);
  const trailRef = useRef<Vector2[]>([]);
  const frameCountRef = useRef(0);

  const {
    levelData,
    currentTool,
    toolConfig,
    viewMode,
    zoom,
    offset,
    hoveredCell,
    setHoveredCell,
    isSimulating,
    ballPosition,
    trail,
    setBallPosition,
    setBallVelocity,
    setSimulationStatus,
    stopSimulation,
    updateHeightMap,
    addGroove,
    removeGroove,
    addBarrier,
    setBallStart,
    setTargetHole,
    pushHistory,
    resetSimulation,
  } = useEditorStore();

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !levelData) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = container.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#1a1815';
    ctx.fillRect(0, 0, width, height);

    const bgGradient = ctx.createRadialGradient(
      width / 2,
      height / 2,
      0,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.7
    );
    bgGradient.addColorStop(0, '#2d2a26');
    bgGradient.addColorStop(1, '#0f0e0c');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    const config = {
      cellSize: levelData.cellSize,
      viewMode,
      zoom,
      offset,
      showGrid: true,
    };

    drawGrid(ctx, levelData, config, width, height);

    const displayTrail = isSimulating ? trailRef.current : trail;
    if (displayTrail.length > 0) {
      drawTrail(ctx, displayTrail, levelData, config, width, height);
    }

    const displayBall = isSimulating ? physicsStateRef.current?.position : ballPosition;
    if (displayBall) {
      drawBall(ctx, displayBall, levelData, config, width, height);
    }

    if (!isSimulating && hoveredCell) {
      drawHoverIndicator(
        ctx,
        { x: Math.floor(hoveredCell.x), y: Math.floor(hoveredCell.y) },
        currentTool,
        toolConfig.brushSize,
        levelData,
        config,
        width,
        height
      );
    }
  }, [
    levelData,
    viewMode,
    zoom,
    offset,
    hoveredCell,
    isSimulating,
    ballPosition,
    trail,
    currentTool,
    toolConfig.brushSize,
  ]);

  useEffect(() => {
    let running = true;

    const animate = () => {
      if (!running) return;
      render();
      renderAnimationRef.current = requestAnimationFrame(animate);
    };

    renderAnimationRef.current = requestAnimationFrame(animate);

    return () => {
      running = false;
      if (renderAnimationRef.current) {
        cancelAnimationFrame(renderAnimationRef.current);
      }
    };
  }, [render]);

  useEffect(() => {
    if (!isSimulating || !levelData) {
      physicsStateRef.current = null;
      return;
    }



    const startPos = levelData.ballStart.position;
    physicsStateRef.current = {
      position: { ...startPos },
      velocity: { x: 0, y: 0 },
    };
    trailRef.current = [{ ...startPos }];
    frameCountRef.current = 0;

    let lastTime = performance.now();
    let accumulator = 0;
    const fixedTimeStep = 1000 / 60;

    const simulate = (currentTime: number) => {
      if (!physicsStateRef.current || !levelData) return;

      const deltaTime = currentTime - lastTime;
      lastTime = currentTime;
      accumulator += Math.min(deltaTime, 50);

      let stopped = false;
      let success = false;

      while (accumulator >= fixedTimeStep) {
        const result = stepPhysics(
          physicsStateRef.current,
          levelData.heightMap,
          levelData.gridSize.width,
          levelData.gridSize.height,
          levelData.grooves,
          levelData.barriers,
          defaultPhysicsConfig
        );
        physicsStateRef.current = result.state;
        accumulator -= fixedTimeStep;
        frameCountRef.current++;

        if (frameCountRef.current % 2 === 0) {
          trailRef.current.push({ ...physicsStateRef.current.position });
        }

        if (
          checkGoal(
            physicsStateRef.current.position,
            levelData.targetHole,
            physicsStateRef.current.velocity
          )
        ) {
          success = true;
          stopped = true;
          break;
        }

        if (
          isSimulationStopped(physicsStateRef.current.velocity, 0.02) &&
          frameCountRef.current > 120
        ) {
          stopped = true;
          break;
        }

        if (frameCountRef.current > 5000) {
          stopped = true;
          break;
        }
      }

      if (stopped) {
        const finalPos = { ...physicsStateRef.current.position };
        const finalVel = { ...physicsStateRef.current.velocity };
        const finalTrail = [...trailRef.current];
        const finalStatus = success ? 'success' : 'failed';

        setBallPosition(finalPos);
        setBallVelocity(finalVel);

        const stateUpdate: Record<string, unknown> = {
          isSimulating: false,
          simulationStatus: finalStatus,
          trail: finalTrail,
        };

        if (success) {
          const currentState = useEditorStore.getState();
          if (currentState.levelData) {
            stateUpdate.levelData = {
              ...currentState.levelData,
              bestTrail: finalTrail,
            };
          }
        }

        useEditorStore.setState(stateUpdate);
        return;
      }

      physicsAnimationRef.current = requestAnimationFrame(simulate);
    };

    physicsAnimationRef.current = requestAnimationFrame(simulate);

    return () => {
      if (physicsAnimationRef.current) {
        cancelAnimationFrame(physicsAnimationRef.current);
      }
    };
  }, [isSimulating, levelData, setBallPosition, setBallVelocity, setSimulationStatus, stopSimulation]);

  useEffect(() => {
    const handleResize = () => render();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [render]);

  const getGridPosition = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>): Vector2 | null => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container || !levelData) return null;

      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const config = {
        cellSize: levelData.cellSize,
        viewMode,
        zoom,
        offset,
        showGrid: true,
      };

      return screenToGrid(x, y, rect.width, rect.height, levelData, config);
    },
    [levelData, viewMode, zoom, offset]
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const gridPos = getGridPosition(e);

    if (gridPos) {
      setHoveredCell(gridPos);

      if (isDraggingRef.current && !isSimulating) {
        const cellX = Math.floor(gridPos.x);
        const cellY = Math.floor(gridPos.y);

        const lastCell = lastEditCellRef.current;
        if (
          !lastCell ||
          lastCell.x !== cellX ||
          lastCell.y !== cellY
        ) {
          lastEditCellRef.current = { x: cellX, y: cellY };
          applyTool(cellX, cellY);
        }
      }
    } else {
      setHoveredCell(null);
    }
  };

  const applyTool = (x: number, y: number) => {
    if (!levelData || isSimulating) return;

    switch (currentTool) {
      case 'height':
        updateHeightMap(x, y, toolConfig.heightValue);
        break;
      case 'groove':
        addGroove(x, y);
        break;
      case 'eraser':
        removeGroove(x, y);
        {
          const brushSize = toolConfig.brushSize;
          const state = useEditorStore.getState();
          if (state.levelData) {
            const barriersToRemove: number[] = [];
            state.levelData.barriers.forEach((b, idx) => {
              const dist = Math.sqrt(
                (b.position.x - x) ** 2 + (b.position.y - y) ** 2
              );
              if (dist < brushSize) {
                barriersToRemove.push(idx);
              }
            });
            if (barriersToRemove.length > 0) {
              const newBarriers = state.levelData.barriers.filter(
                (_, idx) => !barriersToRemove.includes(idx)
              );
              useEditorStore.setState({
                levelData: {
                  ...state.levelData,
                  barriers: newBarriers,
                },
              });
            }
          }
        }
        break;
      default:
        break;
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isSimulating || !levelData) return;

    const gridPos = getGridPosition(e);
    if (!gridPos) return;

    const cellX = Math.floor(gridPos.x);
    const cellY = Math.floor(gridPos.y);

    if (currentTool === 'ballStart') {
      setBallStart({ x: cellX, y: cellY });
      pushHistory();
    } else if (currentTool === 'target') {
      setTargetHole({ x: cellX, y: cellY });
      pushHistory();
    } else if (currentTool === 'barrier') {
      addBarrier({
        position: { x: cellX, y: cellY },
        direction: toolConfig.barrierDirection,
        length: toolConfig.barrierLength,
      });
      pushHistory();
    } else {
      isDraggingRef.current = true;
      lastEditCellRef.current = { x: cellX, y: cellY };
      applyTool(cellX, cellY);
    }
  };

  const handleMouseUp = () => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      lastEditCellRef.current = null;
      pushHistory();
    }
  };

  const handleMouseLeave = () => {
    setHoveredCell(null);
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      lastEditCellRef.current = null;
      pushHistory();
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    useEditorStore.getState().setZoom(zoom + delta);
  };

  return (
    <div
      ref={containerRef}
      className="h-full w-full relative overflow-hidden"
      style={{ cursor: isSimulating ? 'default' : 'crosshair' }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0"
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onWheel={handleWheel}
      />

      {!levelData && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <p className="text-stone-500 text-lg mb-4">正在加载关卡...</p>
          </div>
        </div>
      )}
    </div>
  );
}
