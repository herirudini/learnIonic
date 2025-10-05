import { Component, OnInit } from '@angular/core';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { ModalController, ToastController } from '@ionic/angular';
import { Column } from 'src/app/models/task.model';
import { TaskService } from 'src/app/services/task-service/task-service';
import { TaskModalComponent } from 'src/app/components/task-modal/task-modal.component';
import { Task } from 'src/app/models/task.model';

@Component({
  selector: 'app-board',
  templateUrl: './board.page.html',
  styleUrls: ['./board.page.scss'],
  standalone: false,
})
export class BoardPage implements OnInit {
  columns: Column[] = [];
  columnIds() { return this.columns.map(c => c.id) }
  search = '';
  filterLabel: string | null = null;
  filterAssigneeId: string | null = null;

  constructor(
    public ts: TaskService,
    private modalCtrl: ModalController,
    private toastCtrl: ToastController
  ) { }

  ngOnInit() {
    this.ts.columnsObs.subscribe(cols => {
      this.applyFilters(cols);
    });
  }

  applyFilters(cols: Column[]) {
    // if no filters at all, show everything
    if (!this.search && !this.filterLabel && !this.filterAssigneeId) {
      this.columns = cols;
      return;
    }

    this.columns = cols.map(c => ({
      ...c,
      tasks: c.tasks.filter(t => {
        // Search by title or description
        if (this.search) {
          const s = this.search.toLowerCase();
          const inTitle = (t.title || '').toLowerCase().includes(s);
          const inDesc = (t.description || '').toLowerCase().includes(s);
          if (!inTitle && !inDesc) return false;
        }
        // Filter by label
        if (this.filterLabel && t.label !== this.filterLabel) return false;
        // Filter by assignee ID (supports multiple)
        if (this.filterAssigneeId) {
          const hasAssignee = t.assignees?.some(a => a.id === this.filterAssigneeId);
          if (!hasAssignee) return false;
        }
        return true;
      })
    }));
  }

  async openTaskModal(task?: Task, columnId?: string) {
    const modal = await this.modalCtrl.create({
      component: TaskModalComponent,
      componentProps: { task: task ? { ...task } : null, columnId }
    });
    modal.onDidDismiss().then(async (res) => {
      const data = res.data;
      if (data?.action === 'saved') {
        // TaskService already handles create/update inside modal (or you can handle here)
        const t = await this.toastCtrl.create({ message: 'Task saved', duration: 1200 });
        t.present();
      } else if (data?.action === 'deleted') {
        const t = await this.toastCtrl.create({ message: 'Task deleted', duration: 1200 });
        t.present();
      }
    });
    return modal.present();
  }

  // Drag & Drop handler
  async drop(event: CdkDragDrop<Task[]>, column: Column) {
    if (event.previousContainer === event.container) {
      // reorder within same column
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      // move across columns
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    }
  }

  titleChange(col: Column) {
    console.log('title', col)
    this.ts.editColumn(col)
  }

  deleteColumn(id: string) {
    this.ts.deleteColumn(id)
  }

  newColumn() {
    this.ts.addColumn()
  }
}
