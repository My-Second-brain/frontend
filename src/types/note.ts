export type NoteSourceType = 'text' | 'voice' | 'image' | 'pdf' | 'link';

export interface NoteTag {
  id: string;
  label: string;
}

export interface ExtractedTask {
  id: string;
  text: string;
  status: 'pending' | 'done';
}

export interface Note {
  id: string;
  title: string;
  content: string;
  sourceType: NoteSourceType;
  tags: NoteTag[];
  tasks: ExtractedTask[];
  summary?: string;
  topics?: string[];
  relatedNotes?: Pick<Note, 'id' | 'title'>[];
  fileUrl?: string;
  linkUrl?: string;
  linkPreview?: LinkPreview;
  createdAt: string;
  updatedAt: string;
}

export interface LinkPreview {
  title: string;
  description?: string;
  image?: string;
  url: string;
}

export interface DailySummary {
  text: string;
  generatedAt: string;
}

export interface CreateNotePayload {
  title?: string;
  content: string;
  sourceType: NoteSourceType;
  tags?: string[];
  linkUrl?: string;
  file?: File;
}
