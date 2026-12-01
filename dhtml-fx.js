(() => {
  // 1. Create DHTML Graphics Overlay Layer with valid W3C SVG namespace
  const fxLayer = document.createElement('div');
  fxLayer.id = 'dhtmlFxLayer';

  const svgNS = 'http://w3.org';
  const beamSvg = document.createElementNS(svgNS, 'svg');
  beamSvg.id = 'dhtmlBeamSvg';
  fxLayer.appendChild(beamSvg);
  document.body.appendChild(fxLayer);

  // 2. Inject HUD Corner Brackets onto Panels & Dynamic Avis Windows
  function attachHudCorners(el) {
    if (!el || el.dataset.dhtmlDecorated) return;
    el.dataset.dhtmlDecorated = 'true';
    const positions = new Array('tl', 'tr', 'bl', 'br');
    positions.forEach(pos => {
      const corner = document.createElement('span');
      corner.className = `dhtml-corner ${pos}`;
      el.appendChild(corner);
    });
  }

  document.querySelectorAll('.card').forEach(attachHudCorners);

  // 3. Inject Clean Active Signal Counter into Header (No Mouse Coordinates)
  const profileBar = document.querySelector('.profile-bar');
  const telemetry = document.createElement('span');
  if (profileBar) {
    telemetry.id = 'dhtmlTelemetry';
    telemetry.textContent = 'AVIS-STATION: ONLINE | SIGNALS: 0';
    profileBar.prepend(telemetry);
  }

  function updateSignalStatus() {
    if (!telemetry) return;
    const openCount = Array.from(document.querySelectorAll('.avis-window'))
      .filter(win => win.style.display !== 'none').length;
    telemetry.textContent = `AVIS-STATION: ONLINE | SIGNALS: ${openCount}`;
  }

  // Watch #avisLayer for newly spawned or toggled draggable Avis Signal windows
  const avisLayer = document.getElementById('avisLayer');
  if (avisLayer) {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach(m => {
        m.addedNodes.forEach(node => {
          if (node.nodeType === 1 && node.classList.contains('avis-window')) {
            attachHudCorners(node);
            showToast('AVIS SIGNAL CHANNEL OPENED');
          }
        });
      });
      updateSignalStatus();
    });
    observer.observe(avisLayer, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: new Array('style')
    });
  }

  // 4. DHTML Status Toast Notification
  const toastEl = document.createElement('div');
  toastEl.className = 'dhtml-toast';
  document.body.appendChild(toastEl);
  let toastTimer = null;

  function showToast(label) {
    toastEl.textContent = `[AVIS-STATION] ${label}`;
    toastEl.classList.add('active');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('active'), 2200);
  }

  // Hook into form submissions for live DHTML feedback
  document.addEventListener('submit', (e) => {
    if (e.target.id === 'shareForm') showToast('TRANSMITTING LOUNGE PACKET');
    if (e.target.id === 'tradeForm') showToast('TRADE LISTING REGISTERED');
    if (e.target.classList.contains('chain-reply-form')) showToast('CHAIN NODE APPENDED');
    if (e.target.classList.contains('avis-form')) showToast('AVIS SIGNAL DISPATCHED');
  });

  // 5. Dynamic DHTML Vector Beams Connecting Open Avis Windows to Visitor List
  function renderSignalBeams() {
    while (beamSvg.firstChild) {
      beamSvg.removeChild(beamSvg.firstChild);
    }

    const openWindows = document.querySelectorAll('.avis-window');
    const visitorItems = document.querySelectorAll('#visitorList .visitor-item:not(.self)');

    openWindows.forEach((win) => {
      if (win.style.display === 'none') return;
      const peerLabel = win.querySelector('.peer-label');
      if (!peerLabel) return;
      const targetName = peerLabel.textContent.trim();

      visitorItems.forEach((item) => {
        if (item.textContent.includes(targetName)) {
          const vRect = item.getBoundingClientRect();
          const wRect = win.getBoundingClientRect();

          const x1 = vRect.right;
          const y1 = vRect.top + vRect.height / 2;
          const x2 = wRect.left;
          const y2 = wRect.top + 20;

          const path = document.createElementNS(svgNS, 'path');
          const midX = (x1 + x2) / 2;
          path.setAttribute('d', `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`);
          path.setAttribute('class', 'dhtml-beam-line');
          beamSvg.appendChild(path);
        }
      });
    });

    requestAnimationFrame(renderSignalBeams);
  }

  requestAnimationFrame(renderSignalBeams);
})();
