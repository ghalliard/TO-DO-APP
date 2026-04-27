import { Status } from './status.model';

export interface Task {
  id: number;
  name: string;
  status: Status;
}
