import { useEditorStore } from '../store/editorStore.js';
import { MousePointer2, Ruler, Activity } from 'lucide-react';

export function StatusBar() {
  const { hoveredCell, levelData, isSimulating, simulationStatus, trail } = useEditorStore();

  return (
    <div className="stone-panel px-4 py-1.5 flex items-center justify-between text-xs">
      <div className="flex items-center gap-4">
        {hoveredCell && (
          <div className="flex items-center gap-2 text-stone-400">
            <MousePointer2 size={12} />
            <span>
              坐标: ({Math.floor(hoveredCell.x)}, {Math.floor(hoveredCell.y)})
            </span>
          </div>
        )}

        {levelData && hoveredCell && (
          <div className="flex items-center gap-2 text-stone-400">
            <Ruler size={12} />
            <span>
              高度: {levelData.heightMap[Math.floor(hoveredCell.y)]?.[Math.floor(hoveredCell.x)] ?? '-'}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        {isSimulating && (
          <div className="flex items-center gap-2 text-copper-400">
            <Activity size={12} className="animate-pulse" />
            <span>模拟运行中...</span>
            <span className="text-stone-500">轨迹点: {trail.length}</span>
          </div>
        )}

        {simulationStatus === 'success' && (
          <span className="text-moss-400 font-medium">✓ 成功到达目标</span>
        )}

        {simulationStatus === 'failed' && (
          <span className="text-terracotta-400 font-medium">✕ 未能到达目标</span>
        )}

        {levelData && (
          <span className="text-stone-500">
            网格: {levelData.gridSize.width} × {levelData.gridSize.height}
          </span>
        )}
      </div>
    </div>
  );
}
