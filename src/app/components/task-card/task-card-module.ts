import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { TaskCardComponent } from './task-card.component';



@NgModule({
  declarations: [TaskCardComponent],
  imports: [
    CommonModule,
    IonicModule, 
    DatePipe
  ],
  exports: [TaskCardComponent]
})
export class TaskCardModule { }
