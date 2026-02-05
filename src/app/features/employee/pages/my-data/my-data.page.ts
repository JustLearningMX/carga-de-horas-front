import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CardModule } from 'primeng/card';
import { AvatarModule } from 'primeng/avatar';
import { DividerModule } from 'primeng/divider';
import { AuthService } from '../../../../core/auth/auth.service';

@Component({
  selector: 'app-my-data-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CardModule, AvatarModule, DividerModule],
  template: `
    <div class="flex flex-column gap-4">
      <h1 class="text-3xl font-bold m-0">Mis Datos</h1>

      <p-card styleClass="max-w-30rem">
        @if (user(); as currentUser) {
          <div class="flex flex-column align-items-center gap-4">
            <img
              [src]="currentUser.picture"
              [alt]="'Foto de perfil de ' + currentUser.name"
              class="border-circle"
              width="120"
              height="120"
              referrerpolicy="no-referrer"
            />

            <p-divider styleClass="w-full" />

            <div class="flex flex-column gap-3 w-full">
              <div class="flex flex-column gap-1">
                <span class="text-color-secondary text-sm">Nombre completo</span>
                <span class="font-semibold text-lg">{{ currentUser.name }}</span>
              </div>

              <div class="flex flex-column gap-1">
                <span class="text-color-secondary text-sm">Correo electrónico</span>
                <span class="font-semibold text-lg">{{ currentUser.email }}</span>
              </div>
            </div>
          </div>
        } @else {
          <p class="text-color-secondary">No se encontró información del usuario.</p>
        }
      </p-card>
    </div>
  `,
})
export class MyDataPage {
  private readonly authService = inject(AuthService);

  protected readonly user = this.authService.user;
}
