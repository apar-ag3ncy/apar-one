'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { REPORTS } from './data';
import { useBusinessData } from './data-store';
import {
  DOCK_GAP_MAX,
  DOCK_GAP_MIN,
  DOCK_SIZE_MAX,
  DOCK_SIZE_MIN,
  type UserSettings,
} from './auth/session-store';
import { formatINR, initials } from './format';
import { Icon, type IconName } from './icons';
import type {
  Client,
  Report,
  Vendor,
  VendorDocument,
  VendorDocumentKind,
  VendorInvoice,
  VendorInvoiceStatus,
} from './types';
import type { VendorStore } from './auth/vendor-store';

/* -------------------------------------------------------------------------- */
/* Shared bits                                                                */
/* -------------------------------------------------------------------------- */

function Sparkline({ data, color = '#E63A1F' }: { data: number[]; color?: string }) {
  const w = 100;
  const h = 32;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / span) * h;
      return `${x},${y}`;
    })
    .join(' ');
  const last = data[data.length - 1]!;
  const lastX = w;
  const lastY = h - ((last - min) / span) * h;
  return (
    <svg className="spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth={1.6}
        vectorEffect="non-scaling-stroke"
      />
      <circle cx={lastX} cy={lastY} r={1.6} fill={color} />
    </svg>
  );
}

const STATUS_TONE: Record<string, 'green' | 'amber' | 'red' | 'slate'> = {
  Active: 'green',
  Cleared: 'green',
  Sent: 'green',
  Approved: 'green',
  Review: 'amber',
  Pending: 'amber',
  Draft: 'slate',
  Paused: 'slate',
  Onboarding: 'amber',
  Pitch: 'red',
  Completed: 'slate',
};

function Status({ value }: { value: string }) {
  const tone = STATUS_TONE[value] ?? 'slate';
  return (
    <span className={`pill ${tone}`}>
      <span className="dot" />
      {value}
    </span>
  );
}

