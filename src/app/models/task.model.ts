export type Label = 'Feature' | 'Bug' | 'Issue' | 'Undefined';
export type TPriority = 'Low' | 'Medium' | 'High';

export enum ELabel {
  FEATURE = 'Feature',
  BUG = 'Bug',
  ISSUE = 'Issue',
  UNDEFINED = 'Undefined'
}

export interface Attachment {
  id: string;
  name: string;
  dataUrl: string; // base64 for simplicity
}

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Assignee {
  id: string;
  name: string;
  avatar?: string; // url or base64 (dummy allowed)
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignees?: Assignee[];
  dueDate: string; // ISO date string
  label: Label;
  priority: TPriority;
  checklist: Subtask[];
  attachments: Attachment[];
  coverImage: string; // optional cover image (bonus)
  columnId: string; // e.g. 'todo' | 'doing' | 'review' | ...
}
export interface Column {
  id: string;
  title: string;
  tasks: Task[];
}
