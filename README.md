<div style="text-align: center; margin-bottom: 24px;">
    <a target="_self" title="CLICK HERE to ENTER the GATEWAY FREE!" href="https://mercwar.github.io/Constellation/index.html">
    <img 
        src="https://raw.githubusercontent.com/mercwar/Robo-Knight-Gallery/refs/heads/main/Version%207/image_d2a07390.png" 
        alt="Mercwar Constellation - Gateway Access" 
        style="width:100%; height:auto; border-radius:12px; box-shadow:0 6px 16px rgba(0,0,0,0.6);"
    />
    </a>
</div>


<div align="center">
  <img src="./avis-dl-station.jpg" alt="Avis-Station — Mercwar Network Gateway" width="100%" />

  # 📡 Avis-Station
  **Mercwar Network Gateway & Real-Time Visitor Hub**

  [![HTML5](https://shields.io)](https://mozilla.org)
  [![CSS3](https://shields.io)](https://mozilla.org)
  [![JavaScript](https://shields.io)](https://mozilla.org)
  [![Zero Dependencies](https://shields.io)](#architecture)

  *Meet visitors, share links, negotiate trades with threaded response chains, and open draggable **Avis Signal** whisper windows—built in pure HTML, CSS, and JavaScript.*

  [Avis News](https://byethost3.com) • [Mercwar Hub](https://byethost3.com)
</div>

---

## Overview

**Avis-Station** is a zero-dependency, browser-based visitor hub built for the **Mercwar** ecosystem. Designed with a transparent, zero-blur cyber-HUD interface and dynamic DHTML vector graphics, it lets visitors connect, broadcast messages or links in the public lounge, list and filter asset trades with full counter-offer threads, and launch private draggable whisper windows.

Out of the box, Avis-Station syncs across open browser tabs in real time via the **BroadcastChannel API**, and includes a built-in **30-second HTTP JSON sync engine** (`GET`/`POST`) ready to connect to any lightweight server endpoint.

---

## Core Features

### 📡 Draggable Avis Signal Windows
* **Click-to-Whisper:** Select any active visitor in the **Online Visitors** sidebar to spawn a private, staggered **Avis Signal** window.
* **Non-Blocking Multi-Window Layout:** Drag windows anywhere across the viewport; clicking a window automatically brings it to the top `z-index` so multiple simultaneous conversations never collide.
* **Dynamic SVG Connector Beams:** Live animated cyan-to-amber DHTML vector cables visually link each visitor in the sidebar to their open Avis Signal window.
* **Transmission Sweep Indicators:** Window title bars illuminate with a subtle gradient sweep strictly while sending or receiving signals.

### 🔄 Trading Post & Response Chains
* **Live Trade Listings:** Post items or assets you are offering alongside what you are seeking in return.
* **Threaded Response Chains:** Every trade card tracks an ordered chain of replies (`#1`, `#2`, `#3`...) so visitors can negotiate terms, ask questions, and post counter-offers directly on the listing.
* **Real-Time Filtering:** Filter listings instantly by keyword (item offered, item sought, or handle) and status (**All Trades**, **Open Only**, **Accepted**, **My Listings**).

### 💬 Lounge & Shared Items
* **Instant Messaging & Auto-Links:** Share status updates, notes, or external URLs (automatically parsed into clickable links).
* **Flicker-Free Presence:** Diff-based DOM updates keep the online visitor list smooth without re-triggering animations on heartbeat refreshes.

### 🎨 Transparent DHTML Cyber-HUD
* **Zero-Blur Glass Panels:** Smooth gradient panels with edge-faded watermark art (`avis-dl-station.jpg`) keep background visuals crisp without backdrop-filter lag.
* **Modular DHTML Layer:** Automated HUD corner brackets, active signal telemetry counters, and status toasts.

---

## File Structure

Avis-Station runs cleanly with modular static files and zero build steps:

```text
Avis-Station/
├── index.html           # Main layout, Mercwar header links, and cache-busted asset tags
├── base.css             # Theme variables, centered edge-faded watermark, and base controls
├── layout.css           # 3-column HUD grid, visitor nodes, lounge feed, and trade chains
├── avis-window.css      # Draggable Avis Signal pop-up styling and transmission sweeps
├── dhtml-fx.css         # SVG connector beams, HUD corner brackets, and toast alerts
├── network.js           # BroadcastChannel & 30-second HTTP JSON sync engine
├── avis-signal.js       # Multi-window draggable whisper manager
├── app.js               # Core state, flicker-free DOM diffing, and trade filters
├── dhtml-fx.js          # Dynamic SVG beam renderer and HUD telemetry overlay
└── avis-dl-station.jpg  # Station watermark artwork
```

---

## Quick Start

### 1. Local Multi-Tab Mode (Zero Server Setup)
Serve the folder using any local HTTP server (required for `BroadcastChannel` origin matching):

```bash
python -m http.server 8080
```

Open `http://localhost:8080` in **two or more browser tabs** to test live visitor presence, trade response chains, and draggable **Avis Signal** windows.

### 2. Connecting an HTTP Backend (Cross-Device Sync)
To persist posts, trades, and signals across external devices over HTTP:

1. Open `network.js`.
2. Set `HTTP_API_ENDPOINT` to your JSON API URL:
   ```javascript
   const HTTP_API_ENDPOINT = '/api/hub.php';
   ```
3. Avis-Station will automatically dispatch `POST` events on user actions and poll `GET` updates every **30 seconds** without triggering idle header animations.

---

## License

Open-source under the [MIT License](LICENSE). Built for the **Mercwar** network.
