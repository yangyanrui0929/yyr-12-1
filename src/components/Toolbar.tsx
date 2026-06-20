import {
  Play,
  RotateCcw,
  Save,
  FolderOpen,
  FilePlus,
  Undo2,
  Redo2,
  Grid3X3,
  Box,
} from 'lucide-react';
import { useEditorStore } from '../store/editorStore.js';

interface ToolbarProps {
  onNew: () => void;
  onSave: () => void;
  onLoad: () => void;
}

export function Toolbar({ onNew, onSave, onLoad }: ToolbarProps) {
  const {
    isSimulating,
    simulationStatus,
    startSimulation,
    resetSimulation,
    undo,
    redo,
    historyIndex,
    history,
    viewMode,
    setViewMode,
  } = useEditorStore();

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  return (
    <div className="stone-panel px-4 py-2 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <h1 className="font-display text-xl copper-accent mr-4">浮雕迷宫工坊</h1>

        <button
          className="stone-button px-3 py-1.5 rounded text-sm flex items-center gap-2"
          onClick={onNew}
          title="新建关卡"
        >
          <FilePlus size={16} />
          <span className="hidden sm:inline">新建</span>
        </button>

        <button
          className="stone-button px-3 py-1.5 rounded text-sm flex items-center gap-2"
          onClick={onSave}
          title="保存关卡"
        >
          <Save size={16} />
          <span className="hidden sm:inline">保存</span>
        </button>

        <button
          className="stone-button px-3 py-1.5 rounded text-sm flex items-center gap-2"
          onClick={onLoad}
          title="加载关卡"
        >
          <FolderOpen size={16} />
          <span className="hidden sm:inline">加载</span>
        </button>

        <div className="w-px h-6 bg-stone-600 mx-2" />

        <button
          className={`stone-button px-3 py-1.5 rounded text-sm flex items-center gap-2 ${!canUndo ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={undo}
          disabled={!canUndo}
          title="撤销"
        >
          <Undo2 size={16} />
        </button>

        <button
          className={`stone-button px-3 py-1.5 rounded text-sm flex items-center gap-2 ${!canRedo ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={redo}
          disabled={!canRedo}
          title="重做"
        >
          <Redo2 size={16} />
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          className={`stone-button px-3 py-1.5 rounded text-sm flex items-center gap-2 ${viewMode === 'top' ? 'active' : ''}`}
          onClick={() => setViewMode('top')}
          title="俯视图"
        >
          <Grid3X3 size={16} />
          <span className="hidden sm:inline">俯视</span>
        </button>

        <button
          className={`stone-button px-3 py-1.5 rounded text-sm flex items-center gap-2 ${viewMode === 'isometric' ? 'active' : ''}`}
          onClick={() => setViewMode('isometric')}
          title="等轴测图"
          disabled
        >
          <Box size={16} />
          <span className="hidden sm:inline">等轴</span>
        </button>

        <div className="w-px h-6 bg-stone-600 mx-2" />

        {isSimulating ? (
          <button
            className="stone-button px-4 py-1.5 rounded text-sm flex items-center gap-2 text-terracotta-300"
            onClick={resetSimulation}
            title="重置模拟"
          >
            <RotateCcw size={16} />
            <span>重置</span>
          </button>
        ) : (
          <button
            className="stone-button px-4 py-1.5 rounded text-sm flex items-center gap-2 text-moss-300"
            onClick={startSimulation}
            title="运行模拟"
          >
            <Play size={16} />
            <span>运行</span>
          </button>
        )}

        {simulationStatus === 'success' && (
          <span className="text-moss-400 text-sm font-medium animate-pulse">
            ✓ 成功到达目标！
          </span>
        )}
        {simulationStatus === 'failed' && (
          <span className="text-terracotta-400 text-sm font-medium">
            ✕ 未能到达目标
          </span>
        )}
      </div>
    </div>
  );
}
