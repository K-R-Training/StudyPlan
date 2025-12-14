export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

export interface Exam {
  id: string;
  subject: string;
  date: string; // YYYY-MM-DD
  topics: string;
  priority: Priority;
  color: string;
}

export interface StudyTask {
  id: string;
  examId: string; // Links back to the exam
  date: string; // YYYY-MM-DD
  description: string;
  durationMinutes: number;
  completed: boolean;
  tips?: string;
  reflection?: string; // New field for user feedback/notes
}

export interface GeneratedSchedule {
  tasks: StudyTask[];
  advice: string;
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  ADD_EXAM = 'ADD_EXAM',
  SCHEDULE = 'SCHEDULE',
  GENERATE_PLAN = 'GENERATE_PLAN',
}