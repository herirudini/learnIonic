// src/app/services/task.service.ts
import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { BehaviorSubject } from 'rxjs';
import { Column, Task, TPriority } from 'src/app/models/task.model';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = 'adhiva_columns_v1';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private _storageReady = false;
  private storageInstance: Storage | null = null;

  private columns$ = new BehaviorSubject<Column[]>([]);
  public columnsObs = this.columns$.asObservable();

  constructor(private storage: Storage) {
    this.init();
  }

  private async init() {
    this.storageInstance = await this.storage.create();
    this._storageReady = true;
    const saved = await this.storageInstance.get(STORAGE_KEY);
    if (saved) {
      this.columns$.next(saved);
    } else {
      const defaultColumns: Column[] = [
        {
          id: 'todo', title: 'To Do', tasks: [
            {
              id: uuidv4(), title: 'Setup Ionic project', description: 'Initialize new Ionic Angular app', label: 'Feature', columnId: 'todo', checklist: [],
              assignee: null,
              dueDate: '',
              priority: 'Low',
              attachments: [],
              coverImage: ''
            },
          ]
        },
        { id: 'doing', title: 'Doing', tasks: [] },
        { id: 'review', title: 'Review', tasks: [] },
        { id: 'done', title: 'Done', tasks: [] },
        { id: 'rework', title: 'Rework', tasks: [] },
      ];

      this.columns$.next(defaultColumns);
      await this.save();
    }
  }

  private async save() {
    if (!this._storageReady || !this.storageInstance) return;
    await this.storageInstance.set(STORAGE_KEY, this.columns$.value);
  }

  getColumnsSnapshot() {
    return this.columns$.value;
  }

  async addTask(columnId: string, taskPartial: Partial<Task>) {
    const columns = this.getColumnsSnapshot();
    const col = columns.find(c => c.id === columnId);
    if (!col) throw new Error('column not found');
    const task: Task = {
      id: uuidv4(),
      title: taskPartial.title || 'Untitled',
      description: taskPartial.description || '',
      assignee: taskPartial.assignee || null,
      dueDate: taskPartial.dueDate as string,
      label: (taskPartial.label as any) || 'Undefined',
      priority: taskPartial.priority as TPriority,
      checklist: taskPartial.checklist || [],
      attachments: taskPartial.attachments || [],
      coverImage: taskPartial.coverImage as string,
      columnId,
    };
    col.tasks.unshift(task);
    this.columns$.next([...columns]);
    await this.save();
    return task;
  }

  async updateTask(updated: Task) {
    const columns = this.getColumnsSnapshot();
    const col = columns.find(c => c.id === updated.columnId);
    if (!col) throw new Error('column missing');
    // find and replace
    for (const c of columns) {
      const idx = c.tasks.findIndex(t => t.id === updated.id);
      if (idx >= 0) {
        c.tasks[idx] = { ...updated };
        break;
      }
    }
    this.columns$.next([...columns]);
    await this.save();
  }

  async deleteTask(taskId: string) {
    const columns = this.getColumnsSnapshot();
    for (const c of columns) {
      const idx = c.tasks.findIndex(t => t.id === taskId);
      if (idx >= 0) {
        c.tasks.splice(idx, 1);
        break;
      }
    }
    this.columns$.next([...columns]);
    await this.save();
  }

  async moveTask(taskId: string, toColumnId: string, toIndex = 0) {
    const columns = this.getColumnsSnapshot();
    let task: Task | undefined;
    for (const c of columns) {
      const idx = c.tasks.findIndex(t => t.id === taskId);
      if (idx >= 0) {
        task = c.tasks.splice(idx, 1)[0];
        break;
      }
    }
    if (!task) return;
    task.columnId = toColumnId;
    const target = columns.find(c => c.id === toColumnId);
    if (!target) throw new Error('target column not found');
    target.tasks.splice(toIndex, 0, task);
    this.columns$.next([...columns]);
    await this.save();
  }

  // simple helper for reordering within same list
  async reorderWithinColumn(columnId: string, previousIndex: number, currentIndex: number) {
    const columns = this.getColumnsSnapshot();
    const col = columns.find(c => c.id === columnId);
    if (!col) return;
    const [moved] = col.tasks.splice(previousIndex, 1);
    col.tasks.splice(currentIndex, 0, moved);
    this.columns$.next([...columns]);
    await this.save();
  }
}
