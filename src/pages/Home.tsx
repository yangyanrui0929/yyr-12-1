import { useState, useEffect, useCallback } from 'react';
import { Toolbar } from '../components/Toolbar.js';
import { ToolPanel } from '../components/ToolPanel.js';
import { PropertiesPanel } from '../components/PropertiesPanel.js';
import { EditorCanvas } from '../components/EditorCanvas.js';
import { StatusBar } from '../components/StatusBar.js';
import { SaveDialog, LoadDialog } from '../components/Dialogs.js';
import { useEditorStore } from '../store/editorStore.js';
import { levelApi } from '../services/levelApi.js';
import type { LevelListItem, LevelData } from '@shared/types.js';

export default function Home() {
  const {
    levelData,
    setLevelData,
    createNewLevel,
    showSaveDialog,
    showLoadDialog,
    setShowSaveDialog,
    setShowLoadDialog,
    resetSimulation,
    trail,
  } = useEditorStore();

  const [levels, setLevels] = useState<LevelListItem[]>([]);
  const [loadingLevels, setLoadingLevels] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!initialized) {
      createNewLevel(12, 10);
      setInitialized(true);
    }
  }, [initialized, createNewLevel]);

  const loadLevels = useCallback(async () => {
    setLoadingLevels(true);
    try {
      const data = await levelApi.getAll();
      setLevels(data);
    } catch (error) {
      console.error('Failed to load levels:', error);
    } finally {
      setLoadingLevels(false);
    }
  }, []);

  const handleNew = () => {
    if (confirm('确定要新建关卡吗？当前未保存的修改将丢失。')) {
      resetSimulation();
      createNewLevel(12, 10);
    }
  };

  const handleSave = () => {
    setShowSaveDialog(true);
  };

  const handleLoad = () => {
    loadLevels();
    setShowLoadDialog(true);
  };

  const handleSaveConfirm = async (
    name: string,
    author: string,
    description: string
  ) => {
    if (!levelData) return;

    const savedTrail = trail.length > 1 ? trail : levelData.bestTrail;

    const levelToSave = {
      name,
      author,
      description,
      gridSize: levelData.gridSize,
      cellSize: levelData.cellSize,
      heightMap: levelData.heightMap,
      grooves: levelData.grooves,
      barriers: levelData.barriers,
      ballStart: levelData.ballStart,
      targetHole: levelData.targetHole,
      bestTrail: savedTrail,
    };

    try {
      if (levelData.id) {
        const updated = await levelApi.update(levelData.id, levelToSave);
        setLevelData(updated);
      } else {
        const created = await levelApi.create(levelToSave);
        setLevelData(created);
      }
      alert('保存成功！');
    } catch (error) {
      console.error('Save failed:', error);
      alert('保存失败，请重试。');
    }
  };

  const handleLoadLevel = async (id: string) => {
    try {
      const level = await levelApi.getById(id);
      resetSimulation();
      setLevelData(level);
      setShowLoadDialog(false);
      if (level.bestTrail && level.bestTrail.length > 0) {
        useEditorStore.setState({
          trail: level.bestTrail,
          ballPosition: level.bestTrail[level.bestTrail.length - 1],
        });
      }
    } catch (error) {
      console.error('Load failed:', error);
      alert('加载失败，请重试。');
    }
  };

  const handleDeleteLevel = async (id: string) => {
    try {
      await levelApi.delete(id);
      await loadLevels();
    } catch (error) {
      console.error('Delete failed:', error);
      alert('删除失败，请重试。');
    }
  };

  return (
    <div className="h-screen flex flex-col bg-stone-900">
      <Toolbar onNew={handleNew} onSave={handleSave} onLoad={handleLoad} />

      <div className="flex-1 flex overflow-hidden">
        <div className="p-3">
          <ToolPanel />
        </div>

        <div className="flex-1 p-3 pb-0">
          <div className="stone-panel h-full rounded overflow-hidden">
            <EditorCanvas />
          </div>
        </div>

        <div className="p-3">
          <PropertiesPanel />
        </div>
      </div>

      <StatusBar />

      <SaveDialog
        open={showSaveDialog}
        onClose={() => setShowSaveDialog(false)}
        onSave={handleSaveConfirm}
      />

      <LoadDialog
        open={showLoadDialog}
        onClose={() => setShowLoadDialog(false)}
        levels={levels}
        onLoad={handleLoadLevel}
        onDelete={handleDeleteLevel}
        loading={loadingLevels}
      />
    </div>
  );
}
