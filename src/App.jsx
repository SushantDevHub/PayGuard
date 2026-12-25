import React, { useEffect, useState } from 'react';
import {
  ShieldCheck, ScanLine, Store, ArrowUpRight, Clock3, Smartphone,
  AlertTriangle, CheckCircle2, RefreshCw, X, ArrowRight, LockKeyhole,
  CircleHelp, ChevronRight, Activity, Zap, ShieldAlert
} from 'lucide-react';

const shops = [
  { id: 'A', name: 'Green Basket Market', type: 'Grocery store', upi: 'greenbasket@upi', location: 'Shop A · Ellis Bridge', color: 'mint', initials: 'GB' },
  { id: 'B', name: 'Urban Brew Cafe', type: 'Cafe', upi: 'urbanbrew@upi', location: 'Shop B · CG Road', color: 'orange', initials: 'UB' },
  { id: 'C', name: 'City Corner Pharmacy', type: 'Pharmacy', upi: 'citycorner@upi', location: 'Shop C · Navrangpura', color: 'blue', initials: 'CC' }
];

function money(value) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(value || 0));
}

function QRMock({ label = 'DEMO QR' }) {
  const cells = Array.from({ length: 169 }, (_, i) => {
    const x = i % 13, y = Math.floor(i / 13);
    const finder = (ox, oy) => x >= ox && x < ox + 5 && y >= oy && y < oy + 5;
    const inFinder = finder(0,0) || finder(8,0) || finder(0,8);
    if (inFinder) {
      const ox = x >= 8 ? 8 : 0, oy = y >= 8 ? 8 : 0;
      const dx = x - ox, dy = y - oy;
      return dx === 0 || dx === 4 || dy === 0 || dy === 4 || (dx >= 2 && dx <= 2 && dy >= 2 && dy <= 2);
    }
    return ((x * 7 + y * 11 + x * y * 3) % 9) < 4;
  });
  return <div className="qr-wrap"><div className="qr-grid">{cells.map((on, i) => <i key={i} className={on ? 'on' : ''} />)}</div><span>{label}</span></div>;
}

