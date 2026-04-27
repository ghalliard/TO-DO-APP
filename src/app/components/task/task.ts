import { Component, input, output } from '@angular/core';
import { faTrash, faCheck } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Task } from '../../models/task.model';
import { SendTaskStatus } from '../../models/SendTaskStatus.model';

@Component({
  selector: 'app-task',
  templateUrl: './task.html',
  styleUrl: './task.css',
  standalone: true,
  imports: [FontAwesomeModule]
})
export class TaskComponent {
  public task = input.required<Task>();
  public deleteTask = output<void>();
  public updateTaskStatus = output<SendTaskStatus>();
  // icons
  public trashIcon = faTrash;
  public checkIcon = faCheck;

  public onCheckboxChange($event: Event): void {
    const isChecked = ($event.target as HTMLInputElement).checked;
    this.updateTaskStatus.emit({ id: this.task().id, isChecked });
  }
}
