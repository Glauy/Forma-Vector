import type { Locale, TranslationBundle } from '../../types/i18n';
import { atelierMessages } from './messages/atelier';
import { commonMessages } from './messages/common';
import { coreLabMessages } from './messages/coreLab';
import { dossierMessages } from './messages/dossier';
import { lookbookMessages } from './messages/lookbook';

export function getTranslationBundle(locale: Locale): TranslationBundle {
  return {
    common: commonMessages[locale],
    lookbook: lookbookMessages[locale],
    atelier: atelierMessages[locale],
    dossier: dossierMessages[locale],
    coreLab: coreLabMessages[locale],
  };
}
