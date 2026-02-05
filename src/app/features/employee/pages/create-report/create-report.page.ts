import { Component, ChangeDetectionStrategy, computed, signal, inject, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { WeekHeaderComponent } from './components/week-header.component';
import { NonBillableSectionComponent } from './components/non-billable-section.component';
import { BillableSectionComponent } from './components/billable-section.component';
import {
  MOCK_PROYECTOS_FACTURABLES,
  MOCK_PROYECTOS_NO_FACTURABLES,
} from '../../mocks/projects.mock';
import type {
  WeekInfo,
  ProyectoFacturable,
  ProyectoNoFacturable,
} from '../../types/report.types';

@Component({
  selector: 'app-create-report-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    ToastModule,
    WeekHeaderComponent,
    NonBillableSectionComponent,
    BillableSectionComponent,
  ],
  providers: [MessageService],
  template: `
    <p-toast />

    <div class="flex flex-column gap-4">
      <app-week-header [weekInfo]="weekInfo()" [totalHours]="totalHours()" />

      <form [formGroup]="reportForm" (ngSubmit)="onSubmit()">
        <!-- Non-billable section -->
        <div class="mb-4">
          <app-non-billable-section
            [formArray]="nonBillableArray"
            [projects]="nonBillableProjects"
            [sectionTotal]="nonBillableTotal()"
            (addRow)="addNonBillableRow()"
            (removeRow)="removeNonBillableRow($event)"
          />
        </div>

        <!-- Billable section -->
        <div class="mb-4">
          <app-billable-section
            [formArray]="billableArray"
            [projects]="billableProjects"
            [sectionTotal]="billableTotal()"
            (addRow)="addBillableRow()"
            (removeRow)="removeBillableRow($event)"
          />
        </div>

        <!-- Actions -->
        <div class="flex flex-column sm:flex-row justify-content-end gap-3">
          <p-button
            type="button"
            label="Guardar borrador"
            icon="pi pi-save"
            severity="secondary"
            [outlined]="true"
            (onClick)="onSaveDraft()"
          />
          <p-button
            type="submit"
            label="Enviar reporte"
            icon="pi pi-send"
            [disabled]="reportForm.invalid || totalHours() === 0"
          />
        </div>
      </form>
    </div>
  `,
})
export class CreateReportPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly messageService = inject(MessageService);

  protected readonly billableProjects: ProyectoFacturable[] = MOCK_PROYECTOS_FACTURABLES;
  protected readonly nonBillableProjects: ProyectoNoFacturable[] = MOCK_PROYECTOS_NO_FACTURABLES;

  protected readonly reportForm = this.fb.group({
    registrosNoFacturables: this.fb.array<FormGroup>([]),
    registrosFacturables: this.fb.array<FormGroup>([]),
  });

  protected readonly weekInfo = signal<WeekInfo>(this.getCurrentWeekInfo());

  private readonly formValues = signal<{ nonBillable: unknown[]; billable: unknown[] }>({
    nonBillable: [],
    billable: [],
  });

  protected readonly nonBillableTotal = computed(() => {
    return this.calculateArrayTotal(this.formValues().nonBillable);
  });

  protected readonly billableTotal = computed(() => {
    return this.calculateArrayTotal(this.formValues().billable);
  });

  protected readonly totalHours = computed(() => {
    return this.nonBillableTotal() + this.billableTotal();
  });

  get nonBillableArray(): FormArray {
    return this.reportForm.get('registrosNoFacturables') as FormArray;
  }

  get billableArray(): FormArray {
    return this.reportForm.get('registrosFacturables') as FormArray;
  }

  ngOnInit(): void {
    this.reportForm.valueChanges.subscribe((value) => {
      this.formValues.set({
        nonBillable: value.registrosNoFacturables || [],
        billable: value.registrosFacturables || [],
      });
    });
  }

  protected addNonBillableRow(): void {
    const row = this.fb.group({
      proyecto: [null, Validators.required],
      comentarios: [''],
      horasLunes: [0],
      horasMartes: [0],
      horasMiercoles: [0],
      horasJueves: [0],
      horasViernes: [0],
    });

    // Add dynamic validation for comentarios when project requires justification
    row.get('proyecto')?.valueChanges.subscribe((proyecto: ProyectoNoFacturable | null) => {
      const comentariosControl = row.get('comentarios');
      if (proyecto?.requiereJustificacion) {
        comentariosControl?.setValidators([Validators.required]);
      } else {
        comentariosControl?.clearValidators();
      }
      comentariosControl?.updateValueAndValidity();
    });

    this.nonBillableArray.push(row);
    this.updateFormValues();
  }

  protected removeNonBillableRow(index: number): void {
    this.nonBillableArray.removeAt(index);
    this.updateFormValues();
  }

  protected addBillableRow(): void {
    const row = this.fb.group({
      proyecto: [null, Validators.required],
      descripcionTrabajo: ['', Validators.required],
      comentarios: [''],
      horasLunes: [0],
      horasMartes: [0],
      horasMiercoles: [0],
      horasJueves: [0],
      horasViernes: [0],
    });

    this.billableArray.push(row);
    this.updateFormValues();
  }

  protected removeBillableRow(index: number): void {
    this.billableArray.removeAt(index);
    this.updateFormValues();
  }

  protected onSaveDraft(): void {
    const formData = this.reportForm.value;
    console.log('Guardando borrador:', formData);
    this.messageService.add({
      severity: 'info',
      summary: 'Borrador guardado',
      detail: 'El reporte se ha guardado como borrador.',
    });
  }

  protected onSubmit(): void {
    if (this.reportForm.invalid) {
      this.markAllAsTouched();
      this.messageService.add({
        severity: 'error',
        summary: 'Formulario inválido',
        detail: 'Por favor, completa todos los campos requeridos.',
      });
      return;
    }

    if (this.totalHours() !== 40) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Advertencia',
        detail: `El total de horas es ${this.totalHours()}. Se esperan 40 horas semanales.`,
      });
    }

    const formData = this.reportForm.value;
    console.log('Enviando reporte:', {
      weekInfo: this.weekInfo(),
      totalHours: this.totalHours(),
      ...formData,
    });

    this.messageService.add({
      severity: 'success',
      summary: 'Reporte enviado',
      detail: 'El reporte se ha enviado correctamente.',
    });
  }

  private updateFormValues(): void {
    this.formValues.set({
      nonBillable: this.nonBillableArray.value,
      billable: this.billableArray.value,
    });
  }

  private markAllAsTouched(): void {
    this.reportForm.markAllAsTouched();
    this.nonBillableArray.controls.forEach((control) => control.markAllAsTouched());
    this.billableArray.controls.forEach((control) => control.markAllAsTouched());
  }

  private calculateArrayTotal(items: unknown[]): number {
    return items.reduce((total: number, item: unknown) => {
      const record = item as Record<string, number>;
      return (
        total +
        (record['horasLunes'] || 0) +
        (record['horasMartes'] || 0) +
        (record['horasMiercoles'] || 0) +
        (record['horasJueves'] || 0) +
        (record['horasViernes'] || 0)
      );
    }, 0);
  }

  private getCurrentWeekInfo(): WeekInfo {
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const days = Math.floor((now.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000));
    const weekNumber = Math.ceil((days + startOfYear.getDay() + 1) / 7);

    // Get Monday of current week
    const dayOfWeek = now.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diffToMonday);
    monday.setHours(0, 0, 0, 0);

    // Get Friday of current week
    const friday = new Date(monday);
    friday.setDate(monday.getDate() + 4);
    friday.setHours(23, 59, 59, 999);

    return {
      weekNumber,
      year: now.getFullYear(),
      startDate: monday,
      endDate: friday,
    };
  }
}
