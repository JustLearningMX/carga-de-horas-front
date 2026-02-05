import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { RippleModule } from 'primeng/ripple';
import { DrawerModule } from 'primeng/drawer';
import { AuthService } from '../../../core/auth/auth.service';

interface MenuItem {
  label: string;
  icon: string;
  routerLink: string;
}

@Component({
  selector: 'app-employee-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTemplateOutlet,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    ButtonModule,
    AvatarModule,
    RippleModule,
    DrawerModule,
  ],
  template: `
    <div class="flex min-h-screen surface-ground">
      <!-- Mobile header -->
      <header class="fixed top-0 left-0 right-0 surface-card border-bottom-1 surface-border p-3 flex align-items-center gap-3 lg:hidden z-4">
        <p-button
          icon="pi pi-bars"
          [text]="true"
          severity="secondary"
          (onClick)="sidebarVisible.set(true)"
          aria-label="Abrir menú"
        />
        <div class="flex align-items-center gap-2">
          <i class="pi pi-clock text-xl text-primary"></i>
          <span class="font-bold">Carga de Horas</span>
        </div>
      </header>

      <!-- Mobile Drawer -->
      <p-drawer
        [(visible)]="sidebarVisible"
        [modal]="true"
        [showCloseIcon]="true"
        styleClass="w-18rem"
        header="Menú"
      >
        <ng-container *ngTemplateOutlet="sidebarContent" />
      </p-drawer>

      <!-- Desktop Sidebar -->
      <aside class="hidden lg:flex w-18rem surface-card border-right-1 surface-border flex-column flex-shrink-0">
        <ng-container *ngTemplateOutlet="sidebarContent" />
      </aside>

      <!-- Sidebar content template -->
      <ng-template #sidebarContent>
        <div class="flex flex-column h-full">
          <div class="p-4 border-bottom-1 surface-border hidden lg:block">
            <div class="flex align-items-center gap-3">
              <i class="pi pi-clock text-3xl text-primary"></i>
              <span class="font-bold text-xl">Carga de Horas</span>
            </div>
          </div>

          <!-- User info -->
          @if (user(); as currentUser) {
            <div class="p-4 border-bottom-1 surface-border">
              <div class="flex align-items-center gap-3">
                <p-avatar
                  [image]="currentUser.picture"
                  size="large"
                  shape="circle"
                  [attr.aria-label]="'Foto de ' + currentUser.name"
                />
                <div class="flex flex-column overflow-hidden">
                  <span class="font-semibold text-sm white-space-nowrap overflow-hidden text-overflow-ellipsis">{{ currentUser.name }}</span>
                  <span class="text-color-secondary text-xs white-space-nowrap overflow-hidden text-overflow-ellipsis">{{ currentUser.email }}</span>
                </div>
              </div>
            </div>
          }

          <!-- Navigation -->
          <nav class="flex-grow-1 p-3" aria-label="Navegación principal">
            <ul class="list-none p-0 m-0 flex flex-column gap-1">
              @for (item of menuItems; track item.routerLink) {
                <li>
                  <a
                    [routerLink]="item.routerLink"
                    routerLinkActive="bg-primary text-primary-contrast"
                    class="flex align-items-center gap-3 p-3 border-round cursor-pointer text-color no-underline hover:bg-emphasis transition-colors transition-duration-200"
                    pRipple
                    (click)="onMenuItemClick()"
                  >
                    <i [class]="item.icon + ' text-lg'"></i>
                    <span class="font-medium">{{ item.label }}</span>
                  </a>
                </li>
              }
            </ul>
          </nav>

          <!-- Logout button -->
          <div class="p-3 border-top-1 surface-border mt-auto">
            <p-button
              label="Cerrar sesión"
              icon="pi pi-sign-out"
              severity="secondary"
              styleClass="w-full"
              (onClick)="onLogout()"
            />
          </div>
        </div>
      </ng-template>

      <!-- Main content -->
      <main class="flex-grow-1 p-4 pt-7 lg:pt-4" role="main">
        <router-outlet />
      </main>
    </div>
  `,
})
export class EmployeeLayout {
  private readonly authService = inject(AuthService);

  protected readonly user = this.authService.user;
  protected readonly sidebarVisible = signal(false);

  protected readonly menuItems: MenuItem[] = [
    { label: 'Mis datos', icon: 'pi pi-user', routerLink: 'my-data' },
    { label: 'Crear Reporte', icon: 'pi pi-plus-circle', routerLink: 'create-report' },
    { label: 'Mis Reportes', icon: 'pi pi-list', routerLink: 'my-reports' },
  ];

  protected onMenuItemClick(): void {
    this.sidebarVisible.set(false);
  }

  protected onLogout(): void {
    this.authService.logout();
  }
}
