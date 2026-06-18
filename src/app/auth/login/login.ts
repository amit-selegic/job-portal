import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule, RouterLink,
    MatFormFieldModule, MatInputModule,
    MatButtonModule, MatCardModule,
    MatProgressSpinnerModule, MatIconModule
  ],
  templateUrl: './login.html',
  styleUrl:    './login.scss'
})
export class Login {
  private fb      = inject(FormBuilder);
  private auth    = inject(AuthService);
  private router  = inject(Router);
  private toastr  = inject(ToastrService);

  loading = false;

  form: FormGroup = this.fb.group({
    email:    ['test@example.com', [Validators.required, Validators.email]],
    password: ['password123',      [Validators.required, Validators.minLength(6)]]
  });

  get email()    { return this.form.get('email');    }
  get password() { return this.form.get('password'); }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;

    const { email, password } = this.form.value;

    this.auth.login(email, password).subscribe({
      next: (users) => {
        this.loading = false;
        if (users.length > 0) {
          this.toastr.success('Welcome back!', 'Login Successful');
          this.router.navigate(['/dashboard']);
        } else {
          this.toastr.error('Invalid email or password', 'Login Failed');
        }
      },
      error: () => {
        this.loading = false;
        this.toastr.error('Something went wrong', 'Error');
      }
    });
  }
}
