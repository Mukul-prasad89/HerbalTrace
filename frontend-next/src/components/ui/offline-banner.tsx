import { useEffect, useState } from 'react';
import { AlertCircle, Wifi, WifiOff } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import syncManager from '@/lib/sync/sync-manager';

export function OfflineBanner() {
  const [isOnline, setIsOnline] = useState(true);
  const [hasPendingChanges, setHasPendingChanges] = useState(false);

  useEffect(() => {
    // Subscribe to online/offline status changes
    const unsubscribe = syncManager.addStatusListener((online) => {
      setIsOnline(online);
    });

    // Check for pending changes in outbox
    const checkPendingChanges = async () => {
      try {
        const { getOutboxItems } = await import('@/lib/db');
        const items = await getOutboxItems();
        setHasPendingChanges(items.length > 0);
      } catch (error) {
        console.error('Failed to check pending changes:', error);
      }
    };

    checkPendingChanges();
    
    // Set up interval to periodically check for pending changes
    const interval = setInterval(checkPendingChanges, 10000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  if (isOnline && !hasPendingChanges) {
    return null;
  }

  return (
    <Alert 
      variant={isOnline ? "default" : "destructive"}
      className="fixed bottom-4 right-4 w-auto max-w-md z-50 shadow-lg"
    >
      {isOnline ? (
        <Wifi className="h-4 w-4" />
      ) : (
        <WifiOff className="h-4 w-4" />
      )}
      <AlertTitle>
        {isOnline ? "Syncing pending changes" : "You're offline"}
      </AlertTitle>
      <AlertDescription>
        {isOnline && hasPendingChanges 
          ? "Your changes are being synchronized with the server."
          : "Changes will be saved locally and synced when you reconnect."}
      </AlertDescription>
    </Alert>
  );
}