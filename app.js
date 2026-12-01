(() => {
  const state = {
    id: crypto.randomUUID(),
    name: localStorage.getItem('hub_username') || `Visitor-${Math.floor(1000 + Math.random() * 9000)}`,
    visitors: new Map(),
    posts: new Array(),
    trades: new Array()
  };

  // DOM References
  const usernameInput = document.getElementById('usernameInput');
  const saveNameBtn = document.getElementById('saveNameBtn');
  const visitorList = document.getElementById('visitorList');
  const visitorCount = document.getElementById('visitorCount');
  const feedList = document.getElementById('feedList');
  const shareForm = document.getElementById('shareForm');
  const chatInput = document.getElementById('chatInput');
  const tradeList = document.getElementById('tradeList');
  const tradeCount = document.getElementById('tradeCount');
  const tradeForm = document.getElementById('tradeForm');
  const offerInput = document.getElementById('offerInput');
  const wantInput = document.getElementById('wantInput');
  const tradeSearchInput = document.getElementById('tradeSearchInput');
  const tradeStatusFilter = document.getElementById('tradeStatusFilter');

  usernameInput.value = state.name;

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function formatLinks(text) {
    const escaped = escapeHTML(text);
    return escaped.replace(/(https?:\/\/[^\s]+)/g, '<a class="msg-link" href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
  }

  function sendAvisSignal(toId, text, time) {
    HubNetwork.send({
      type: 'AVIS_SIGNAL',
      fromId: state.id,
      fromName: state.name,
      toId,
      text,
      time
    });
  }

  // Diff-based Visitor Renderer (Prevents DOM wiping and blinking)
  function renderVisitors() {
    state.visitors.set(state.id, { name: state.name, lastSeen: Date.now() });
    visitorCount.textContent = state.visitors.size;

    // Remove DOM elements for visitors no longer in state.visitors
    visitorList.querySelectorAll('.visitor-item').forEach(el => {
      const peerId = el.getAttribute('data-peer-id');
      if (!state.visitors.has(peerId)) {
        el.remove();
      }
    });

    // Add new visitors or update changed names in-place without re-animating
    state.visitors.forEach((v, id) => {
      const isSelf = id === state.id;
      const displayName = `${v.name}${isSelf ? ' (You)' : ''}`;
      let item = visitorList.querySelector(`.visitor-item[data-peer-id="${id}"]`);

      if (!item) {
        item = document.createElement('div');
        item.className = `visitor-item ${isSelf ? 'self' : ''}`;
        item.setAttribute('data-peer-id', id);
        item.innerHTML = `
          <div class="visitor-info">
            <span class="dot"></span>
            <span class="visitor-name"></span>
          </div>
          ${!isSelf ? '<span class="badge">Signal</span>' : ''}
        `;

        if (!isSelf) {
          item.addEventListener('click', () => {
            const latest = state.visitors.get(id);
            AvisSignalManager.openWindow(id, latest ? latest.name : v.name, state, sendAvisSignal);
          });
        }
        visitorList.appendChild(item);
      }

      const nameEl = item.querySelector('.visitor-name');
      if (nameEl && nameEl.textContent !== displayName) {
        nameEl.textContent = displayName;
      }
    });
  }

  function renderFeed() {
    feedList.innerHTML = '';
    state.posts.forEach(p => {
      const div = document.createElement('div');
      div.className = 'msg';
      div.innerHTML = `
        <div class="msg-meta"><strong>${escapeHTML(p.author)}</strong> • ${p.time}</div>
        <div>${formatLinks(p.text)}</div>
      `;
      feedList.appendChild(div);
    });
    feedList.scrollTop = feedList.scrollHeight;
  }

  function renderTrades() {
    const query = tradeSearchInput.value.trim().toLowerCase();
    const statusMode = tradeStatusFilter.value;

    const filtered = state.trades.filter(t => {
      if (statusMode === 'open' && t.claimedBy) return false;
      if (statusMode === 'claimed' && !t.claimedBy) return false;
      if (statusMode === 'mine' && t.authorId !== state.id) return false;

      if (query) {
        const haystack = `${t.offer} ${t.want} ${t.author}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    tradeCount.textContent = `${filtered.length}/${state.trades.length}`;
    tradeList.innerHTML = '';

    filtered.forEach(t => {
      const card = document.createElement('div');
      card.className = 'trade-item';

      const statusHtml = t.claimedBy
        ? `<span class="badge" style="color:var(--success);">Accepted by ${escapeHTML(t.claimedBy)}</span>`
        : (t.authorId !== state.id
            ? `<button class="accept sm-btn" data-action="accept" data-id="${t.id}">Accept Trade</button>`
            : `<span class="badge">Your Listing</span>`);

      const chainHtml = (t.chain || new Array()).map((node, idx) => `
        <div class="chain-node">
          <div class="chain-node-meta">#${idx + 1} • <strong>${escapeHTML(node.author)}</strong> (${node.time})</div>
          <div>${formatLinks(node.text)}</div>
        </div>
      `).join('');

      card.innerHTML = `
        <div class="msg-meta">Listed by <strong>${escapeHTML(t.author)}</strong> • ${t.time}</div>
        <div><strong>Offering:</strong> ${escapeHTML(t.offer)}</div>
        <div><strong>Seeking:</strong> ${escapeHTML(t.want)}</div>
        <div class="trade-actions">
          ${statusHtml}
          <span class="muted-text">${(t.chain || new Array()).length} responses</span>
        </div>
        <div class="trade-chain">${chainHtml}</div>
        <form class="chain-reply-form" data-trade-id="${t.id}">
          <input type="text" placeholder="Add counter-offer or chain reply..." required />
          <button type="submit" class="secondary sm-btn">Reply</button>
        </form>
      `;

      tradeList.appendChild(card);
    });
  }

  tradeList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action="accept"]');
    if (!btn) return;
    const tradeId = btn.getAttribute('data-id');
    const target = state.trades.find(t => t.id === tradeId);
    if (!target || target.claimedBy) return;

    target.claimedBy = state.name;
    renderTrades();
    HubNetwork.send({ type: 'CLAIM_TRADE', tradeId, claimedBy: state.name });
  });

  tradeList.addEventListener('submit', (e) => {
    const form = e.target.closest('.chain-reply-form');
    if (!form) return;
    e.preventDefault();

    const tradeId = form.getAttribute('data-trade-id');
    const input = form.querySelector('input');
    const text = input.value.trim();
    if (!text) return;

    const target = state.trades.find(t => t.id === tradeId);
    if (!target) return;

    const replyNode = {
      id: crypto.randomUUID(),
      authorId: state.id,
      author: state.name,
      text,
      time: new Date().toLocaleTimeString(new Array(), { hour: '2-digit', minute: '2-digit' })
    };

    if (!target.chain) target.chain = new Array();
    target.chain.push(replyNode);
    renderTrades();

    HubNetwork.send({
      type: 'TRADE_REPLY',
      tradeId,
      replyNode
    });
  });

  HubNetwork.onEvent((msg) => {
    switch (msg.type) {
      case 'PRESENCE':
        state.visitors.set(msg.id, { name: msg.name, lastSeen: Date.now() });
        renderVisitors();
        break;

      case 'SYNC_REQUEST':
        HubNetwork.send({ type: 'PRESENCE', id: state.id, name: state.name });
        if (state.posts.length > 0 || state.trades.length > 0) {
          HubNetwork.send({ type: 'SYNC_STATE', posts: state.posts, trades: state.trades });
        }
        break;

      case 'SYNC_STATE':
        if (state.posts.length === 0 && msg.posts.length > 0) {
          state.posts = msg.posts;
          renderFeed();
        }
        if (state.trades.length === 0 && msg.trades.length > 0) {
          state.trades = msg.trades;
          renderTrades();
        }
        break;

      case 'NEW_POST':
        state.posts.push(msg.post);
        renderFeed();
        break;

      case 'NEW_TRADE':
        state.trades.push(msg.trade);
        renderTrades();
        break;

      case 'CLAIM_TRADE': {
        const target = state.trades.find(t => t.id === msg.tradeId);
        if (target && !target.claimedBy) {
          target.claimedBy = msg.claimedBy;
          renderTrades();
        }
        break;
      }

      case 'TRADE_REPLY': {
        const target = state.trades.find(t => t.id === msg.tradeId);
        if (target) {
          if (!target.chain) target.chain = new Array();
          if (!target.chain.some(n => n.id === msg.replyNode.id)) {
            target.chain.push(msg.replyNode);
            renderTrades();
          }
        }
        break;
      }

      case 'AVIS_SIGNAL':
        if (msg.toId === state.id) {
          AvisSignalManager.receiveSignal(
            msg.fromId,
            msg.fromName,
            msg.text,
            msg.time,
            state,
            sendAvisSignal
          );
        }
        break;

      case 'LEAVE':
        state.visitors.delete(msg.id);
        renderVisitors();
        break;
    }
  });

  saveNameBtn.addEventListener('click', () => {
    const val = usernameInput.value.trim();
    if (!val) return;
    state.name = val;
    localStorage.setItem('hub_username', val);
    renderVisitors();
    HubNetwork.send({ type: 'PRESENCE', id: state.id, name: state.name });
  });

  shareForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;

    const post = {
      id: crypto.randomUUID(),
      author: state.name,
      text,
      time: new Date().toLocaleTimeString(new Array(), { hour: '2-digit', minute: '2-digit' })
    };

    state.posts.push(post);
    renderFeed();
HubNetwork.send({ type: 'NEW_POST', post });
chatInput.value = '';
});
tradeForm.addEventListener('submit', (e) => {
e.preventDefault();
const offer = offerInput.value.trim();
const want = wantInput.value.trim();
if (!offer || !want) return;
const trade = {
id: crypto.randomUUID(),
authorId: state.id,
author: state.name,
offer,
want,
claimedBy: null,
chain: new Array(),
time: new Date().toLocaleTimeString(new Array(), { hour: '2-digit', minute: '2-digit' })
};
state.trades.push(trade);
renderTrades();
HubNetwork.send({ type: 'NEW_TRADE', trade });
offerInput.value = '';
wantInput.value = '';
});
tradeSearchInput.addEventListener('input', renderTrades);
tradeStatusFilter.addEventListener('change', renderTrades);
document.getElementById('clearFeedBtn').addEventListener('click', () => {
state.posts = new Array();
renderFeed();
});
// 30-second Presence Heartbeat (75-second timeout before dropping inactive peers)
setInterval(() => {
const now = Date.now();
state.visitors.forEach((v, id) => {
if (id !== state.id && now - v.lastSeen > 75000) {
state.visitors.delete(id);
}
});
renderVisitors();
HubNetwork.send({ type: 'PRESENCE', id: state.id, name: state.name });
}, 30000);
HubNetwork.startHttpPolling((data) => {
if (Array.isArray(data.posts)) {
state.posts = data.posts;
renderFeed();
}
if (Array.isArray(data.trades)) {
state.trades = data.trades;
renderTrades();
}
});
window.addEventListener('beforeunload', () => {
HubNetwork.send({ type: 'LEAVE', id: state.id });
});
renderVisitors();
renderTrades();
HubNetwork.send({ type: 'PRESENCE', id: state.id, name: state.name });
HubNetwork.send({ type: 'SYNC_REQUEST' });
})();