import React, { useState } from 'react';
import { Button } from './Button';
import { X, Wand2, Sparkles } from 'lucide-react';

interface GeneratePlanModalProps {
  onGenerate: (suggestions: string) => void;
  onCancel: () => void;
  isLoading: boolean;
}

export const GeneratePlanModal: React.FC<GeneratePlanModalProps> = ({ onGenerate, onCancel, isLoading }) => {
  const [suggestions, setSuggestions] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(suggestions);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-fade-in-up">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <div className="flex items-center gap-2">
             <div className="p-1.5 bg-indigo-100 rounded-lg text-indigo-600">
               <Wand2 className="h-5 w-5" />
             </div>
             <h2 className="text-lg font-semibold text-gray-900">產生個人化讀書計畫</h2>
          </div>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 transition-colors" disabled={isLoading}>
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-4">
            <p className="text-sm text-blue-800 flex gap-2">
              <Sparkles className="h-4 w-4 shrink-0 mt-0.5" />
              AI 將根據您的考試日期、範圍與優先順序自動安排進度。您可以在下方補充您的特殊需求。
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              額外偏好設定 (選填)
            </label>
            <textarea
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all min-h-[120px] text-sm"
              placeholder="例如：
- 我只有週末可以讀書
- 數學比較弱，請幫我排多一點時間
- 星期三晚上要去補習，不要排進度"
              value={suggestions}
              onChange={(e) => setSuggestions(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="pt-2 flex gap-3 justify-end">
            <Button type="button" variant="secondary" onClick={onCancel} disabled={isLoading}>取消</Button>
            <Button type="submit" isLoading={isLoading}>開始生成計畫</Button>
          </div>
        </form>
      </div>
    </div>
  );
};