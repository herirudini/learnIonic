import { Component, Input, OnInit } from '@angular/core';
import { IonInput, IonToolbar, ModalController } from '@ionic/angular';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Task, Subtask } from '../../models/task.model';
import { v4 as uuidv4 } from 'uuid';
import { TaskService } from 'src/app/services/task-service/task-service';

@Component({
  selector: 'app-task-modal',
  templateUrl: './task-modal.component.html',
  styleUrls: ['./task-modal.component.scss'],
  standalone: false
})
export class TaskModalComponent implements OnInit {
  @Input() task: Task | null = null;
  @Input() columnId!: string;
  form!: FormGroup;

  constructor(
    private modalCtrl: ModalController,
    private fb: FormBuilder,
    private ts: TaskService
  ) {}

  ngOnInit() {
    this.form = this.fb.group({
      title: [this.task?.title || ''],
      description: [this.task?.description || ''],
      assigneeName: [this.task?.assignee?.name || ''],
      dueDate: [this.task?.dueDate || ''],
      label: [this.task?.label || 'Undefined'],
      priority: [this.task?.priority || 'Low'],
      attachments: [this.task?.attachments?.join(', ') || ''],
      coverImage: [this.task?.coverImage || ''],
    });
  }

  get checklist() {
    return this.task?.checklist || [];
  }

  addChecklistItem() {
    if (!this.task) this.task = { ...this.form.value, checklist: [], columnId: this.columnId, id: uuidv4() };
    const id = uuidv4();
    this.task!.checklist = [...(this.task?.checklist || []), { id, title: 'New subtask', done: false }];
  }

  toggleChecklist(sub: Subtask) {
    sub.done = !sub.done;
  }

  deleteChecklist(sub: Subtask) {
    if (!this.task) return;
    this.task.checklist = this.task.checklist!.filter(s => s.id !== sub.id);
  }

  async save() {
    const val = this.form.value;
    if (this.task) {
      const updated: Task = {
        ...this.task,
        ...val,
        assignee: val.assigneeName ? { id: this.task.assignee?.id || uuidv4(), name: val.assigneeName } : null,
        attachments: val.attachments ? val.attachments.split(',').map((x: string) => x.trim()) : [],
      };
      await this.ts.updateTask(updated);
    } else {
      await this.ts.addTask(this.columnId, {
        ...val,
        assignee: val.assigneeName ? { id: uuidv4(), name: val.assigneeName } : null,
        attachments: val.attachments ? val.attachments.split(',').map((x: string) => x.trim()) : [],
      });
    }
    this.modalCtrl.dismiss({ action: 'saved' });
  }

  async delete() {
    if (this.task) {
      await this.ts.deleteTask(this.task.id);
      this.modalCtrl.dismiss({ action: 'deleted' });
    }
  }

  cancel() {
    this.modalCtrl.dismiss({ action: 'cancel' });
  }
}
