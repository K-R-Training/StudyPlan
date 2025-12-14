import React from 'react';
import { BookOpen, GraduationCap } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 text-indigo-600">
          <GraduationCap className="h-8 w-8" />
          <h1 className="text-xl font-bold tracking-tight text-gray-900">智慧考前複習計畫器</h1>
        </div>
        <div className="text-sm text-gray-500 hidden sm:block">
          Smart Exam Review Planner
        </div>
      </div>
    </header>
  );
};