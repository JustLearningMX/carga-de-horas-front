import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeSelector } from './shared/components/theme-selector/theme-selector';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, ThemeSelector],
  template: `
    <router-outlet />
    <app-theme-selector />
  `,
})
export class App {}
