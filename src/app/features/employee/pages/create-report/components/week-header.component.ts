import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { CardModule } from 'primeng/card';
import type { WeekInfo } from '../../../types/report.types';

@Component({
  selector: 'app-week-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CardModule],
  template: `
    <p-card styleClass="mb-4">
      <div class="flex flex-column md:flex-row md:align-items-center md:justify-content-between gap-4">
        <div class="flex align-items-center gap-3">
          <div class="flex align-items-center justify-content-center bg-primary border-round" style="width: 3rem; height: 3rem;">
            <i class="pi pi-calendar text-xl text-primary-contrast"></i>
          </div>
          <div>
            <h2 class="m-0 text-xl font-bold">Reporte Semanal</h2>
            <p class="m-0 text-color-secondary">
              Semana {{ weekInfo().weekNumber }} del {{ weekInfo().year }}
            </p>
          </div>
        </div>

        <div class="flex flex-column sm:flex-row gap-4">
          <div class="flex flex-column">
            <span class="text-color-secondary text-sm">Período</span>
            <span class="font-semibold">
              {{ formatDate(weekInfo().startDate) }} - {{ formatDate(weekInfo().endDate) }}
            </span>
          </div>

          <div class="flex flex-column align-items-start sm:align-items-end">
            <span class="text-color-secondary text-sm">Total Horas</span>
            <span
              class="font-bold text-2xl"
              [class.text-green-500]="totalHours() === 40"
              [class.text-orange-500]="totalHours() > 0 && totalHours() < 40"
              [class.text-red-500]="totalHours() > 40"
            >
              {{ totalHours() }}
            </span>
          </div>
        </div>
      </div>
    </p-card>
  `,
})
export class WeekHeaderComponent {
  readonly weekInfo = input.required<WeekInfo>();
  readonly totalHours = input.required<number>();

  protected formatDate(date: Date): string {
    return date.toLocaleDateString('es-MX', {
      day: '2-digit',
      month: 'short',
    });
  }
}
