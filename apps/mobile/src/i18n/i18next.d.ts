import 'i18next';

import type {hu} from './locales/hu';

// A t('...') kulcsai a magyar fajlbol: elirt vagy nem letezo kulcs tipushiba.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: {translation: typeof hu};
  }
}
