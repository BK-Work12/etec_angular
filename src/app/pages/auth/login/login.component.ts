import { Component }   from '@angular/core';
import { Router }      from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ CommonModule, FormsModule ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  username = '';
  password = '';

  constructor(private router: Router) {}

  onSubmit() {
    if (this.username === 'admin' && this.password === '1234') {
      const expires = Date.now() + 15*60*1000;
      sessionStorage.setItem('sessionExpires', String(expires));
      this.router.navigate(['/']);
    } else {
      alert('اسم المستخدم أو كلمة المرور خاطئة');
    }
  }
}
