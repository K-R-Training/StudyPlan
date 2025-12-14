import { GoogleGenAI, Type } from "@google/genai";
import { Exam, StudyTask, GeneratedSchedule } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateStudyPlan = async (exams: Exam[], userSuggestions?: string): Promise<GeneratedSchedule> => {
  // Use local time for date calculation to avoid UTC timezone offsets
  const dateObj = new Date();
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  const today = `${year}-${month}-${day}`;
  
  // Explicitly provide the weekday to prevent AI calendar hallucination
  const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
  
  const examsContext = exams.map(e => 
    `- Subject: ${e.subject} (ID: ${e.id})
     - Date: ${e.date}
     - Priority: ${e.priority}
     - Topics to cover: ${e.topics}`
  ).join('\n');

  const suggestionsContext = userSuggestions 
    ? `IMPORTANT - User's specific preferences and constraints for this schedule: "${userSuggestions}". Please strictly adhere to these preferences where possible.`
    : '';

  const prompt = `
    I am a student needing a study plan. 
    Today is ${today} (${weekday}).
    
    Here are my upcoming exams:
    ${examsContext}

    ${suggestionsContext}

    Please generate a logical, day-by-day study schedule starting from tomorrow until the dates of the exams. 
    Break down the topics into manageable 30-60 minute study sessions. 
    Prioritize "High" priority exams and exams that are happening sooner.
    Also provide a brief motivational advice at the end.

    CRITICAL INSTRUCTION: Ensure the dates in the JSON match the real calendar days. Since today is ${weekday} (${today}), tomorrow must be the correct next day of the week.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  examId: { type: Type.STRING, description: "The ID of the exam this task belongs to." },
                  date: { type: Type.STRING, description: "YYYY-MM-DD format" },
                  description: { type: Type.STRING, description: "Specific topic or activity to study" },
                  durationMinutes: { type: Type.NUMBER, description: "Estimated time in minutes" },
                  tips: { type: Type.STRING, description: "A short study tip for this specific task" }
                },
                required: ["examId", "date", "description", "durationMinutes"]
              }
            },
            advice: {
              type: Type.STRING,
              description: "General motivational advice for the user."
            }
          }
        }
      }
    });

    if (response.text) {
      const result = JSON.parse(response.text) as { tasks: Omit<StudyTask, 'id' | 'completed'>[], advice: string };
      
      // Post-process to add local IDs and default completed state
      const tasks: StudyTask[] = result.tasks.map((t, index) => ({
        ...t,
        id: `auto-gen-${Date.now()}-${index}`,
        completed: false
      }));

      return {
        tasks,
        advice: result.advice
      };
    }
    
    throw new Error("No response generated");

  } catch (error) {
    console.error("Error generating study plan:", error);
    throw error;
  }
};