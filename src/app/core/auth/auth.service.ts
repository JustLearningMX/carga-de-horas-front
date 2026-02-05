import { Injectable, signal, computed, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import type { User, GoogleCredentialResponse, GoogleUser } from '../types/user.interface';

declare const google: {
  accounts: {
    id: {
      initialize: (config: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
        auto_select?: boolean;
        cancel_on_tap_outside?: boolean;
      }) => void;
      prompt: () => void;
      renderButton: (
        element: HTMLElement,
        options: {
          theme?: string;
          size?: string;
          type?: string;
          text?: string;
          shape?: string;
          logo_alignment?: string;
          width?: number;
        }
      ) => void;
      revoke: (email: string, callback: () => void) => void;
    };
  };
};

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  // TODO: Replace with your actual Google Client ID
  private readonly GOOGLE_CLIENT_ID = '244869952533-a65po442sd784f84fcv8u6dt4bjmglen.apps.googleusercontent.com';
  private readonly ALLOWED_DOMAIN = '@dataiq.com.mx';
  private readonly STORAGE_KEY = 'auth_user';

  private readonly userSignal = signal<User | null>(this.loadUserFromStorage());

  readonly user = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.userSignal() !== null);

  initializeGoogleSignIn(buttonElement: HTMLElement): void {
    if (!isPlatformBrowser(this.platformId)) return;

    if (typeof google === 'undefined') {
      console.error('Google Identity Services not loaded');
      return;
    }

    google.accounts.id.initialize({
      client_id: this.GOOGLE_CLIENT_ID,
      callback: (response) => this.handleCredentialResponse(response),
      auto_select: false,
      cancel_on_tap_outside: true,
    });

    google.accounts.id.renderButton(buttonElement, {
      theme: 'outline',
      size: 'large',
      type: 'standard',
      text: 'signin_with',
      shape: 'rectangular',
      logo_alignment: 'left',
      width: 280,
    });
  }

  validateEmail(email: string): boolean {
    return email.toLowerCase().endsWith(this.ALLOWED_DOMAIN);
  }

  private handleCredentialResponse(response: GoogleCredentialResponse): void {
    const decoded = this.decodeJwtToken(response.credential);

    if (!decoded) {
      console.error('Failed to decode token');
      return;
    }

    if (!this.validateEmail(decoded.email)) {
      alert(`Solo se permiten correos con dominio ${this.ALLOWED_DOMAIN}`);
      return;
    }

    const user: User = {
      email: decoded.email,
      name: decoded.name,
      picture: decoded.picture,
      givenName: decoded.given_name,
      familyName: decoded.family_name,
    };

    this.userSignal.set(user);
    this.saveUserToStorage(user);
    this.router.navigate(['/employee']);
  }

  private decodeJwtToken(token: string): GoogleUser | null {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload) as GoogleUser;
    } catch {
      return null;
    }
  }

  logout(): void {
    const user = this.userSignal();
    if (user && isPlatformBrowser(this.platformId) && typeof google !== 'undefined') {
      google.accounts.id.revoke(user.email, () => {
        this.clearSession();
      });
    } else {
      this.clearSession();
    }
  }

  private clearSession(): void {
    this.userSignal.set(null);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.STORAGE_KEY);
    }
    this.router.navigate(['/auth/login']);
  }

  private loadUserFromStorage(): User | null {
    if (!isPlatformBrowser(this.platformId)) return null;

    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored) as User;
      } catch {
        return null;
      }
    }
    return null;
  }

  private saveUserToStorage(user: User): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
    }
  }
}
