import { NetMsg, StateSnapshotMsg } from '../shared/types';

// Network event types for callbacks
export type NetEventCallbacks = {
  onMessage: ((msg: NetMsg) => void)[];
  onConnect: (() => void)[];
  onDisconnect: (() => void)[];
  onError: ((err: Error) => void)[];
};

export class NetSystem {
  private ws: WebSocket | null = null;
  private url: string;
  private isHost: boolean = false;
  private playerId: string;
  private eventCallbacks: NetEventCallbacks = {
    onMessage: [],
    onConnect: [],
    onDisconnect: [],
    onError: []
  };
  private messageQueue: NetMsg[] = [];
  private connected: boolean = false;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;

  constructor(playerId: string, url?: string) {
    this.playerId = playerId;
    this.url = url || 'ws://localhost:8080';
  }

  // Event handling
  on(event: keyof NetEventCallbacks, callback: (...args: any[]) => void): void {
    this.eventCallbacks[event].push(callback);
  }

  off(event: keyof NetEventCallbacks, callback: (...args: any[]) => void): void {
    const idx = this.eventCallbacks[event].indexOf(callback);
    if (idx >= 0) {
      this.eventCallbacks[event].splice(idx, 1);
    }
  }

  private emit(event: keyof NetEventCallbacks, ...args: unknown[]): void {
    for (const cb of this.eventCallbacks[event]) {
      try {
        if (event === 'onMessage' && args.length > 0) {
          (cb as (msg: NetMsg) => void)(args[0] as NetMsg);
        } else if (event === 'onError' && args.length > 0) {
          (cb as (err: Error) => void)(args[0] as Error);
        } else {
          (cb as () => void)();
        }
      } catch (e) {
        console.error(`Error in ${event} callback:`, e);
      }
    }
  }

  // Connection management
  connect(asHost: boolean = false): Promise<void> {
    return new Promise((resolve, reject) => {
      this.isHost = asHost;

      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          this.connected = true;
          this.reconnectAttempts = 0;
          this.emit('onConnect');
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data) as NetMsg;
            this.messageQueue.push(msg);
          } catch (e) {
            console.error('Failed to parse message:', e);
          }
        };

        this.ws.onclose = () => {
          this.connected = false;
          this.emit('onDisconnect');
          this.attemptReconnect();
        };

        this.ws.onerror = (error) => {
          this.emit('onError', error);
          reject(error);
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnect attempts reached');
      return;
    }

    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);

    console.log(`Attempting reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);

    setTimeout(() => {
      this.connect(this.isHost).catch(() => {});
    }, delay);
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
      this.connected = false;
    }
  }

  isConnected(): boolean {
    return this.connected;
  }

  isHostPlayer(): boolean {
    return this.isHost;
  }

  getPlayerId(): string {
    return this.playerId;
  }

  // Message handling
  pollMessages(): NetMsg[] {
    const messages = [...this.messageQueue];
    this.messageQueue = [];
    return messages;
  }

  send(msg: NetMsg): void {
    if (!this.connected || !this.ws) {
      console.warn('Cannot send message: not connected');
      return;
    }

    try {
      this.ws.send(JSON.stringify(msg));
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  }

  // For host: broadcast state snapshot
  broadcastState(snapshot: StateSnapshotMsg): void {
    this.send(snapshot);
  }
}

// Singleton for game use
let netSystemInstance: NetSystem | null = null;

export function getNetSystem(): NetSystem {
  if (!netSystemInstance) {
    const playerId = `player_${Math.random().toString(36).substr(2, 9)}`;
    netSystemInstance = new NetSystem(playerId);
  }
  return netSystemInstance;
}

export function createNetSystem(playerId: string, url?: string): NetSystem {
  netSystemInstance = new NetSystem(playerId, url);
  return netSystemInstance;
}
