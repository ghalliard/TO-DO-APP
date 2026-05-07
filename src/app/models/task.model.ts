import { Status } from './status.model';

export interface Task {
  id: number;
  name: string;
  status: Status;
  editing: boolean;
}

export type SendEditingTask = Pick<Task, 'id' | 'editing'>;
export type SendUpdateTaskName = Pick<Task, 'id' | 'name'>;
