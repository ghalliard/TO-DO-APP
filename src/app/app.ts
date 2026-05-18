import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, Injector, OnInit, signal } from '@angular/core';
import { TaskComponent } from './components/task/task';
import { SendEditingTask, SendUpdateTaskName, Task } from './models/task.model';
import { Status } from './models/status.model';
import { SendTaskStatus } from './models/SendTaskStatus.model';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CustomValidators } from './utils/customValidators.util';

@Component({
  selector: 'app-root',
  imports: [TaskComponent, CommonModule, ReactiveFormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  public tasks = signal<Task[]>([
    {
      id: 1,
      name: 'Tarea de ejemplo',
      status: Status.PENDING,
      editing: false,
    },
    {
      id: 2,
      name: 'Tarea de ejemplo 2',
      status: Status.COMPLETED,
      editing: false,
    }
  ]);
  private taskIdCounter = 2;
  public filterValue = signal<Status | 'ALL'>('ALL');
  public inputNewTaskControl = new FormControl('', [
    CustomValidators.validateBlankSpaces
  ]);
  private injector = inject(Injector);

  constructor(){
    const currentIndex = localStorage.getItem("index");
    if (currentIndex) this.taskIdCounter = parseInt(currentIndex);
    else localStorage.setItem("index", this.taskIdCounter.toString());
  }

  ngOnInit(){
    console.log('ngOnInit');
    const savedTasks = localStorage.getItem("tasks");
    if (savedTasks) {
      const parsedSavedTasks: Task[] = JSON.parse(savedTasks);
      this.tasks.set(parsedSavedTasks);
    } else {
      localStorage.setItem('tasks', JSON.stringify(this.tasks()));
    }

    effect(() => {
      const currentTasks = this.tasks();
      console.log("RUN");
      localStorage.setItem("tasks", JSON.stringify(currentTasks));
    }, { injector: this.injector });
  }

  public tasksByFilter = computed<Task[]>(() => {
    const currentFilter = this.filterValue();
    const currentTasks = this.tasks();

    const tasksFiltered: Record<Status | 'ALL', () => Task[]> = {
      [Status.COMPLETED]: () => currentTasks.filter(task => task.status === Status.COMPLETED),
      [Status.PENDING]: () => currentTasks.filter(task => task.status === Status.PENDING),
      ['ALL']: () => currentTasks
    };

    return tasksFiltered[currentFilter]();
  });

  public handleDeleteTask(id: number): void {
    this.tasks.update((currentTasks) => [...currentTasks.filter(task => task.id !== id)]);
  }

  public addTask($event: Event): void {
    if(this.inputNewTaskControl.valid){
      const newTask: Task = {
        id: ++this.taskIdCounter,
        name: this.inputNewTaskControl.value as string,
        status: Status.PENDING,
        editing: false,
      }
      this.tasks.update((currentTasks) => {
        currentTasks.push(newTask);
        return [...currentTasks];
      });
      localStorage.setItem("index", this.taskIdCounter.toString());
    }
    this.inputNewTaskControl.setValue('');
    ($event.target as HTMLInputElement).blur();
  }

  public actualizarEstadoTarea(sendTaskStatus: SendTaskStatus): void {
    const { id, isChecked } = sendTaskStatus;
    this.tasks.update((currentTasks) => {
      const index = currentTasks.findIndex(task => task.id === id);
      currentTasks[index].status = isChecked ? Status.COMPLETED : Status.PENDING;
      return [...currentTasks];
    });
  }

  // filtro de tareas
  public filterTasks(event: Event): void {
    const currentFilter = ((event.target as HTMLInputElement).value) as Status;
    this.filterValue.set(currentFilter);
  }

  public handleActiveTaskEditing(sendEditingTask: SendEditingTask){
    const { id, editing } = sendEditingTask;
    this.tasks.update((currentTasks) => {
      const index = currentTasks.findIndex(task => task.id === id);
      currentTasks[index].editing = editing;
      return [...currentTasks];
    });
  }

  public handleUpdateTaskName(sendUpdateTaskName: SendUpdateTaskName){
    const { id, name } = sendUpdateTaskName;

    this.tasks.update((currentTasks) => {
      const indexFinded = currentTasks.findIndex(task => task.id === id);
      currentTasks[indexFinded] = {
        ...currentTasks[indexFinded],
        name,
        editing: false
      };
      return [...currentTasks];
    });
  }

  // form control
  get inputNewTaskControlError(): string {
    const { value } = this.inputNewTaskControl;
    if(value != '' && this.inputNewTaskControl.hasError('validate_blank_spaces')){
      return 'Este campo no puede tener espacios en blanco'
    }
    return 'OK';
  }
}
