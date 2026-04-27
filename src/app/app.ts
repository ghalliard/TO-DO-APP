import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { TaskComponent } from './components/task/task';
import { Task } from './models/task.model';
import { Status } from './models/status.model';
import { SendTaskStatus } from './models/SendTaskStatus.model';

@Component({
  selector: 'app-root',
  imports: [TaskComponent, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('todoapp');

  public tasks = signal<Task[]>([
    {
      id: 1,
      name: 'Tarea de ejemplo',
      status: Status.PENDING,
    },
    {
      id: 2,
      name: 'Tarea de ejemplo 2',
      status: Status.COMPLETED,
    }
  ]);

  public totalTasks: Task[] = this.tasks();
  public taskIdCounter = this.totalTasks.length;
  public filterValue: Status | 'ALL' = 'ALL';

  public handleDeleteTask(id: number): void {
    const updatedTasks = this.tasks().filter(task => task.id !== id);
    this.tasks.set(updatedTasks);
  }

  public addTask(taskName: string): void {
    const newTask: Task = {
      id: ++this.taskIdCounter,
      name: taskName,
      status: Status.PENDING,
    };

    this.totalTasks.push(newTask);
    this.filter(this.filterValue);
  }

  public actualizarEstadoTarea(sendTaskStatus: SendTaskStatus): void {
    const { id, isChecked } = sendTaskStatus;
    const currentTasks = this.tasks();
    const indexFinded = currentTasks.findIndex(task => task.id === id);
    currentTasks[indexFinded].status = isChecked ? Status.COMPLETED : Status.PENDING;
    this.tasks.set(currentTasks);
    this.filter(this.filterValue);
  }

  // filtro de tareas
  public filterTasks(event: Event): void {
    this.filterValue = ((event.target as HTMLInputElement).value) as Status;

    this.filter(this.filterValue);
  }

  public filter(status: Status | 'ALL'): void {
    switch (status) {
      case Status.PENDING:
        this.tasks.set(this.totalTasks.filter(task => task.status === Status.PENDING));
        break;
      case Status.COMPLETED:
        this.tasks.set(this.totalTasks.filter(task => task.status === Status.COMPLETED));
        break;
      default:
        this.tasks.set(this.totalTasks);
    }
  }
}
