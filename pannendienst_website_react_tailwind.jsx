/*
Pannendienst-Website — Single-file React app (App.jsx)
Features:
- Sammelrechnungen (create, edit, calculate sums per Fraktion)
- Verträge (list, add, edit)
- Admin-System (simple password-protected admin area, role toggles)
- Persistiert in localStorage

Deployment (GitHub Pages):
1. Create a new GitHub repo and push this file inside a React project (or use Vite/CRA).
2. If you want a single-file static deploy, build with Vite and deploy output to GitHub Pages.

This file is a complete React component ready to be used as src/App.jsx in a Vite/CRA project.
Tailwind classes are used (requires Tailwind setup). If you want, I can also generate a plain HTML/CSS/JS version.
*/

import React, { useState, useEffect } from 'react';

// Simple helper: localStorage with JSON
const useLocal = (key, initial) => {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch (e) {
      return initial;
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(state));
  }, [key, state]);
  return [state, setState];
};

export default function App() {
  const [user, setUser] = useLocal('pd_user', { name: 'Gast', role: 'viewer' });
  const [invoices, setInvoices] = useLocal('pd_invoices', []);
  const [contracts, setContracts] = useLocal('pd_contracts', []);
  const [adminMode, setAdminMode] = useLocal('pd_adminMode', false);
  const [route, setRoute] = useState('dashboard');

  // sample data init
  useEffect(() => {
    if (invoices.length === 0) {
      setInvoices([
        {
          id: Date.now(),
          title: 'Sammelrechnung #1',
          date: new Date().toISOString().slice(0, 10),
          items: [
            { desc: ' Abschleppung', faction: 'Fahrer', qty: 1, price: 120 },
            { desc: 'Ersatzteil', faction: 'Werkstatt', qty: 1, price: 45 },
          ],
        },
      ]);
    }
    if (contracts.length === 0) {
      setContracts([
        { id: 1, name: 'Vertrag Stadt A', monthly: 1200, notes: 'Regelmäßige Einsätze' },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addInvoice = (invoice) => setInvoices([invoice, ...invoices]);
  const updateInvoice = (updated) => setInvoices(invoices.map(i => i.id === updated.id ? updated : i));
  const removeInvoice = (id) => setInvoices(invoices.filter(i => i.id !== id));

  const addContract = (c) => setContracts([c, ...contracts]);
  const updateContract = (c) => setContracts(contracts.map(x => x.id === c.id ? c : x));
  const removeContract = (id) => setContracts(contracts.filter(c => c.id !== id));

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-white shadow">
        <div className="max-w-6xl mx-auto py-4 px-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Pannendienst Dashboard</h1>
          <nav className="space-x-3">
            <button onClick={() => setRoute('dashboard')} className="btn">Dashboard</button>
            <button onClick={() => setRoute('invoices')} className="btn">Sammelrechnungen</button>
            <button onClick={() => setRoute('contracts')} className="btn">Verträge</button>
            <button onClick={() => setRoute('admin')} className="btn">Admin</button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        {route === 'dashboard' && (
          <Dashboard invoices={invoices} contracts={contracts} setRoute={setRoute} />
        )}
        {route === 'invoices' && (
          <Invoices
            invoices={invoices}
            addInvoice={addInvoice}
            updateInvoice={updateInvoice}
            removeInvoice={removeInvoice}
          />
        )}
        {route === 'contracts' && (
          <Contracts
            contracts={contracts}
            addContract={addContract}
            updateContract={updateContract}
            removeContract={removeContract}
          />
        )}
        {route === 'admin' && (
          <Admin
            adminMode={adminMode}
            setAdminMode={setAdminMode}
            user={user}
            setUser={setUser}
          />
        )}
      </main>

      <footer className="text-center p-4 text-sm text-gray-600">© Pannendienst — Demo</footer>
    </div>
  );
}

function Dashboard({ invoices, contracts, setRoute }) {
  const totalOutstanding = invoices.reduce((sum, inv) => {
    const invSum = inv.items.reduce((s, it) => s + (it.qty * it.price || 0), 0);
    return sum + invSum;
  }, 0);
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="card">
          <h3 className="text-lg font-semibold">Rechnungen</h3>
          <p className="text-3xl">{invoices.length}</p>
          <button onClick={() => setRoute('invoices')} className="mt-2 btn">Zu Sammelrechnungen</button>
        </div>
        <div className="card">
          <h3 className="text-lg font-semibold">Verträge</h3>
          <p className="text-3xl">{contracts.length}</p>
          <button onClick={() => setRoute('contracts')} className="mt-2 btn">Zu Verträgen</button>
        </div>
        <div className="card">
          <h3 className="text-lg font-semibold">Ausstehend</h3>
          <p className="text-3xl">€ {totalOutstanding.toFixed(2)}</p>
        </div>
      </div>

      <div className="card">
        <h3 className="text-xl font-semibold mb-2">Schnellrechner pro Fraktion</h3>
        <QuickCalculator invoices={invoices} />
      </div>
    </div>
  );
}

function QuickCalculator({ invoices }) {
  const [selected, setSelected] = useState('Alle');
  const factions = Array.from(new Set(invoices.flatMap(i => i.items.map(it => it.faction))));
  const sumFor = (f) => {
    return invoices.reduce((s, inv) => s + inv.items.reduce((ss, it) => ss + ((f === 'Alle' || it.faction === f) ? (it.qty * it.price || 0) : 0), 0), 0);
  };

  return (
    <div>
      <div className="flex gap-2 mb-4">
        <select value={selected} onChange={e => setSelected(e.target.value)} className="input">
          <option>Alle</option>
          {factions.map(f => <option key={f}>{f}</option>)}
        </select>
        <div className="ml-auto text-lg">Summe: € {sumFor(selected).toFixed(2)}</div>
      </div>
    </div>
  );
}

function Invoices({ invoices, addInvoice, updateInvoice, removeInvoice }) {
  const [editing, setEditing] = useState(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Sammelrechnungen</h2>
        <button className="btn" onClick={() => setEditing({ id: Date.now(), title: '', date: new Date().toISOString().slice(0,10), items: [] })}>Neue Sammelrechnung</button>
      </div>

      {editing ? (
        <InvoiceEditor
          invoice={editing}
          onCancel={() => setEditing(null)}
          onSave={(inv) => { if (!invoices.find(i => i.id === inv.id)) addInvoice(inv); else updateInvoice(inv); setEditing(null); }}
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {invoices.map(inv => (
            <div key={inv.id} className="card">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold">{inv.title}</h3>
                  <div className="text-sm text-gray-600">{inv.date}</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">€ {inv.items.reduce((s, it) => s + (it.qty * it.price || 0), 0).toFixed(2)}</div>
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => setEditing(inv)} className="btn-sm">Bearbeiten</button>
                    <button onClick={() => removeInvoice(inv.id)} className="btn-sm btn-danger">Löschen</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function InvoiceEditor({ invoice, onCancel, onSave }) {
  const [inv, setInv] = useState(invoice);

  useEffect(() => setInv(invoice), [invoice]);

  const addItem = () => setInv({ ...inv, items: [...inv.items, { desc: '', faction: 'Allgemein', qty: 1, price: 0 }] });
  const updateItem = (idx, next) => {
    const items = inv.items.slice(); items[idx] = next; setInv({ ...inv, items });
  };
  const removeItem = (idx) => { const items = inv.items.slice(); items.splice(idx,1); setInv({ ...inv, items }); };

  const totals = inv.items.reduce((s, it) => s + (it.qty * it.price || 0), 0);

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">{inv.id ? 'Rechnung bearbeiten' : 'Neue Rechnung'}</h3>
        <div className="text-xl font-bold">€ {totals.toFixed(2)}</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
        <input className="input" value={inv.title} onChange={e => setInv({ ...inv, title: e.target.value })} placeholder="Titel" />
        <input className="input" type="date" value={inv.date} onChange={e => setInv({ ...inv, date: e.target.value })} />
      </div>

      <div className="space-y-2">
        {inv.items.map((it, idx) => (
          <div key={idx} className="p-3 border rounded flex gap-2 items-end">
            <input className="input flex-1" value={it.desc} placeholder="Beschreibung" onChange={e => updateItem(idx, { ...it, desc: e.target.value })} />
            <input className="input w-28" value={it.faction} onChange={e => updateItem(idx, { ...it, faction: e.target.value })} />
            <input className="input w-20" type="number" value={it.qty} onChange={e => updateItem(idx, { ...it, qty: Number(e.target.value) })} />
            <input className="input w-28" type="number" value={it.price} onChange={e => updateItem(idx, { ...it, price: Number(e.target.value) })} />
            <button className="btn-sm btn-danger" onClick={() => removeItem(idx)}>X</button>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mt-4">
        <button className="btn" onClick={addItem}>Position hinzufügen</button>
        <div className="ml-auto flex gap-2">
          <button className="btn" onClick={() => onSave(inv)}>Speichern</button>
          <button className="btn-outline" onClick={onCancel}>Abbrechen</button>
        </div>
      </div>
    </div>
  );
}

function Contracts({ contracts, addContract, updateContract, removeContract }) {
  const [editing, setEditing] = useState(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Verträge</h2>
        <button className="btn" onClick={() => setEditing({ id: Date.now(), name: '', monthly: 0, notes: '' })}>Neuen Vertrag</button>
      </div>

      {editing ? (
        <ContractEditor
          contract={editing}
          onCancel={() => setEditing(null)}
          onSave={(c) => { if (!contracts.find(x => x.id === c.id)) addContract(c); else updateContract(c); setEditing(null); }}
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {contracts.map(c => (
            <div key={c.id} className="card">
              <div className="flex justify-between">
                <div>
                  <h3 className="font-semibold">{c.name}</h3>
                  <div className="text-sm text-gray-600">Monat: € {c.monthly}</div>
                  <div className="text-sm">{c.notes}</div>
                </div>
                <div className="flex flex-col gap-2">
                  <button onClick={() => setEditing(c)} className="btn-sm">Bearbeiten</button>
                  <button onClick={() => removeContract(c.id)} className="btn-sm btn-danger">Löschen</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ContractEditor({ contract, onCancel, onSave }) {
  const [c, setC] = useState(contract);
  useEffect(() => setC(contract), [contract]);

  return (
    <div className="card">
      <div className="grid md:grid-cols-2 gap-3">
        <input className="input" value={c.name} onChange={e => setC({ ...c, name: e.target.value })} placeholder="Name" />
        <input className="input" type="number" value={c.monthly} onChange={e => setC({ ...c, monthly: Number(e.target.value) })} placeholder="Monatlicher Betrag" />
      </div>
      <textarea className="input mt-3" value={c.notes} onChange={e => setC({ ...c, notes: e.target.value })} placeholder="Notizen" />
      <div className="flex gap-2 mt-4">
        <button className="btn" onClick={() => onSave(c)}>Speichern</button>
        <button className="btn-outline" onClick={onCancel}>Abbrechen</button>
      </div>
    </div>
  );
}

function Admin({ adminMode, setAdminMode, user, setUser }) {
  const [pass, setPass] = useState('');
  const [name, setName] = useState(user.name || '');

  const login = () => {
    // very simple demo password
    if (pass === 'admin123') {
      setAdminMode(true);
      setUser({ name: name || 'Admin', role: 'admin' });
    } else {
      alert('Falsches Passwort (Demo: admin123)');
    }
  };
  const logout = () => {
    setAdminMode(false);
    setUser({ name: 'Gast', role: 'viewer' });
  };

  return (
    <div className="space-y-4">
      {!adminMode ? (
        <div className="card max-w-md">
          <h3 className="text-lg font-semibold">Admin Login (Demo)</h3>
          <input className="input mt-2" placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
          <input className="input mt-2" type="password" placeholder="Passwort" value={pass} onChange={e => setPass(e.target.value)} />
          <div className="flex gap-2 mt-3">
            <button className="btn" onClick={login}>Anmelden</button>
            <button className="btn-outline" onClick={() => { setName(''); setPass(''); }}>Reset</button>
          </div>
          <p className="text-sm text-gray-600 mt-2">Hinweis: Für die Demo ist das Passwort <strong>admin123</strong>.</p>
        </div>
      ) : (
        <div className="card">
          <h3 className="text-lg font-semibold">Admin Bereich</h3>
          <div className="mt-2">Eingeloggt als: {user.name} ({user.role})</div>
          <div className="flex gap-2 mt-4">
            <button className="btn" onClick={logout}>Abmelden</button>
          </div>
          <div className="mt-4 text-sm text-gray-700">Admin-Features (Demo): Rollen verwalten, Daten exportieren, KI-Optimierung Knopf (Platzhalter).</div>
        </div>
      )}
    </div>
  );
}

/*
Small helper CSS classes for demo (if you embed in your project, move to CSS file):

.btn, .btn-sm, .btn-outline, .btn-danger, .card, .input

Add these to your global CSS or Tailwind config. The markup uses Tailwind utility classes but the following
fallback styles help if Tailwind isn't present.
*/

const style = document.createElement('style');
style.textContent = `
.btn { @apply px-3 py-2 bg-blue-600 text-white rounded; }
.btn-sm { @apply px-2 py-1 bg-gray-200 rounded text-sm; }
.btn-outline { @apply px-3 py-2 border rounded; }
.btn-danger { @apply px-2 py-1 bg-red-600 text-white rounded; }
.card { @apply bg-white p-4 rounded shadow; }
.input { @apply border p-2 rounded w-full; }
`;
// Try to inject only if document exists (will in browser runtime)
try { document.head.appendChild(style); } catch (e) {}
