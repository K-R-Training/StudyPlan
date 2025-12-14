import React, { useState, useEffect } from 'react';
import { StudyTask, Exam } from '../types';
import { Button } from './Button';
import { X, BookOpen, MessageSquare, Calendar } from 'lucide-react';

interface EditTaskFormProps {
  initialTask?: StudyTask | null; // If null, we are in "Add" mode
  exams: Exam[]; // Need full list to allow changing subject
  onSave: (task: StudyTask) => void;
  onCancel: () => void;
}

export const EditTaskForm: React.FC<EditTaskFormProps> = ({ initialTask, exams, onSave, onCancel }) => {
  const isEditing = !!initialTask;

  // Default to today if adding new
  const getTodayStr = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // State initialization
  const [examId, setExamId] = useState(initialTask?.examId || (exams.length > 0 ? exams[0].id : ''));
  const [description, setDescription] = useState(initialTask?.description || '');
  const [date, setDate] = useState(initialTask?.date || getTodayStr());
  const [duration, setDuration] = useState(initialTask?.durationMinutes || 30);
  const [tips, setTips] = useState(initialTask?.tips || '');
  const [reflection, setReflection] = useState(initialTask?.reflection || '');

  // Effect to reset form when initialTask changes (e.g. switching tasks)
  // We use initialTask?.id as dependency so it only runs when we actually switch to a different task,
  // preventing overwrite when the user edits fields (like examId) locally.
  useEffect(() => {
    if (initialTask) {
       setExamId(initialTask.examId);
       setDescription(initialTask.description);
       setDate(initialTask.date);
       setDuration(initialTask.durationMinutes);
       setTips(initialTask.tips || '');
       setReflection(initialTask.reflection || '');
    }
  }, [initialTask?.id]); 

  // Separate effect to handle default selection in "Add Mode" if exams are loaded later
  useEffect(() => {
     if (!initialTask && !examId && exams.length > 0) {
        setExamId(exams[0].id);
     }
  }, [exams, examId, initialTask]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !date || !duration || !examId) return;

    const taskToSave: StudyTask = {
      id: initialTask?.id || crypto.randomUUID(), // Generate ID if new
      examId,
      description,
      date,
      durationMinutes: Number(duration),
      completed: initialTask?.completed || false,
      tips: tips.trim() || undefined,
      reflection: reflection.trim() || undefined,
    };

    onSave(taskToSave);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <form 
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-fade-in-up max-h-[90vh] flex flex-col"
      >
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
          <h2 className="text-lg font-semibold text-gray-900">
            {isEditing ? '編輯任務與反饋' : '新增複習任務'}
          </h2>
          <button type="button" onClick={onCancel} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>
        
        {/* Scrollable Content Area */}
        <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar">
          
          {/* Basic Info Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-gray-900 font-medium">
              <BookOpen className="h-4 w-4 text-indigo-500" />
              <span>任務規劃</span>
            </div>
            
            <div className="pl-6 space-y-4">
               <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">所屬科目</label>
                <select
                  value={examId}
                  onChange={(e) => setExamId(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
                  required
                >
                  {exams.length === 0 && <option value="">請先新增考試科目</option>}
                  {exams.map(exam => (
                    <option key={exam.id} value={exam.id}>
                      {exam.subject}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">學習內容</label>
                <input
                  type="text"
                  required
                  placeholder="例如：複習第一章重點、寫考古題..."
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">日期</label>
                  <input
                    type="date"
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">預計時間 (分鐘)</label>
                  <input
                    type="number"
                    min="5"
                    step="5"
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">備註 / 提示</label>
                <textarea
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all min-h-[60px] text-sm"
                  value={tips}
                  onChange={(e) => setTips(e.target.value)}
                  placeholder="給自己的提醒..."
                />
              </div>
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Reflection Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-amber-700 font-medium">
              <MessageSquare className="h-4 w-4" />
              <span>學習反饋與筆記</span>
            </div>
            
            <div className="pl-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                錯題紀錄 / 重點筆記 / 心得
                <span className="ml-2 text-xs text-gray-400 font-normal">(寫在這裡供未來複習參考)</span>
              </label>
              <textarea
                className="w-full px-4 py-3 rounded-lg border border-amber-200 bg-amber-50 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all min-h-[120px]"
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="例如：這章的三角函數公式很容易搞混，要多背幾次。第3題計算錯誤..."
              />
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-100 bg-gray-50 flex gap-3 justify-end shrink-0 rounded-b-2xl">
          <Button type="button" variant="secondary" onClick={onCancel}>取消</Button>
          <Button type="submit">{isEditing ? '儲存變更' : '新增任務'}</Button>
        </div>
      </form>
    </div>
  );
};