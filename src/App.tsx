// @ts-nocheck
/* Contenedor raíz de la Suite Clínica MSK (ICS · APiC / CatSalut): Home, Lumbar, Espatlla, Cervical y EEII. */
import * as React from 'react';
import { T as LangProvider } from './engine/i18n';
import { O as HelpProvider } from './engine/helpContext';
import { tn as HomeView } from './ui/shared/HomeView';
import { Wp as LumbarModule } from './ui/lumbar/LumbarModule';
import { Mh as ShoulderModule } from './ui/shoulder/ShoulderModule';
import { CervicalModule } from './ui/CervicalModule';
import { EeiiModule } from './ui/EeiiModule';
import { PwaUpdateBanner } from './ui/shared/PwaUpdateBanner';

export type SuiteModuleId = 'home' | 'lumbar' | 'shoulder' | 'cervical' | 'eeii';

export function App() {
  const [activeModule, setActiveModule] = React.useState<SuiteModuleId>('home');
  const handleSelect = React.useCallback((moduleId: SuiteModuleId) => {
    setActiveModule(moduleId);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <LangProvider>
      <HelpProvider>
        {activeModule === 'home' && <HomeView onSelect={(id: SuiteModuleId) => handleSelect(id)} />}
        {activeModule === 'lumbar' && <LumbarModule onGoHome={() => handleSelect('home')} />}
        {activeModule === 'shoulder' && <ShoulderModule onGoHome={() => handleSelect('home')} />}
        {activeModule === 'cervical' && <CervicalModule onGoHome={() => handleSelect('home')} />}
        {activeModule === 'eeii' && <EeiiModule onGoHome={() => handleSelect('home')} />}
        <PwaUpdateBanner />
      </HelpProvider>
    </LangProvider>
  );
}

export default App;
