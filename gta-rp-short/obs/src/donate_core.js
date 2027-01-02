// Live donations from DonationAlerts. onDonation(cb) gets {id, name, amount, currency, text, test}
(() => { const cfg = window.DONATE = { token: '', goalTitle: 'Сбор на стрим', goal: 10000, start: 0, link: '', sound: .5, showMessage: true, ...(window.DONATE || {}) };
  const num = v => { const n = typeof v === 'string' ? Number(v.replace(/[\s\u00a0]/g, '').replace(',', '.')) : v; return Number.isFinite(n) && n > 0 ? n : 0; };
  const open = (v, d = 0) => { if (d > 4 || v == null) return null; if (typeof v === 'string') { try { return open(JSON.parse(v), d + 1); } catch { return null; } } if (typeof v !== 'object') return null; return v.alert_type != null || v.amount != null || v.amount_main != null ? v : open(v.data ?? v.result, d + 1); };
  const yes = v => v === true || v === 'true' || v === 1 || v === '1';
  window.parseDonation = raw => { const a = open(raw); if (!a || String(a.alert_type || 1) !== '1' || yes(a.is_shown)) return null; const main = num(a.amount_main) || num(a.amount_in_user_currency), amount = main || num(a.amount); if (!amount) return null;
    return { id: String(a.id ?? ''), name: String(a.username || 'Аноним').slice(0, 40), amount, currency: main ? 'RUB' : String(a.currency || 'RUB'), text: a.message_type && a.message_type !== 'text' ? '' : String(a.message || '').replace(/(https?:\/\/|www\.)\S+/gi, '').trim().slice(0, 180), test: yes(a._is_test_alert ?? a.is_test_alert) || String(a.id) === '0' }; };
  window.money = (n, c = 'RUB') => Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0' + ({ RUB: '₽', USD: '$', EUR: '€', KZT: '₸', UAH: '₴' }[c] || c);
  const seen = new Map(), cbs = []; window.onDonation = f => cbs.push(f);
  window.feed = raw => { const d = parseDonation(raw); if (!d) return; const n = Date.now(), k = d.id || d.name + d.amount, p = seen.get(k); if (p && (!d.test || n - p < 1500)) return; seen.set(k, n); if (seen.size > 400) seen.delete(seen.keys().next().value); cbs.forEach(f => f(d)); };
  // the token may be pasted alone or inside the whole widget link
  const t = String(cfg.token).trim(), token = (t.match(/[?&]token=([^&\s]+)/) || [0, t])[1];
  window.CONNECTED = 0; if (token) for (let i = 1; i <= 12; i++) { const s = io(`${window.DA_TEST || `wss://socket${i}.donationalerts.com:443`}`, { transports: ['websocket'], reconnectionDelay: 2000, reconnectionDelayMax: 40000, forceNew: true }); s.on('connect', () => { window.CONNECTED++; s.emit('add-user', { token, type: 'minor' }); }); s.on('disconnect', () => window.CONNECTED--); s.on('donation', feed); }
  // local test: test_donate.py writes donate_test.js, this page looks at it every 2 seconds; whatever was there at the start is ignored
  let known; window.testDonation = o => { const fresh = known !== undefined && o.id !== known; known = o.id; if (fresh) feed({ ...o, alert_type: '1', _is_test_alert: true, message: !token ? 'Токен DonationAlerts не вписан' : CONNECTED ? 'Связь с DonationAlerts есть' : 'Нет связи с DonationAlerts' }); };
  setInterval(() => { const e = document.createElement('script'); e.onload = e.onerror = () => { if (known === undefined) known = ''; e.remove(); }; e.src = 'donate_test.js?' + Date.now(); document.head.append(e); }, 2000);
})();
