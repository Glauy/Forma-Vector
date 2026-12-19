import { AppShell } from './app/AppShell';
import { I18nProvider } from './hooks/useI18n';

export default function App() {
  return (
    <I18nProvider>
      <AppShell />
    </I18nProvider>
  );
}
