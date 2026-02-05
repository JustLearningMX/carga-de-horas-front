import {
  Component,
  ChangeDetectionStrategy,
  signal,
  computed,
  inject,
  AfterViewInit,
  ElementRef,
  viewChild,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MessageModule } from 'primeng/message';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, InputTextModule, ButtonModule, CardModule, MessageModule],
  template: `
    <div class="flex align-items-center justify-content-center min-h-screen surface-ground">
      <p-card styleClass="w-full max-w-30rem shadow-4">
        <ng-template pTemplate="header">
          <div class="text-center p-4 pb-0">
            <i class="pi pi-clock text-6xl text-primary"></i>
            <h1 class="text-2xl font-bold mt-3 mb-0">Carga de Horas</h1>
            <p class="text-color-secondary mt-2">Inicia sesión con tu cuenta corporativa</p>
          </div>
        </ng-template>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="flex flex-column gap-4">
          <div class="flex flex-column gap-2">
            <label for="email" class="font-medium">Correo electrónico</label>
            <input
              pInputText
              id="email"
              type="email"
              formControlName="email"
              placeholder="usuario@dataiq.com.mx"
              [class.ng-invalid]="isEmailInvalid()"
              [class.ng-dirty]="isEmailInvalid()"
              aria-describedby="email-help email-error"
            />
            @if (isEmailInvalid()) {
              <p-message severity="error" [text]="emailErrorMessage()" styleClass="w-full" />
            }
            <small id="email-help" class="text-color-secondary">
              Solo se permiten correos con dominio @dataiq.com.mx
            </small>
          </div>

          <div class="flex flex-column gap-3 mt-2">
            <p-button
              type="submit"
              label="Validar correo"
              icon="pi pi-check"
              [disabled]="!loginForm.valid"
              styleClass="w-full"
            />

            @if (showGoogleButton()) {
              <div class="flex align-items-center gap-2">
                <div class="flex-grow-1 border-top-1 surface-border"></div>
                <span class="text-color-secondary text-sm">luego</span>
                <div class="flex-grow-1 border-top-1 surface-border"></div>
              </div>

              <div
                #googleButton
                class="flex justify-content-center"
                role="button"
                aria-label="Iniciar sesión con Google"
              ></div>
            }
          </div>
        </form>
      </p-card>
    </div>
  `,
})
export class LoginPage implements AfterViewInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly googleButtonRef = viewChild<ElementRef<HTMLDivElement>>('googleButton');

  protected readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  protected readonly emailValidated = signal(false);
  protected readonly showGoogleButton = computed(() => this.emailValidated());

  protected isEmailInvalid(): boolean {
    const control = this.loginForm.controls.email;
    return control.invalid && control.touched;
  }

  protected emailErrorMessage = computed(() => {
    const control = this.loginForm.controls.email;
    if (control.hasError('required')) {
      return 'El correo electrónico es requerido';
    }
    if (control.hasError('email')) {
      return 'Ingresa un correo electrónico válido';
    }
    return '';
  });

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadGoogleScript();
    }
  }

  protected onSubmit(): void {
    if (this.loginForm.invalid) return;

    const email = this.loginForm.controls.email.value;

    if (!this.authService.validateEmail(email)) {
      this.loginForm.controls.email.setErrors({ domain: true });
      return;
    }

    this.emailValidated.set(true);

    setTimeout(() => {
      const buttonElement = this.googleButtonRef()?.nativeElement;
      if (buttonElement) {
        this.authService.initializeGoogleSignIn(buttonElement);
      }
    }, 100);
  }

  private loadGoogleScript(): void {
    if (document.getElementById('google-gsi-script')) return;

    const script = document.createElement('script');
    script.id = 'google-gsi-script';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }
}
