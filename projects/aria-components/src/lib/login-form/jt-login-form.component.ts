import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { JtAlertComponent } from '../alert/jt-alert.component';
import { JT_LABELS } from '../labels';
import { JtPasswordToggleComponent } from '../password-toggle/jt-password-toggle.component';
import { JtSpinnerComponent } from '../state/jt-spinner.component';

export interface JtLoginFormLabels {
  title: string;
  username: string;
  password: string;
  remember: string;
  submit: string;
}

export interface JtLoginCredentials {
  username: string;
  password: string;
  remember: boolean;
}

/**
 * Sign-in form: username, password (with "show"), "Remember me", one error line. Texts — from provideJtLabels()
 * (signInTitle, username, password, rememberMe, signIn), or for one form through `labels`. It only collects and emits —
 * the app sends the request and passes back `busy` and `error`. Browser password managers fill it
 * (autocomplete username / current-password). Extra ways to sign in (a passkey button) go into the content slot.
 *
 * <jt-login-form [busy]="busy()" [error]="error()" (signIn)="login($event)">
 *   <button class="jt-button jt-button--outlined" (click)="passkey()">Passkey</button>
 * </jt-login-form>
 */
@Component({
  selector: 'jt-login-form',
  imports: [JtAlertComponent, JtPasswordToggleComponent, JtSpinnerComponent],
  template: `
    <form class="jt-login-form" (submit)="submit($event)" novalidate>
      <h1 class="jt-login-form__title">{{ text().title }}</h1>
      @if (error()) {
        <jt-alert tone="danger">{{ error() }}</jt-alert>
      }
      <label class="jt-login-form__field">
        <span>{{ text().username }}</span>
        <input class="jt-input" name="username" autocomplete="username webauthn" autocapitalize="none" spellcheck="false"
               required [value]="username()" (input)="username.set(field($event))" [disabled]="busy()">
      </label>
      <label class="jt-login-form__field">
        <span>{{ text().password }}</span>
        <span class="jt-login-form__password">
          <input #password class="jt-input" type="password" name="password" autocomplete="current-password" required
                 [value]="passwordValue()" (input)="passwordValue.set(field($event))" [disabled]="busy()">
          <jt-password-toggle [target]="password" />
        </span>
      </label>
      @if (rememberOption()) {
      <label class="jt-login-form__remember">
        <input type="checkbox" class="jt-checkbox" [checked]="remember()" (change)="remember.set(checked($event))"
               [disabled]="busy()">
        {{ text().remember }}
      </label>
      }
      <button type="submit" class="jt-button jt-button--filled" [disabled]="busy() || !ready()">
        @if (busy()) { <jt-spinner [diameter]="16" /> }
        {{ text().submit }}
      </button>
      <ng-content />
    </form>
  `,
  styles: [`
    .jt-login-form { display: grid; gap: var(--jt-space-4, 16px); }
    .jt-login-form__title { margin: 0; font-size: var(--jt-fs-xl, 20px); }
    .jt-login-form__field { display: grid; gap: var(--jt-space-1, 4px); font-size: var(--jt-fs-sm, 13px); }
    .jt-login-form__field > span:first-child { color: var(--jt-text-muted); }
    .jt-login-form__password { display: flex; align-items: center; gap: var(--jt-space-1, 4px); }
    .jt-login-form__password .jt-input { flex: 1; min-width: 0; }
    .jt-login-form__remember { display: flex; align-items: center; gap: var(--jt-space-2, 8px); font-size: var(--jt-fs-sm, 13px); }
    .jt-input { width: 100%; box-sizing: border-box; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class JtLoginFormComponent {
  private readonly appLabels = inject(JT_LABELS);
  readonly labels = input<Partial<JtLoginFormLabels>>({});
  /** false — no "Remember me" checkbox */
  readonly rememberOption = input(true);
  readonly busy = input(false);
  readonly error = input<string | null>(null);
  readonly signIn = output<JtLoginCredentials>();

  protected readonly username = signal('');
  protected readonly passwordValue = signal('');
  protected readonly remember = signal(false);

  protected readonly text = computed<JtLoginFormLabels>(() => {
    const l = this.appLabels();
    return { title: l.signInTitle, username: l.username, password: l.password, remember: l.rememberMe, submit: l.signIn,
      ...this.labels() };
  });
  protected readonly ready = computed(() => this.username().trim() !== '' && this.passwordValue() !== '');

  protected field(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected checked(event: Event): boolean {
    return (event.target as HTMLInputElement).checked;
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (this.ready() && !this.busy()) {
      this.signIn.emit({ username: this.username().trim(), password: this.passwordValue(), remember: this.remember() });
    }
  }
}
