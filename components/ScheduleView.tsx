import React, { useMemo, useState } from 'react';
import { StudyTask, Exam, Priority } from '../types';
import { CheckCircle2, Circle, Clock, Lightbulb, Pencil, Trash2, ListFilter, ArrowUpDown, Target, Trophy, StickyNote, Plus } from 'lucide-react';
import { Button } from './Button';

interface ScheduleViewProps {
  tasks: StudyTask[];
  exams: Exam[];
  onToggleTask: (taskId: string) => void;
  onEditTask: (task: StudyTask) => void;
  onDeleteTask: (taskId: string) => void;
  onAddTask: () => void; // New prop
  advice?: string;
}

type FilterStatus = 'all' | 'completed' | 'incomplete';
type SortOption = 'date' | 'priority' | 'subject';

export const ScheduleView: React.FC<ScheduleViewProps> = ({ 
  tasks, 
  exams, 
  onToggleTask, 
  onEditTask,
  onDeleteTask,
  onAddTask,
  advice 
}) => {
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [sortBy, setSortBy] = useState<SortOption>('date');

  // Helper to get priority weight
  const getPriorityWeight = (priority: Priority) => {
    switch (priority) {
      case Priority.HIGH: return 3;
      case Priority.MEDIUM: return 2;
      case Priority.LOW: return 1;
      default: return 0;
    }
  };

  // Calculate today's stats for the Daily Goal section
  const todayStats = useMemo(() => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;

    const todaysTasks = tasks.filter(t => t.date === todayStr);
    const total = todaysTasks.length;
    const completed = todaysTasks.filter(t => t.completed).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    return { total, completed, percentage };
  }, [tasks]);

  // 1. Filter Tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      if (filterStatus === 'completed') return task.completed;
      if (filterStatus === 'incomplete') return !task.completed;
      return true;
    });
  }, [tasks, filterStatus]);

  // 2. Group Tasks by Date
  const groupedTasks = useMemo(() => {
    const groups: Record<string, StudyTask[]> = {};
    filteredTasks.forEach(task => {
      if (!groups[task.date]) {
        groups[task.date] = [];
      }
      groups[task.date].push(task);
    });
    
    // Sort dates chronologically
    return Object.keys(groups).sort().reduce((obj, key) => {
      obj[key] = groups[key];
      return obj;
    }, {} as Record<string, StudyTask[]>);
  }, [filteredTasks]);

  const getExamColor = (examId: string) => {
    const exam = exams.find(e => e.id === examId);
    return exam ? exam.color : '#9ca3af';
  };

  const getExamName = (examId: string) => {
    const exam = exams.find(e => e.id === examId);
    return exam ? exam.subject : '未知科目';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {advice && (
        <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 p-6 rounded-xl shadow-sm">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
              <Lightbulb className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-indigo-900 mb-2">AI 學習建議</h3>
              <p className="text-indigo-800 leading-relaxed text-sm md:text-base">{advice}</p>
            </div>
          </div>
        </div>
      )}

      {/* Daily Goal Section */}
      {todayStats.total > 0 && (
        <div className="bg-white rounded-xl p-5 border border-indigo-100 shadow-sm flex flex-col sm:flex-row items-center gap-4 relative overflow-hidden">
          <div className="flex-1 z-10">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              {todayStats.percentage === 100 ? (
                <Trophy className="h-5 w-5 text-yellow-500" />
              ) : (
                <Target className="h-5 w-5 text-indigo-600" />
              )}
              今日目標
            </h3>
            <p className="text-gray-500 text-sm mt-1">
              {todayStats.percentage === 100 
                ? "太棒了！您已完成今日所有學習任務！"
                : `今日還有 ${todayStats.total - todayStats.completed} 個任務待完成`
              }
            </p>
          </div>

          <div className="flex items-center gap-4 w-full sm:w-auto z-10 min-w-[200px]">
             <div className="flex-1">
                <div className="flex justify-between text-xs mb-1.5 font-medium">
                   <span className="text-indigo-600">{todayStats.completed} 完成</span>
                   <span className="text-gray-400">/ {todayStats.total} 目標</span>
                </div>
                <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ease-out ${todayStats.percentage === 100 ? 'bg-green-500' : 'bg-indigo-600'}`}
                    style={{ width: `${todayStats.percentage}%` }}
                  />
                </div>
             </div>
             <span className="text-xl font-bold text-gray-700 w-12 text-right">{todayStats.percentage}%</span>
          </div>
          
          {/* Background decoration */}
          <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-indigo-50/50 to-transparent pointer-events-none" />
        </div>
      )}

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        
        <div className="flex-1 flex flex-col sm:flex-row gap-4 w-full">
            <div className="flex items-center gap-2">
              <ListFilter className="h-4 w-4 text-gray-500" />
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as FilterStatus)}
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2 outline-none"
              >
                <option value="all">全部狀態</option>
                <option value="incomplete">未完成</option>
                <option value="completed">已完成</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4 text-gray-500" />
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2 outline-none"
              >
                <option value="date">按日期排序</option>
                <option value="priority">按優先順序</option>
                <option value="subject">按科目排序</option>
              </select>
            </div>
        </div>

        <Button onClick={onAddTask} className="w-full md:w-auto">
          <Plus className="h-4 w-4" />
          新增任務
        </Button>
      </div>

      {Object.keys(groupedTasks).length === 0 ? (
        <div className="text-center py-12 text-gray-400 bg-white rounded-xl border border-dashed border-gray-300">
           {tasks.length === 0 
             ? "尚未產生讀書計畫。請點擊「AI 產生計畫」或「新增任務」按鈕。" 
             : "沒有符合篩選條件的任務"
           }
        </div>
      ) : (
        <div className="relative border-l-2 border-gray-200 ml-3 space-y-10 pb-10">
          {Object.entries(groupedTasks).map(([date, dayTasks]) => {
            const isToday = new Date().toISOString().split('T')[0] === date;
            const dateObj = new Date(date);
            const dayName = dateObj.toLocaleDateString('zh-TW', { weekday: 'long', month: 'short', day: 'numeric' });

            // Sort tasks within the day based on SortOption
            const sortedDayTasks = [...dayTasks].sort((a, b) => {
              if (sortBy === 'priority') {
                const examA = exams.find(e => e.id === a.examId);
                const examB = exams.find(e => e.id === b.examId);
                const weightA = examA ? getPriorityWeight(examA.priority) : 0;
                const weightB = examB ? getPriorityWeight(examB.priority) : 0;
                // Higher weight first
                return weightB - weightA; 
              }
              if (sortBy === 'subject') {
                const subjectA = getExamName(a.examId);
                const subjectB = getExamName(b.examId);
                return subjectA.localeCompare(subjectB, 'zh-TW');
              }
              return 0; // Default order (usually insertion/AI order)
            });

            return (
              <div key={date} className="relative pl-8">
                {/* Timeline Dot */}
                <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 ${isToday ? 'bg-indigo-600 border-indigo-200' : 'bg-gray-100 border-gray-300'}`}></div>
                
                <h3 className={`text-lg font-bold mb-4 ${isToday ? 'text-indigo-600' : 'text-gray-700'}`}>
                  {isToday ? `今天 · ${dayName}` : dayName}
                </h3>

                <div className="space-y-3">
                  {sortedDayTasks.map(task => {
                    const examColor = getExamColor(task.examId);
                    return (
                      <div 
                        key={task.id} 
                        className={`
                          group relative bg-white p-4 rounded-xl border border-gray-200 shadow-sm transition-all hover:shadow-md cursor-pointer
                          ${task.completed ? 'bg-gray-50' : 'hover:border-indigo-300'}
                        `}
                        onClick={() => onToggleTask(task.id)}
                      >
                        <div className="flex items-start gap-4">
                          <button className="mt-1 text-gray-400 group-hover:text-indigo-600 transition-colors shrink-0">
                            {task.completed ? (
                              <CheckCircle2 className="h-6 w-6 text-green-500" />
                            ) : (
                              <Circle className="h-6 w-6" />
                            )}
                          </button>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span 
                                className="px-2 py-0.5 rounded text-xs font-semibold text-white truncate max-w-[150px]"
                                style={{ backgroundColor: examColor }}
                              >
                                {getExamName(task.examId)}
                              </span>
                              <span className="flex items-center text-xs text-gray-500">
                                <Clock className="h-3 w-3 mr-1" />
                                {task.durationMinutes} 分鐘
                              </span>
                            </div>
                            
                            <p className={`font-medium ${task.completed ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                              {task.description}
                            </p>
                            
                            {/* AI Tips */}
                            {task.tips && (
                              <div className={`mt-2 text-xs text-gray-500 bg-gray-50 p-2 rounded flex gap-2 ${task.completed ? 'hidden' : 'block'}`}>
                                <span className="shrink-0">💡</span>
                                <span>{task.tips}</span>
                              </div>
                            )}

                            {/* User Reflection - Sticky Note Style */}
                            {task.reflection && (
                              <div className="mt-3 text-sm text-gray-800 bg-yellow-50 p-3 rounded-lg border border-yellow-200 relative shadow-sm">
                                 <div className="flex items-center gap-1.5 font-semibold mb-1 text-yellow-700 text-xs uppercase tracking-wide">
                                  <StickyNote className="h-3.5 w-3.5" />
                                  <span>學習筆記</span>
                                </div>
                                <p className="whitespace-pre-wrap leading-relaxed">{task.reflection}</p>
                              </div>
                            )}
                          </div>

                          {/* Edit/Delete Actions */}
                          <div className="flex flex-col gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditTask(task);
                              }}
                              className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                              title="編輯 / 寫筆記"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (confirm('確定要刪除這個任務嗎？')) {
                                  onDeleteTask(task.id);
                                }
                              }}
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="刪除"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};