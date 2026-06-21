import type { LevelData, Vector2, ToolType } from '@shared/types.js';

export interface RenderConfig {
  cellSize: number;
  viewMode: 'top' | 'isometric';
  zoom: number;
  offset: Vector2;
  showGrid: boolean;
}

const HEIGHT_COLORS = [
  '#1a1815',
  '#2d2a26',
  '#3d3830',
  '#4d473d',
  '#5d5648',
  '#6d6454',
  '#7d7260',
  '#9d8d72',
  '#b8a98f',
  '#d4c9b5',
  '#e8dfd0',
];

function getHeightColor(height: number): string {
  const index = Math.max(0, Math.min(10, Math.round(height)));
  return HEIGHT_COLORS[index];
}

function lerpColor(color1: string, color2: string, t: number): string {
  const r1 = parseInt(color1.slice(1, 3), 16);
  const g1 = parseInt(color1.slice(3, 5), 16);
  const b1 = parseInt(color1.slice(5, 7), 16);
  const r2 = parseInt(color2.slice(1, 3), 16);
  const g2 = parseInt(color2.slice(3, 5), 16);
  const b2 = parseInt(color2.slice(5, 7), 16);

  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);

  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function getInterpolatedHeightColor(height: number): string {
  const h = Math.max(0, Math.min(10, height));
  const lower = Math.floor(h);
  const upper = Math.ceil(h);
  const t = h - lower;

  if (t === 0) return HEIGHT_COLORS[lower];
  return lerpColor(HEIGHT_COLORS[lower], HEIGHT_COLORS[upper], t);
}