function Kpi({ label, value, trend }: { label: string; value: ReactNode; trend?: string }) {
  return (
    <div
      style={{
        background: 'var(--content-2)',
        border: '1px solid var(--border)',
        borderRadius: 10,
        padding: 14,
      }}
    >
      <div
        style={{
          fontSize: 11,
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          fontWeight: 600,
        }}
      >
        {label}
      </div>
      <div className="font-display" style={{ fontSize: 28, marginTop: 4 }}>
        {value}
      </div>
      {trend ? (
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{trend}</div>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Clients                                                                    */
/* -------------------------------------------------------------------------- */

const CLIENT_STATUSES: readonly string[] = [
  'Active',
  'Onboarding',
  'Review',
  'Pitch',
  'Paused',
];

export function ClientsApp({
  openClient,
  canEdit = true,
  canDelete = true,
}: {
  openClient: (c: Client) => void;
  canEdit?: boolean;
  canDelete?: boolean;
}) {
  const { data, addClient, updateClient, removeClient } = useBusinessData();
  const [search, setSearch] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [confirmDel, setConfirmDel] = useState<Client | null>(null);

  const filtered = data.clients.filter((c) => {
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.industry.toLowerCase().includes(q) ||
      c.manager.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div className="main-header">
        <h2>Clients</h2>
        <span className="sub">{data.clients.length} accounts</span>
        <div className="grow" />
        <div className="search-input">
          <Icon name="search" size={13} />
          <input
            placeholder="Search clients…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          className="btn primary"
          type="button"
          disabled={!canEdit}
          onClick={() => setShowNew(true)}
          title={canEdit ? undefined : 'You need edit permission to create clients.'}
        >
          <Icon name="plus" size={13} />
          New Client
        </button>
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Account</th>
              <th>Industry</th>
              <th>Manager</th>
              <th>Status</th>
              <th>Last activity</th>
              <th style={{ width: 64 }} />
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr
                key={c.id}
                className="row-clickable row-with-actions"
                onClick={() => openClient(c)}
                onDoubleClick={() => openClient(c)}
              >
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      className="avatar"
                      style={{ width: 28, height: 28, fontSize: 11, background: c.tone }}
                    >
                      {c.logo}
                    </div>
                    <span style={{ fontWeight: 600 }}>{c.name}</span>
                  </div>
                </td>
                <td style={{ color: 'var(--text-muted)' }}>{c.industry}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div
                      className="avatar"
                      style={{ width: 22, height: 22, fontSize: 9, background: '#7A4E2D' }}
                    >
                      {initials(c.manager)}
                    </div>
                    {c.manager}
                  </div>
                </td>
                <td>
                  <Status value={c.status} />
                </td>
                <td style={{ color: 'var(--text-muted)' }}>{c.activity}</td>
                <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                  <div className="row-actions">
                    {canEdit && (
                      <button
                        className="btn row-action"
                        type="button"
                        title="Edit client"
                        onClick={() => setEditing(c)}
                      >
                        <Icon name="edit" size={12} />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        className="btn row-action row-delete"
                        type="button"
                        title="Delete client"
                        onClick={() => setConfirmDel(c)}
                      >
                        <Icon name="trash" size={12} />
                      </button>
                    )}
                    <Icon name="arrowRight" size={14} />
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}
                >
                  {data.clients.length === 0
                    ? 'No clients yet — click "New Client" to add the first.'
                    : `No clients match "${search}".`}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showNew && (
        <ClientFormModal
          mode="create"
          onClose={() => setShowNew(false)}
          onSubmit={(input) => {
            const created = addClient(input);
            setShowNew(false);
            openClient(created);
          }}
        />
      )}
      {editing && (
        <ClientFormModal
          mode="edit"
          initial={editing}
          onClose={() => setEditing(null)}
          onSubmit={(input) => {
            updateClient(editing.id, input);
            setEditing(null);
          }}
        />
      )}
      {confirmDel && (
        <ConfirmDialog
          title={`Delete ${confirmDel.name}?`}
          message={`This removes the client from the directory. Projects and ledger entries that reference "${confirmDel.name}" stay intact but become orphaned.`}
          destructive
          confirmLabel="Delete client"
          onCancel={() => setConfirmDel(null)}
          onConfirm={() => {
            removeClient(confirmDel.id);
            setConfirmDel(null);
          }}
        />
      )}
    </div>
  );
}

type ClientFormValues = {
  name: string;
  industry: string;
  manager: string;
  status: string;
  logo?: string;
};

function ClientFormModal({
  mode,
  initial,
  onClose,
  onSubmit,
}: {
  mode: 'create' | 'edit';
  initial?: Partial<Client>;
  onClose: () => void;
  onSubmit: (input: ClientFormValues) => void;
}) {
  const { data } = useBusinessData();
  const [name, setName] = useState(initial?.name ?? '');
  const [industry, setIndustry] = useState(initial?.industry ?? '');
  const [manager, setManager] = useState(
    initial?.manager ?? data.employees[0]?.name ?? '',
  );
  const [status, setStatus] = useState(initial?.status ?? CLIENT_STATUSES[0]!);
  const [logo, setLogo] = useState(initial?.logo ?? '');
  const [err, setErr] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) return setErr('Client name is required.');
    if (!industry.trim()) return setErr('Industry is required.');
    onSubmit({
      name: n,
      industry: industry.trim(),
      manager: manager.trim() || 'Unassigned',
      status,
      logo: logo.trim() || undefined,
    });
  };

  return (
    <Modal title={mode === 'create' ? 'New Client' : `Edit ${initial?.name ?? 'Client'}`} onClose={onClose} width={520}>
      <form onSubmit={submit} className="os-form">
        <Field label="Client name" full>
          <input
            ref={nameRef}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Asian Paints"
          />
        </Field>
        <Field label="Industry">
          <input
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            placeholder="FMCG"
          />
        </Field>
        <Field label="Status">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {CLIENT_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Account manager">
          <select value={manager} onChange={(e) => setManager(e.target.value)}>
            {data.employees.length === 0 ? (
              <option value="">— No team members yet —</option>
            ) : (
              data.employees.map((e) => <option key={e.id}>{e.name}</option>)
            )}
          </select>
        </Field>
        <Field label="Logo initials" hint="Up to 4 characters. Defaults to the name's initials.">
          <input
            value={logo}
            onChange={(e) => setLogo(e.target.value.toUpperCase())}
            maxLength={4}
            placeholder="AP"
            className="font-mono"
          />
        </Field>
        {err && <div className="os-form-error">{err}</div>}
        <div className="os-form-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn primary">
            <Icon name="check" size={13} />
            {mode === 'create' ? 'Create client' : 'Save changes'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* Client detail                                                              */
/* -------------------------------------------------------------------------- */

type ClientTab = 'Overview' | 'Contacts' | 'Projects' | 'Documents' | 'Ledger';

type ClientContact = { id: string; name: string; role: string };
type ClientDocAttachment = { id: string; name: string; uploadedAt: string };

const SEED_CONTACTS: readonly ClientContact[] = [
  { id: 'sc-1', name: 'Anjali Sharma', role: 'Head of Marketing' },
  { id: 'sc-2', name: 'Rishi Kapoor', role: 'Brand Manager' },
  { id: 'sc-3', name: 'Tanvi Gokhale', role: 'Procurement Lead' },
  { id: 'sc-4', name: 'Aman Verma', role: 'Finance Controller' },
];
const SEED_DOC_NAMES: readonly string[] = [
  'MSA_v3_signed.pdf',
  'SOW_Diwali_26.pdf',
  'Brand_Guidelines.pdf',
  'Q1_Strategy.pdf',
  'Festive_Brief.pdf',
];

export function ClientDetail({
  client: clientProp,
  canEdit = true,
  canDelete = true,
  onCloseWindow,
}: {
  client: Client;
  canEdit?: boolean;
  canDelete?: boolean;
  onCloseWindow?: () => void;
}) {
  const { data, updateClient, removeClient, addProject, addLedgerTx } = useBusinessData();
  // Prefer the live store entry so edits reflect immediately.
  const client = data.clients.find((c) => c.id === clientProp.id) ?? clientProp;
  const [tab, setTab] = useState<ClientTab>('Overview');
  const [editing, setEditing] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const tabs: readonly ClientTab[] = ['Overview', 'Contacts', 'Projects', 'Documents', 'Ledger'];
  const firstWord = client.name.split(' ')[0] ?? '';
  // Contacts + documents live in component state — demo-grade.
  const [contacts, setContacts] = useState<ClientContact[]>(() => [...SEED_CONTACTS]);
  const [docs, setDocs] = useState<ClientDocAttachment[]>(() =>
    SEED_DOC_NAMES.map((name, i) => ({
      id: `sd-${i}`,
      name,
      uploadedAt: '12 May 26',
    })),
  );
  const [showAddContact, setShowAddContact] = useState(false);
  const [showUploadDoc, setShowUploadDoc] = useState(false);
  const [showNewProject, setShowNewProject] = useState(false);
  const [showRecordTx, setShowRecordTx] = useState(false);

  const projs = data.projects
    .filter((p) => p.client === client.name || p.client.includes(firstWord))
    .slice(0, 8);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          padding: '20px 24px 14px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          gap: 16,
          alignItems: 'flex-start',
        }}
      >
        <div
          className="avatar"
          style={{ width: 56, height: 56, fontSize: 18, background: client.tone, borderRadius: 12 }}
        >
          {client.logo}
        </div>
        <div style={{ flex: 1 }}>
          <div className="font-display" style={{ fontSize: 26, lineHeight: 1.1 }}>
            {client.name}
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            {client.industry} · Managed by {client.manager}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <Status value={client.status} />
            <span className="pill">
              <span className="dot" style={{ background: 'var(--text-dim)' }} />
              Client since 2021
            </span>
            <span className="pill">
              <span className="dot" style={{ background: 'var(--apar-red)' }} />
              Tier A
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {canEdit && (
            <button
              className="btn"
              type="button"
              onClick={() => setEditing(true)}
              title="Edit client"
            >
              <Icon name="edit" size={13} />
              Edit
            </button>
          )}
          {canDelete && (
            <button
              className="btn"
              type="button"
              onClick={() => setConfirmDel(true)}
              title="Delete client"
            >
              <Icon name="trash" size={13} />
              Delete
            </button>
          )}
          {canEdit && tab === 'Contacts' && (
            <button className="btn primary" type="button" onClick={() => setShowAddContact(true)}>
              <Icon name="plus" size={13} />
              Add Contact
            </button>
          )}
          {canEdit && tab === 'Projects' && (
            <button className="btn primary" type="button" onClick={() => setShowNewProject(true)}>
              <Icon name="plus" size={13} />
              New Project
            </button>
          )}
          {canEdit && tab === 'Documents' && (
            <button className="btn primary" type="button" onClick={() => setShowUploadDoc(true)}>
              <Icon name="plus" size={13} />
              Upload Document
            </button>
          )}
          {canEdit && tab === 'Ledger' && (
            <button className="btn primary" type="button" onClick={() => setShowRecordTx(true)}>
              <Icon name="plus" size={13} />
              Record Transaction
            </button>
          )}
        </div>
      </div>
      <div className="tabs">
        {tabs.map((t) => (
          <div
            key={t}
            className={`tab ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t}
          </div>
        ))}
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: 20 }}>
        {tab === 'Overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <Kpi label="Lifetime Revenue" value="₹ 8.4Cr" trend="+12% YoY" />
            <Kpi label="Outstanding (AR)" value="₹ 38.4L" trend="2 invoices" />
            <Kpi
              label="Active Projects"
              value={projs.filter((p) => p.col === 'Active').length.toString()}
              trend="of 12 total"
            />
            <div
              style={{
                gridColumn: '1 / -1',
                background: 'var(--content-2)',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: 16,
              }}
            >
              <div style={{ fontWeight: 600, marginBottom: 8 }}>Recent Activity</div>
              {[
                { t: 'Invoice #INV-26-118 sent', d: '2h ago' },
                { t: 'Creative review approved by Anjali (client)', d: 'Yesterday' },
                { t: 'New SOW shared for Diwali Campaign', d: '3 days ago' },
                { t: 'Meeting recap — Brand workshop, 14 May', d: '1 week ago' },
              ].map((a, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 0',
                    borderBottom: i < 3 ? '1px solid var(--border)' : '0',
                  }}
                >
                  <div
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: 'var(--apar-red)',
                    }}
                  />
                  <span style={{ flex: 1, fontSize: 13 }}>{a.t}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{a.d}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {tab === 'Contacts' && (
          contacts.length === 0 ? (
            <div
              style={{
                padding: 32,
                textAlign: 'center',
                color: 'var(--text-muted)',
                fontSize: 13,
              }}
            >
              No contacts yet. Click <strong>Add Contact</strong> above to add the first POC.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              {contacts.map((c) => (
                <div key={c.id} className="emp-card emp-card-actionable">
                  <div
                    className="avatar"
                    style={{ width: 40, height: 40, fontSize: 13, background: '#7A4E2D' }}
                  >
                    {initials(c.name)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="name">{c.name}</div>
                    <div className="role">{c.role}</div>
                  </div>
                  {canDelete && (
                    <button
                      type="button"
                      className="emp-card-delete"
                      title="Remove contact"
                      onClick={() => setContacts((xs) => xs.filter((x) => x.id !== c.id))}
                    >
                      <Icon name="trash" size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )
        )}
        {tab === 'Projects' && (
          <table className="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Project</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Fee</th>
              </tr>
            </thead>
            <tbody>
              {projs.map((p) => (
                <tr key={p.code}>
                  <td className="font-mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {p.code}
                  </td>
                  <td>{p.name}</td>
                  <td>
                    <Status value={p.col} />
                  </td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {formatINR(p.fee)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {tab === 'Documents' && (
          docs.length === 0 ? (
            <div
              style={{
                padding: 32,
                textAlign: 'center',
                color: 'var(--text-muted)',
                fontSize: 13,
              }}
            >
              No documents yet. Click <strong>Upload Document</strong> above to attach the first file.
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                gap: 12,
              }}
            >
              {docs.map((d) => (
                <div
                  key={d.id}
                  style={{
                    background: 'var(--content-2)',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    padding: 12,
                    position: 'relative',
                  }}
                >
                  {canDelete && (
                    <button
                      type="button"
                      className="btn"
                      title="Remove"
                      onClick={() => setDocs((xs) => xs.filter((x) => x.id !== d.id))}
                      style={{
                        position: 'absolute',
                        top: 6,
                        right: 6,
                        padding: '2px 5px',
                        minHeight: 0,
                      }}
                    >
                      <Icon name="close" size={11} />
                    </button>
                  )}
                  <div className="pdf-thumb" style={{ width: '100%', height: 90, marginBottom: 8 }}>
                    <div className="line" style={{ top: 12 }} />
                    <div className="line" style={{ top: 20 }} />
                    <div className="line" style={{ top: 28, right: 18 }} />
                    <div className="line" style={{ top: 40 }} />
                    <div className="line" style={{ top: 48, right: 14 }} />
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 500,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {d.name}
                  </div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-dim)', marginTop: 4 }}>
                    Uploaded {d.uploadedAt}
                  </div>
                </div>
              ))}
            </div>
          )
        )}
        {tab === 'Ledger' && (
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Reference</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {data.ledger
                .filter((t) => t.party.includes(firstWord))
                .slice(0, 6)
                .map((t, i) => (
                  <tr key={i}>
                    <td style={{ color: 'var(--text-muted)' }}>{t.date}</td>
                    <td>{t.type}</td>
                    <td className="font-mono" style={{ fontSize: 11.5 }}>
                      INV-26-{(118 - i).toString().padStart(3, '0')}
                    </td>
                    <td>
                      <Status value={t.status} />
                    </td>
                    <td
                      style={{
                        textAlign: 'right',
                        fontVariantNumeric: 'tabular-nums',
                        color: t.dir === 'in' ? 'var(--green)' : 'var(--text)',
                      }}
                    >
                      {t.dir === 'in' ? '+' : '−'} {formatINR(t.amount)}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>

      {showAddContact && (
        <AddContactModal
          onClose={() => setShowAddContact(false)}
          onAdd={(input) => {
            setContacts((xs) => [
              { id: `c-${Date.now().toString(36)}`, ...input },
              ...xs,
            ]);
            setShowAddContact(false);
          }}
        />
      )}
      {showUploadDoc && (
        <UploadClientDocModal
          onClose={() => setShowUploadDoc(false)}
          onUpload={(filename) => {
            setDocs((xs) => [
              {
                id: `d-${Date.now().toString(36)}`,
                name: filename,
                uploadedAt: new Date().toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: '2-digit',
                }),
              },
              ...xs,
            ]);
            setShowUploadDoc(false);
          }}
        />
      )}
      {showNewProject && (
        <ProjectFormModal
          mode="create"
          defaultCol="Proposed"
          initial={{ client: client.name }}
          onClose={() => setShowNewProject(false)}
          onSubmit={(input) => {
            addProject(input);
            setShowNewProject(false);
          }}
        />
      )}
      {showRecordTx && (
        <RecordTxModal
          partyDefault={client.name}
          onClose={() => setShowRecordTx(false)}
          onRecord={(input) => {
            addLedgerTx(input);
            setShowRecordTx(false);
          }}
        />
      )}
      {editing && (
        <ClientFormModal
          mode="edit"
          initial={client}
          onClose={() => setEditing(false)}
          onSubmit={(input) => {
            updateClient(client.id, input);
            setEditing(false);
          }}
        />
      )}
      {confirmDel && (
        <ConfirmDialog
          title={`Delete ${client.name}?`}
          message="Removes the client from the directory. This window will close. Linked projects and ledger entries are kept but become orphaned."
          destructive
          confirmLabel="Delete client"
          onCancel={() => setConfirmDel(false)}
          onConfirm={() => {
            removeClient(client.id);
            setConfirmDel(false);
            onCloseWindow?.();
          }}
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Vendors                                                                    */
/* -------------------------------------------------------------------------- */

const VENDOR_CATEGORIES: readonly string[] = [
  'Photographer',
  'Printer',
  'Production',
  'Software',
  'Illustration',
  'Logistics',
  'Talent',
  'Animation',
  'Localisation',
  'Other',
];

export function VendorsApp({
  store,
  openVendor,
  canEdit = true,
  canDelete = true,
}: {
  store: VendorStore;
  openVendor: (v: Vendor) => void;
  canEdit?: boolean;
  canDelete?: boolean;
}) {
  const [search, setSearch] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [editing, setEditing] = useState<Vendor | null>(null);
  const [confirmDel, setConfirmDel] = useState<Vendor | null>(null);

  const filtered = store.vendors.filter((v) => {
    const q = search.toLowerCase();
    return v.name.toLowerCase().includes(q) || v.cat.toLowerCase().includes(q);
  });

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div className="main-header">
        <h2>Vendors</h2>
        <span className="sub">{store.vendors.length} partners</span>
        <div className="grow" />
        <div className="search-input">
          <Icon name="search" size={13} />
          <input
            placeholder="Search vendors…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          className="btn primary"
          type="button"
          disabled={!canEdit}
          onClick={() => setShowNew(true)}
          title={canEdit ? undefined : 'You need edit permission to create vendors.'}
        >
          <Icon name="plus" size={13} />
          New Vendor
        </button>
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Vendor</th>
              <th>Category</th>
              <th>GSTIN</th>
              <th>Last billed</th>
              <th style={{ textAlign: 'right' }}>Outstanding</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((v) => (
              <tr
                key={v.id}
                className="row-clickable row-with-actions"
                onClick={() => openVendor(v)}
                onDoubleClick={() => openVendor(v)}
              >
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      className="avatar"
                      style={{ width: 28, height: 28, fontSize: 10, background: '#5B6677' }}
                    >
                      {initials(v.name)}
                    </div>
                    <span style={{ fontWeight: 600 }}>{v.name}</span>
                  </div>
                </td>
                <td>
                  <span className="pill slate">
                    <span className="dot" />
                    {v.cat}
                  </span>
                </td>
                <td
                  className="font-mono"
                  style={{ fontSize: 11, color: 'var(--text-muted)' }}
                >
                  {v.gstin ?? '—'}
                </td>
                <td style={{ color: 'var(--text-muted)' }}>{v.last}</td>
                <td
                  style={{
                    textAlign: 'right',
                    fontVariantNumeric: 'tabular-nums',
                    color: v.outstanding ? 'var(--apar-red)' : 'var(--text-muted)',
                    fontWeight: v.outstanding ? 600 : 400,
                  }}
                >
                  {v.outstanding ? formatINR(v.outstanding) : '—'}
                </td>
                <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                  <div className="row-actions">
                    {canEdit && (
                      <button
                        className="btn row-action"
                        type="button"
                        title="Edit vendor"
                        onClick={() => setEditing(v)}
                      >
                        <Icon name="edit" size={12} />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        className="btn row-action row-delete"
                        type="button"
                        title="Delete vendor"
                        onClick={() => setConfirmDel(v)}
                      >
                        <Icon name="trash" size={12} />
                      </button>
                    )}
                    <Icon name="arrowRight" size={14} />
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                  No vendors match &ldquo;{search}&rdquo;.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showNew && (
        <VendorFormModal
          mode="create"
          onClose={() => setShowNew(false)}
          onSubmit={(input) => {
            const v = store.addVendor(input);
            setShowNew(false);
            openVendor(v);
          }}
        />
      )}
      {editing && (
        <VendorFormModal
          mode="edit"
          initial={editing}
          onClose={() => setEditing(null)}
          onSubmit={(input) => {
            store.updateVendor(editing.id, input);
            setEditing(null);
          }}
        />
      )}
      {confirmDel && (
        <ConfirmDialog
          title={`Delete ${confirmDel.name}?`}
          message="All invoices and documents attached to this vendor will also be removed. This can't be undone."
          destructive
          confirmLabel="Delete vendor"
          onCancel={() => setConfirmDel(null)}
          onConfirm={() => {
            store.removeVendor(confirmDel.id);
            setConfirmDel(null);
          }}
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Vendor detail                                                              */
/* -------------------------------------------------------------------------- */

type VendorTab = 'Overview' | 'Invoices' | 'Documents' | 'Ledger';

export function VendorDetail({
  vendor: vendorProp,
  store,
  canEdit = true,
  canDelete = true,
  onCloseWindow,
}: {
  vendor: Vendor;
  store: VendorStore;
  canEdit?: boolean;
  canDelete?: boolean;
  onCloseWindow?: () => void;
}) {
  // Prefer the live store entry so newly-added vendors reflect any edits.
  const vendor = store.getVendor(vendorProp.id) ?? vendorProp;
  const [tab, setTab] = useState<VendorTab>('Overview');
  const [showInvoice, setShowInvoice] = useState(false);
  const [showDoc, setShowDoc] = useState(false);
  const [editVendor, setEditVendor] = useState(false);
  const [editInvoice, setEditInvoice] = useState<VendorInvoice | null>(null);
  const [editDoc, setEditDoc] = useState<VendorDocument | null>(null);
  const [confirmDelVendor, setConfirmDelVendor] = useState(false);
  const [confirmDelInvoice, setConfirmDelInvoice] = useState<VendorInvoice | null>(null);
  const [confirmDelDoc, setConfirmDelDoc] = useState<VendorDocument | null>(null);

  const invoices = store.invoicesFor(vendor.id);
  const documents = store.documentsFor(vendor.id);

  const totalBilled = invoices.reduce((sum, i) => sum + i.total, 0);
  const outstanding = invoices
    .filter((i) => i.status !== 'Paid')
    .reduce((sum, i) => sum + i.total, 0);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          padding: '20px 24px 14px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          gap: 16,
          alignItems: 'flex-start',
        }}
      >
        <div
          className="avatar"
          style={{ width: 56, height: 56, fontSize: 18, background: '#5B6677', borderRadius: 12 }}
        >
          {initials(vendor.name)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="font-display" style={{ fontSize: 26, lineHeight: 1.1 }}>
            {vendor.name}
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            {vendor.cat}
            {vendor.email ? ` · ${vendor.email}` : ''}
            {vendor.phone ? ` · ${vendor.phone}` : ''}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
            {vendor.gstin && (
              <span className="pill">
                <span className="dot" style={{ background: 'var(--apar-red)' }} />
                GSTIN <span className="font-mono" style={{ marginLeft: 4 }}>{vendor.gstin}</span>
              </span>
            )}
            {vendor.pan && (
              <span className="pill">
                <span className="dot" style={{ background: 'var(--text-dim)' }} />
                PAN <span className="font-mono" style={{ marginLeft: 4 }}>{vendor.pan}</span>
              </span>
            )}
            {vendor.paymentTermsDays != null && (
              <span className="pill slate">
                <span className="dot" />
                Net {vendor.paymentTermsDays}d
              </span>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {canEdit && (
            <button className="btn" type="button" onClick={() => setEditVendor(true)} title="Edit vendor">
              <Icon name="edit" size={13} />
              Edit
            </button>
          )}
          {canDelete && (
            <button className="btn" type="button" onClick={() => setConfirmDelVendor(true)} title="Delete vendor">
              <Icon name="trash" size={13} />
              Delete
            </button>
          )}
          {/* Tab-aware primary action. */}
          {canEdit && tab === 'Invoices' && (
            <button className="btn primary" type="button" onClick={() => setShowInvoice(true)}>
              <Icon name="plus" size={13} />
              New Invoice
            </button>
          )}
          {canEdit && tab === 'Documents' && (
            <button className="btn primary" type="button" onClick={() => setShowDoc(true)}>
              <Icon name="plus" size={13} />
              Upload Document
            </button>
          )}
          {canEdit && tab === 'Overview' && (
            <button className="btn primary" type="button" onClick={() => setShowInvoice(true)}>
              <Icon name="plus" size={13} />
              New Invoice
            </button>
          )}
          {tab === 'Ledger' && invoices.length > 0 && (
            <button
              className="btn"
              type="button"
              title="Jump to the Invoices tab to add a new entry"
              onClick={() => setTab('Invoices')}
            >
              <Icon name="arrowRight" size={13} />
              Invoices
            </button>
          )}
        </div>
      </div>

      <div className="tabs">
        {(['Overview', 'Invoices', 'Documents', 'Ledger'] as VendorTab[]).map((t) => (
          <div
            key={t}
            className={`tab ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t}
            {t === 'Invoices' && invoices.length > 0 ? ` · ${invoices.length}` : ''}
            {t === 'Documents' && documents.length > 0 ? ` · ${documents.length}` : ''}
          </div>
        ))}
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 20 }}>
        {tab === 'Overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <Kpi label="Outstanding" value={outstanding ? formatINR(outstanding) : '—'} />
            <Kpi label="Total Billed" value={totalBilled ? formatINR(totalBilled) : '—'} trend={`${invoices.length} invoices`} />
            <Kpi label="Documents" value={documents.length.toString()} trend="agreements & KYC" />
            <div
              style={{
                gridColumn: '1 / -1',
                background: 'var(--content-2)',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: 16,
              }}
            >
              <div style={{ fontWeight: 600, marginBottom: 8 }}>Contact</div>
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', rowGap: 8, fontSize: 13 }}>
                <div style={{ color: 'var(--text-muted)' }}>Email</div>
                <div>{vendor.email ?? '—'}</div>
                <div style={{ color: 'var(--text-muted)' }}>Phone</div>
                <div>{vendor.phone ?? '—'}</div>
                <div style={{ color: 'var(--text-muted)' }}>Address</div>
                <div style={{ whiteSpace: 'pre-wrap' }}>{vendor.address ?? '—'}</div>
                <div style={{ color: 'var(--text-muted)' }}>Notes</div>
                <div style={{ whiteSpace: 'pre-wrap', color: 'var(--text-muted)' }}>
                  {vendor.notes ?? '—'}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'Invoices' && (
          invoices.length === 0 ? (
            <EmptyState
              icon="filetext"
              title="No invoices yet"
              subtitle="Capture amounts directly from the vendor's bill — Apār never computes tax."
              actionLabel="New Invoice"
              onAction={canEdit ? () => setShowInvoice(true) : undefined}
            />
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Number</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Subtotal</th>
                  <th style={{ textAlign: 'right' }}>GST</th>
                  <th style={{ textAlign: 'right' }}>TDS</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="font-mono" style={{ fontSize: 12 }}>{inv.number}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{inv.date}</td>
                    <td><Status value={inv.status} /></td>
                    <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{formatINR(inv.subtotal)}</td>
                    <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{inv.gst ? formatINR(inv.gst) : '—'}</td>
                    <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{inv.tds ? formatINR(inv.tds) : '—'}</td>
                    <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
                      {formatINR(inv.total)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="row-actions" style={{ opacity: 1 }}>
                        {canEdit && (
                          <button
                            className="btn row-action"
                            type="button"
                            onClick={() => setEditInvoice(inv)}
                            title="Edit invoice"
                          >
                            <Icon name="edit" size={12} />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            className="btn row-action row-delete"
                            type="button"
                            onClick={() => setConfirmDelInvoice(inv)}
                            title="Delete invoice"
                          >
                            <Icon name="trash" size={12} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}

        {tab === 'Documents' && (
          documents.length === 0 ? (
            <EmptyState
              icon="filetext"
              title="No documents on file"
              subtitle="Upload the agreement, MSA, GST certificate, bank details — anything you'd otherwise email around."
              actionLabel="Upload Document"
              onAction={canEdit ? () => setShowDoc(true) : undefined}
            />
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                gap: 12,
              }}
            >
              {documents.map((d) => (
                <div
                  key={d.id}
                  className="doc-card"
                  style={{
                    background: 'var(--content-2)',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    padding: 12,
                    position: 'relative',
                  }}
                >
                  <div
                    className="doc-card-actions"
                    style={{
                      position: 'absolute',
                      top: 6,
                      right: 6,
                      display: 'flex',
                      gap: 4,
                    }}
                  >
                    {canEdit && (
                      <button
                        className="btn row-action"
                        type="button"
                        title="Edit document"
                        onClick={() => setEditDoc(d)}
                      >
                        <Icon name="edit" size={11} />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        className="btn row-action row-delete"
                        type="button"
                        title="Delete document"
                        onClick={() => setConfirmDelDoc(d)}
                      >
                        <Icon name="trash" size={11} />
                      </button>
                    )}
                  </div>
                  <div className="pdf-thumb" style={{ width: '100%', height: 90, marginBottom: 8 }}>
                    <div className="line" style={{ top: 12 }} />
                    <div className="line" style={{ top: 20 }} />
                    <div className="line" style={{ top: 28, right: 18 }} />
                    <div className="line" style={{ top: 40 }} />
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--apar-red)', fontWeight: 600 }}>
                    {d.kind.toUpperCase()}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>{d.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                    {d.fileName}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 6 }}>
                    Uploaded {new Date(d.uploadedAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: '2-digit',
                    })}
                    {d.expiresOn ? ` · expires ${d.expiresOn}` : ''}
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {tab === 'Ledger' && (
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Reference</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{inv.date}</td>
                  <td className="font-mono" style={{ fontSize: 11.5 }}>{inv.number}</td>
                  <td><Status value={inv.status} /></td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>
                    − {formatINR(inv.total)}
                  </td>
                </tr>
              ))}
              {invoices.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                    Ledger entries appear here once invoices are added.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {showInvoice && (
        <InvoiceFormModal
          mode="create"
          vendor={vendor}
          onClose={() => setShowInvoice(false)}
          onSubmit={(input) => {
            store.addInvoice(input);
            setShowInvoice(false);
            setTab('Invoices');
          }}
        />
      )}
      {editInvoice && (
        <InvoiceFormModal
          mode="edit"
          vendor={vendor}
          initial={editInvoice}
          onClose={() => setEditInvoice(null)}
          onSubmit={(input) => {
            store.updateInvoice(editInvoice.id, input);
            setEditInvoice(null);
          }}
        />
      )}
      {showDoc && (
        <DocumentFormModal
          mode="create"
          vendor={vendor}
          onClose={() => setShowDoc(false)}
          onSubmit={(input) => {
            store.addDocument(input);
            setShowDoc(false);
            setTab('Documents');
          }}
        />
      )}
      {editDoc && (
        <DocumentFormModal
          mode="edit"
          vendor={vendor}
          initial={editDoc}
          onClose={() => setEditDoc(null)}
          onSubmit={(input) => {
            store.updateDocument(editDoc.id, input);
            setEditDoc(null);
          }}
        />
      )}
      {editVendor && (
        <VendorFormModal
          mode="edit"
          initial={vendor}
          onClose={() => setEditVendor(false)}
          onSubmit={(input) => {
            store.updateVendor(vendor.id, input);
            setEditVendor(false);
          }}
        />
      )}
      {confirmDelVendor && (
        <ConfirmDialog
          title={`Delete ${vendor.name}?`}
          message={`Removes the vendor along with ${invoices.length} invoice${invoices.length === 1 ? '' : 's'} and ${documents.length} document${documents.length === 1 ? '' : 's'}. This window will close.`}
          destructive
          confirmLabel="Delete vendor"
          onCancel={() => setConfirmDelVendor(false)}
          onConfirm={() => {
            store.removeVendor(vendor.id);
            setConfirmDelVendor(false);
            onCloseWindow?.();
          }}
        />
      )}
      {confirmDelInvoice && (
        <ConfirmDialog
          title={`Delete invoice ${confirmDelInvoice.number}?`}
          message="This can't be undone."
          destructive
          confirmLabel="Delete invoice"
          onCancel={() => setConfirmDelInvoice(null)}
          onConfirm={() => {
            store.removeInvoice(confirmDelInvoice.id);
            setConfirmDelInvoice(null);
          }}
        />
      )}
      {confirmDelDoc && (
        <ConfirmDialog
          title={`Delete document "${confirmDelDoc.title}"?`}
          message="The attached file reference will be removed. This can't be undone."
          destructive
          confirmLabel="Delete document"
          onCancel={() => setConfirmDelDoc(null)}
          onConfirm={() => {
            store.removeDocument(confirmDelDoc.id);
            setConfirmDelDoc(null);
          }}
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Vendor modals + small bits                                                 */
/* -------------------------------------------------------------------------- */

function EmptyState({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  icon: IconName;
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 48,
        textAlign: 'center',
        color: 'var(--text-muted)',
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 14,
          background: 'var(--content-2)',
          border: '1px solid var(--border)',
          display: 'grid',
          placeItems: 'center',
          marginBottom: 14,
          color: 'var(--text-dim)',
        }}
      >
        <Icon name={icon} size={22} />
      </div>
      <div className="font-display" style={{ fontSize: 20, color: 'var(--text)' }}>{title}</div>
      <div style={{ marginTop: 4, fontSize: 13, maxWidth: 320 }}>{subtitle}</div>
      {actionLabel && onAction && (
        <button className="btn primary" type="button" onClick={onAction} style={{ marginTop: 16 }}>
          <Icon name="plus" size={13} />
          {actionLabel}
        </button>
      )}
    </div>
  );
}

function Modal({
  title,
  onClose,
  children,
  width = 520,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  width?: number;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="os-modal-overlay" onMouseDown={onClose}>
      <div
        className="os-modal"
        style={{ width }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="os-modal-head">
          <div className="font-display" style={{ fontSize: 18 }}>{title}</div>
          <button className="btn" type="button" onClick={onClose} aria-label="Close">
            <Icon name="close" size={13} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Demo-grade confirmation dialog. Used in place of window.confirm so the OS
 *  keeps a cohesive look. `destructive` styles the confirm button red. */
function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal title={title} onClose={onCancel} width={420}>
      <div className="os-form">
        <div style={{ padding: '4px 2px 12px', color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.5 }}>
          {message}
        </div>
        <div className="os-form-actions">
          <button type="button" className="btn" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className="btn primary"
            style={
              destructive
                ? { background: 'var(--apar-red-deep)', borderColor: 'transparent' }
                : undefined
            }
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}


function Field({
  label,
  children,
  hint,
  full,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
  full?: boolean;
}) {
  return (
    <label className="os-field" style={full ? { gridColumn: '1 / -1' } : undefined}>
      <span className="os-field-label">{label}</span>
      {children}
      {hint && <span className="os-field-hint">{hint}</span>}
    </label>
  );
}

const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

type VendorFormValues = {
  name: string;
  cat: string;
  gstin?: string;
  pan?: string;
  email?: string;
  phone?: string;
  address?: string;
  paymentTermsDays?: number;
  notes?: string;
};

function VendorFormModal({
  mode,
  initial,
  onClose,
  onSubmit,
}: {
  mode: 'create' | 'edit';
  initial?: Partial<Vendor>;
  onClose: () => void;
  onSubmit: (input: VendorFormValues) => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [cat, setCat] = useState<string>(initial?.cat ?? VENDOR_CATEGORIES[0] ?? 'Other');
  const [gstin, setGstin] = useState(initial?.gstin ?? '');
  const [pan, setPan] = useState(initial?.pan ?? '');
  const [email, setEmail] = useState(initial?.email ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [address, setAddress] = useState(initial?.address ?? '');
  const [terms, setTerms] = useState(
    initial?.paymentTermsDays != null ? String(initial.paymentTermsDays) : '30',
  );
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [err, setErr] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setErr('Vendor name is required.');
      return;
    }
    const g = gstin.trim().toUpperCase();
    if (g && !GSTIN_RE.test(g)) {
      setErr('GSTIN format looks off — expected 15 chars like 27ABCDE1234F1Z5.');
      return;
    }
    const p = pan.trim().toUpperCase();
    if (p && !PAN_RE.test(p)) {
      setErr('PAN format looks off — expected 10 chars like ABCDE1234F.');
      return;
    }
    const t = Number.parseInt(terms, 10);
    onSubmit({
      name: trimmedName,
      cat,
      gstin: g || undefined,
      pan: p || undefined,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      address: address.trim() || undefined,
      paymentTermsDays: Number.isFinite(t) ? t : undefined,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <Modal title={mode === 'edit' ? 'Edit Vendor' : 'New Vendor'} onClose={onClose} width={560}>
      <form onSubmit={submit} className="os-form">
        <Field label="Vendor name" full>
          <input ref={nameRef} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Bandra Studios" />
        </Field>
        <Field label="Category">
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            {VENDOR_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label="Payment terms (days)">
          <input
            type="number"
            min={0}
            max={180}
            value={terms}
            onChange={(e) => setTerms(e.target.value)}
            placeholder="30"
          />
        </Field>
        <Field label="GSTIN" hint="Captured, never computed. 15 chars.">
          <input
            value={gstin}
            onChange={(e) => setGstin(e.target.value.toUpperCase())}
            placeholder="27ABCDE1234F1Z5"
            className="font-mono"
            maxLength={15}
          />
        </Field>
        <Field label="PAN">
          <input
            value={pan}
            onChange={(e) => setPan(e.target.value.toUpperCase())}
            placeholder="ABCDE1234F"
            className="font-mono"
            maxLength={10}
          />
        </Field>
        <Field label="Email" full>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="billing@vendor.com" />
        </Field>
        <Field label="Phone">
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98xxxxxxxx" />
        </Field>
        <Field label="Address" full>
          <textarea
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Registered office address"
          />
        </Field>
        <Field label="Notes" full>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Anything we should remember — payment quirks, preferred POC, etc."
          />
        </Field>
        {err && <div className="os-form-error">{err}</div>}
        <div className="os-form-actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn primary">
            <Icon name="check" size={13} />
            Save Vendor
          </button>
        </div>
      </form>
    </Modal>
  );
}

const INVOICE_STATUSES: readonly VendorInvoiceStatus[] = ['Draft', 'Pending', 'Approved', 'Paid'];

function todayIndian(): string {
  const d = new Date();
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' });
}

function InvoiceFormModal({
  mode,
  vendor,
  initial,
  onClose,
  onSubmit,
}: {
  mode: 'create' | 'edit';
  vendor: Vendor;
  initial?: Partial<VendorInvoice>;
  onClose: () => void;
  onSubmit: (input: Omit<VendorInvoice, 'id' | 'createdAt'>) => void;
}) {
  const [number, setNumber] = useState(initial?.number ?? '');
  const [date, setDate] = useState(initial?.date ?? todayIndian());
  const [subtotal, setSubtotal] = useState(initial?.subtotal != null ? String(initial.subtotal) : '');
  const [gst, setGst] = useState(initial?.gst != null ? String(initial.gst) : '');
  const [tds, setTds] = useState(initial?.tds != null ? String(initial.tds) : '');
  const [total, setTotal] = useState(initial?.total != null ? String(initial.total) : '');
  const [status, setStatus] = useState<VendorInvoiceStatus>(initial?.status ?? 'Pending');
  const [fileName, setFileName] = useState<string | undefined>(initial?.fileName);
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [err, setErr] = useState<string | null>(null);
  const numberRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    numberRef.current?.focus();
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!number.trim()) return setErr('Invoice number is required.');
    const sub = Number.parseFloat(subtotal);
    const tot = Number.parseFloat(total);
    const g = Number.parseFloat(gst || '0');
    const t = Number.parseFloat(tds || '0');
    if (!Number.isFinite(sub) || sub < 0) return setErr('Subtotal must be a positive number.');
    if (!Number.isFinite(tot) || tot < 0) return setErr('Total must be a positive number.');
    onSubmit({
      vendorId: vendor.id,
      number: number.trim(),
      date: date.trim() || todayIndian(),
      subtotal: sub,
      gst: Number.isFinite(g) ? g : 0,
      tds: Number.isFinite(t) ? t : 0,
      total: tot,
      status,
      fileName,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <Modal
      title={mode === 'edit' ? `Edit Invoice ${initial?.number ?? ''}`.trim() : `New Invoice — ${vendor.name}`}
      onClose={onClose}
      width={560}
    >
      <form onSubmit={submit} className="os-form">
        <Field label="Invoice number">
          <input
            ref={numberRef}
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="INV-2026-118"
            className="font-mono"
          />
        </Field>
        <Field label="Date">
          <input value={date} onChange={(e) => setDate(e.target.value)} placeholder="22 May 26" />
        </Field>
        <Field label="Subtotal (₹)" hint="From the invoice — never computed.">
          <input type="number" step="0.01" min={0} value={subtotal} onChange={(e) => setSubtotal(e.target.value)} placeholder="100000" />
        </Field>
        <Field label="GST captured (₹)">
          <input type="number" step="0.01" min={0} value={gst} onChange={(e) => setGst(e.target.value)} placeholder="18000" />
        </Field>
        <Field label="TDS captured (₹)">
          <input type="number" step="0.01" min={0} value={tds} onChange={(e) => setTds(e.target.value)} placeholder="2000" />
        </Field>
        <Field label="Total (₹)" hint="The number printed on the invoice.">
          <input type="number" step="0.01" min={0} value={total} onChange={(e) => setTotal(e.target.value)} placeholder="116000" />
        </Field>
        <Field label="Status">
          <select value={status} onChange={(e) => setStatus(e.target.value as VendorInvoiceStatus)}>
            {INVOICE_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label={mode === 'edit' ? 'Replace PDF (optional)' : 'Attach PDF (optional)'}>
          <input
            type="file"
            accept="application/pdf,image/*"
            onChange={(e) => setFileName(e.target.files?.[0]?.name ?? fileName)}
          />
          {fileName && <span className="os-field-hint">Attached: {fileName}</span>}
        </Field>
        <Field label="Notes" full>
          <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Internal context for the approver." />
        </Field>
        {err && <div className="os-form-error">{err}</div>}
        <div className="os-form-actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn primary">
            <Icon name="check" size={13} />
            {mode === 'edit' ? 'Save changes' : 'Save Invoice'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

const DOC_KINDS: readonly VendorDocumentKind[] = [
  'Agreement',
  'MSA',
  'NDA',
  'PO',
  'KYC',
  'GST Certificate',
  'Bank Details',
  'Other',
];

function DocumentFormModal({
  mode,
  vendor,
  initial,
  onClose,
  onSubmit,
}: {
  mode: 'create' | 'edit';
  vendor: Vendor;
  initial?: Partial<VendorDocument>;
  onClose: () => void;
  onSubmit: (input: Omit<VendorDocument, 'id' | 'uploadedAt'>) => void;
}) {
  const [kind, setKind] = useState<VendorDocumentKind>(initial?.kind ?? 'Agreement');
  const [title, setTitle] = useState(initial?.title ?? '');
  const [fileName, setFileName] = useState(initial?.fileName ?? '');
  const [expiresOn, setExpiresOn] = useState(initial?.expiresOn ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [err, setErr] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setErr('Document title is required.');
    if (!fileName.trim()) return setErr(mode === 'edit' ? 'File name is required.' : 'Pick a file to upload.');
    onSubmit({
      vendorId: vendor.id,
      kind,
      title: title.trim(),
      fileName: fileName.trim(),
      expiresOn: expiresOn.trim() || undefined,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <Modal
      title={mode === 'edit' ? `Edit Document — ${initial?.title ?? ''}`.trim() : `Upload Document — ${vendor.name}`}
      onClose={onClose}
      width={520}
    >
      <form onSubmit={submit} className="os-form">
        <Field label="Document type">
          <select value={kind} onChange={(e) => setKind(e.target.value as VendorDocumentKind)}>
            {DOC_KINDS.map((k) => <option key={k}>{k}</option>)}
          </select>
        </Field>
        <Field label="Expires on (optional)" hint="For dated agreements.">
          <input value={expiresOn} onChange={(e) => setExpiresOn(e.target.value)} placeholder="31 Mar 27" />
        </Field>
        <Field label="Title" full>
          <input ref={titleRef} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="MSA — FY26" />
        </Field>
        <Field label={mode === 'edit' ? 'File name' : 'File'} full>
          {mode === 'edit' ? (
            <input
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="font-mono"
              placeholder="MSA_FY26_signed.pdf"
            />
          ) : (
            <input
              type="file"
              accept="application/pdf,image/*"
              onChange={(e) => setFileName(e.target.files?.[0]?.name ?? '')}
            />
          )}
          {mode === 'create' && fileName && <span className="os-field-hint">Selected: {fileName}</span>}
        </Field>
        <Field label="Notes" full>
          <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Signed by both parties, scanned copy." />
        </Field>
        {err && <div className="os-form-error">{err}</div>}
        <div className="os-form-actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn primary">
            <Icon name="check" size={13} />
            {mode === 'edit' ? 'Save changes' : 'Upload'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* Projects (Kanban)                                                          */
/* -------------------------------------------------------------------------- */

const PROJECT_COLS: readonly ('Proposed' | 'Active' | 'Review' | 'Completed')[] = [
  'Proposed',
  'Active',
  'Review',
  'Completed',
];

export function ProjectsApp({
  canEdit = true,
  canDelete = true,
}: {
  canEdit?: boolean;
  canDelete?: boolean;
}) {
  const { data, addProject, removeProject, updateProject } = useBusinessData();
  const [search, setSearch] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [newCol, setNewCol] = useState<(typeof PROJECT_COLS)[number]>('Proposed');
  const [editing, setEditing] = useState<(typeof data.projects)[number] | null>(null);
  const [confirmDel, setConfirmDel] = useState<(typeof data.projects)[number] | null>(null);

  const q = search.toLowerCase();
  const visible = data.projects.filter(
    (p) =>
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.client.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q),
  );

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div className="main-header">
        <h2>Projects</h2>
        <span className="sub">
          {data.projects.length} {data.projects.length === 1 ? 'project' : 'projects'} · FY26
        </span>
        <div className="grow" />
        <div className="search-input">
          <Icon name="search" size={13} />
          <input
            placeholder="Search projects…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          className="btn primary"
          type="button"
          disabled={!canEdit}
          onClick={() => {
            setNewCol('Proposed');
            setShowNew(true);
          }}
          title={canEdit ? undefined : 'You need edit permission to create projects.'}
        >
          <Icon name="plus" size={13} />
          New Project
        </button>
      </div>
      <div className="kanban">
        {PROJECT_COLS.map((col) => {
          const items = visible.filter((p) => p.col === col);
          return (
            <div key={col} className="kanban-col">
              <div className="kanban-col-head">
                <span className="name">{col}</span>
                <span className="count">{items.length}</span>
                <div style={{ flex: 1 }} />
                {canEdit && (
                  <button
                    type="button"
                    className="kanban-col-add"
                    aria-label={`Add project to ${col}`}
                    onClick={() => {
                      setNewCol(col);
                      setShowNew(true);
                    }}
                  >
                    <Icon name="plus" size={12} />
                  </button>
                )}
              </div>
              {items.map((p) => (
                <div key={p.code} className="proj-card">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 6,
                    }}
                  >
                    <div className="code">{p.code}</div>
                    {(canEdit || canDelete) && (
                      <div className="proj-card-actions">
                        {canEdit && (
                          <button
                            type="button"
                            className="proj-card-btn"
                            title="Edit project"
                            onClick={() => setEditing(p)}
                          >
                            <Icon name="edit" size={11} />
                          </button>
                        )}
                        {canEdit && col !== 'Completed' && (
                          <button
                            type="button"
                            className="proj-card-btn"
                            title="Move to next stage"
                            onClick={() => {
                              const next =
                                PROJECT_COLS[
                                  Math.min(
                                    PROJECT_COLS.indexOf(p.col) + 1,
                                    PROJECT_COLS.length - 1,
                                  )
                                ];
                              if (next) updateProject(p.code, { col: next });
                            }}
                          >
                            <Icon name="arrowRight" size={11} />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            className="proj-card-btn proj-card-delete"
                            title="Delete project"
                            onClick={() => setConfirmDel(p)}
                          >
                            <Icon name="trash" size={11} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="name">{p.name}</div>
                  <div className="meta">
                    <div
                      className="avatar"
                      style={{ width: 18, height: 18, fontSize: 8, background: '#7A4E2D' }}
                    >
                      {p.lead}
                    </div>
                    <span>{p.client.split(' ').slice(0, 2).join(' ')}</span>
                    <div className="grow" />
                    <span style={{ fontVariantNumeric: 'tabular-nums', color: 'var(--text)' }}>
                      {formatINR(p.fee)}
                    </span>
                  </div>
                </div>
              ))}
              {items.length === 0 && (
                <div
                  style={{
                    fontSize: 11.5,
                    color: 'var(--text-dim)',
                    textAlign: 'center',
                    padding: '8px 4px 4px',
                  }}
                >
                  Nothing here yet
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showNew && (
        <ProjectFormModal
          mode="create"
          defaultCol={newCol}
          onClose={() => setShowNew(false)}
          onSubmit={(input) => {
            addProject(input);
            setShowNew(false);
          }}
        />
      )}
      {editing && (
        <ProjectFormModal
          mode="edit"
          initial={editing}
          defaultCol={editing.col}
          onClose={() => setEditing(null)}
          onSubmit={(input) => {
            updateProject(editing.code, input);
            setEditing(null);
          }}
        />
      )}
      {confirmDel && (
        <ConfirmDialog
          title={`Delete ${confirmDel.code}?`}
          message={`This removes ${confirmDel.name}. The project's history can't be recovered.`}
          destructive
          confirmLabel="Delete project"
          onCancel={() => setConfirmDel(null)}
          onConfirm={() => {
            removeProject(confirmDel.code);
            setConfirmDel(null);
          }}
        />
      )}
    </div>
  );
}

function ProjectFormModal({
  mode,
  initial,
  defaultCol,
  onClose,
  onSubmit,
}: {
  mode: 'create' | 'edit';
  initial?: { code?: string; name?: string; client?: string; lead?: string; col?: (typeof PROJECT_COLS)[number]; fee?: number };
  defaultCol: (typeof PROJECT_COLS)[number];
  onClose: () => void;
  onSubmit: (input: {
    name: string;
    client: string;
    lead: string;
    col: (typeof PROJECT_COLS)[number];
    fee: number;
  }) => void;
}) {
  const { data } = useBusinessData();
  const [name, setName] = useState(initial?.name ?? '');
  const [clientName, setClientName] = useState(initial?.client ?? data.clients[0]?.name ?? '');
  const [lead, setLead] = useState(initial?.lead ?? data.employees[0]?.name ?? '');
  const [col, setCol] = useState<(typeof PROJECT_COLS)[number]>(initial?.col ?? defaultCol);
  const [fee, setFee] = useState(
    initial?.fee != null && initial.fee > 0
      ? new Intl.NumberFormat('en-IN').format(initial.fee)
      : '',
  );
  const [err, setErr] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) return setErr('Project name is required.');
    if (!clientName) return setErr('Pick a client (or add one first via the Clients app).');
    const feeNum = Number(fee.replace(/[,\s₹]/g, ''));
    // For edit mode the lead may already be initials (e.g. "AI") rather than a
    // full name from the employees list, so check before re-initial-ising.
    const initialsRe = /^[A-Z]{1,3}$/;
    const leadCode = lead
      ? initialsRe.test(lead)
        ? lead
        : lead.split(/\s+/).slice(0, 2).map((s) => s[0] ?? '').join('').toUpperCase()
      : 'AI';
    onSubmit({
      name: n,
      client: clientName,
      lead: leadCode,
      col,
      fee: Number.isFinite(feeNum) && feeNum > 0 ? Math.round(feeNum) : 0,
    });
  };

  return (
    <Modal
      title={mode === 'edit' ? `Edit ${initial?.code ?? 'Project'}` : 'New Project'}
      onClose={onClose}
      width={520}
    >
      <form onSubmit={submit} className="os-form">
        <Field label="Project name" full>
          <input
            ref={nameRef}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Diwali Festive Campaign"
          />
        </Field>
        <Field label="Client">
          <select value={clientName} onChange={(e) => setClientName(e.target.value)}>
            {data.clients.length === 0 ? (
              <option value="">— No clients yet —</option>
            ) : (
              data.clients.map((c) => <option key={c.id}>{c.name}</option>)
            )}
          </select>
        </Field>
        <Field label="Stage">
          <select
            value={col}
            onChange={(e) => setCol(e.target.value as (typeof PROJECT_COLS)[number])}
          >
            {PROJECT_COLS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label="Lead">
          <select value={lead} onChange={(e) => setLead(e.target.value)}>
            {data.employees.length === 0 ? (
              <option value="">— No team members yet —</option>
            ) : (
              <>
                {mode === 'edit' && initial?.lead && !data.employees.some((e) => e.name === lead) && (
                  <option value={initial.lead}>{initial.lead} (current)</option>
                )}
                {data.employees.map((emp) => <option key={emp.id}>{emp.name}</option>)}
              </>
            )}
          </select>
        </Field>
        <Field label="Fee (₹)" hint="Captured from the SOW. Apār doesn't compute totals.">
          <input
            type="text"
            inputMode="numeric"
            value={fee}
            onChange={(e) => setFee(e.target.value)}
            placeholder="48,00,000"
          />
        </Field>
        {err && <div className="os-form-error">{err}</div>}
        <div className="os-form-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn primary">
            <Icon name="check" size={13} />
            {mode === 'edit' ? 'Save changes' : 'Create project'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* Employees                                                                  */
/* -------------------------------------------------------------------------- */

const DEPARTMENTS: readonly string[] = [
  'Accounts',
  'Strategy',
  'Creative',
  'Finance',
  'People',
];

export function EmployeesApp({
  canEdit = true,
  canDelete = true,
}: {
  canEdit?: boolean;
  canDelete?: boolean;
}) {
  const { data, addEmployee, updateEmployee, removeEmployee } = useBusinessData();
  const [filterDept, setFilterDept] = useState<string>('all');
  const [showNew, setShowNew] = useState(false);
  const [editing, setEditing] = useState<(typeof data.employees)[number] | null>(null);
  const [confirmDel, setConfirmDel] = useState<(typeof data.employees)[number] | null>(null);

  const visible =
    filterDept === 'all'
      ? data.employees
      : data.employees.filter((e) => e.dept === filterDept);
  const depts = new Set(data.employees.map((e) => e.dept));

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div className="main-header">
        <h2>Team</h2>
        <span className="sub">
          {data.employees.length} people · {depts.size} department{depts.size === 1 ? '' : 's'}
        </span>
        <div className="grow" />
        <select
          value={filterDept}
          onChange={(e) => setFilterDept(e.target.value)}
          className="header-select"
          aria-label="Filter by department"
        >
          <option value="all">All departments</option>
          {[...depts].map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <button
          className="btn primary"
          type="button"
          disabled={!canEdit}
          onClick={() => setShowNew(true)}
          title={canEdit ? undefined : 'You need edit permission to invite teammates.'}
        >
          <Icon name="plus" size={13} />
          Invite
        </button>
      </div>
      <div
        className="card-grid"
        style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}
      >
        {visible.map((e) => (
          <div key={e.id} className="emp-card emp-card-actionable">
            <div
              className="avatar"
              style={{ width: 44, height: 44, fontSize: 14, background: e.tone, borderRadius: 12 }}
            >
              {initials(e.name)}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="name">{e.name}</div>
              <div className="role">{e.role}</div>
              <div className="dept">{e.dept}</div>
            </div>
            {(canEdit || canDelete) && (
              <div className="emp-card-actions">
                {canEdit && (
                  <button
                    type="button"
                    className="emp-card-btn"
                    title="Edit teammate"
                    onClick={() => setEditing(e)}
                  >
                    <Icon name="edit" size={12} />
                  </button>
                )}
                {canDelete && (
                  <button
                    type="button"
                    className="emp-card-btn emp-card-delete"
                    title="Remove from team"
                    onClick={() => setConfirmDel(e)}
                  >
                    <Icon name="trash" size={12} />
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
        {visible.length === 0 && (
          <div
            style={{
              gridColumn: '1 / -1',
              padding: 28,
              textAlign: 'center',
              color: 'var(--text-muted)',
            }}
          >
            {data.employees.length === 0
              ? 'No teammates yet — click "Invite" to add the first.'
              : `No one in ${filterDept}.`}
          </div>
        )}
      </div>

      {showNew && (
        <EmployeeFormModal
          mode="create"
          onClose={() => setShowNew(false)}
          onSubmit={(input) => {
            addEmployee(input);
            setShowNew(false);
          }}
        />
      )}
      {editing && (
        <EmployeeFormModal
          mode="edit"
          initial={editing}
          onClose={() => setEditing(null)}
          onSubmit={(input) => {
            updateEmployee(editing.id, input);
            setEditing(null);
          }}
        />
      )}
      {confirmDel && (
        <ConfirmDialog
          title={`Remove ${confirmDel.name} from the team?`}
          message="They'll disappear from the team directory. Projects and ledger entries that reference them aren't affected."
          destructive
          confirmLabel="Remove"
          onCancel={() => setConfirmDel(null)}
          onConfirm={() => {
            removeEmployee(confirmDel.id);
            setConfirmDel(null);
          }}
        />
      )}
    </div>
  );
}

function EmployeeFormModal({
  mode,
  initial,
  onClose,
  onSubmit,
}: {
  mode: 'create' | 'edit';
  initial?: { name?: string; role?: string; dept?: string };
  onClose: () => void;
  onSubmit: (input: { name: string; role: string; dept: string }) => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [role, setRole] = useState(initial?.role ?? '');
  const [dept, setDept] = useState(initial?.dept ?? DEPARTMENTS[0]!);
  const [err, setErr] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErr('Name is required.');
    if (!role.trim()) return setErr('Role is required.');
    onSubmit({ name: name.trim(), role: role.trim(), dept });
  };

  return (
    <Modal
      title={mode === 'edit' ? `Edit ${initial?.name ?? 'Teammate'}` : 'Invite Teammate'}
      onClose={onClose}
      width={480}
    >
      <form onSubmit={submit} className="os-form">
        <Field label="Full name" full>
          <input
            ref={nameRef}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Riya Sengupta"
          />
        </Field>
        <Field label="Role">
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Senior Visualiser"
          />
        </Field>
        <Field label="Department">
          <select value={dept} onChange={(e) => setDept(e.target.value)}>
            {DEPARTMENTS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </Field>
        {err && <div className="os-form-error">{err}</div>}
        <div className="os-form-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn primary">
            <Icon name="check" size={13} />
            {mode === 'edit' ? 'Save changes' : 'Add to team'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* Inbox                                                                      */
/* -------------------------------------------------------------------------- */

const INBOX_DOC_TYPES: readonly string[] = [
  'Vendor Invoice',
  'Purchase Order',
  'SOW',
  'Vendor Quote',
  'Contract',
  'Creative Brief',
  'Expense Receipt',
];

export function InboxApp({
  canEdit = true,
  canDelete = true,
}: {
  canEdit?: boolean;
  canDelete?: boolean;
}) {
  const { data, addInboxDoc, approveInboxDoc, removeInboxDoc } = useBusinessData();
  const [showNew, setShowNew] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');
  const [confirmReject, setConfirmReject] = useState<(typeof data.inbox)[number] | null>(null);

  const visible =
    filterType === 'all' ? data.inbox : data.inbox.filter((d) => d.type === filterType);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div className="main-header">
        <h2>Inbox</h2>
        <span className="sub">
          {data.inbox.length} pending review
        </span>
        <div className="grow" />
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="header-select"
          aria-label="Filter by document type"
        >
          <option value="all">All types</option>
          {INBOX_DOC_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <button
          className="btn primary"
          type="button"
          disabled={!canEdit}
          onClick={() => setShowNew(true)}
          title={canEdit ? undefined : 'You need edit permission to upload documents.'}
        >
          <Icon name="plus" size={13} />
          Upload
        </button>
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        {visible.map((d) => (
          <div key={d.id} className="inbox-row">
            <div className="pdf-thumb">
              <div className="line" style={{ top: 8 }} />
              <div className="line" style={{ top: 14, right: 16 }} />
              <div className="line" style={{ top: 22 }} />
              <div className="line" style={{ top: 28, right: 12 }} />
              <div className="line" style={{ top: 36 }} />
              <div className="line" style={{ top: 42, right: 18 }} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{d.file}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 2 }}>
                <span className="pill slate" style={{ marginRight: 8 }}>
                  <span className="dot" />
                  {d.type}
                </span>
                Uploaded by {d.by} · {d.ago}
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 11.5,
                color: 'var(--text-muted)',
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background:
                    d.conf === 'green'
                      ? 'var(--green)'
                      : d.conf === 'amber'
                        ? 'var(--amber)'
                        : 'var(--apar-red)',
                }}
              />
              {d.conf === 'green'
                ? 'High confidence'
                : d.conf === 'amber'
                  ? 'Needs review'
                  : 'Low confidence'}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {canDelete && (
                <button
                  className="btn"
                  type="button"
                  onClick={() => setConfirmReject(d)}
                  title="Reject — remove from inbox"
                >
                  Reject
                </button>
              )}
              <button
                className="btn primary"
                type="button"
                disabled={!canEdit}
                onClick={() => approveInboxDoc(d.id)}
                title={canEdit ? 'Approve — posts a ledger entry' : undefined}
              >
                Approve
              </button>
            </div>
          </div>
        ))}
        {visible.length === 0 && (
          <div
            style={{
              padding: 48,
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: 13,
            }}
          >
            {data.inbox.length === 0
              ? 'Inbox is empty. Upload a document to capture extracted fields.'
              : `No ${filterType} documents pending.`}
          </div>
        )}
      </div>

      {showNew && (
        <NewInboxDocModal
          onClose={() => setShowNew(false)}
          onUpload={(input) => {
            addInboxDoc(input);
            setShowNew(false);
          }}
        />
      )}
      {confirmReject && (
        <ConfirmDialog
          title={`Reject ${confirmReject.file}?`}
          message="The document will be removed from the inbox. The original file (in production) remains in cold storage for audit."
          destructive
          confirmLabel="Reject"
          onCancel={() => setConfirmReject(null)}
          onConfirm={() => {
            removeInboxDoc(confirmReject.id);
            setConfirmReject(null);
          }}
        />
      )}
    </div>
  );
}

function NewInboxDocModal({
  onClose,
  onUpload,
}: {
  onClose: () => void;
  onUpload: (input: {
    file: string;
    type: string;
    conf: 'green' | 'amber' | 'red';
    by: string;
  }) => void;
}) {
  const { data } = useBusinessData();
  const [file, setFile] = useState('');
  const [type, setType] = useState(INBOX_DOC_TYPES[0]!);
  const [by, setBy] = useState(data.employees[0]?.name ?? 'Apār Admin');
  const [conf, setConf] = useState<'green' | 'amber' | 'red'>('amber');
  const [err, setErr] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!file.trim()) {
      setErr('Document filename is required.');
      return;
    }
    onUpload({
      file: file.trim().endsWith('.pdf') ? file.trim() : `${file.trim()}.pdf`,
      type,
      conf,
      by,
    });
  };

  return (
    <Modal title="Upload to Inbox" onClose={onClose} width={480}>
      <form onSubmit={submit} className="os-form">
        <Field
          label="Document name"
          hint="Demo only — no real file upload. Production uses Supabase Storage."
          full
        >
          <input
            ref={nameRef}
            value={file}
            onChange={(e) => setFile(e.target.value)}
            placeholder="Cinemavault_Quote_2618.pdf"
            className="font-mono"
          />
        </Field>
        <Field label="Type">
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {INBOX_DOC_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field label="Confidence (mock)">
          <select
            value={conf}
            onChange={(e) => setConf(e.target.value as 'green' | 'amber' | 'red')}
          >
            <option value="green">High</option>
            <option value="amber">Needs review</option>
            <option value="red">Low</option>
          </select>
        </Field>
        <Field label="Uploaded by" full>
          <select value={by} onChange={(e) => setBy(e.target.value)}>
            {data.employees.map((e) => (
              <option key={e.id}>{e.name}</option>
            ))}
            {data.employees.length === 0 && <option>Apār Admin</option>}
          </select>
        </Field>
        {err && <div className="os-form-error">{err}</div>}
        <div className="os-form-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn primary">
            Upload
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* Ledger                                                                     */
/* -------------------------------------------------------------------------- */

export function LedgerApp() {
  const { data } = useBusinessData();
  const [search, setSearch] = useState('');
  const [dir, setDir] = useState<'all' | 'in' | 'out'>('all');

  const q = search.toLowerCase();
  const visible = data.ledger.filter((t) => {
    if (dir !== 'all' && t.dir !== dir) return false;
    if (!q) return true;
    return (
      t.party.toLowerCase().includes(q) ||
      t.type.toLowerCase().includes(q) ||
      t.status.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div className="main-header">
        <h2>General Ledger</h2>
        <span className="sub">
          {data.ledger.length} transactions · FY26
        </span>
        <div className="grow" />
        <div className="search-input">
          <Icon name="search" size={13} />
          <input
            placeholder="Search party, type, status…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          value={dir}
          onChange={(e) => setDir(e.target.value as 'all' | 'in' | 'out')}
          className="header-select"
          aria-label="Filter by direction"
        >
          <option value="all">All</option>
          <option value="in">Money in</option>
          <option value="out">Money out</option>
        </select>
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Party</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((t, i) => (
              <tr key={i}>
                <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{t.date}</td>
                <td>
                  <span
                    className="pill"
                    style={{
                      background:
                        t.dir === 'in'
                          ? 'color-mix(in oklab, var(--green) 14%, transparent)'
                          : 'color-mix(in oklab, var(--apar-red) 14%, transparent)',
                      color: t.dir === 'in' ? 'var(--green)' : 'var(--apar-red)',
                    }}
                  >
                    <Icon name={t.dir === 'in' ? 'arrowDown' : 'arrowUp'} size={10} stroke={2.2} />
                    {t.type}
                  </span>
                </td>
                <td style={{ fontWeight: 500 }}>{t.party}</td>
                <td>
                  <Status value={t.status} />
                </td>
                <td
                  style={{
                    textAlign: 'right',
                    fontVariantNumeric: 'tabular-nums',
                    fontWeight: 600,
                    color: t.dir === 'in' ? 'var(--green)' : 'var(--text)',
                  }}
                >
                  {t.dir === 'in' ? '+' : '−'} {formatINR(t.amount)}
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}
                >
                  {data.ledger.length === 0
                    ? 'No transactions yet — they appear after invoices are approved.'
                    : 'No matching transactions.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Reports + Report detail                                                    */
/* -------------------------------------------------------------------------- */

export function ReportsApp({
  openReportDetail,
}: {
  openReportDetail: (r: Report) => void;
}) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div className="main-header">
        <h2>Reports</h2>
        <span className="sub">May 2026 · finance & ops</span>
        <div className="grow" />
        <button className="btn" type="button">
          <Icon name="filter" size={13} />
          FY26
        </button>
        <button className="btn" type="button">
          <Icon name="filetext" size={13} />
          Export
        </button>
      </div>
      <div className="card-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        {REPORTS.map((r) => (
          <div key={r.id} className="report-tile" onClick={() => openReportDetail(r)}>
            <div className="label">{r.label}</div>
            <div className="value">{r.value}</div>
            <div className="trend">{r.trend}</div>
            <Sparkline data={r.spark} color={r.color} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Client-detail tab modals (Add Contact, Upload Doc, Record Tx)              */
/* -------------------------------------------------------------------------- */

function AddContactModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (input: { name: string; role: string }) => void;
}) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErr('Contact name is required.');
    if (!role.trim()) return setErr('Role is required.');
    onAdd({ name: name.trim(), role: role.trim() });
  };

  return (
    <Modal title="Add Contact" onClose={onClose} width={480}>
      <form onSubmit={submit} className="os-form">
        <Field label="Full name" full>
          <input
            ref={nameRef}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Anjali Sharma"
          />
        </Field>
        <Field label="Role" full>
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Head of Marketing"
          />
        </Field>
        {err && <div className="os-form-error">{err}</div>}
        <div className="os-form-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn primary">
            Add contact
          </button>
        </div>
      </form>
    </Modal>
  );
}

function UploadClientDocModal({
  onClose,
  onUpload,
}: {
  onClose: () => void;
  onUpload: (filename: string) => void;
}) {
  const [name, setName] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) return setErr('Filename is required.');
    onUpload(n.toLowerCase().endsWith('.pdf') ? n : `${n}.pdf`);
  };

  return (
    <Modal title="Upload Document" onClose={onClose} width={480}>
      <form onSubmit={submit} className="os-form">
        <Field
          label="Document name"
          hint="Demo only — no real file upload. Production uses Supabase Storage."
          full
        >
          <input
            ref={nameRef}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="MSA_v3_signed.pdf"
            className="font-mono"
          />
        </Field>
        {err && <div className="os-form-error">{err}</div>}
        <div className="os-form-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn primary">
            Upload
          </button>
        </div>
      </form>
    </Modal>
  );
}

const LEDGER_TYPES_IN: readonly string[] = ['Receipt', 'Invoice'];
const LEDGER_TYPES_OUT: readonly string[] = ['Payment', 'Bill'];
const LEDGER_STATUSES: readonly string[] = ['Draft', 'Pending', 'Sent', 'Approved', 'Cleared'];

function RecordTxModal({
  partyDefault,
  onClose,
  onRecord,
}: {
  partyDefault?: string;
  onClose: () => void;
  onRecord: (input: {
    date: string;
    type: string;
    party: string;
    amount: number;
    status: string;
    dir: 'in' | 'out';
  }) => void;
}) {
  const [dir, setDir] = useState<'in' | 'out'>('in');
  const [type, setType] = useState<string>('Receipt');
  const [party, setParty] = useState(partyDefault ?? '');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState<string>('Cleared');
  const [err, setErr] = useState<string | null>(null);
  const amountRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    amountRef.current?.focus();
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!party.trim()) return setErr('Party is required.');
    const amt = Number(amount.replace(/[,\s₹]/g, ''));
    if (!Number.isFinite(amt) || amt <= 0) return setErr('Enter a positive amount.');
    onRecord({
      date: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: '2-digit',
      }),
      type,
      party: party.trim(),
      amount: Math.round(amt),
      status,
      dir,
    });
  };

  const typeOptions = dir === 'in' ? LEDGER_TYPES_IN : LEDGER_TYPES_OUT;

  return (
    <Modal title="Record Transaction" onClose={onClose} width={520}>
      <form onSubmit={submit} className="os-form">
        <Field label="Direction">
          <select
            value={dir}
            onChange={(e) => {
              const next = e.target.value as 'in' | 'out';
              setDir(next);
              setType(next === 'in' ? 'Receipt' : 'Payment');
            }}
          >
            <option value="in">Money in</option>
            <option value="out">Money out</option>
          </select>
        </Field>
        <Field label="Type">
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {typeOptions.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field label="Party" full>
          <input
            value={party}
            onChange={(e) => setParty(e.target.value)}
            placeholder="Client or vendor name"
          />
        </Field>
        <Field
          label="Amount (₹)"
          hint="Captured from the source document. Apār never computes totals."
        >
          <input
            ref={amountRef}
            type="text"
            inputMode="numeric"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="1,85,000"
          />
        </Field>
        <Field label="Status">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {LEDGER_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        {err && <div className="os-form-error">{err}</div>}
        <div className="os-form-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn primary">
            Record
          </button>
        </div>
      </form>
    </Modal>
  );
}

const MONTHS = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'];

export function ReportDetail({ report }: { report: Report }) {
  const data = report.spark.map((v, i) => ({ month: MONTHS[i] ?? `m${i}`, value: v }));
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 20, gap: 16 }}>
      <div>
        <div className="font-display" style={{ fontSize: 26 }}>
          {report.label}
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          {report.value} · {report.trend}
        </div>
      </div>
      <div
        style={{
          background: 'var(--content-2)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: 16,
          height: 280,
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`g-${report.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={report.color} stopOpacity={0.4} />
                <stop offset="100%" stopColor={report.color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={11} />
            <YAxis stroke="var(--text-muted)" fontSize={11} />
            <Tooltip
              contentStyle={{
                background: 'var(--content)',
                border: '1px solid var(--border)',
                borderRadius: 8,
                fontSize: 12,
                color: 'var(--text)',
              }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={report.color}
              strokeWidth={2}
              fill={`url(#g-${report.id})`}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>Month</th>
            <th>Value</th>
            <th>Δ vs prev</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d, i) => {
            const prev = i > 0 ? data[i - 1]!.value : null;
            const delta = prev != null ? d.value - prev : null;
            return (
              <tr key={i}>
                <td>{d.month} 2025-26</td>
                <td style={{ fontVariantNumeric: 'tabular-nums' }}>{d.value}</td>
                <td style={{ color: delta != null && delta > 0 ? 'var(--green)' : 'var(--text-muted)' }}>
                  {delta == null ? '—' : (delta > 0 ? '+' : '') + delta}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Settings                                                                   */
/* -------------------------------------------------------------------------- */

type SettingsSection = {
  name: 'General' | 'Appearance' | 'Account' | 'Team' | 'Notifications' | 'Security';
  icon: IconName;
};

export function SettingsApp({
  settings,
  onSettingsChange,
}: {
  settings: UserSettings;
  onSettingsChange: (patch: Partial<UserSettings>) => void;
}) {
  const [section, setSection] = useState<SettingsSection['name']>('Appearance');
  const sections: readonly SettingsSection[] = [
    { name: 'General', icon: 'settings' },
    { name: 'Appearance', icon: 'palette' },
    { name: 'Account', icon: 'user' },
    { name: 'Team', icon: 'users' },
    { name: 'Notifications', icon: 'bell' },
    { name: 'Security', icon: 'shield' },
  ];
  return (
    <>
      <div className="sidebar">
        <h4>Preferences</h4>
        {sections.map((s) => (
          <div
            key={s.name}
            className={`side-item ${section === s.name ? 'active' : ''}`}
            onClick={() => setSection(s.name)}
          >
            <Icon name={s.icon} size={14} /> {s.name}
          </div>
        ))}
      </div>
      <div className="main">
        <div className="main-header">
          <h2>{section}</h2>
        </div>
        {section === 'Appearance' ? (
          <div>
            <div className="settings-row">
              <div>
                <div className="label">Dark Mode</div>
                <div className="desc">
                  Switch the OS to a darker palette for evening sessions. Saved to your profile.
                </div>
              </div>
              <div
                className={`toggle ${settings.theme === 'dark' ? 'on' : ''}`}
                onClick={() =>
                  onSettingsChange({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
                }
                role="switch"
                aria-checked={settings.theme === 'dark'}
              />
            </div>
            <div className="settings-row">
              <div>
                <div className="label">Accent</div>
                <div className="desc">Used for selected items, focus states and the wordmark.</div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {['#E63A1F', '#7A4E2D', '#5B6677', '#2E8F5A'].map((c) => (
                  <div
                    key={c}
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      background: c,
                      border: c === '#E63A1F' ? '2px solid var(--text)' : '2px solid transparent',
                      cursor: 'default',
                    }}
                  />
                ))}
              </div>
            </div>
            <div className="settings-row">
              <div>
                <div className="label">Desktop Wallpaper</div>
                <div className="desc">Apār Charcoal Gradient · Default</div>
              </div>
              <button className="btn" type="button">
                Change…
              </button>
            </div>
            <div className="settings-row">
              <div>
                <div className="label">Dock Icon Size</div>
                <div className="desc">
                  How big each icon in the dock should be.{' '}
                  <span className="font-mono">{settings.dockItemSize}px</span>
                </div>
              </div>
              <input
                type="range"
                value={settings.dockItemSize}
                min={DOCK_SIZE_MIN}
                max={DOCK_SIZE_MAX}
                onChange={(e) => onSettingsChange({ dockItemSize: Number(e.target.value) })}
                aria-label="Dock icon size"
              />
            </div>
            <div className="settings-row">
              <div>
                <div className="label">Dock Spacing</div>
                <div className="desc">
                  Gap between dock icons.{' '}
                  <span className="font-mono">{settings.dockGap}px</span>
                </div>
              </div>
              <input
                type="range"
                value={settings.dockGap}
                min={DOCK_GAP_MIN}
                max={DOCK_GAP_MAX}
                onChange={(e) => onSettingsChange({ dockGap: Number(e.target.value) })}
                aria-label="Dock spacing"
              />
            </div>
            <div className="settings-row">
              <div>
                <div className="label">Reduce Motion</div>
                <div className="desc">Soften window opening/closing transitions.</div>
              </div>
              <div className="toggle" />
            </div>
          </div>
        ) : (
          <div style={{ padding: 24, color: 'var(--text-muted)', fontSize: 13 }}>
            <div
              style={{
                background: 'var(--content-2)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                padding: 32,
                textAlign: 'center',
              }}
            >
              <div className="font-display" style={{ fontSize: 24, color: 'var(--text)' }}>
                {section}
              </div>
              <div style={{ marginTop: 6 }}>
                This pane is part of the desktop mockup. Real settings appear here.
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
