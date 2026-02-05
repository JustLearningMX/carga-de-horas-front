import { Component, ChangeDetectionStrategy, signal, inject, PLATFORM_ID, viewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { TooltipModule } from 'primeng/tooltip';
import { Popover, PopoverModule } from 'primeng/popover';
import { PrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import Lara from '@primeng/themes/lara';
import Nora from '@primeng/themes/nora';

type ThemePreset = typeof Aura | typeof Lara | typeof Nora;

interface ThemeOption {
  name: string;
  preset: ThemePreset;
  label: string;
  dark: boolean;
}

interface ThemeMenuItem {
  label: string;
  icon: string;
  theme: ThemeOption;
}

interface ThemeMenuGroup {
  label: string;
  items: ThemeMenuItem[];
}

@Component({
  selector: 'app-theme-selector',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ButtonModule, MenuModule, TooltipModule, PopoverModule],
  template: `
    <div class="fixed bottom-0 right-0 m-4 z-5">
      <p-button
        icon="pi pi-palette"
        [rounded]="true"
        severity="secondary"
        (onClick)="onToggleMenu($event)"
        pTooltip="Cambiar tema"
        tooltipPosition="left"
        [attr.aria-label]="'Selector de temas. Tema actual: ' + currentThemeLabel()"
        aria-haspopup="menu"
      />
      <p-popover #themePopover styleClass="p-0">
        <div class="flex flex-column surface-card border-round">
          @for (group of themeMenuItems; track group.label) {
            <div class="p-2">
              <span class="text-sm font-semibold text-color-secondary px-2">{{ group.label }}</span>
              <ul class="list-none p-0 m-0 mt-1">
                @for (item of group.items; track item.label) {
                  <li>
                    <button
                      type="button"
                      class="w-full text-left p-2 border-round cursor-pointer border-none surface-card hover:bg-emphasis transition-colors transition-duration-200 flex align-items-center gap-2"
                      (click)="onSelectTheme(item)"
                    >
                      <i [class]="item.icon"></i>
                      <span>{{ item.label }}</span>
                    </button>
                  </li>
                }
              </ul>
            </div>
          }
        </div>
      </p-popover>
    </div>
  `,
})
export class ThemeSelector {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly primeng = inject(PrimeNG);
  private readonly STORAGE_KEY = 'selected_theme';

  protected readonly popoverRef = viewChild<Popover>('themePopover');
  protected readonly currentThemeLabel = signal('Aura Light Teal');

  protected readonly themes: ThemeOption[] = [
    { name: 'aura-light-teal', preset: Aura, label: 'Aura Light Teal', dark: false },
    { name: 'aura-dark-teal', preset: Aura, label: 'Aura Dark Teal', dark: true },
    { name: 'lara-light-teal', preset: Lara, label: 'Lara Light Teal', dark: false },
    { name: 'lara-dark-teal', preset: Lara, label: 'Lara Dark Teal', dark: true },
    { name: 'nora-light-teal', preset: Nora, label: 'Nora Light Teal', dark: false },
    { name: 'nora-dark-teal', preset: Nora, label: 'Nora Dark Teal', dark: true },
  ];

  protected readonly themeMenuItems: ThemeMenuGroup[] = this.buildMenuItems();

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadSavedTheme();
    }
  }

  private buildMenuItems(): ThemeMenuGroup[] {
    const grouped = this.themes.reduce(
      (acc, theme) => {
        const presetName = theme.label.split(' ')[0];
        if (!acc[presetName]) {
          acc[presetName] = [];
        }
        acc[presetName].push(theme);
        return acc;
      },
      {} as Record<string, ThemeOption[]>
    );

    return Object.entries(grouped).map(([preset, items]) => ({
      label: preset,
      items: items.map((theme) => ({
        label: theme.label,
        icon: theme.dark ? 'pi pi-moon' : 'pi pi-sun',
        theme,
      })),
    }));
  }

  protected onToggleMenu(event: Event): void {
    this.popoverRef()?.toggle(event);
  }

  protected onSelectTheme(item: ThemeMenuItem): void {
    this.changeTheme(item.theme);
    this.popoverRef()?.hide();
  }

  private changeTheme(theme: ThemeOption): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.applyTheme(theme);
    this.currentThemeLabel.set(theme.label);
    localStorage.setItem(this.STORAGE_KEY, theme.name);
  }

  private loadSavedTheme(): void {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      const theme = this.themes.find((t) => t.name === saved);
      if (theme) {
        this.applyTheme(theme);
        this.currentThemeLabel.set(theme.label);
      }
    }
  }

  private applyTheme(theme: ThemeOption): void {
    const html = document.documentElement;

    // Update dark mode class
    html.classList.remove('light', 'dark');
    html.classList.add(theme.dark ? 'dark' : 'light');

    // Update PrimeNG theme
    this.primeng.theme.set({
      preset: theme.preset,
      options: {
        darkModeSelector: '.dark',
      },
    });
  }
}
