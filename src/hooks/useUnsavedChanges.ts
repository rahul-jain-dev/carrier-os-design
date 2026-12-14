import { useEffect, useState } from 'react';

export function useUnsavedChanges(hasChanges: boolean) {
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [hasChanges]);

  return { showPrompt, setShowPrompt };
}
