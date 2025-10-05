import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { FormBuilder, FormGroup } from '@angular/forms';
import { User } from '../../models/user.model';
import { UserService } from 'src/app/services/user-service/user-service';

@Component({
  selector: 'app-user-modal',
  templateUrl: './user-modal.component.html',
  styleUrls: ['./user-modal.component.scss'],
  standalone: false
})
export class UserModalComponent implements OnInit {
  @Input() user: User | null = null;
  form!: FormGroup;

  constructor(
    private modalCtrl: ModalController,
    private fb: FormBuilder,
    private us: UserService
  ) { }

  ngOnInit() {
    this.form = this.fb.group({
      name: [this.user?.name || ''],
      email: [this.user?.email || ''],
      avatar: [this.user?.avatar || ''],
    });
  }

  async save() {
    const val = this.form.value;
    if (this.user)
      await this.us.updateUser({ ...this.user, ...val });
    else
      await this.us.addUser(val);
    this.modalCtrl.dismiss({ action: 'saved' });
  }

  cancel() {
    this.modalCtrl.dismiss();
  }

  get avatar() {
    return this.form.get('avatar')?.value;
  }

  async onImageChange(event: any) {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.form.controls['avatar'].patchValue(e.target.result);
    };
    reader.readAsDataURL(file);

    // reset file input
    event.target.value = '';
  }

  removeImage() {
    this.form.controls['avatar'].reset();
  }

}
