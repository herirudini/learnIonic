import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ELabel, Label, Task } from '../../models/task.model';
@Component({
  selector: 'app-task-card',
  templateUrl: './task-card.component.html',
  styleUrls: ['./task-card.component.scss'],
  standalone: false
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

  badgeColor(label: Label): string {
    let color;
    switch (label) {
      case ELabel.FEATURE: color = 'primary'
        break;
      case ELabel.BUG: color = 'danger'
        break;
      case ELabel.ISSUE: color = 'warning'
        break;
      default: color = 'secondary';
    }
    console.log({color})
    return color;
  }
}
