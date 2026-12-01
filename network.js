const HubNetwork = (() => {
  // Optional HTTP endpoint (leave empty for pure local multi-tab sync)
  const HTTP_API_ENDPOINT = '';
  const channel = new BroadcastChannel('visitor_hub_avis_channel');
  const listeners = new Array();
  let netTimer = null;

  const SILENT_TYPES = new Array('PRESENCE', 'SYNC_REQUEST', 'LEAVE');

  function triggerNetworkActivity(payload) {
    if (payload && SILENT_TYPES.includes(payload.type)) return;

    const headerEl = document.querySelector('header');
    if (!headerEl) return;

    headerEl.classList.remove('net-active');
    void headerEl.offsetWidth;
    headerEl.classList.add('net-active');

    clearTimeout(netTimer);
    netTimer = setTimeout(() => {
      headerEl.classList.remove('net-active');
    }, 1200);
  }

  function onEvent(callback) {
    listeners.push(callback);
  }

  function emitLocal(payload) {
    listeners.forEach(fn => fn(payload));
  }

  async function send(payload) {
    triggerNetworkActivity(payload);
    channel.postMessage(payload);

    if (HTTP_API_ENDPOINT) {
      try {
        await fetch(HTTP_API_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.error('HTTP POST error:', err);
      }
    }
  }

  channel.onmessage = (event) => {
    triggerNetworkActivity(event.data);
    emitLocal(event.data);
  };

  function startHttpPolling(onSyncData) {
    if (!HTTP_API_ENDPOINT) return;
    const indicator = document.getElementById('statusIndicator');
    if (indicator) indicator.textContent = `Mode: HTTP (${HTTP_API_ENDPOINT})`;

    // Poll every 30 seconds
    setInterval(async () => {
      try {
        const res = await fetch(HTTP_API_ENDPOINT);
        if (res.ok) {
          const data = await res.json();
          onSyncData(data);
        }
      } catch (err) {
        console.error('HTTP GET error:', err);
      }
    }, 30000);
  }

  return { onEvent, send, startHttpPolling };
})();
