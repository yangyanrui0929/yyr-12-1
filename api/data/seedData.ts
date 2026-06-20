import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LEVELS_DIR = path.join(__dirname, '../data/levels');

function createHeightMap(width: number, height: number, defaultValue: number = 5): number[][] {
  return Array(height).fill(null).map(() => Array(width).fill(defaultValue));
}

const tutorialLevel = {
  id: 'tutorial-001',
  name: '入门坡道',
  author: '系统',
  description: '教学关卡：一个简单的斜坡，让滚球从左上滚到右下的目标孔。',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  gridSize: { width: 12, height: 10 },
  cellSize: 50,
  heightMap: (() => {
    const map = createHeightMap(12, 10, 3);
    for (let y = 0; y < 10; y++) {
      for (let x = 0; x < 12; x++) {
        map[y][x] = Math.max(1, Math.min(9, 8 - Math.floor((x + y) / 3)));
      }
    }
    return map;
  })(),
  grooves: [],
  barriers: [],
  ballStart: { position: { x: 1, y: 1 } },
  targetHole: { position: { x: 10, y: 8 }, radius: 0.8 },
};

const grooveLevel = {
  id: 'groove-001',
  name: '迂回沟槽',
  author: '系统',
  description: '中等难度：利用沟槽引导滚球绕过障碍，到达目标。',
  createdAt: '2024-01-02T00:00:00.000Z',
  updatedAt: '2024-01-02T00:00:00.000Z',
  gridSize: { width: 14, height: 12 },
  cellSize: 45,
  heightMap: (() => {
    const map = createHeightMap(14, 12, 5);
    for (let y = 0; y < 12; y++) {
      for (let x = 0; x < 14; x++) {
        if (x < 7) {
          map[y][x] = 7 - Math.floor(y / 3);
        } else {
          map[y][x] = 3 + Math.floor(y / 4);
        }
      }
    }
    return map;
  })(),
  grooves: [
    { x: 6, y: 2 },
    { x: 6, y: 3 },
    { x: 6, y: 4 },
    { x: 6, y: 5 },
    { x: 6, y: 6 },
    { x: 6, y: 7 },
    { x: 7, y: 7 },
    { x: 8, y: 7 },
    { x: 9, y: 7 },
    { x: 10, y: 7 },
  ],
  barriers: [],
  ballStart: { position: { x: 2, y: 1 } },
  targetHole: { position: { x: 11, y: 10 }, radius: 0.8 },
};

const barrierLevel = {
  id: 'barrier-001',
  name: '挡片迷局',
  author: '系统',
  description: '进阶关卡：放置挡片改变滚球方向，巧妙到达目标。',
  createdAt: '2024-01-03T00:00:00.000Z',
  updatedAt: '2024-01-03T00:00:00.000Z',
  gridSize: { width: 16, height: 12 },
  cellSize: 40,
  heightMap: (() => {
    const map = createHeightMap(16, 12, 5);
    for (let y = 0; y < 12; y++) {
      for (let x = 0; x < 16; x++) {
        const centerDist = Math.sqrt(Math.pow(x - 8, 2) + Math.pow(y - 6, 2));
        map[y][x] = Math.max(2, Math.min(8, Math.floor(7 - centerDist / 3)));
      }
    }
    return map;
  })(),
  grooves: [],
  barriers: [
    { position: { x: 5, y: 4 }, direction: 'vertical' as const, length: 3 },
    { position: { x: 10, y: 7 }, direction: 'horizontal' as const, length: 3 },
  ],
  ballStart: { position: { x: 2, y: 2 } },
  targetHole: { position: { x: 13, y: 9 }, radius: 0.8 },
};

const levels = [tutorialLevel, grooveLevel, barrierLevel];
const index = levels.map((l) => ({
  id: l.id,
  name: l.name,
  author: l.author,
  createdAt: l.createdAt,
  gridSize: l.gridSize,
}));

if (!fs.existsSync(LEVELS_DIR)) {
  fs.mkdirSync(LEVELS_DIR, { recursive: true });
}

levels.forEach((level) => {
  const filePath = path.join(LEVELS_DIR, `${level.id}.json`);
  fs.writeFileSync(filePath, JSON.stringify(level, null, 2));
  console.log(`Created: ${level.id}.json`);
});

const indexPath = path.join(LEVELS_DIR, 'index.json');
fs.writeFileSync(indexPath, JSON.stringify({ levels: index }, null, 2));
console.log('Created: index.json');
console.log('All seed data created successfully!');
