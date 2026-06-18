import { Injectable, signal, effect } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {

  // signal() — Angular's reactive primitive (like useState in React)
  // Reads saved preference from localStorage, defaults to 'light'
  theme = signal<'light' | 'dark'>(
    (localStorage.getItem('theme') as 'light' | 'dark') || 'light'
  );

  constructor() {
    // effect() runs automatically whenever theme signal changes
    // This is the Angular 22 way — replaces manual subscriptions
    effect(() => {
      const current = this.theme();

      // Apply or remove dark class on body
      if (current === 'dark') {
        document.body.classList.add('dark-theme');
      } else {
        document.body.classList.remove('dark-theme');
      }

      // Persist preference so it survives page refresh
      localStorage.setItem('theme', current);
    });
  }

  // Toggle between light and dark
  toggleTheme(): void {
    this.theme.update(t => t === 'light' ? 'dark' : 'light');
  }

  get isDark(): boolean {
    return this.theme() === 'dark';
  }
}
