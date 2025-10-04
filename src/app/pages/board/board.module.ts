import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { BoardPageRoutingModule } from './board-routing.module';

import { BoardPage } from './board.page';
import { CdkDropList } from '@angular/cdk/drag-drop';
import { TaskCardComponent } from 'src/app/components/task-card/task-card.component';
import { TaskModalModule } from 'src/app/components/task-modal/task-modal-module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    BoardPageRoutingModule,
    CdkDropList,
    TaskCardComponent,
    TaskModalModule
  ],
  declarations: [BoardPage]
})
export class BoardPageModule {}
