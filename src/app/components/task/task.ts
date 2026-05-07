import { Component, input, output } from '@angular/core';
import { faTrash, faCheck, faPenToSquare, faCircleXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { SendEditingTask, SendUpdateTaskName, Task } from '../../models/task.model';
import { SendTaskStatus } from '../../models/SendTaskStatus.model';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomValidators } from '../../utils/customValidators.util';

@Component({
  selector: 'app-task',
  templateUrl: './task.html',
  styleUrl: './task.css',
  standalone: true,
  imports: [FontAwesomeModule, CommonModule, ReactiveFormsModule]
})
export class TaskComponent {
  public task = input.required<Task>();
  public deleteTask = output<void>();
  public updateTaskStatus = output<SendTaskStatus>();
  public activeTaskEditing = output<SendEditingTask>();
  public updateTaskName = output<SendUpdateTaskName>();
  public taskNameControl!: FormControl;

  // icons
  public trashIcon = faTrash;
  public checkIcon = faCheck;
  public editIcon = faPenToSquare;
  public cancelIcon = faCircleXmark;

  ngOnInit(){
    this.taskNameControl = new FormControl(this.task().name, [
      Validators.required,
      CustomValidators.validateBlankSpaces
    ]);
  }

  public onCheckboxChange($event: Event): void {
    const isChecked = ($event.target as HTMLInputElement).checked;
    this.updateTaskStatus.emit({ id: this.task().id, isChecked });
  }

  public onUpdateTaskName(){
    if(this.taskNameControl.valid){
      this.updateTaskName.emit({ id: this.task().id, name: this.taskNameControl.value })
    }
  }
}
