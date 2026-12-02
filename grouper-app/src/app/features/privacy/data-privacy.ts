import { ChangeDetectionStrategy, Component } from '@angular/core';
import { STORAGE_KEYS } from '../../core/storage-keys';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

@Component({
  selector: 'app-data-privacy',
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>{{ 'privacy.title' | t }}</h1>
    <p>{{ 'privacy.intro' | t }}</p>

    <h2>{{ 'privacy.stored.heading' | t }}</h2>
    <p>{{ 'privacy.stored.intro' | t }}</p>
    <ul>
      @for (item of storedItems; track item.key) {
        <li>
          <code>{{ item.key }}</code>: {{ item.descriptionKey | t }}
        </li>
      }
    </ul>

    <h2>{{ 'privacy.device.heading' | t }}</h2>
    <p>{{ 'privacy.device.body' | t }}</p>

    <h2>{{ 'privacy.noTracking.heading' | t }}</h2>
    <p>{{ 'privacy.noTracking.body' | t }}</p>

    <h2>{{ 'privacy.remove.heading' | t }}</h2>
    <p>{{ 'privacy.remove.body' | t }}</p>
  `,
})
export class DataPrivacy {
  protected readonly storedItems = [
    { key: STORAGE_KEYS.locale, descriptionKey: 'privacy.stored.locale' },
    { key: STORAGE_KEYS.sessions, descriptionKey: 'privacy.stored.sessions' },
    { key: STORAGE_KEYS.currentSessionId, descriptionKey: 'privacy.stored.currentSession' },
  ] as const;
}
