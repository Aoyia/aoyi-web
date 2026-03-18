export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  dueDate: string | null;
  reminderTime: string | null;
  priority: 'none' | 'low' | 'medium' | 'high';
  listId: string;
  createdAt: string;
}

export interface TaskList {
  id: string;
  name: string;
  icon: string;
  color: string;
}
