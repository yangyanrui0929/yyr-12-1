import {
  Mountain,
  Waves,
  Minus,
  Target,
  CircleDot,
  Eraser,
} from 'lucide-react';
import { useEditorStore } from '../store/editorStore.js';
import type { ToolType } from '@shared/types.js';

const tools: { type: ToolType; icon: typeof Mountain; label: string; description: string }[] = [
  { type: 'height', icon: Mountain, label: '高度笔', description: '调整网格高度' },
  { type: 'groove', icon: Waves, label: '沟槽笔', description: '开凿引导沟槽' },
  { type: 'barrier', icon: Minus, label: '挡片', description: '放置反弹挡片' },
  { type: 'ballStart', icon: CircleDot, label: '起点', description: '设置滚球起点' },
  { type: 'target', icon: Target, label: '目标孔', description: '设置目标位置' },
  { type: 'eraser', icon: Eraser, label: '橡皮擦', description: '清除元素' },
];

export function ToolPanel() {
  const { currentTool, setCurrentTool, isSimulating } = useEditorStore();

  return (
    <div className="stone-panel w-20 md:w-24 flex flex-col items-center py-3 gap-2">
      <span className="text-xs text-stone-400 font-display mb-1">工具</span>
      {tools.map((tool) => {
        const Icon = tool.icon;
        const isActive = currentTool === tool.type;
        const disabled = isSimulating && tool.type !== 'eraser';

        return (
          <button
            key={tool.type}
            className={`stone-button w-14 h-14 md:w-16 md:h-16 rounded-lg flex flex-col items-center justify-center gap-1 transition-all
              ${isActive ? 'active animate-pulse-glow' : ''}
              ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
            onClick={() => !disabled && setCurrentTool(tool.type)}
            title={tool.description}
          >
            <Icon size={20} className={isActive ? 'text-copper-300' : ''} />
            <span className="text-[10px] md:text-xs">{tool.label}</span>
          </button>
        );
      })}
    </div>
  );
}
