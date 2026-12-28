// @ts-nocheck
/* Contenedor raíz de la Suite Clínica MSK (ICS · APiC / CatSalut): Home, Lumbar y Espatlla. */
import * as React from 'react';
import { T as LangProvider } from './engine/i18n';
import { O as HelpProvider } from './engine/helpContext';
import { tn as HomeView } from './ui/shared/HomeView';
import { Wp as LumbarModule } from './ui/lumbar/LumbarModule';
import { Mh as ShoulderModule } from './ui/shoulder/ShoulderModule';

export function App() {
  const [activeModule, setActiveModule] = React.useState<'home' | 'lumbar' | 'shoulder'>('home');
  const handleSelect = React.useCallback((moduleId: 'home' | 'lumbar' | 'shoulder') => {
    setActiveModule(moduleId);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <LangProvider>
      <HelpProvider>
        {activeModule === 'home' && <HomeView onSelect={(id) => handleSelect(id)} />}
        {activeModule === 'lumbar' && <LumbarModule onGoHome={() => handleSelect('home')} />}
        {activeModule === 'shoulder' && <ShoulderModule onGoHome={() => handleSelect('home')} />}
      </HelpProvider>
    </LangProvider>
  );
}

export default App;