export function drawGrid(
  ctx: CanvasRenderingContext2D,
  levelData: LevelData,
  config: RenderConfig,
  canvasWidth: number,
  canvasHeight: number
) {
  const { gridSize, heightMap, grooves, barriers, ballStart, targetHole } = levelData;
  const { cellSize, zoom, offset, showGrid } = config;

  const totalWidth = gridSize.width * cellSize * zoom;
  const totalHeight = gridSize.height * cellSize * zoom;

  const startX = (canvasWidth - totalWidth) / 2 + offset.x * zoom;
  const startY = (canvasHeight - totalHeight) / 2 + offset.y * zoom;

  ctx.save();

  for (let y = 0; y < gridSize.height; y++) {
    for (let x = 0; x < gridSize.width; x++) {
      const height = heightMap[y]?.[x] ?? 5;
      const px = startX + x * cellSize * zoom;
      const py = startY + y * cellSize * zoom;
      const size = cellSize * zoom;

      const baseColor = getHeightColor(height);

      const gradient = ctx.createLinearGradient(px, py, px + size, py + size);
      gradient.addColorStop(0, lightenColor(baseColor, 0.15));
      gradient.addColorStop(0.5, baseColor);
      gradient.addColorStop(1, darkenColor(baseColor, 0.15));

      ctx.fillStyle = gradient;
      ctx.fillRect(px, py, size, size);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(px, py + size - 2 * zoom, size, 2 * zoom);
      ctx.fillRect(px + size - 2 * zoom, py, 2 * zoom, size);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.fillRect(px, py, size, 2 * zoom);
      ctx.fillRect(px, py, 2 * zoom, size);
    }
  }

  grooves.forEach((groove) => {
    const px = startX + groove.x * cellSize * zoom;
    const py = startY + groove.y * cellSize * zoom;
    const size = cellSize * zoom;

    const grooveGradient = ctx.createRadialGradient(
      px + size / 2,
      py + size / 2,
      0,
      px + size / 2,
      py + size / 2,
      size / 2
    );
    grooveGradient.addColorStop(0, '#0a0907');
    grooveGradient.addColorStop(0.6, '#1a1815');
    grooveGradient.addColorStop(1, 'rgba(26, 24, 21, 0)');

    ctx.fillStyle = grooveGradient;
    ctx.fillRect(px, py, size, size);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.ellipse(px + size / 2, py + size / 2, size * 0.35, size * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  barriers.forEach((barrier) => {
    const bx = startX + (barrier.position.x + 0.5) * cellSize * zoom;
    const by = startY + (barrier.position.y + 0.5) * cellSize * zoom;
    const length = barrier.length * cellSize * zoom;
    const width = 6 * zoom;

    ctx.save();
    ctx.translate(bx, by);

    if (barrier.direction === 'vertical') {
      ctx.rotate(Math.PI / 2);
    }

    const barrierGradient = ctx.createLinearGradient(0, -width / 2, 0, width / 2);
    barrierGradient.addColorStop(0, '#8a7e6a');
    barrierGradient.addColorStop(0.3, '#b8a98f');
    barrierGradient.addColorStop(0.7, '#6d6454');
    barrierGradient.addColorStop(1, '#4d473d');

    ctx.fillStyle = barrierGradient;
    ctx.fillRect(-length / 2, -width / 2, length, width);

    ctx.strokeStyle = '#3d3830';
    ctx.lineWidth = 1 * zoom;
    ctx.strokeRect(-length / 2, -width / 2, length, width);

    ctx.restore();
  });

  if (showGrid) {
    ctx.strokeStyle = 'rgba(212, 168, 83, 0.15)';
    ctx.lineWidth = 0.5 * zoom;

    for (let x = 0; x <= gridSize.width; x++) {
      const px = startX + x * cellSize * zoom;
      ctx.beginPath();
      ctx.moveTo(px, startY);
      ctx.lineTo(px, startY + totalHeight);
      ctx.stroke();
    }

    for (let y = 0; y <= gridSize.height; y++) {
      const py = startY + y * cellSize * zoom;
      ctx.beginPath();
      ctx.moveTo(startX, py);
      ctx.lineTo(startX + totalWidth, py);
      ctx.stroke();
    }
  }

  const targetX = startX + (targetHole.position.x + 0.5) * cellSize * zoom;
  const targetY = startY + (targetHole.position.y + 0.5) * cellSize * zoom;
  const targetRadius = targetHole.radius * cellSize * zoom;

  const targetGlow = ctx.createRadialGradient(
    targetX,
    targetY,
    0,
    targetX,
    targetY,
    targetRadius * 2
  );
  targetGlow.addColorStop(0, 'rgba(90, 114, 71, 0.6)');
  targetGlow.addColorStop(0.5, 'rgba(90, 114, 71, 0.2)');
  targetGlow.addColorStop(1, 'rgba(90, 114, 71, 0)');
  ctx.fillStyle = targetGlow;
  ctx.beginPath();
  ctx.arc(targetX, targetY, targetRadius * 2, 0, Math.PI * 2);
  ctx.fill();

  const holeGradient = ctx.createRadialGradient(
    targetX,
    targetY,
    0,
    targetX,
    targetY,
    targetRadius
  );
  holeGradient.addColorStop(0, '#050403');
  holeGradient.addColorStop(0.7, '#0f0e0c');
  holeGradient.addColorStop(1, '#1a1815');
  ctx.fillStyle = holeGradient;
  ctx.beginPath();
  ctx.arc(targetX, targetY, targetRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#5a7247';
  ctx.lineWidth = 2 * zoom;
  ctx.beginPath();
  ctx.arc(targetX, targetY, targetRadius, 0, Math.PI * 2);
  ctx.stroke();

  const startXPos = startX + (ballStart.position.x + 0.5) * cellSize * zoom;
  const startYPos = startY + (ballStart.position.y + 0.5) * cellSize * zoom;
  const startRadius = 0.4 * cellSize * zoom;

  const startGlow = ctx.createRadialGradient(
    startXPos,
    startYPos,
    0,
    startXPos,
    startYPos,
    startRadius * 1.8
  );
  startGlow.addColorStop(0, 'rgba(212, 168, 83, 0.4)');
  startGlow.addColorStop(1, 'rgba(212, 168, 83, 0)');
  ctx.fillStyle = startGlow;
  ctx.beginPath();
  ctx.arc(startXPos, startYPos, startRadius * 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#d4a853';
  ctx.lineWidth = 2 * zoom;
  ctx.setLineDash([4 * zoom, 4 * zoom]);
  ctx.beginPath();
  ctx.arc(startXPos, startYPos, startRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#d4a853';
  ctx.font = `${12 * zoom}px Cinzel, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('起', startXPos, startYPos + 4 * zoom);

  ctx.restore();

  return { startX, startY, cellSize: cellSize * zoom };
}

export function drawBall(
  ctx: CanvasRenderingContext2D,
  position: Vector2,
  levelData: LevelData,
  config: RenderConfig,
  canvasWidth: number,
  canvasHeight: number
) {
  const { cellSize, zoom, offset } = config;
  const { gridSize } = levelData;

  const totalWidth = gridSize.width * cellSize * zoom;
  const totalHeight = gridSize.height * cellSize * zoom;

  const startX = (canvasWidth - totalWidth) / 2 + offset.x * zoom;
  const startY = (canvasHeight - totalHeight) / 2 + offset.y * zoom;

  const ballX = startX + (position.x + 0.5) * cellSize * zoom;
  const ballY = startY + (position.y + 0.5) * cellSize * zoom;
  const ballRadius = 0.3 * cellSize * zoom;

  const ballShadow = ctx.createRadialGradient(
    ballX + 2 * zoom,
    ballY + 2 * zoom,
    0,
    ballX + 2 * zoom,
    ballY + 2 * zoom,
    ballRadius
  );
  ballShadow.addColorStop(0, 'rgba(0, 0, 0, 0.4)');
  ballShadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = ballShadow;
  ctx.beginPath();
  ctx.arc(ballX + 2 * zoom, ballY + 2 * zoom, ballRadius, 0, Math.PI * 2);
  ctx.fill();

  const ballGradient = ctx.createRadialGradient(
    ballX - ballRadius * 0.3,
    ballY - ballRadius * 0.3,
    0,
    ballX,
    ballY,
    ballRadius
  );
  ballGradient.addColorStop(0, '#fff4d6');
  ballGradient.addColorStop(0.3, '#e6c97a');
  ballGradient.addColorStop(0.6, '#d4a853');
  ballGradient.addColorStop(1, '#8a6a2a');

  ctx.fillStyle = ballGradient;
  ctx.beginPath();
  ctx.arc(ballX, ballY, ballRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.beginPath();
  ctx.arc(
    ballX - ballRadius * 0.3,
    ballY - ballRadius * 0.3,
    ballRadius * 0.25,
    0,
    Math.PI * 2
  );
  ctx.fill();

  const ballGlow = ctx.createRadialGradient(
    ballX,
    ballY,
    ballRadius,
    ballX,
    ballY,
    ballRadius * 1.8
  );
  ballGlow.addColorStop(0, 'rgba(212, 168, 83, 0.3)');
  ballGlow.addColorStop(1, 'rgba(212, 168, 83, 0)');
  ctx.fillStyle = ballGlow;
  ctx.beginPath();
  ctx.arc(ballX, ballY, ballRadius * 1.8, 0, Math.PI * 2);
  ctx.fill();
}

export function drawTrail(
  ctx: CanvasRenderingContext2D,
  trail: Vector2[],
  levelData: LevelData,
  config: RenderConfig,
  canvasWidth: number,
  canvasHeight: number
) {
  if (trail.length < 2) return;

  const { cellSize, zoom, offset } = config;
  const { gridSize } = levelData;

  const totalWidth = gridSize.width * cellSize * zoom;
  const totalHeight = gridSize.height * cellSize * zoom;

  const startX = (canvasWidth - totalWidth) / 2 + offset.x * zoom;
  const startY = (canvasHeight - totalHeight) / 2 + offset.y * zoom;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = 1; i < trail.length; i++) {
    const alpha = (i / trail.length) * 0.7;
    const width = (i / trail.length) * 3 * zoom + 1 * zoom;

    ctx.strokeStyle = `rgba(212, 168, 83, ${alpha})`;
    ctx.lineWidth = width;

    const x1 = startX + (trail[i - 1].x + 0.5) * cellSize * zoom;
    const y1 = startY + (trail[i - 1].y + 0.5) * cellSize * zoom;
    const x2 = startX + (trail[i].x + 0.5) * cellSize * zoom;
    const y2 = startY + (trail[i].y + 0.5) * cellSize * zoom;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawHoverIndicator(
  ctx: CanvasRenderingContext2D,
  hoveredCell: Vector2 | null,
  currentTool: ToolType,
  brushSize: number,
  levelData: LevelData,
  config: RenderConfig,
  canvasWidth: number,
  canvasHeight: number
) {
  if (!hoveredCell) return;

  const { cellSize, zoom, offset } = config;
  const { gridSize } = levelData;

  const totalWidth = gridSize.width * cellSize * zoom;
  const totalHeight = gridSize.height * cellSize * zoom;

  const startX = (canvasWidth - totalWidth) / 2 + offset.x * zoom;
  const startY = (canvasHeight - totalHeight) / 2 + offset.y * zoom;

  const px = startX + hoveredCell.x * cellSize * zoom;
  const py = startY + hoveredCell.y * cellSize * zoom;
  const size = cellSize * zoom;
  const radius = brushSize * cellSize * zoom;

  ctx.save();

  if (currentTool === 'height' || currentTool === 'groove' || currentTool === 'eraser') {
    const cx = px + size / 2;
    const cy = py + size / 2;

    ctx.strokeStyle = 'rgba(212, 168, 83, 0.6)';
    ctx.lineWidth = 2 * zoom;
    ctx.setLineDash([4 * zoom, 4 * zoom]);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(212, 168, 83, 0.1)';
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(212, 168, 83, 0.8)';
    ctx.lineWidth = 2 * zoom;
    ctx.strokeRect(px, py, size, size);

    ctx.fillStyle = 'rgba(212, 168, 83, 0.15)';
    ctx.fillRect(px, py, size, size);
  }

  ctx.restore();
}

function lightenColor(color: string, amount: number): string {
  const r = parseInt(color.slice(1, 3), 16);
  const g = parseInt(color.slice(3, 5), 16);
  const b = parseInt(color.slice(5, 7), 16);

  const newR = Math.min(255, Math.round(r + (255 - r) * amount));
  const newG = Math.min(255, Math.round(g + (255 - g) * amount));
  const newB = Math.min(255, Math.round(b + (255 - b) * amount));

  return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
}

function darkenColor(color: string, amount: number): string {
  const r = parseInt(color.slice(1, 3), 16);
  const g = parseInt(color.slice(3, 5), 16);
  const b = parseInt(color.slice(5, 7), 16);

  const newR = Math.max(0, Math.round(r * (1 - amount)));
  const newG = Math.max(0, Math.round(g * (1 - amount)));
  const newB = Math.max(0, Math.round(b * (1 - amount)));

  return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
}

export function screenToGrid(
  screenX: number,
  screenY: number,
  canvasWidth: number,
  canvasHeight: number,
  levelData: LevelData,
  config: RenderConfig
): Vector2 | null {
  const { cellSize, zoom, offset } = config;
  const { gridSize } = levelData;

  const totalWidth = gridSize.width * cellSize * zoom;
  const totalHeight = gridSize.height * cellSize * zoom;

  const startX = (canvasWidth - totalWidth) / 2 + offset.x * zoom;
  const startY = (canvasHeight - totalHeight) / 2 + offset.y * zoom;

  const gridX = (screenX - startX) / (cellSize * zoom);
  const gridY = (screenY - startY) / (cellSize * zoom);

  if (gridX < 0 || gridX >= gridSize.width || gridY < 0 || gridY >= gridSize.height) {
    return null;
  }

  return { x: gridX, y: gridY };
}
