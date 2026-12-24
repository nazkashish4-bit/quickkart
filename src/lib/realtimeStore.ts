// QuickKart Real-Time Sync Engine
// Supports local BroadcastChannel / localStorage sync with optional Supabase fallback

export const supabase = {
  channel: (channelName: string) => ({
    on: () => ({ subscribe: () => {} }),
    send: () => {}
  })
};

const channel = typeof window !== 'undefined' ? new BroadcastChannel('quickkart_realtime_sync') : null;

export const publishEvent = (event: string, payload: any) => {
  if (channel) {
    channel.postMessage({ event, payload, timestamp: Date.now() });
  }
  try {
    localStorage.setItem(`qk_sync_${event}`, JSON.stringify({ payload, timestamp: Date.now() }));
  } catch (e) {
    console.warn('Storage sync failed:', e);
  }
};

export const subscribeToEvents = (callback: (event: string, payload: any) => void) => {
  if (!channel) return () => {};
  const listener = (msg: MessageEvent) => {
    callback(msg.data.event, msg.data.payload);
  };
  channel.addEventListener('message', listener);
  return () => {
    channel.removeEventListener('message', listener);
  };
};
