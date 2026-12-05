import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { JtDisclosureComponent } from './disclosure/jt-disclosure.component';
import { JtBytesPipe } from './format/jt-bytes.pipe';
import { JtTimeAgoPipe } from './format/jt-time-ago.pipe';
import { provideJtLabels } from './labels';
import { JtLoginCredentials, JtLoginFormComponent } from './login-form/jt-login-form.component';
import { JtMeterComponent } from './meter/jt-meter.component';

describe('JtMeterComponent', () => {
  it('is a meter with percent, level by thresholds', () => {
    const fixture = TestBed.createComponent(JtMeterComponent);
    fixture.componentRef.setInput('label', 'Memory');
    fixture.componentRef.setInput('value', 45);
    fixture.componentRef.setInput('max', 50);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.getAttribute('role')).toBe('meter');
    expect(host.getAttribute('aria-valuenow')).toBe('90');
    expect(host.getAttribute('aria-label')).toBe('Memory');
    expect(host.classList).toContain('jt-meter--warning');
    expect(host.textContent).toContain('90%');

    fixture.componentRef.setInput('value', 49);
    fixture.detectChanges();
    expect(host.classList).toContain('jt-meter--danger');

    fixture.componentRef.setInput('max', 0);
    fixture.detectChanges();
    expect(host.getAttribute('aria-valuenow')).toBe('0');
    expect(host.classList).toContain('jt-meter--ok');
  });
});

describe('JtBytesPipe and JtTimeAgoPipe', () => {
  it('format bytes in binary steps with own units', () => {
    const pipe = TestBed.runInInjectionContext(() => new JtBytesPipe());
    expect(pipe.transform(512)).toBe('512 B');
    expect(pipe.transform(1536)).toBe('1.5 KB');
    expect(pipe.transform(250 * 1024 ** 3)).toBe('250 GB');
    expect(pipe.transform(5 * 1024 ** 2, ['Б', 'КБ', 'МБ'])).toBe('5.0 МБ');
    expect(pipe.transform(null)).toBe('—');
  });

  it('say how long ago, against the given now', () => {
    const pipe = TestBed.runInInjectionContext(() => new JtTimeAgoPipe());
    const now = Date.parse('2026-12-05T12:00:00Z');
    expect(pipe.transform('2026-12-05T11:55:00Z', now)).toBe('5 minutes ago');
    expect(pipe.transform('2026-12-05T11:59:30Z', now)).toBe('30 seconds ago');
    expect(pipe.transform('2026-12-03T12:00:00Z', now)).toBe('2 days ago');
    expect(pipe.transform(null, now, 'never')).toBe('never');
  });
});

@Component({
  imports: [JtDisclosureComponent],
  template: `<jt-disclosure title="Containers" [count]="3" [(expanded)]="open"><p class="inside">web, db, cache</p></jt-disclosure>`
})
class DisclosureHost {
  readonly open = signal(false);
}

describe('JtDisclosureComponent', () => {
  it('creates the content only when open and says so with aria-expanded', () => {
    const fixture = TestBed.createComponent(DisclosureHost);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const button = host.querySelector('button') as HTMLButtonElement;
    expect(button.textContent).toContain('Containers');
    expect(button.textContent).toContain('3');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(host.querySelector('.inside')).toBeNull();

    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(host.querySelector('.inside')?.textContent).toContain('web');
    expect(fixture.componentInstance.open()).toBe(true);
  });
});

describe('JtLoginFormComponent', () => {
  function type(input: HTMLInputElement, value: string): void {
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  it('emits the credentials only when both fields are filled', () => {
    const fixture = TestBed.createComponent(JtLoginFormComponent);
    const sent: JtLoginCredentials[] = [];
    fixture.componentInstance.signIn.subscribe(c => sent.push(c));
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const submit = host.querySelector('button[type=submit]') as HTMLButtonElement;
    expect(host.querySelector('h1')?.textContent).toBe('Sign in');
    expect(submit.disabled).toBe(true);

    type(host.querySelector('input[name=username]') as HTMLInputElement, '  admin ');
    type(host.querySelector('input[name=password]') as HTMLInputElement, 'secret');
    (host.querySelector('input[type=checkbox]') as HTMLInputElement).click();
    fixture.detectChanges();
    expect(submit.disabled).toBe(false);
    submit.click();
    expect(sent).toEqual([{ username: 'admin', password: 'secret', remember: true }]);
  });

  it('takes texts from provideJtLabels, shows the error, can hide "Remember me"', () => {
    TestBed.configureTestingModule({ providers: [provideJtLabels({ signInTitle: 'Вход', signIn: 'Войти' })] });
    const fixture = TestBed.createComponent(JtLoginFormComponent);
    fixture.componentRef.setInput('error', 'Wrong password');
    fixture.componentRef.setInput('rememberOption', false);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('h1')?.textContent).toBe('Вход');
    expect(host.querySelector('button[type=submit]')?.textContent).toContain('Войти');
    expect(host.querySelector('jt-alert')?.textContent).toContain('Wrong password');
    expect(host.querySelector('input[type=checkbox]')).toBeNull();
  });
});
