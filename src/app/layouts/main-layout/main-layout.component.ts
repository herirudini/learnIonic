import { Component } from '@angular/core';

@Component({
  selector: 'app-main-layout',
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss'],
  standalone: false,
})
export class MainLayoutComponent {
  appPages = [
    { title: 'Home', url: '/home', icon: 'home-outline' },
    { title: 'Task Board', url: '/board', icon: 'clipboard-outline' },
  ];
}
