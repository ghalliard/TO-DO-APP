import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { TaskComponent } from './components/task/task';
import { Task } from './models/task.model';
import { Status } from './models/status.model';
import { SendTaskStatus } from './models/SendTaskStatus.model';
import { AbstractControl, FormControl, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [TaskComponent, CommonModule, ReactiveFormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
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
  public inputNewTaskControl = new FormControl('', [
    this.validateBlankSpaces
  ]);

  public handleDeleteTask(id: number): void {
    this.totalTasks = [...this.totalTasks.filter(task => task.id !== id)];
    this.filter(this.filterValue);
  }

  public addTask($event: Event): void {
    if(this.inputNewTaskControl.valid){
      const newTask: Task = {
        id: ++this.taskIdCounter,
        name: this.inputNewTaskControl.value as string,
        status: Status.PENDING,
      }
      this.totalTasks.push(newTask);
      this.filter(this.filterValue);
    }
    this.inputNewTaskControl.setValue('');
    ($event.target as HTMLInputElement).blur();
  }

  public actualizarEstadoTarea(sendTaskStatus: SendTaskStatus): void {
    const { id, isChecked } = sendTaskStatus;
    const indexFinded = this.totalTasks.findIndex(task => task.id === id);
    this.totalTasks[indexFinded].status = isChecked ? Status.COMPLETED : Status.PENDING;
    this.tasks.update(() => this.totalTasks);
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
        this.tasks.update(() => this.totalTasks.filter(task => task.status === Status.PENDING));
        break;
      case Status.COMPLETED:
        this.tasks.update(() => this.totalTasks.filter(task => task.status === Status.COMPLETED));
        break;
      default:
        this.tasks.update(() => this.totalTasks);
    }
  }

  // form control
  private validateBlankSpaces(control: AbstractControl): ValidationErrors | null{
    const { value } = control;

    if(value.trim().length === 0){
      return { validate_blank_spaces: true };
    }
    return null;
  }

  get inputNewTaskControlError(): string {
    const { value } = this.inputNewTaskControl;
    if(value != '' && this.inputNewTaskControl.hasError('validate_blank_spaces')){
      return 'Este campo no puede tener espacios en blanco'
    }
    return 'OK';
  }
}
