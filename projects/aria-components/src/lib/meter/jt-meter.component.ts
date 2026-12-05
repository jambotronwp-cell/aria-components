import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type JtMeterLevel = 'ok' | 'warning' | 'danger';

/**
 * Usage meter: label, bar, percent. role="meter" with min/max/now, so a screen reader says "Memory, 87 percent".
 * Color by thresholds: `warning` (85 by default) and `danger` (95).
 *
 * <jt-meter label="Memory" [value]="used" [max]="total" />
 */
@Component({
  selector: 'jt-meter',
  template: `
    <span class="jt-meter__label">{{ label() }}</span>
    <span class="jt-meter__track"><span class="jt-meter__fill" [style.width.%]="percent()"></span></span>
    <span class="jt-meter__value">{{ rounded() }}%</span>
  `,
  styles: [`
    :host {
      display: grid; grid-template-columns: var(--jt-meter-label-width, 72px) 1fr 3.2em; gap: var(--jt-space-2, 8px);
      align-items: center; font-size: var(--jt-fs-xs, 12px); min-width: 0;
    }
    .jt-meter__label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--jt-text-muted); }
    .jt-meter__track {
      height: 6px; border-radius: var(--jt-radius-pill, 999px); overflow: hidden;
      background: color-mix(in srgb, var(--jt-text) 12%, transparent);
    }
    .jt-meter__fill { display: block; height: 100%; border-radius: inherit; background: var(--jt-success); }
    :host(.jt-meter--warning) .jt-meter__fill { background: var(--jt-warning); }
    :host(.jt-meter--danger) .jt-meter__fill { background: var(--jt-danger); }
    .jt-meter__value { text-align: end; font-variant-numeric: tabular-nums; }
    @media (prefers-reduced-motion: no-preference) {
      .jt-meter__fill { transition: width var(--jt-duration-base, 200ms) var(--jt-easing, ease); }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'role': 'meter',
    '[class]': '"jt-meter jt-meter--" + level()',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
    '[attr.aria-valuenow]': 'rounded()',
    '[attr.aria-label]': 'label()',
    '[attr.title]': 'hint() || null'
  }
})
export class JtMeterComponent {
  readonly label = input('');
  readonly value = input(0);
  readonly max = input(100);
  readonly warning = input(85);
  readonly danger = input(95);
  /** Tooltip, e.g. "41 GB of 48 GB" */
  readonly hint = input('');

  protected readonly percent = computed(() => {
    const max = this.max();
    return max > 0 ? Math.min(100, Math.max(0, (100 * this.value()) / max)) : 0;
  });

  protected readonly rounded = computed(() => Math.round(this.percent()));

  protected readonly level = computed<JtMeterLevel>(() =>
    this.percent() >= this.danger() ? 'danger' : this.percent() >= this.warning() ? 'warning' : 'ok');
}
