import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Task } from '../../models/task.model';
import { IonicModule } from '@ionic/angular';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-task-card',
  imports: [IonicModule, DatePipe],
  templateUrl: './task-card.component.html',
  styleUrls: ['./task-card.component.scss'],
})
export class TaskCardComponent {
  @Input() task!: Task;
  @Output() open = new EventEmitter<Task>();

  get checklistProgress() {
    const list = this.task.checklist || [];
    if (!list.length) return 0;
    const done = list.filter(s => s.done).length;
    return done / list.length;
  }
}
