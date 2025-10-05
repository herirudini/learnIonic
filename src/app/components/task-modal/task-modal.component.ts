import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Task, Subtask, Assignee, Attachment } from '../../models/task.model';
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
      attachments: new FormArray<FormGroup>([]),
      coverImage: new FormControl(''),
      checklist: new FormArray<FormGroup>([]),
      assignees: new FormArray<FormGroup>([])
    });

    const values = {
      id: this.task?.id || undefined,
      title: this.task?.title || '',
      description: this.task?.description || '',
      dueDate: this.task?.dueDate || '',
      label: this.task?.label || 'Undefined',
      priority: this.task?.priority || 'Low',
      coverImage: this.task?.coverImage || '',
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
    if (this.task?.attachments) {
      this.task.attachments.map(attachment => {
        this.attachments.push(this.generateAttachments(attachment))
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

  get attachments() {
    return this.form.get('attachments') as FormArray<FormGroup>;
  }

  get coverImage() {
    return this.form.get('coverImage')?.value;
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

  generateAttachments(assignee: Attachment) {
    return new FormGroup({
      id: new FormControl(assignee.id),
      name: new FormControl(assignee.name),
      dataUrl: new FormControl(assignee.dataUrl)
    })
  }

  async onFileChange(event: any) {
    const files: FileList = event.target.files;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const att: Attachment = {
          id: uuidv4(),
          name: file.name,
          dataUrl: e.target.result,
        };
        const attachment = this.generateAttachments(att);
        this.attachments!.push(attachment);
      };
      reader.readAsDataURL(file);
    }
    // reset file input
    event.target.value = '';
  }

  async onImageChange(event: any) {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.form.controls['coverImage'].patchValue(e.target.result);
    };
    reader.readAsDataURL(file);

    // reset file input
    event.target.value = '';
  }

  removeImage() {
    this.form.controls['coverImage'].reset();
  }

  removeAttachment(index: number) {
    this.attachments.removeAt(index);
  }

  downloadAttachment(att: Attachment) {
    const link = document.createElement('a');
    link.href = att.dataUrl;
    link.download = att.name;
    link.click();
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
        ...val
      };
      await this.ts.updateTask(updated);
    } else {
      await this.ts.addTask(this.columnId, {
        ...val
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
