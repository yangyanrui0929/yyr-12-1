import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { LevelData, LevelListItem } from '../../shared/types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LEVELS_DIR = path.join(__dirname, '../data/levels');
const INDEX_FILE = path.join(LEVELS_DIR, 'index.json');

export class LevelRepository {
  private ensureDir() {
    if (!fs.existsSync(LEVELS_DIR)) {
      fs.mkdirSync(LEVELS_DIR, { recursive: true });
    }
    if (!fs.existsSync(INDEX_FILE)) {
      fs.writeFileSync(INDEX_FILE, JSON.stringify({ levels: [] }, null, 2));
    }
  }

  private readIndex(): LevelListItem[] {
    this.ensureDir();
    try {
      const data = fs.readFileSync(INDEX_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      return parsed.levels || [];
    } catch {
      return [];
    }
  }

  private writeIndex(levels: LevelListItem[]) {
    this.ensureDir();
    fs.writeFileSync(INDEX_FILE, JSON.stringify({ levels }, null, 2));
  }

  private getLevelFilePath(id: string): string {
    return path.join(LEVELS_DIR, `${id}.json`);
  }

  findAll(): LevelListItem[] {
    return this.readIndex().sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  findById(id: string): LevelData | null {
    const filePath = this.getLevelFilePath(id);
    if (!fs.existsSync(filePath)) {
      return null;
    }
    try {
      const data = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(data) as LevelData;
    } catch {
      return null;
    }
  }

  create(level: LevelData): LevelData {
    this.ensureDir();
    const filePath = this.getLevelFilePath(level.id);
    fs.writeFileSync(filePath, JSON.stringify(level, null, 2));

    const index = this.readIndex();
    const listItem: LevelListItem = {
      id: level.id,
      name: level.name,
      author: level.author,
      createdAt: level.createdAt,
      gridSize: level.gridSize,
    };
    index.push(listItem);
    this.writeIndex(index);

    return level;
  }

  update(id: string, level: LevelData): LevelData | null {
    const filePath = this.getLevelFilePath(id);
    if (!fs.existsSync(filePath)) {
      return null;
    }

    fs.writeFileSync(filePath, JSON.stringify(level, null, 2));

    const index = this.readIndex();
    const idx = index.findIndex((l) => l.id === id);
    if (idx !== -1) {
      index[idx] = {
        id: level.id,
        name: level.name,
        author: level.author,
        createdAt: level.createdAt,
        gridSize: level.gridSize,
      };
      this.writeIndex(index);
    }

    return level;
  }

  delete(id: string): boolean {
    const filePath = this.getLevelFilePath(id);
    if (!fs.existsSync(filePath)) {
      return false;
    }

    fs.unlinkSync(filePath);

    const index = this.readIndex();
    const filtered = index.filter((l) => l.id !== id);
    this.writeIndex(filtered);

    return true;
  }
}

export const levelRepository = new LevelRepository();
