import type { Request, Response } from 'express';
import { levelService } from '../services/levelService.js';
import type { ApiResponse, LevelData, LevelListItem } from '../../shared/types.js';

export class LevelController {
  getAllLevels(_req: Request, res: Response<ApiResponse<LevelListItem[]>>) {
    try {
      const levels = levelService.getAllLevels();
      res.json({ success: true, data: levels });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch levels',
      });
    }
  }

  getLevelById(req: Request<{ id: string }>, res: Response<ApiResponse<LevelData>>) {
    try {
      const { id } = req.params;
      const level = levelService.getLevelById(id);
      if (!level) {
        res.status(404).json({ success: false, error: 'Level not found' });
        return;
      }
      res.json({ success: true, data: level });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch level',
      });
    }
  }

  createLevel(req: Request, res: Response<ApiResponse<LevelData>>) {
    try {
      const body = req.body;
      if (!body.name || !body.gridSize || !body.heightMap) {
        res.status(400).json({
          success: false,
          error: 'Missing required fields: name, gridSize, heightMap',
        });
        return;
      }
      const level = levelService.createLevel(body);
      res.status(201).json({ success: true, data: level });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create level',
      });
    }
  }

  updateLevel(req: Request<{ id: string }>, res: Response<ApiResponse<LevelData>>) {
    try {
      const { id } = req.params;
      const level = levelService.updateLevel(id, req.body);
      if (!level) {
        res.status(404).json({ success: false, error: 'Level not found' });
        return;
      }
      res.json({ success: true, data: level });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update level',
      });
    }
  }

  deleteLevel(req: Request<{ id: string }>, res: Response<ApiResponse<void>>) {
    try {
      const { id } = req.params;
      const success = levelService.deleteLevel(id);
      if (!success) {
        res.status(404).json({ success: false, error: 'Level not found' });
        return;
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete level',
      });
    }
  }
}

export const levelController = new LevelController();
