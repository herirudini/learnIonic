import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { BehaviorSubject } from 'rxjs';
import { User } from 'src/app/models/user.model';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = 'task_manager_users_v1';

@Injectable({ providedIn: 'root' })
export class UserService {
  private users$ = new BehaviorSubject<User[]>([]);
  private storageInstance: Storage | null = null;
  private ready = false;

  constructor(private storage: Storage) {
    this.init();
  }

  private async init() {
    this.storageInstance = await this.storage.create();
    this.ready = true;
    const data = await this.storageInstance.get(STORAGE_KEY);
    this.users$.next(data || []);
  }

  get usersObs() {
    return this.users$.asObservable();
  }

  get snapshot() {
    return this.users$.value;
  }

  private async save() {
    if (this.ready && this.storageInstance)
      await this.storageInstance.set(STORAGE_KEY, this.snapshot);
  }

  async addUser(u: Omit<User, 'id'>) {
    const newUser: User = { id: uuidv4(), ...u };
    this.users$.next([...this.snapshot, newUser]);
    await this.save();
  }

  async updateUser(u: User) {
    const list = this.snapshot.map(x => x.id === u.id ? u : x);
    this.users$.next(list);
    await this.save();
  }

  async deleteUser(id: string) {
    const list = this.snapshot.filter(u => u.id !== id);
    this.users$.next(list);
    await this.save();
  }

  getUser(id: string) {
    return this.snapshot.find(u => u.id === id);
  }
}
