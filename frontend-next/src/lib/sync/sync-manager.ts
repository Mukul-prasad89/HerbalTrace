import { getOutboxItems, removeFromOutbox, updateOutboxAttempt } from '../db';
import { toast } from '@/components/ui/use-toast';

// Mock API endpoint for syncing
const API_ENDPOINT = '/api/sync';

class SyncManager {
  private isOnline: boolean = navigator.onLine;
  private isSyncing: boolean = false;
  private syncInterval: NodeJS.Timeout | null = null;
  private listeners: Array<(online: boolean) => void> = [];

  constructor() {
    this.setupEventListeners();
  }

  private setupEventListeners() {
    window.addEventListener('online', () => this.handleOnlineStatusChange(true));
    window.addEventListener('offline', () => this.handleOnlineStatusChange(false));
  }

  private handleOnlineStatusChange(online: boolean) {
    this.isOnline = online;
    
    if (online) {
      toast({
        title: 'You are back online',
        description: 'Syncing your data...',
        variant: 'default',
      });
      this.sync();
    } else {
      toast({
        title: 'You are offline',
        description: 'Changes will be saved locally and synced when you reconnect.',
        variant: 'warning',
        duration: 5000,
      });
    }
    
    // Notify listeners
    this.listeners.forEach(listener => listener(online));
  }

  public addStatusListener(listener: (online: boolean) => void) {
    this.listeners.push(listener);
    // Immediately call with current status
    listener(this.isOnline);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  public getOnlineStatus(): boolean {
    return this.isOnline;
  }

  public async sync(): Promise<void> {
    if (!this.isOnline || this.isSyncing) return;

    this.isSyncing = true;
    try {
      const outboxItems = await getOutboxItems();
      
      if (outboxItems.length === 0) {
        this.isSyncing = false;
        return;
      }

      // Group by batch ID to process related items together
      const batchGroups = outboxItems.reduce((groups: Record<string, any[]>, item) => {
        if (!groups[item.batchId]) {
          groups[item.batchId] = [];
        }
        groups[item.batchId].push(item);
        return groups;
      }, {});

      for (const batchId in batchGroups) {
        const items = batchGroups[batchId];
        
        // Process each batch with exponential backoff based on attempts
        for (const item of items) {
          // Skip items that have been attempted too recently
          if (item.lastAttempt) {
            const backoffTime = Math.min(30000, Math.pow(2, item.attempts) * 1000); // Max 30 seconds
            if (Date.now() - item.lastAttempt < backoffTime) continue;
          }

          try {
            // Update attempt count and timestamp
            await updateOutboxAttempt(item.id);
            
            // Attempt to sync with server
            const response = await fetch(API_ENDPOINT, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                type: item.type,
                batchId: item.batchId,
                eventId: item.eventId,
                data: item.data,
              }),
            });

            if (response.ok) {
              // Success - remove from outbox
              await removeFromOutbox(item.id);
              toast({
                title: 'Sync successful',
                description: `${item.type} data has been synchronized.`,
                variant: 'success',
              });
            } else {
              // Server error - will retry later
              const errorData = await response.json();
              console.error('Sync error:', errorData);
              toast({
                title: 'Sync error',
                description: errorData.message || 'Failed to sync data. Will retry later.',
                variant: 'destructive',
              });
            }
          } catch (error) {
            console.error('Sync attempt failed:', error);
            // Network error - will retry later
          }
        }
      }
    } catch (error) {
      console.error('Sync process error:', error);
    } finally {
      this.isSyncing = false;
    }
  }

  public startPeriodicSync(intervalMs: number = 60000) {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }
    
    this.syncInterval = setInterval(() => {
      if (this.isOnline) {
        this.sync();
      }
    }, intervalMs);
  }

  public stopPeriodicSync() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }
}

// Create singleton instance
export const syncManager = new SyncManager();

// Initialize sync on module load
if (typeof window !== 'undefined') {
  syncManager.startPeriodicSync();
}

export default syncManager;