import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-column-modal',
  templateUrl: './column-modal.component.html',
  styleUrls: ['./column-modal.component.scss'],
  standalone: false
})
export class ColumnModalComponent implements OnInit {

  @Input() column?: { id: string, name: string };
  constructor() { }

  ngOnInit() { }

  save() { }
  delete() { }
  cancel() {}
}
