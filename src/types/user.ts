export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface UserStats {
  totalNotes: number;
  totalTasks: number;
  searchesRun: number;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
  defaultCaptureMode: 'text' | 'voice' | 'image' | 'pdf' | 'link';
}
