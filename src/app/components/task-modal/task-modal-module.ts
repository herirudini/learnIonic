import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, IonToolbar } from '@ionic/angular';
import { TaskModalComponent } from './task-modal.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';



@NgModule({
  declarations: [TaskModalComponent],
  imports: [
    CommonModule,
    IonicModule,
    ReactiveFormsModule,
    FormsModule
  ],
  exports: [TaskModalComponent]
})
export class TaskModalModule { }
