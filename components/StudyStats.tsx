import React, { useMemo } from 'react';
import { StudyTask, Exam } from '../types';
import { BarChart3, CheckCircle2, TrendingUp, Target } from 'lucide-react';

interface StudyStatsProps {
  tasks: StudyTask[];
  exams: Exam[];
}

export const StudyStats: React.FC<StudyStatsProps> = ({ tasks, exams }) => {
  // Calculate Global Stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const globalProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Calculate stats per exam
  const stats = useMemo(() => {
    return exams.map(exam => {
      // Get all tasks for this exam
      const examTasks = tasks.filter(t => t.examId === exam.id);
      
      // Calculate Planned (Total)
      const plannedMinutes = examTasks.reduce((sum, t) => sum + t.durationMinutes, 0);
      const plannedHours = Number((plannedMinutes / 60).toFixed(1));

      // Calculate Completed
      const completedMinutes = examTasks.filter(t => t.completed).reduce((sum, t) => sum + t.durationMinutes, 0);
      const completedHours = Number((completedMinutes / 60).toFixed(1));

      // Progress Percentage
      const progress = plannedMinutes > 0 ? Math.round((completedMinutes / plannedMinutes) * 100) : 0;
      
      return {
        ...exam,
        plannedHours,
        plannedMinutes,
        completedHours,
        completedMinutes,
        progress
      };
    }).sort((a, b) => b.plannedHours - a.plannedHours); // Sort by total planned workload descending
  }, [tasks, exams]);

  // Find the maximum planned hours to calculate bar width percentages (Scale)
  // Use a minimum of 1 hour to prevent division by zero or weird rendering if empty
  const maxScaleHours = Math.max(...stats.map(s => s.plannedHours), 1); 

  if (stats.length === 0) return null;

  // Calculate totals across all subjects
  const totalPlannedTime = stats.reduce((sum, s) => sum + s.plannedHours, 0).toFixed(1);
  const totalCompletedTime = stats.reduce((sum, s) => sum + s.completedHours, 0).toFixed(1);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 mb-8 animate-fade-in">
      {/* Global Progress Section */}
      <div className="mb-8 pb-8 border-b border-gray-100">
        <div className="flex justify-between items-end mb-3">
          <div>
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-indigo-600" />
              總進度追蹤
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              {globalProgress === 100 
                ? '太棒了！你已經完成了所有的複習計畫！' 
                : `已完成 ${completedTasks} / ${totalTasks} 個學習任務`
              }
            </p>
          </div>
          <div className="flex items-center gap-2">
             {globalProgress === 100 && <CheckCircle2 className="h-8 w-8 text-green-500" />}
             <div className={`text-3xl font-bold tabular-nums ${globalProgress === 100 ? 'text-green-600' : 'text-indigo-600'}`}>
                {globalProgress}%
             </div>
          </div>
        </div>
        
        <div className="h-4 w-full bg-gray-100 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-1000 ease-out relative ${globalProgress === 100 ? 'bg-green-500' : 'bg-indigo-600'}`}
            style={{ width: `${globalProgress}%` }}
          />
        </div>
      </div>

      {/* Subject Stats Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-indigo-600" />
          各科複習時數分配
        </h3>
        <div className="flex gap-3 text-sm">
          <span className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
            <span className="w-2 h-2 rounded-full bg-gray-400"></span>
            <span className="text-gray-500">總計畫：<span className="font-bold text-gray-700">{totalPlannedTime}</span> hr</span>
          </span>
          <span className="flex items-center gap-1.5 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100">
            <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
            <span className="text-indigo-700">已完成：<span className="font-bold">{totalCompletedTime}</span> hr</span>
          </span>
        </div>
      </div>

      {/* Subject Stats Bars */}
      <div className="space-y-5">
        {stats.map((stat) => {
          // Width relative to the subject with the most study time
          const plannedWidth = (stat.plannedHours / maxScaleHours) * 100;
          // Width relative to the global scale (so it fits inside the planned bar visual if we wanted, but here we layer them)
          const completedWidth = (stat.completedHours / maxScaleHours) * 100;
          
          return (
            <div key={stat.id} className="relative group">
              <div className="flex justify-between items-end mb-1.5 text-sm">
                <div className="flex items-center gap-2">
                   <div 
                      className="w-3 h-3 rounded-full shadow-sm" 
                      style={{ backgroundColor: stat.color }} 
                   />
                   <span className="font-bold text-gray-700">{stat.subject}</span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-gray-500 font-medium">
                    {stat.completedHours} / {stat.plannedHours} 小時
                  </span>
                  <span className={`font-bold px-1.5 py-0.5 rounded ${stat.progress === 100 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {stat.progress}%
                  </span>
                </div>
              </div>
              
              {/* Bar Container */}
              <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden relative">
                
                {/* 1. Planned Bar (Lighter / Transparent version of subject color) */}
                {/* This represents the total goal relative to other subjects */}
                <div 
                  className="h-full absolute top-0 left-0 rounded-full transition-all duration-1000 ease-out"
                  style={{ 
                    width: `${plannedWidth}%`, 
                    backgroundColor: stat.color,
                    opacity: 0.25 
                  }}
                />

                {/* 2. Completed Bar (Solid subject color) */}
                {/* This represents actual progress */}
                <div 
                  className="h-full absolute top-0 left-0 rounded-full transition-all duration-1000 ease-out shadow-sm"
                  style={{ 
                    width: `${completedWidth}%`, 
                    backgroundColor: stat.color,
                  }}
                />
              </div>

              {/* Tooltip */}
              <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-full left-1/2 -translate-x-1/2 mt-2 z-10">
                 <div className="bg-gray-800 text-white text-xs rounded py-1 px-2 shadow-lg whitespace-nowrap">
                    已完成 {stat.completedMinutes} 分鐘 / 總計 {stat.plannedMinutes} 分鐘
                 </div>
              </div>
            </div>
          );
        })}

        {stats.every(s => s.plannedHours === 0) && (
          <div className="text-center py-6 text-sm text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200">
             <Target className="h-8 w-8 mx-auto mb-2 text-gray-300" />
             尚未安排學習任務，請點擊「AI 產生計畫」來開始追蹤時數。
          </div>
        )}
      </div>
    </div>
  );
};