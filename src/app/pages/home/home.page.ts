import { Component, OnInit } from '@angular/core';
import { ModalController, AlertController } from '@ionic/angular';
import { User } from '../../models/user.model';
import { UserModalComponent } from '../../components/user-modal/user-modal.component';
import { UserService } from 'src/app/services/user-service/user-service';
import { ProjectService } from 'src/app/services/project-service/project-service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false
})
export class HomePage implements OnInit {
  projectName = '';
  users: User[] = [];

  constructor(
    private us: UserService,
    private ps: ProjectService,
    private modalCtrl: ModalController,
    private alertCtrl: AlertController
  ) { }

  ngOnInit() {
    this.us.usersObs.subscribe(users => (this.users = users));
    this.projectName = this.ps.getProjectName().name;
  }

  async openUserModal(user?: User) {
    const modal = await this.modalCtrl.create({
      component: UserModalComponent,
      componentProps: { user: user || null },
    });
    await modal.present();
  }

  async confirmDelete(u: User) {
    const alert = await this.alertCtrl.create({
      header: 'Delete User',
      message: `Are you sure you want to delete <b>${u.name}</b>?`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: async () => await this.us.deleteUser(u.id)
        }
      ]
    });
    await alert.present();
  }

  nameChange() {
    this.ps.updateProjectName({ name: this.projectName })
  }
}
