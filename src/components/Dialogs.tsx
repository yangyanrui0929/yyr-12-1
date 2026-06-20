import { useState, useEffect } from 'react';
import { X, Save, FileText } from 'lucide-react';
import { useEditorStore } from '../store/editorStore.js';
import type { LevelListItem, LevelData } from '@shared/types.js';

interface SaveDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (name: string, author: string, description: string) => Promise<void>;
}

export function SaveDialog({ open, onClose, onSave }: SaveDialogProps) {
  const { levelData } = useEditorStore();
  const [name, setName] = useState('');
  const [author, setAuthor] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && levelData) {
      setName(levelData.name || '');
      setAuthor(levelData.author || '');
      setDescription(levelData.description || '');
    }
  }, [open, levelData]);

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSave(name, author, description);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 animate-fade-in">
      <div className="stone-panel rounded-lg w-full max-w-md mx-4 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-stone-600">
          <h2 className="font-display text-lg copper-accent flex items-center gap-2">
            <Save size={18} />
            保存关卡
          </h2>
          <button
            className="stone-button p-1.5 rounded"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div>
            <label className="text-sm text-stone-300 block mb-1">关卡名称 *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="stone-input w-full"
              placeholder="输入关卡名称..."
              autoFocus
            />
          </div>

          <div>
            <label className="text-sm text-stone-300 block mb-1">作者</label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="stone-input w-full"
              placeholder="输入作者名..."
            />
          </div>

          <div>
            <label className="text-sm text-stone-300 block mb-1">描述</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="stone-input w-full h-20 resize-none"
              placeholder="关卡描述..."
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 px-4 py-3 border-t border-stone-600 bg-stone-800/50">
          <button
            className="stone-button px-4 py-2 rounded text-sm"
            onClick={onClose}
          >
            取消
          </button>
          <button
            className="stone-button px-4 py-2 rounded text-sm text-copper-300 disabled:opacity-50"
            onClick={handleSave}
            disabled={!name.trim() || saving}
          >
            {saving ? '保存中...' : '保存'}
          </button>
        </div>
      </div>
    </div>
  );
}

interface LoadDialogProps {
  open: boolean;
  onClose: () => void;
  levels: LevelListItem[];
  onLoad: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  loading: boolean;
}

export function LoadDialog({
  open,
  onClose,
  levels,
  onLoad,
  onDelete,
  loading,
}: LoadDialogProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('确定要删除这个关卡吗？')) return;
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 animate-fade-in">
      <div className="stone-panel rounded-lg w-full max-w-lg mx-4 overflow-hidden max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b border-stone-600">
          <h2 className="font-display text-lg copper-accent flex items-center gap-2">
            <FileText size={18} />
            加载关卡
          </h2>
          <button
            className="stone-button p-1.5 rounded"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-stone p-4">
          {loading ? (
            <div className="text-center py-8 text-stone-500">加载中...</div>
          ) : levels.length === 0 ? (
            <div className="text-center py-8 text-stone-500">
              暂无保存的关卡
            </div>
          ) : (
            <div className="space-y-2">
              {levels.map((level) => (
                <div
                  key={level.id}
                  className="stone-button p-3 rounded cursor-pointer flex items-center justify-between group"
                  onClick={() => onLoad(level.id)}
                >
                  <div>
                    <h3 className="font-medium text-stone-100 group-hover:text-copper-300 transition-colors">
                      {level.name}
                    </h3>
                    <div className="text-xs text-stone-500 mt-1 flex gap-3">
                      <span>作者: {level.author || '未知'}</span>
                      <span>网格: {level.gridSize.width}×{level.gridSize.height}</span>
                    </div>
                    <div className="text-xs text-stone-600 mt-0.5">
                      {new Date(level.createdAt).toLocaleDateString('zh-CN')}
                    </div>
                  </div>
                  <button
                    className="stone-button p-2 rounded opacity-0 group-hover:opacity-100 transition-opacity text-terracotta-400"
                    onClick={(e) => handleDelete(level.id, e)}
                    disabled={deletingId === level.id}
                  >
                    {deletingId === level.id ? '...' : '×'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 px-4 py-3 border-t border-stone-600 bg-stone-800/50">
          <button
            className="stone-button px-4 py-2 rounded text-sm"
            onClick={onClose}
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}
