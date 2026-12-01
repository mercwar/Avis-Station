const AvisSignalManager = (() => {
  const layer = document.getElementById('avisLayer');
  const windows = new Map();
  let zIndexCounter = 1001;
  let cascadeOffset = 0;

  function bringToFront(winEl) {
    zIndexCounter += 1;
    winEl.style.zIndex = zIndexCounter;
  }

  function triggerTransmitBeam(winEl) {
    if (!winEl) return;
    winEl.classList.remove('is-sending');
    void winEl.offsetWidth; // Restart animation cleanly on rapid sends
    winEl.classList.add('is-sending');

    clearTimeout(winEl._sendTimer);
    winEl._sendTimer = setTimeout(() => {
      winEl.classList.remove('is-sending');
    }, 1500);
  }

  function makeDraggable(winEl, handleEl) {
    let offsetX = 0, offsetY = 0, dragging = false;

    handleEl.addEventListener('mousedown', (e) => {
      if (e.target.tagName === 'BUTTON') return;
      dragging = true;
      bringToFront(winEl);
      const rect = winEl.getBoundingClientRect();
      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;
    });

    document.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const maxLeft = window.innerWidth - winEl.offsetWidth;
      const maxTop = window.innerHeight - winEl.offsetHeight;
      const nextLeft = Math.max(0, Math.min(e.clientX - offsetX, maxLeft));
      const nextTop = Math.max(0, Math.min(e.clientY - offsetY, maxTop));
      winEl.style.left = `${nextLeft}px`;
      winEl.style.top = `${nextTop}px`;
    });

    document.addEventListener('mouseup', () => {
      dragging = false;
    });
  }

  function openWindow(peerId, peerName, currentUser, onSendSignal) {
    if (windows.has(peerId)) {
      const existing = windows.get(peerId);
      existing.el.style.display = 'flex';
      existing.titleName.textContent = peerName;
      bringToFront(existing.el);
      return existing;
    }

    const winEl = document.createElement('div');
    winEl.className = 'avis-window';

    const startLeft = Math.min(window.innerWidth - 330, 260 + cascadeOffset);
    const startTop = Math.min(window.innerHeight - 360, 80 + cascadeOffset);
    cascadeOffset = (cascadeOffset + 32) % 192;

    winEl.style.left = `${Math.max(20, startLeft)}px`;
    winEl.style.top = `${Math.max(60, startTop)}px`;
    bringToFront(winEl);

    winEl.innerHTML = `
      <div class="avis-header">
        <div class="avis-title">
          <span>📡 Avis Signal:</span>
          <span class="peer-label"></span>
        </div>
        <button type="button" class="avis-close" title="Close Signal">✕</button>
      </div>
      <div class="avis-messages"></div>
      <form class="avis-form">
        <input type="text" placeholder="Send private signal..." required />
        <button type="submit" class="sm-btn">Send</button>
      </form>
    `;

    const titleName = winEl.querySelector('.peer-label');
    titleName.textContent = peerName;

    const headerEl = winEl.querySelector('.avis-header');
    const closeBtn = winEl.querySelector('.avis-close');
    const msgContainer = winEl.querySelector('.avis-messages');
    const formEl = winEl.querySelector('.avis-form');
    const inputEl = formEl.querySelector('input');

    closeBtn.addEventListener('click', () => {
      winEl.style.display = 'none';
    });

    winEl.addEventListener('mousedown', () => bringToFront(winEl));
    makeDraggable(winEl, headerEl);

    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = inputEl.value.trim();
      if (!text) return;

      const time = new Date().toLocaleTimeString(new Array(), { hour: '2-digit', minute: '2-digit' });
      appendBubble(msgContainer, text, time, 'sent');
      triggerTransmitBeam(winEl);
      onSendSignal(peerId, text, time);
      inputEl.value = '';
    });

    layer.appendChild(winEl);
    const record = { el: winEl, msgContainer, titleName };
    windows.set(peerId, record);
    return record;
  }

  function appendBubble(container, text, time, direction) {
    const bubble = document.createElement('div');
    bubble.className = `avis-bubble ${direction}`;
    bubble.textContent = text;

    const timeSpan = document.createElement('span');
    timeSpan.className = 'avis-bubble-time';
    timeSpan.textContent = time;

    bubble.appendChild(timeSpan);
    container.appendChild(bubble);
    container.scrollTop = container.scrollHeight;
  }

  function receiveSignal(fromId, fromName, text, time, currentUser, onSendSignal) {
    const win = openWindow(fromId, fromName, currentUser, onSendSignal);
    appendBubble(win.msgContainer, text, time, 'received');
    triggerTransmitBeam(win.el);
  }

  return { openWindow, receiveSignal };
})();
