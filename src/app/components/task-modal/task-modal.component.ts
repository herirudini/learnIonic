import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Task, Subtask, Assignee } from '../../models/task.model';
import { v4 as uuidv4 } from 'uuid';
import { TaskService } from 'src/app/services/task-service/task-service';
import { User } from 'src/app/models/user.model';
import { UserService } from 'src/app/services/user-service/user-service';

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
  users: User[] = [];

  constructor(
    private modalCtrl: ModalController,
    private fb: FormBuilder,
    private ts: TaskService,
    private userService: UserService
  ) { }

  ngOnInit() {
    this.userService.usersObs.subscribe(u => this.users = u);
    this.form = this.fb.group({
      id: new FormControl(undefined),
      title: new FormControl(''),
      description: new FormControl(''),
      dueDate: new FormControl(''),
      label: new FormControl(''),
      priority: new FormControl(''),
      attachments: new FormControl(''),
      coverImage: new FormControl(''),
      checklist: new FormArray<FormGroup>([]),
      assignees: new FormArray<FormGroup>([])
    });

    const values = {
      id: this.task?.id || undefined,
      title: this.task?.title || '',
      description: this.task?.description || '',
      // assignees: this.task?.assignees?.id || '',
      dueDate: this.task?.dueDate || '',
      label: this.task?.label || 'Undefined',
      priority: this.task?.priority || 'Low',
      attachments: this.task?.attachments?.join(', ') || '',
      coverImage: this.task?.coverImage || '',
      // checklist: new FormArray<FormGroup>(valueChecklist || [])
    }
    this.form.patchValue(values);
    if (this.task?.checklist) {
      this.task.checklist.map(subTask => {
        this.checklist.push(this.generateSubTask(subTask))
      })
    }
    if (this.task?.assignees) {
      this.task.assignees.map(assignee => {
        this.assignees.push(this.generateAssignee(assignee))
      })
    }

    console.log({ value: this.form.value, task: this.task })
  }

  get checklist(): FormArray<FormGroup> {
    return this.form.get('checklist') as FormArray<FormGroup>;
  }

  get assignees() {
    return this.form.get('assignees') as FormArray<FormGroup>;
  }


  generateSubTask(subTask: Subtask) {
    return new FormGroup({
      id: new FormControl(subTask.id),
      title: new FormControl(subTask.title),
      done: new FormControl(subTask.done)
    })
  }

  generateAssignee(assignee: Assignee) {
    return new FormGroup({
      id: new FormControl(assignee.id),
      name: new FormControl(assignee.name),
      avatar: new FormControl(assignee.avatar)
    })
  }

  addAssignee(userId: string) {
    const user = this.userService.getUser(userId);
    if (user && !this.assignees.value.find(a => a.id === user.id)) {
      const newItem = this.generateAssignee(user);
      this.assignees.push(newItem);
    }
  }

  removeAssignee(index: number) {
    this.assignees.removeAt(index);
  }

  addChecklistItem() {
    const id = uuidv4();
    const defaultVal = { id, title: 'New subtask', done: false };
    const newItem = this.generateSubTask(defaultVal);
    this.checklist.push(newItem);
  }

  toggleChecklist(index: number) {
    const done = this.checklist.at(index).controls['done'].value;
    this.checklist.at(index).controls['done'].patchValue(done ? true : false);
  }

  deleteChecklist(index: number) {
    this.checklist.removeAt(index);
  }

  async save() {
    const val = this.form.value;
    if (this.task) {
      const updated: Task = {
        ...this.task,
        ...val,
        // assignees: val.assigneeName ? { id: this.task.assignees?.id || uuidv4(), name: val.assigneeName } : null,
        attachments: val.attachments ? val.attachments.split(',').map((x: string) => x.trim()) : [],
      };
      await this.ts.updateTask(updated);
    } else {
      await this.ts.addTask(this.columnId, {
        ...val,
        // assignees: val.assigneeName ? { id: uuidv4(), name: val.assigneeName } : null,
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
