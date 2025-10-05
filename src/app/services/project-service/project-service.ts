import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { BehaviorSubject } from 'rxjs';

export interface Project {
  name: string
}

const STORAGE_KEY = 'task_manager_project_v1';

@Injectable({ providedIn: 'root' })

export class ProjectService {
  private project$ = new BehaviorSubject<Project>({ name: '' });
  private storageInstance: Storage | null = null;
  private ready = false;

  constructor(private storage: Storage) {
    this.init();
  }

  private async init() {
    this.storageInstance = await this.storage.create();
    this.ready = true;
    const data = await this.storageInstance.get(STORAGE_KEY);
    this.project$.next(data || []);
  }

  get usersObs() {
    return this.project$.asObservable();
  }

  get snapshot() {
    return this.project$.value;
  }

  private async save() {
    if (this.ready && this.storageInstance)
      await this.storageInstance.set(STORAGE_KEY, this.snapshot);
  }

  async updateProjectName(p: Project) {
    this.project$.next(p);
    await this.save();
  }

  getProjectName() {
    return this.snapshot;
  }
}
