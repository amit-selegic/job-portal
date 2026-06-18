import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './shared/components/navbar/navbar';
import { AuthService } from './core/services/auth.service';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Navbar],
  templateUrl: './app.html',
  styleUrl:    './app.scss'
})
export class App implements OnInit {
  auth  = inject(AuthService);
  theme = inject(ThemeService);   // inject so effect() runs on boot

  ngOnInit(): void {
    // Apply saved theme on app start
    const saved = localStorage.getItem('theme') as 'light' | 'dark';
    if (saved) this.theme.theme.set(saved);
  }
}
