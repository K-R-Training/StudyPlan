import React from 'react';
import { Exam, Priority } from '../types';
import { Trash2, Calendar, AlertCircle, Book, BookOpen, Pencil } from 'lucide-react';

interface ExamListProps {
  exams: Exam[];
  onDelete: (id: string) => void;
  onEdit: (exam: Exam) => void;
}

export const ExamList: React.FC<ExamListProps> = ({ exams, onDelete, onEdit }) => {
  if (exams.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="bg-indigo-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <BookOpen className="h-8 w-8 text-indigo-500" />
        </div>
        <h3 className="text-lg font-medium text-gray-900">尚無考試安排</h3>
        <p className="text-gray-500 mt-2">點擊「新增考試」開始規劃你的複習進度。</p>
      </div>
    );
  }

  const getPriorityColor = (p: Priority) => {
    switch (p) {
      case Priority.HIGH: return 'bg-red-100 text-red-800 border-red-200';
      case Priority.MEDIUM: return 'bg-amber-100 text-amber-800 border-amber-200';
      case Priority.LOW: return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  // Sort exams by date
  const sortedExams = [...exams].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {sortedExams.map((exam) => {
        const daysLeft = Math.ceil((new Date(exam.date).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
        const isUrgent = daysLeft <= 3 && daysLeft >= 0;

        return (
          <div 
            key={exam.id} 
            className={`bg-white rounded-xl shadow-sm border border-l-4 p-5 hover:shadow-md transition-shadow relative group ${daysLeft < 0 ? 'opacity-60 grayscale' : ''}`} 
            style={{ borderLeftColor: exam.color }}
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getPriorityColor(exam.priority)}`}>
                  {exam.priority === Priority.HIGH ? '高' : exam.priority === Priority.MEDIUM ? '中' : '低'} 優先順序
                </span>
              </div>
              <div className="flex gap-1">
                <button 
                  onClick={(e) => { e.stopPropagation(); onEdit(exam); }}
                  className="text-gray-400 hover:text-indigo-500 p-1 rounded-md transition-colors"
                  title="編輯"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); onDelete(exam.id); }}
                  className="text-gray-400 hover:text-red-500 p-1 rounded-md transition-colors"
                  title="刪除"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            
            <h3 className="text-xl font-bold text-gray-900 mb-1">{exam.subject}</h3>
            
            <div className="flex items-center text-sm text-gray-600 mb-4 gap-2">
              <Calendar className="h-4 w-4" />
              <span>{exam.date}</span>
              {daysLeft >= 0 ? (
                <span className={`ml-auto font-medium ${isUrgent ? 'text-red-600 flex items-center gap-1' : 'text-indigo-600'}`}>
                  {isUrgent && <AlertCircle className="h-3 w-3" />}
                  剩餘 {daysLeft} 天
                </span>
              ) : (
                <span className="ml-auto text-gray-400">已結束</span>
              )}
            </div>

            <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-700">
              <div className="flex items-center gap-2 mb-1 text-xs text-gray-500 uppercase tracking-wider font-semibold">
                <Book className="h-3 w-3" />
                範圍
              </div>
              <p className="line-clamp-2">{exam.topics}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};