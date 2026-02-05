import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CardModule } from 'primeng/card';

@Component({
  selector: 'app-my-reports-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CardModule],
  template: `
    <div class="flex flex-column gap-4">
      <h1 class="text-3xl font-bold m-0">Mis Reportes</h1>

      <p-card>
        <div class="flex flex-column align-items-center gap-3 p-4">
          <i class="pi pi-list text-6xl text-primary"></i>
          <p class="text-color-secondary text-center m-0">
            Aquí podrás ver el historial de tus reportes de horas.
          </p>
          <p class="text-color-secondary text-center m-0 text-sm">
            (Contenido en desarrollo)
          </p>
        </div>
      </p-card>
    </div>
  `,
})
export class MyReportsPage {}
