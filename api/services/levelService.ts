import { levelRepository } from '../repositories/levelRepository.js';
import type { LevelData, LevelListItem } from '../../shared/types.js';

function generateId(): string {
  return `level-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
}

export class LevelService {
  getAllLevels(): LevelListItem[] {
    return levelRepository.findAll();
  }

  getLevelById(id: string): LevelData | null {
    return levelRepository.findById(id);
  }

  createLevel(data: Omit<LevelData, 'id' | 'createdAt' | 'updatedAt'>): LevelData {
    const now = new Date().toISOString();
    const level: LevelData = {
      ...data,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    return levelRepository.create(level);
  }

  updateLevel(id: string, data: Partial<LevelData>): LevelData | null {
    const existing = levelRepository.findById(id);
    if (!existing) {
      return null;
    }

    const updated: LevelData = {
      ...existing,
      ...data,
      id,
      updatedAt: new Date().toISOString(),
    };

    return levelRepository.update(id, updated);
  }

  deleteLevel(id: string): boolean {
    return levelRepository.delete(id);
  }
}

export const levelService = new LevelService();
