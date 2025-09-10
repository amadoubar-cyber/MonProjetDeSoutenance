// Script de nettoyage de la console - doit être chargé en premier
if (process.env.NODE_ENV === 'development') {
  // Supprimer les messages React DevTools
  const originalWarn = console.warn;
  console.warn = (...args) => {
    if (args[0] && typeof args[0] === 'string' && 
        (args[0].includes('Download the React DevTools') || 
         args[0].includes('React Router Future Flag Warning'))) {
      return; // Supprimer ces messages
    }
    originalWarn.apply(console, args);
  };

  // Supprimer les messages Edge Copilot
  const originalLog = console.log;
  console.log = (...args) => {
    if (args[0] && typeof args[0] === 'string' && 
        args[0].includes('[NEW] Explain Console errors by using Copilot in Edge')) {
      return; // Supprimer ce message
    }
    originalLog.apply(console, args);
  };
}
