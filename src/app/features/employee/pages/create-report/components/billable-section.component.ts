import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { FormArray, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { TooltipModule } from 'primeng/tooltip';
import type { ProyectoFacturable } from '../../../types/report.types';

@Component({
  selector: 'app-billable-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    CardModule,
    ButtonModule,
    SelectModule,
    InputTextModule,
    InputNumberModule,
    TextareaModule,
    TooltipModule,
  ],
  template: `
    <p-card>
      <ng-template pTemplate="header">
        <div class="flex align-items-center justify-content-between p-4 pb-0">
          <div class="flex align-items-center gap-3">
            <div class="flex align-items-center justify-content-center bg-green-100 border-round" style="width: 2.5rem; height: 2.5rem;">
              <i class="pi pi-dollar text-green-600"></i>
            </div>
            <div>
              <h3 class="m-0 text-lg font-semibold">Horas Cargables</h3>
              <p class="m-0 text-color-secondary text-sm">Proyectos facturables</p>
            </div>
          </div>
          <p-button
            icon="pi pi-plus"
            label="Agregar"
            severity="secondary"
            [outlined]="true"
            size="small"
            (onClick)="addRow.emit()"
          />
        </div>
      </ng-template>

      @if (formArray().length === 0) {
        <div class="flex flex-column align-items-center gap-3 p-4 text-color-secondary">
          <i class="pi pi-inbox text-4xl"></i>
          <p class="m-0">No hay registros. Haz clic en "Agregar" para comenzar.</p>
        </div>
      } @else {
        <div class="flex flex-column gap-3">
          @for (control of formArray().controls; track $index; let i = $index) {
            <div
              class="surface-ground border-round p-3"
              [formGroup]="getFormGroup(i)"
            >
              <div class="flex align-items-start justify-content-between gap-2 mb-3">
                <span class="text-color-secondary text-sm font-medium">Registro #{{ i + 1 }}</span>
                <p-button
                  icon="pi pi-trash"
                  severity="danger"
                  [text]="true"
                  size="small"
                  pTooltip="Eliminar registro"
                  (onClick)="removeRow.emit(i)"
                />
              </div>

              <div class="grid">
                <!-- Proyecto -->
                <div class="col-12 md:col-6">
                  <label [for]="'proyecto-f-' + i" class="block text-sm font-medium mb-2">
                    Proyecto <span class="text-red-500">*</span>
                  </label>
                  <p-select
                    [id]="'proyecto-f-' + i"
                    formControlName="proyecto"
                    [options]="projects()"
                    optionLabel="nombreProyecto"
                    placeholder="Seleccionar proyecto"
                    styleClass="w-full"
                    [filter]="true"
                    filterBy="nombreProyecto,claveProyecto,cliente"
                  >
                    <ng-template pTemplate="selectedItem" let-selected>
                      @if (selected) {
                        <div class="flex flex-column">
                          <div class="flex align-items-center gap-2">
                            <span class="font-mono text-sm text-color-secondary">{{ selected.claveProyecto }}</span>
                            <span>{{ selected.nombreProyecto }}</span>
                          </div>
                        </div>
                      }
                    </ng-template>
                    <ng-template pTemplate="item" let-project>
                      <div class="flex flex-column">
                        <div class="flex align-items-center gap-2">
                          <span class="font-mono text-sm text-color-secondary">{{ project.claveProyecto }}</span>
                          <span class="font-medium">{{ project.nombreProyecto }}</span>
                        </div>
                        @if (project.cliente) {
                          <span class="text-color-secondary text-sm">{{ project.cliente }}</span>
                        }
                      </div>
                    </ng-template>
                  </p-select>
                  @if (getFormGroup(i).get('proyecto')?.invalid && getFormGroup(i).get('proyecto')?.touched) {
                    <small class="text-red-500">Proyecto requerido</small>
                  }
                </div>

                <!-- Descripción del trabajo -->
                <div class="col-12 md:col-6">
                  <label [for]="'descripcion-trabajo-' + i" class="block text-sm font-medium mb-2">
                    Descripción del trabajo <span class="text-red-500">*</span>
                  </label>
                  <textarea
                    pTextarea
                    [id]="'descripcion-trabajo-' + i"
                    formControlName="descripcionTrabajo"
                    rows="1"
                    class="w-full"
                    placeholder="Describir el trabajo realizado..."
                  ></textarea>
                  @if (getFormGroup(i).get('descripcionTrabajo')?.invalid && getFormGroup(i).get('descripcionTrabajo')?.touched) {
                    <small class="text-red-500">Descripción requerida</small>
                  }
                </div>

                <!-- Comentarios -->
                <div class="col-12">
                  <label [for]="'comentarios-f-' + i" class="block text-sm font-medium mb-2">
                    Comentarios adicionales
                  </label>
                  <textarea
                    pTextarea
                    [id]="'comentarios-f-' + i"
                    formControlName="comentarios"
                    rows="1"
                    class="w-full"
                    placeholder="Agregar comentarios opcionales..."
                  ></textarea>
                </div>

                <!-- Horas por día -->
                <div class="col-12">
                  <div class="flex flex-wrap gap-2 align-items-end">
                    @for (day of days; track day.key) {
                      <div class="flex flex-column" style="min-width: 5rem;">
                        <label [for]="'horas-' + day.key + '-f-' + i" class="block text-sm font-medium mb-2 text-center">
                          {{ day.label }}
                        </label>
                        <p-inputNumber
                          [id]="'horas-' + day.key + '-f-' + i"
                          [formControlName]="day.key"
                          [min]="0"
                          [max]="24"
                          [maxFractionDigits]="2"
                          mode="decimal"
                          inputStyleClass="w-full text-center"
                          styleClass="w-full"
                        />
                      </div>
                    }
                    <div class="flex flex-column" style="min-width: 5rem;">
                      <label class="block text-sm font-medium mb-2 text-center">Total</label>
                      <div class="flex align-items-center justify-content-center h-full p-2 surface-200 border-round font-bold">
                        {{ calculateRowTotal(i) }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          }
        </div>
      }

      <ng-template pTemplate="footer">
        <div class="flex justify-content-end">
          <span class="font-semibold">
            Subtotal: <span class="text-primary text-xl ml-2">{{ sectionTotal() }} hrs</span>
          </span>
        </div>
      </ng-template>
    </p-card>
  `,
})
export class BillableSectionComponent {
  readonly formArray = input.required<FormArray>();
  readonly projects = input.required<ProyectoFacturable[]>();
  readonly sectionTotal = input.required<number>();

  readonly addRow = output<void>();
  readonly removeRow = output<number>();

  protected readonly days = [
    { key: 'horasLunes', label: 'Lun' },
    { key: 'horasMartes', label: 'Mar' },
    { key: 'horasMiercoles', label: 'Mié' },
    { key: 'horasJueves', label: 'Jue' },
    { key: 'horasViernes', label: 'Vie' },
  ];

  protected getFormGroup(index: number): FormGroup {
    return this.formArray().at(index) as FormGroup;
  }

  protected calculateRowTotal(index: number): number {
    const group = this.getFormGroup(index);
    return (
      (group.get('horasLunes')?.value || 0) +
      (group.get('horasMartes')?.value || 0) +
      (group.get('horasMiercoles')?.value || 0) +
      (group.get('horasJueves')?.value || 0) +
      (group.get('horasViernes')?.value || 0)
    );
  }
}