function App() {
  const [shop, setShop] = useState(shops[0]);
  const [amount, setAmount] = useState('500');
  const [session, setSession] = useState(null);
  const [screen, setScreen] = useState('home');
  const [modal, setModal] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [events, setEvents] = useState([{ title: 'Demo ready', detail: 'No real payment connection is active.', time: 'Just now', kind: 'info' }]);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!session || session.status !== 'awaiting') return;
    const timer = setInterval(() => setElapsed(v => v + 1), 1000);
    return () => clearInterval(timer);
  }, [session]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const addEvent = (title, detail, kind = 'info') => {
    setEvents(prev => [{ title, detail, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), kind }, ...prev].slice(0, 5));
  };

  const startSession = () => {
    if (!amount || Number(amount) <= 0) { setToast('Enter a valid payment amount first.'); return; }
    if (session?.status === 'awaiting') {
      setModal('stale');
      return;
    }
    const next = { id: `PG-${Math.floor(100000 + Math.random() * 899999)}`, shop, amount: Number(amount), status: 'awaiting', createdAt: Date.now() };
    setSession(next); setElapsed(0); setScreen('payment');
    addEvent('Payment session created', `${shop.name} · ${money(amount)} · ${next.id}`);
  };

  const minimize = () => {
    setScreen('away');
    addEvent('App moved to background', `Unfinished session retained for ${shop.name}.`, 'warn');
  };

  const returnToApp = () => {
    setScreen('home');
    if (session?.status === 'awaiting') setModal('resume');
    addEvent('App reopened', session?.status === 'awaiting' ? 'The app restored the previous merchant and payment details.' : 'No unfinished payment session found.', session?.status === 'awaiting' ? 'warn' : 'info');
  };

  const visitShopB = () => {
    // Model the real failure: the payment app restores Merchant A's unfinished
    // payment screen before the customer gets a chance to scan Merchant B.
    setShop(shops[1]);
    if (session?.status === 'awaiting') {
      setScreen('payment');
      setModal('stale');
      addEvent('Merchant mismatch detected', `New QR belongs to ${shops[1].name}, but the app restored ${session.shop.name}'s unfinished payment.`, 'warn');
    } else {
      setScreen('home');
      setToast('Shop B selected. Scan its demo QR to start.');
    }
  };

  const discard = () => {
    if (session) {
      addEvent('Old session discarded', `${session.shop.name} · ${money(session.amount)}. No payment was sent.`, 'success');
      setSession(null);
    }
    setModal('');
    setScreen('home');
    setToast(`Merchant A details cleared. You can now scan ${shop.name}'s QR.`);
  };

  const continueOld = () => {
    setModal('');
    setScreen('payment');
    setToast('Showing the original merchant details. Verify before proceeding.');
  };

  const completeDemo = () => {
    if (!session || session.status !== 'awaiting') return;
    setSession({ ...session, status: 'success' });
    setScreen('receipt');
    setModal('');
    addEvent('Demo payment completed', `${session.shop.name} · ${money(session.amount)}. Simulated only.`, 'success');
  };

  const reset = () => {
    setSession(null); setShop(shops[0]); setAmount('500'); setElapsed(0); setScreen('home'); setModal('');
    setEvents([{ title: 'Demo reset', detail: 'Ready to run the investor scenario again.', time: 'Just now', kind: 'info' }]);
  };

  const hasPending = session?.status === 'awaiting';
  const formatElapsed = `${Math.floor(elapsed / 60)}m ${elapsed % 60}s`;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark"><ShieldCheck size={21}/></div><span>payguard<span className="brand-dot">.</span></span><small>DEMO</small></div>
        <nav><a className="active">Product demo</a><a href="#how">How it works</a><a href="#activity">Activity</a></nav>
        <div className="top-actions"><span className="live-dot"/> SIMULATION MODE <button className="reset-btn" onClick={reset}>Reset demo</button></div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span/> SMART QR PAYMENT PROTECTION</div>
            <h1>Right merchant.<br/><em>Every time.</em></h1>
            <p>PayGuard detects unfinished QR payment sessions and puts merchant identity back in front of the user before they continue.</p>
            <div className="hero-points"><span><ShieldCheck size={16}/> Merchant confirmation</span><span><Clock3 size={16}/> Stale session detection</span><span><LockKeyhole size={16}/> Safer payment flow</span></div>
          </div>
          <div className="hero-visual">
            <div className="orbit orbit-one"/><div className="orbit orbit-two"/>
            <div className="phone-card">
              <div className="phone-notch"/>
              <div className="phone-head"><span>9:41</span><span>●●●  ▰</span></div>
              <div className="phone-brand"><div className="mini-shield"><ShieldCheck size={17}/></div><b>PayGuard</b><span>Protected flow</span></div>
              <div className="phone-merchant"><div className="shop-avatar">GB</div><div><b>Green Basket</b><small>greenbasket@upi</small></div><span className="verified">✓</span></div>
              <div className="phone-amount"><small>PAYING</small><strong>₹500.00</strong><span>Merchant verified demo</span></div>
              <div className="phone-safe"><ShieldCheck size={16}/> Confirm merchant before paying</div>
              <div className="phone-button">Continue securely</div>
            </div>
            <div className="floating-chip chip-top"><ShieldCheck size={15}/> Session protected</div>
            <div className="floating-chip chip-bottom"><Activity size={15}/> Merchant check active</div>
          </div>
        </section>

        <section className="demo-layout" id="demo">
          <div className="demo-main">
            <div className="section-heading"><div><div className="eyebrow dark">INTERACTIVE WALKTHROUGH</div><h2>Try the scenario</h2><p>Run the exact Shop A → Shop B situation investors need to understand.</p></div><span className="step-count">LIVE PROTOTYPE</span></div>
            <div className="scenario-bar">
              <div className={`scenario-step ${screen === 'home' || screen === 'payment' ? 'current' : 'done'}`}><b>01</b><span>Scan QR</span></div><i/>
              <div className={`scenario-step ${screen === 'away' ? 'current' : (screen === 'home' && hasPending) || screen === 'payment' || screen === 'receipt' ? 'done' : ''}`}><b>02</b><span>Leave app</span></div><i/>
              <div className={`scenario-step ${modal === 'resume' || modal === 'stale' ? 'current' : screen === 'receipt' ? 'done' : ''}`}><b>03</b><span>Verify merchant</span></div><i/>
              <div className={`scenario-step ${screen === 'receipt' ? 'done current' : ''}`}><b>04</b><span>Protected</span></div>
            </div>

            <div className="workspace">
              <div className="phone-panel">
                <div className="panel-label"><Smartphone size={15}/> USER'S PAYMENT APP <span className="mock-tag">MOCK SCREEN</span></div>
                {screen === 'away' ? (
                  <div className="away-screen">
                    <div className="away-icon"><Smartphone size={29}/></div><h3>App minimized</h3><p>Your payment app is in the background. The unfinished session is safely remembered in this demo.</p>
                    <div className="session-mini"><span>LAST SESSION</span><b>{session?.shop.name || 'No session'}</b><strong>{session ? money(session.amount) : '—'}</strong></div>
                    <button className="primary wide" onClick={returnToApp}>Return to PayGuard <ArrowRight size={16}/></button>
                    <button className="text-button" onClick={visitShopB}>Simulate visiting Shop B instead</button>
                  </div>
                ) : screen === 'receipt' ? (
                  <div className="receipt-screen"><div className="success-circle"><CheckCircle2 size={34}/></div><h3>Demo payment complete</h3><p>This is a simulated result. No money was transferred.</p><strong>{money(session?.amount)}</strong><div className="receipt-row"><span>Paid to</span><b>{session?.shop.name}</b></div><div className="receipt-row"><span>Reference</span><b>{session?.id}</b></div><button className="secondary wide" onClick={reset}>Run demo again</button></div>
                ) : screen === 'payment' ? (
                  <div className="payment-screen"><div className="payment-title"><span>PAYMENT REVIEW</span><span className="pending-pill">● Awaiting action</span></div><div className="merchant-large"><div className={`shop-avatar ${session?.shop.color}`}>{session?.shop.initials}</div><h3>{session?.shop.name}</h3><p>{session?.shop.upi}</p></div><div className="amount-large">{money(session?.amount)}</div><div className="verify-note"><ShieldCheck size={17}/> Check merchant name and UPI ID before proceeding.</div><button className="primary wide" onClick={completeDemo}>Simulate successful payment <ArrowUpRight size={16}/></button><button className="secondary wide" onClick={minimize}>Minimize app <Smartphone size={16}/></button><button className="text-button" onClick={() => setModal('stale')}>Try switching to another merchant</button></div>
                ) : (
                  <div className="scan-screen"><div className="scan-top"><span>SCAN & PAY</span><span className="secure-label"><ShieldCheck size={13}/> PayGuard active</span></div><div className="qr-stage"><QRMock/><div className="scan-corners"/></div><h3>Choose a demo merchant</h3><p>Simulate scanning a merchant's QR code.</p><div className="merchant-options">{shops.map(s => <button key={s.id} className={`merchant-option ${shop.id === s.id ? 'selected' : ''}`} onClick={() => { if (hasPending && s.id !== session.shop.id) { setShop(s); setModal('stale'); } else setShop(s); }}><div className={`shop-avatar ${s.color}`}>{s.initials}</div><span><b>{s.name}</b><small>{s.location}</small></span>{shop.id === s.id && <CheckCircle2 size={17}/>}</button>)}</div><label className="amount-label">PAYMENT AMOUNT</label><div className="amount-input"><span>₹</span><input type="number" min="1" value={amount} onChange={e => setAmount(e.target.value)} aria-label="Payment amount"/></div><button className="primary wide" onClick={startSession}>Review payment <ArrowRight size={16}/></button></div>
                )}
              </div>
              <div className="control-panel">
                <div className="control-head"><div><span className="control-kicker">INVESTOR DEMO CONTROLS</span><h3>Drive the story</h3></div><span className="control-icon"><Zap size={17}/></span></div>
                <p className="control-desc">Use these controls to move through the real-world scenario. The interface is simulated; no payment is sent.</p>
                <div className="scenario-card"><div className="scenario-card-icon"><Store size={18}/></div><div><span>SCENARIO</span><b>Wrong merchant risk</b><small>Shop A payment left open → Shop B visit</small></div></div>
                <div className="control-actions">
                  <button className="control-action" onClick={() => { setShop(shops[0]); setScreen('home'); setModal(''); setToast('Shop A selected. Enter an amount and review payment.'); }}><span className="action-number">1</span><span><b>Start at Shop A</b><small>Scan QR and enter ₹500</small></span><ChevronRight size={17}/></button>
                  <button className="control-action" disabled={!hasPending || screen === 'away'} onClick={minimize}><span className="action-number">2</span><span><b>Minimize the app</b><small>Keep the payment session open</small></span><ChevronRight size={17}/></button>
                  <button className="control-action" disabled={!hasPending} onClick={visitShopB}><span className="action-number">3</span><span><b>Visit Shop B</b><small>Try to start a different payment</small></span><ChevronRight size={17}/></button>
                  <button className="control-action" disabled={!hasPending} onClick={() => { setScreen('home'); setModal('resume'); }}><span className="action-number">4</span><span><b>Trigger protection</b><small>Review the previous merchant</small></span><ChevronRight size={17}/></button>
                </div>
                <div className="session-status"><div className="status-head"><span>SESSION MONITOR</span><span className={hasPending ? 'status-pending' : 'status-clear'}>{hasPending ? '● ACTIVE' : '● CLEAR'}</span></div><div className="status-row"><span>Current session</span><b>{hasPending ? session.id : 'None'}</b></div><div className="status-row"><span>Merchant</span><b>{hasPending ? session.shop.name : '—'}</b></div><div className="status-row"><span>Elapsed demo time</span><b>{hasPending ? formatElapsed : '—'}</b></div></div>
              </div>
            </div>
          </div>

          <aside className="activity-panel" id="activity"><div className="activity-title"><div><div className="eyebrow dark">LIVE FEED</div><h3>Session activity</h3></div><span className="activity-pulse"/></div><p className="activity-sub">Events from this interactive demo.</p><div className="event-list">{events.map((e, i) => <div className="event" key={i}><div className={`event-icon ${e.kind}`}>{e.kind === 'success' ? <CheckCircle2 size={15}/> : e.kind === 'warn' ? <AlertTriangle size={15}/> : <Activity size={15}/>}</div><div><b>{e.title}</b><p>{e.detail}</p><small>{e.time}</small></div></div>)}</div><div className="activity-foot"><LockKeyhole size={14}/> Demo data stays in this browser session.</div></aside>
        </section>

        <section className="how-section" id="how"><div className="eyebrow dark">THE PROTECTION LAYER</div><h2>A simple check at the critical moment.</h2><p className="how-lead">PayGuard is designed to make merchant identity visible again when an unfinished payment session is resumed.</p><div className="how-grid"><div><div className="how-icon"><Clock3/></div><h3>1. Detect</h3><p>Identify an unfinished QR payment session when the user returns to the app.</p></div><div><div className="how-icon"><Store/></div><h3>2. Reconfirm</h3><p>Show the saved merchant identity and amount before allowing the user to continue.</p></div><div><div className="how-icon"><ShieldCheck/></div><h3>3. Protect</h3><p>Clear the old session before a new QR flow begins, subject to payment-status checks.</p></div></div></section>

      </main>
      <footer><div className="brand footer-brand"><div className="brand-mark"><ShieldCheck size={18}/></div><span>payguard<span className="brand-dot">.</span></span></div><span>Concept prototype · Smart QR Payment Protection</span><span>© 2026 PayGuard Demo</span></footer>

      {modal && <div className="modal-backdrop" role="presentation"><div className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={() => setModal('')} aria-label="Close"><X size={18}/></button><div className="warning-emblem"><AlertTriangle size={25}/></div><div className="modal-eyebrow">{modal === 'stale' ? 'NEW MERCHANT DETECTED' : 'UNFINISHED PAYMENT SESSION'}</div><h2 id="modal-title">{modal === 'stale' ? 'The app reopened the wrong payment.' : 'You have an unfinished payment.'}</h2><p className="modal-copy">{modal === 'stale' ? `You scanned ${shop.name}'s QR, but the payment app reopened with ${session?.shop.name}'s old payment details. The new QR has not been loaded yet.` : 'You returned to PayGuard and the app restored an unfinished payment. Verify the merchant before proceeding.'}</p><div className="old-payment"><div className="old-payment-head"><span>{modal === 'stale' ? 'RESTORED PAYMENT — MERCHANT A' : 'PREVIOUS PAYMENT DETAILS'}</span><span className="pending-pill">● NOT COMPLETED</span></div><div className="old-merchant"><div className={`shop-avatar ${session?.shop.color}`}>{session?.shop.initials}</div><div><b>{session?.shop.name}</b><small>{session?.shop.upi}</small></div><strong>{money(session?.amount)}</strong></div><div className="old-meta"><span>Session ID</span><b>{session?.id}</b></div><div className="old-meta"><span>Time in demo</span><b>{formatElapsed}</b></div></div>{modal === 'stale' && <div className="new-merchant-preview"><span>NEW QR SCANNED</span><b>{shop.name}</b><small>{shop.upi} · {shop.location}</small></div>}<div className="modal-warning"><ShieldCheck size={17}/><span>Confirm the merchant identity. Never rely on the amount alone.</span></div>{modal === 'stale' ? <button className="primary wide" onClick={discard}>Clear old payment & scan Merchant B QR</button> : <button className="primary wide" onClick={continueOld}>This is the correct merchant — review it</button>}<button className="secondary wide" onClick={continueOld}>{modal === 'stale' ? 'Review the restored Merchant A payment' : 'Not this merchant — discard old session'}</button><button className="text-button" onClick={() => setModal('')}>Decide later</button></div></div>}
      {toast && <div className="toast"><CheckCircle2 size={16}/>{toast}</div>}
    </div>
  );
}

export default App;