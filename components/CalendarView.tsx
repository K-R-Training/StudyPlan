import React, { useState, useMemo } from 'react';
import { StudyTask, Exam } from '../types';
import { ChevronLeft, ChevronRight, Clock, CheckCircle2, Circle } from 'lucide-react';

interface CalendarViewProps {
  tasks: StudyTask[];
  exams: Exam[];
  onToggleTask: (taskId: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ tasks, exams, onToggleTask }) => {
  // Helper to format date string YYYY-MM-DD using Local Time to avoid timezone shifts
  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(formatDate(new Date()));

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  
  // Create calendar grid array
  const calendarDays = useMemo(() => {
    const days = [];
    // Empty slots for previous month
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    // Days of current month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  }, [year, month]);

  const getTasksForDate = (dateStr: string) => {
    return tasks.filter(t => t.date === dateStr);
  };

  const getExamColor = (examId: string) => {
    return exams.find(e => e.id === examId)?.color || '#9ca3af';
  };
  
  const getExamName = (examId: string) => {
      return exams.find(e => e.id === examId)?.subject || '未知';
  };

  const selectedTasks = useMemo(() => 
    tasks.filter(t => t.date === selectedDateStr), 
  [tasks, selectedDateStr]);

  const monthNames = ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"];

  // Helper to get selected date object safely
  const getSelectedDateObject = () => {
     const parts = selectedDateStr.split('-');
     return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  };

  const selectedDateObj = getSelectedDateObject();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800">
            {year}年 {monthNames[month]}
          </h2>
          <div className="flex gap-2">
            <button onClick={handlePrevMonth} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button onClick={handleNextMonth} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Grid Header */}
        <div className="grid grid-cols-7 border-b border-gray-100 bg-gray-50">
          {['日', '一', '二', '三', '四', '五', '六'].map(day => (
            <div key={day} className="py-2 text-center text-sm font-medium text-gray-500">
              {day}
            </div>
          ))}
        </div>

        {/* Grid Body */}
        <div className="grid grid-cols-7 auto-rows-fr">
          {calendarDays.map((date, idx) => {
            if (!date) return <div key={`empty-${idx}`} className="bg-gray-50/50 min-h-[100px] border-b border-r border-gray-100" />;
            
            const dateStr = formatDate(date);
            const dayTasks = getTasksForDate(dateStr);
            const isSelected = dateStr === selectedDateStr;
            const isToday = dateStr === formatDate(new Date());

            return (
              <div 
                key={dateStr}
                onClick={() => setSelectedDateStr(dateStr)}
                className={`
                  min-h-[100px] p-2 border-b border-r border-gray-100 cursor-pointer transition-colors relative group
                  ${isSelected ? 'bg-indigo-50/60' : 'hover:bg-gray-50'}
                  ${isToday ? 'bg-amber-50/60' : ''}
                `}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className={`
                    text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full
                    ${isToday ? 'bg-indigo-600 text-white' : 'text-gray-700'}
                  `}>
                    {date.getDate()}
                  </span>
                  {dayTasks.length > 0 && (
                     <span className="text-xs text-gray-400">{dayTasks.filter(t => t.completed).length}/{dayTasks.length}</span>
                  )}
                </div>
                
                <div className="space-y-1">
                  {dayTasks.slice(0, 3).map(task => (
                    <div key={task.id} className="flex items-center gap-1 min-w-0">
                      <div 
                        className="w-1.5 h-1.5 rounded-full shrink-0" 
                        style={{ backgroundColor: getExamColor(task.examId) }}
                      />
                      <span className={`text-[10px] truncate flex-1 ${task.completed ? 'text-gray-400 line-through' : 'text-gray-600'}`}>
                        {getExamName(task.examId)}
                      </span>
                      <span className="text-[9px] text-gray-400 shrink-0 tabular-nums">
                        {task.durationMinutes}m
                      </span>
                    </div>
                  ))}
                  {dayTasks.length > 3 && (
                    <div className="text-[10px] text-gray-400 pl-3">
                      + 還有 {dayTasks.length - 3} 項
                    </div>
                  )}
                </div>
                
                {isSelected && (
                  <div className="absolute inset-0 border-2 border-indigo-500 pointer-events-none sm:rounded-none"></div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Date Details */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Clock className="h-5 w-5 text-indigo-600" />
          {selectedDateObj.toLocaleDateString('zh-TW', { month: 'long', day: 'numeric', weekday: 'long' })} 的計畫
        </h3>

        {selectedTasks.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            這一天沒有安排複習任務
          </div>
        ) : (
          <div className="space-y-3">
            {selectedTasks.map(task => (
               <div 
                key={task.id} 
                className={`
                  flex items-center gap-4 p-4 rounded-xl border border-gray-100 transition-all
                  ${task.completed ? 'bg-gray-50' : 'bg-white hover:border-indigo-200'}
                `}
              >
                <button 
                  onClick={() => onToggleTask(task.id)}
                  className="shrink-0 text-gray-400 hover:text-indigo-600 transition-colors"
                >
                  {task.completed ? (
                    <CheckCircle2 className="h-6 w-6 text-green-500" />
                  ) : (
                    <Circle className="h-6 w-6" />
                  )}
                </button>
                
                <div className="flex-1 min-w-0">
                   <div className="flex items-center gap-2 mb-1">
                      <span 
                        className="w-2 h-2 rounded-full" 
                        style={{ backgroundColor: getExamColor(task.examId) }}
                      />
                      <span className="text-xs font-semibold text-gray-500 uppercase">
                        {getExamName(task.examId)}
                      </span>
                      <span className="text-xs text-gray-400 border-l border-gray-200 pl-2">
                        {task.durationMinutes} 分鐘
                      </span>
                   </div>
                   <p className={`font-medium ${task.completed ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                     {task.description}
                   </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};