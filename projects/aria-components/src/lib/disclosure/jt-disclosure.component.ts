import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { AccordionContent, AccordionGroup, AccordionPanel, AccordionTrigger } from '@angular/aria/accordion';
import { JtIconComponent } from '../icon/jt-icon.component';

/**
 * One section that opens and closes (instead of <details>): a button with aria-expanded / aria-controls from
 * Angular Aria, content created only when open. Optional `count` after the title.
 *
 * <jt-disclosure title="Containers" [count]="12"> …content… </jt-disclosure>
 */
@Component({
  selector: 'jt-disclosure',
  imports: [AccordionGroup, AccordionTrigger, AccordionPanel, AccordionContent, JtIconComponent],
  template: `
    <div ngAccordionGroup>
      <button type="button" class="jt-disclosure__trigger" ngAccordionTrigger [panel]="panel" [(expanded)]="expanded">
        <jt-icon class="jt-disclosure__chevron" name="chevron_right" [size]="16" />
        <span>{{ title() }}</span>
        @if (count() !== undefined) {
          <span class="jt-disclosure__count">{{ count() }}</span>
        }
      </button>
      <div class="jt-disclosure__panel" ngAccordionPanel #panel="ngAccordionPanel">
        <ng-template ngAccordionContent><ng-content /></ng-template>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .jt-disclosure__trigger {
      display: inline-flex; align-items: center; gap: var(--jt-space-1, 4px); padding: 2px 4px 2px 0;
      border: 0; background: none; color: var(--jt-text-muted); font: inherit; font-size: var(--jt-fs-xs, 12px);
      cursor: pointer; border-radius: var(--jt-radius-sm, 4px);
    }
    .jt-disclosure__trigger:hover { color: var(--jt-text); }
    .jt-disclosure__trigger:focus-visible { outline: 2px solid var(--jt-focus-ring, var(--jt-accent)); outline-offset: 2px; }
    .jt-disclosure__chevron { transition: transform var(--jt-duration-fast, 120ms) var(--jt-easing, ease); }
    .jt-disclosure__trigger[aria-expanded='true'] .jt-disclosure__chevron { transform: rotate(90deg); }
    .jt-disclosure__count {
      padding: 0 6px; border-radius: var(--jt-radius-pill, 999px); font-variant-numeric: tabular-nums;
      background: color-mix(in srgb, var(--jt-text) 10%, transparent);
    }
    .jt-disclosure__panel { padding-top: var(--jt-space-1, 4px); }
    @media (prefers-reduced-motion: reduce) { .jt-disclosure__chevron { transition: none; } }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'class': 'jt-disclosure' }
})
export class JtDisclosureComponent {
  readonly title = input.required<string>();
  readonly count = input<number>();
  readonly expanded = model(false);
}
