import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { ExamList } from './components/ExamList';
import { AddExamForm } from './components/AddExamForm';
import { EditExamForm } from './components/EditExamForm';
import { ScheduleView } from './components/ScheduleView';
import { CalendarView } from './components/CalendarView';
import { EditTaskForm } from './components/EditTaskForm';
import { GeneratePlanModal } from './components/GeneratePlanModal';
import { StudyStats } from './components/StudyStats';
import { Button } from './components/Button';
import { Exam, StudyTask, ViewState, GeneratedSchedule } from './types';
import { generateStudyPlan } from './services/geminiService';
import { Plus, Wand2, CalendarDays, LayoutDashboard, TrendingUp, CheckCircle2, Calendar as CalendarIcon } from 'lucide-react';

export const App: React.FC = () => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [advice, setAdvice] = useState<string>('');
  const [viewState, setViewState] = useState<ViewState>(ViewState.DASHBOARD);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [isAddingTask, setIsAddingTask] = useState(false); // New State for adding task
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'exams' | 'schedule' | 'calendar'>('exams');

  // Load data from local storage on mount
  useEffect(() => {
    const savedExams = localStorage.getItem('ssp_exams');
    const savedTasks = localStorage.getItem('ssp_tasks');
    const savedAdvice = localStorage.getItem('ssp_advice');
    
    if (savedExams) setExams(JSON.parse(savedExams));
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedAdvice) setAdvice(savedAdvice);
  }, []);

  // Save data to local storage on change
  useEffect(() => {
    localStorage.setItem('ssp_exams', JSON.stringify(exams));
    localStorage.setItem('ssp_tasks', JSON.stringify(tasks));
    localStorage.setItem('ssp_advice', advice);
  }, [exams, tasks, advice]);

  const handleAddExam = (exam: Exam) => {
    setExams([...exams, exam]);
    setViewState(ViewState.DASHBOARD);
  };

  const handleDeleteExam = (id: string) => {
    if (confirm('確定要刪除這個考試科目嗎？')) {
      setExams(exams.filter(e => e.id !== id));
      // Also cleanup tasks related to this exam
      setTasks(tasks.filter(t => t.examId !== id));
    }
  };

  const handleUpdateExam = (updatedExam: Exam) => {
    setExams(exams.map(e => e.id === updatedExam.id ? updatedExam : e));
    setEditingExam(null);
  };

  const openGenerateModal = () => {
    if (exams.length === 0) {
      alert('請先新增考試科目！');
      return;
    }
    setViewState(ViewState.GENERATE_PLAN);
  };

  const handleConfirmGenerate = async (suggestions: string) => {
    setIsGenerating(true);
    try {
      const result: GeneratedSchedule = await generateStudyPlan(exams, suggestions);
      setTasks(result.tasks);
      setAdvice(result.advice);
      setActiveTab('schedule');
      setViewState(ViewState.DASHBOARD);
    } catch (error) {
      alert('產生計畫時發生錯誤，請稍後再試。');
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleTask = (taskId: string) => {
    setTasks(tasks.map(t => 
      t.id === taskId ? { ...t, completed: !t.completed } : t
    ));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(tasks.filter(t => t.id !== taskId));
  };

  // Handles both Editing and Adding new tasks
  const handleSaveTask = (taskToSave: StudyTask) => {
    if (editingTask) {
       // Updating existing
       setTasks(tasks.map(t => t.id === taskToSave.id ? taskToSave : t));
       setEditingTask(null);
    } else {
       // Adding new
       setTasks([...tasks, taskToSave]);
       setIsAddingTask(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
      <Header />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Top Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {activeTab === 'exams' ? '考試科目概覽' : activeTab === 'schedule' ? '每日讀書計畫' : '月曆檢視'}
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              {activeTab === 'exams' 
                ? `共 ${exams.length} 個待考科目`
                : activeTab === 'schedule'
                  ? '查看並管理你的每日學習任務'
                  : '直觀查看每月複習安排'
              }
            </p>
          </div>
          
          <div className="flex gap-2 w-full sm:w-auto">
             {activeTab === 'exams' ? (
                <>
                  <Button onClick={() => setViewState(ViewState.ADD_EXAM)} className="flex-1 sm:flex-none">
                    <Plus className="h-4 w-4" />
                    新增考試
                  </Button>
                  <Button 
                    variant="secondary" 
                    onClick={openGenerateModal} 
                    disabled={exams.length === 0}
                    className="flex-1 sm:flex-none"
                  >
                    <Wand2 className="h-4 w-4 text-indigo-500" />
                    AI 產生計畫
                  </Button>
                </>
             ) : (
                <Button 
                    variant="secondary" 
                    onClick={openGenerateModal} 
                    className="flex-1 sm:flex-none"
                  >
                    <Wand2 className="h-4 w-4 text-indigo-500" />
                    重新產生
                </Button>
             )}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 mb-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('exams')}
            className={`flex items-center gap-2 pb-3 px-1 mr-6 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'exams'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            科目列表
          </button>
          <button
            onClick={() => setActiveTab('schedule')}
            className={`flex items-center gap-2 pb-3 px-1 mr-6 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'schedule'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            讀書計畫
          </button>
          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex items-center gap-2 pb-3 px-1 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'calendar'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <CalendarIcon className="h-4 w-4" />
            行事曆
          </button>
        </div>

        {/* Main Content Area */}
        <div className="min-h-[400px]">
          {activeTab === 'exams' ? (
            <div className="space-y-6">
              {tasks.length > 0 && <StudyStats tasks={tasks} exams={exams} />}
              <ExamList 
                exams={exams} 
                onDelete={handleDeleteExam} 
                onEdit={setEditingExam}
              />
            </div>
          ) : activeTab === 'schedule' ? (
            <ScheduleView 
              tasks={tasks} 
              exams={exams} 
              onToggleTask={handleToggleTask} 
              onEditTask={setEditingTask}
              onDeleteTask={handleDeleteTask}
              onAddTask={() => setIsAddingTask(true)}
              advice={advice}
            />
          ) : (
             <CalendarView
               tasks={tasks}
               exams={exams}
               onToggleTask={handleToggleTask}
             />
          )}
        </div>
      </main>

      {/* Add Exam Modal */}
      {viewState === ViewState.ADD_EXAM && (
        <AddExamForm 
          onAdd={handleAddExam} 
          onCancel={() => setViewState(ViewState.DASHBOARD)} 
        />
      )}

      {/* Generate Plan Modal */}
      {viewState === ViewState.GENERATE_PLAN && (
        <GeneratePlanModal
          onGenerate={handleConfirmGenerate}
          onCancel={() => setViewState(ViewState.DASHBOARD)}
          isLoading={isGenerating}
        />
      )}

      {/* Edit Exam Modal */}
      {editingExam && (
        <EditExamForm
          exam={editingExam}
          onSave={handleUpdateExam}
          onCancel={() => setEditingExam(null)}
        />
      )}

      {/* Edit/Add Task Modal (Reused) */}
      {(editingTask || isAddingTask) && (
        <EditTaskForm
          initialTask={editingTask} // Pass null if adding
          exams={exams}
          onSave={handleSaveTask}
          onCancel={() => {
             setEditingTask(null);
             setIsAddingTask(false);
          }}
        />
      )}
    </div>
  );
};