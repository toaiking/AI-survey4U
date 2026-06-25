export type FamiliarityLevel = 'never' | 'basic' | 'frequent';

export interface SurveyResponse {
  id: string;
  timestamp: string; // ISO format
  fullName: string;
  phoneNumber: string;
  devices: string[]; // 'windows', 'mac', 'pc'
  aiTools: {
    chatgpt: FamiliarityLevel;
    gemini: FamiliarityLevel;
    claude: FamiliarityLevel;
    copilot: FamiliarityLevel;
  };
  accounts: string[]; // 'google', 'telegram', 'github'
  techLevel: 1 | 2 | 3;
  englishDifficulty: 'none' | 'some' | 'hard';
  expectations: string;
}

export interface StudentProfile {
  title: string;
  levelName: string;
  description: string;
  badges: string[];
  recommendations: string[];
}
