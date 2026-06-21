import { useEditorStore } from '../store/editorStore.js';
import { Settings, Gauge, Target, CircleDot, Minus } from 'lucide-react';

export function PropertiesPanel() {
  const { currentTool, toolConfig, setToolConfig, levelData, zoom, setZoom } = useEditorStore();

  return (
    <div className="stone-panel w-56 p-4 flex flex-col gap-4 overflow-y-auto scrollbar-stone">
      <div className="flex items-center gap-2 pb-2 border-b border-stone-600">
        <Settings size={16} className="text-copper-400" />
        <h3 className="font-display text-sm copper-accent">属性</h3>
      </div>

      <div className="space-y-4">
        {currentTool === 'height' && (
          <>
            <PropertySection title="高度笔设置" icon={<Gauge size={14} />}>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-stone-400 block mb-1">
                    高度值: {toolConfig.heightValue}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={toolConfig.heightValue}
                    onChange={(e) => setToolConfig({ heightValue: Number(e.target.value) })}
                    className="stone-slider w-full"
                  />
                  <div className="flex justify-between text-[10px] text-stone-500 mt-1">
                    <span>低</span>
                    <span>高</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-stone-400 block mb-1">
                    笔刷大小: {toolConfig.brushSize}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="1"
                    value={toolConfig.brushSize}
                    onChange={(e) => setToolConfig({ brushSize: Number(e.target.value) })}
                    className="stone-slider w-full"
                  />
                </div>
              </div>
            </PropertySection>
          </>
        )}

        {currentTool === 'groove' && (
          <PropertySection title="沟槽笔设置" icon={<Target size={14} />}>
            <div className="space-y-3">
              <p className="text-xs text-stone-400">
                点击网格添加沟槽。沟槽会引导滚球沿其方向移动。
              </p>
              <div>
                <label className="text-xs text-stone-400 block mb-1">
                  笔刷大小: {toolConfig.brushSize}
                </label>
                <input
                  type="range"
                  min="1"
                  max="3"
                  step="1"
                  value={toolConfig.brushSize}
                  onChange={(e) => setToolConfig({ brushSize: Number(e.target.value) })}
                  className="stone-slider w-full"
                />
              </div>
            </div>
          </PropertySection>
        )}

        {currentTool === 'barrier' && (
          <PropertySection title="挡片设置" icon={<Minus size={14} />}>
            <div className="space-y-3">
              <p className="text-xs text-stone-400">
                点击网格放置挡片。挡片会反弹滚球。
              </p>
              <div>
                <label className="text-xs text-stone-400 block mb-1">方向</label>
                <div className="flex gap-2">
                  <button
                    className={`stone-button flex-1 py-1 text-xs rounded ${toolConfig.barrierDirection === 'horizontal' ? 'active' : ''}`}
                    onClick={() => setToolConfig({ barrierDirection: 'horizontal' })}
                  >
                    水平
                  </button>
                  <button
                    className={`stone-button flex-1 py-1 text-xs rounded ${toolConfig.barrierDirection === 'vertical' ? 'active' : ''}`}
                    onClick={() => setToolConfig({ barrierDirection: 'vertical' })}
                  >
                    垂直
                  </button>
                </div>
              </div>
              <div>
                <label className="text-xs text-stone-400 block mb-1">
                  长度: {toolConfig.barrierLength}
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={toolConfig.barrierLength}
                  onChange={(e) => setToolConfig({ barrierLength: Number(e.target.value) })}
                  className="stone-slider w-full"
                />
              </div>
            </div>
          </PropertySection>
        )}

        {currentTool === 'ballStart' && (
          <PropertySection title="滚球起点" icon={<CircleDot size={14} />}>
            <p className="text-xs text-stone-400">
              点击网格设置滚球的起始位置。
            </p>
          </PropertySection>
        )}

        {currentTool === 'target' && (
          <PropertySection title="目标孔" icon={<Target size={14} />}>
            <p className="text-xs text-stone-400">
              点击网格设置目标孔位置。滚球需要到达这里。
            </p>
          </PropertySection>
        )}

        {currentTool === 'eraser' && (
          <PropertySection title="橡皮擦" icon={<Settings size={14} />}>
            <div className="space-y-3">
              <p className="text-xs text-stone-400">
                点击清除沟槽或挡片。
              </p>
              <div>
                <label className="text-xs text-stone-400 block mb-1">
                  笔刷大小: {toolConfig.brushSize}
                </label>
                <input
                  type="range"
                  min="1"
                  max="3"
                  step="1"
                  value={toolConfig.brushSize}
                  onChange={(e) => setToolConfig({ brushSize: Number(e.target.value) })}
                  className="stone-slider w-full"
                />
              </div>
            </div>
          </PropertySection>
        )}
      </div>

      <div className="pt-4 border-t border-stone-600">
        <h4 className="text-xs text-stone-400 font-display mb-3">视图控制</h4>
        <div className="space-y-2">
          <div>
            <label className="text-xs text-stone-400 block mb-1">
              缩放: {Math.round(zoom * 100)}%
            </label>
            <input
              type="range"
              min="25"
              max="200"
              value={zoom * 100}
              onChange={(e) => setZoom(Number(e.target.value) / 100)}
              className="stone-slider w-full"
            />
          </div>
        </div>
      </div>

      {levelData && (
        <div className="pt-4 border-t border-stone-600">
          <h4 className="text-xs text-stone-400 font-display mb-2">关卡信息</h4>
          <div className="text-xs space-y-1 text-stone-300">
            <p>名称: <span className="text-copper-300">{levelData.name || '未命名'}</span></p>
            <p>网格: {levelData.gridSize.width} × {levelData.gridSize.height}</p>
            <p>沟槽数: {levelData.grooves.length}</p>
            <p>挡片数: {levelData.barriers.length}</p>
          </div>
        </div>
      )}
    </div>
  );
}

interface PropertySectionProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

function PropertySection({ title, icon, children }: PropertySectionProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-stone-300">
        <span className="text-copper-400">{icon}</span>
        <span className="text-sm font-medium">{title}</span>
      </div>
      <div className="pl-6">{children}</div>
    </div>
  );
}
