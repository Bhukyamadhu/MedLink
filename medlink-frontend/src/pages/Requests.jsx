import { Check, MessageCircle, Play, Plus, RotateCcw, Search, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import HospitalCard from '../components/HospitalCard';
import Layout from '../components/Layout';
import RequestModal from '../components/RequestModal';
import StatusBadge from '../components/StatusBadge';
import Table from '../components/Table';
import { chatApi, hospitalApi, requestApi } from '../services/api';
import { resourceLabels, resourceTypes } from '../utils/resources';
import { useAuth } from '../context/AuthContext';

export default function Requests() {
  const { hospital } = useAuth();
  const [requests, setRequests] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [autoMatch, setAutoMatch] = useState(true);
  const [selectedHospitalIds, setSelectedHospitalIds] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [form, setForm] = useState({ resource_type: 'icu_beds', quantity: 1 });
  const [chatRequest, setChatRequest] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatText, setChatText] = useState('');

  const loadRequests = async () => {
    const response = await requestApi.list();
    setRequests(response.data.requests || []);
  };

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const [requestResponse, hospitalResponse] = await Promise.all([
          requestApi.list(),
          hospitalApi.list(),
        ]);
        if (!mounted) return;
        setRequests(requestResponse.data.requests || []);
        setHospitals((hospitalResponse.data.hospitals || []).map((item, index) => ({
          ...item,
          distance_km: 3 + ((index * 4) % 17),
        })));
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search.trim().toLowerCase()), 250);
    return () => window.clearTimeout(timeout);
  }, [search]);

  const filteredHospitals = useMemo(() => {
    return hospitals
      .filter((item) => Number(item[form.resource_type] || 0) >= Number(form.quantity || 0))
      .filter((item) => {
        if (!debouncedSearch) return true;
        return `${item.name} ${item.location}`.toLowerCase().includes(debouncedSearch);
      });
  }, [hospitals, form.resource_type, form.quantity, debouncedSearch]);

  const selectedHospitals = useMemo(
    () => hospitals.filter((item) => selectedHospitalIds.includes(Number(item.id))),
    [hospitals, selectedHospitalIds],
  );

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: name === 'quantity' ? Math.max(1, Number(value)) : value,
    }));
  };

  const toggleHospital = (hospitalId) => {
    setAutoMatch(false);
    setSelectedHospitalIds((current) => (
      current.includes(Number(hospitalId))
        ? current.filter((id) => id !== Number(hospitalId))
        : [...current, Number(hospitalId)]
    ));
  };

  const openConfirmation = (event) => {
    event.preventDefault();
    if (!autoMatch && selectedHospitalIds.length === 0) {
      toast.error('Select at least one hospital or use Auto Match.');
      return;
    }
    setConfirmOpen(true);
  };

  const createRequest = async () => {
    setCreating(true);
    try {
      const payload = {
        resource_type: form.resource_type,
        quantity: Number(form.quantity),
      };
      if (!autoMatch) {
        payload.to_hospital_ids = selectedHospitalIds;
      }
      const response = await requestApi.create(payload);
      const sentCount = response.data.sent_count || response.data.requests?.length || 1;
      toast.success(`Request sent to ${sentCount} hospital${sentCount === 1 ? '' : 's'}.`);
      setConfirmOpen(false);
      setSelectedHospitalIds([]);
      setAutoMatch(true);
      await loadRequests();
    } finally {
      setCreating(false);
    }
  };

  const respond = async (requestId, status) => {
    setActionId(requestId);
    try {
      await requestApi.respond({ request_id: requestId, status });
      toast.success(`Request ${status}.`);
      await loadRequests();
    } finally {
      setActionId(null);
    }
  };

  const updateLifecycle = async (requestId, status) => {
    setActionId(requestId);
    try {
      await requestApi.updateStatus({ request_id: requestId, status });
      toast.success(status === 'in_use' ? 'Resource marked in use.' : 'Resource marked returned.');
      await loadRequests();
    } finally {
      setActionId(null);
    }
  };

  const openChat = async (request) => {
    setChatRequest(request);
    const response = await chatApi.list(request.id);
    setMessages(response.data.messages || []);
  };

  useEffect(() => {
    if (!chatRequest) return undefined;
    const interval = window.setInterval(async () => {
      const response = await chatApi.list(chatRequest.id);
      setMessages(response.data.messages || []);
    }, 3000);
    return () => window.clearInterval(interval);
  }, [chatRequest]);

  const sendMessage = async (event) => {
    event.preventDefault();
    if (!chatText.trim() || !chatRequest) return;
    const response = await chatApi.send({
      request_id: chatRequest.id,
      message: chatText.trim(),
    });
    setMessages((current) => [...current, response.data.message]);
    setChatText('');
  };

  const columns = [
    { key: 'id', label: 'Request ID', render: (row) => `#${row.id}` },
    { key: 'resource_type', label: 'Resource type', render: (row) => resourceLabels[row.resource_type] },
    { key: 'quantity', label: 'Quantity' },
    {
      key: 'hospital',
      label: 'Hospital',
      render: (row) => (row.direction === 'incoming' ? row.from_hospital_name : row.to_hospital_name),
    },
    { key: 'direction', label: 'Direction', render: (row) => <span className="capitalize">{row.direction}</span> },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => {
        const canRespond = row.direction === 'incoming' && row.status === 'pending';
        const canStartUse = row.direction === 'outgoing' && row.status === 'accepted';
        const canReturn = row.direction === 'outgoing' && row.status === 'in_use';
        const canChat = ['accepted', 'in_use'].includes(row.status);

        return (
          <div className="flex gap-2">
            {canRespond && (
              <>
                <button
                  type="button"
                  onClick={() => respond(row.id, 'accepted')}
                  disabled={actionId === row.id}
                  className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-100 text-emerald-700 transition hover:bg-emerald-200 disabled:opacity-60"
                  title="Accept request"
                >
                  <Check size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => respond(row.id, 'rejected')}
                  disabled={actionId === row.id}
                  className="grid h-9 w-9 place-items-center rounded-lg bg-rose-100 text-rose-700 transition hover:bg-rose-200 disabled:opacity-60"
                  title="Reject request"
                >
                  <X size={17} />
                </button>
              </>
            )}
            {canChat && (
              <button
                type="button"
                onClick={() => openChat(row)}
                className="grid h-9 w-9 place-items-center rounded-lg bg-sky-100 text-sky-700 transition hover:bg-sky-200"
                title="Open chat"
              >
                <MessageCircle size={17} />
              </button>
            )}
            {canStartUse && (
              <button
                type="button"
                onClick={() => updateLifecycle(row.id, 'in_use')}
                disabled={actionId === row.id}
                className="grid h-9 w-9 place-items-center rounded-lg bg-blue-100 text-blue-700 transition hover:bg-blue-200 disabled:opacity-60"
                title="Start use"
              >
                <Play size={17} />
              </button>
            )}
            {canReturn && (
              <button
                type="button"
                onClick={() => updateLifecycle(row.id, 'completed')}
                disabled={actionId === row.id}
                className="grid h-9 w-9 place-items-center rounded-lg bg-green-100 text-green-700 transition hover:bg-green-200 disabled:opacity-60"
                title="Mark as returned"
              >
                <RotateCcw size={17} />
              </button>
            )}
            {!canRespond && !canChat && !canStartUse && !canReturn && <span className="text-slate-400">-</span>}
          </div>
        );
      },
    },
  ];

  return (
    <Layout title="Requests" subtitle="Target specific hospitals, auto-match urgent needs, and coordinate accepted requests">
      <div className="space-y-6">
        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-panel">
          <form className="grid gap-5" onSubmit={openConfirmation}>
            <div className="grid gap-4 md:grid-cols-[1fr_180px_auto] md:items-end">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Resource type</span>
                <select
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none transition focus:border-med focus:ring-2 focus:ring-med/15"
                  name="resource_type"
                  value={form.resource_type}
                  onChange={updateForm}
                >
                  {resourceTypes.map((type) => (
                    <option key={type} value={type}>{resourceLabels[type]}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Quantity</span>
                <input
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none transition focus:border-med focus:ring-2 focus:ring-med/15"
                  name="quantity"
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={updateForm}
                />
              </label>
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-med px-4 py-2.5 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Plus size={18} />
                Send Request
              </button>
            </div>
            <div className="flex flex-col gap-3 rounded-lg bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => {
                  setAutoMatch(true);
                  setSelectedHospitalIds([]);
                }}
                className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                  autoMatch ? 'bg-med text-white shadow-sm' : 'bg-white text-slate-600 hover:text-med'
                }`}
              >
                <Sparkles size={17} />
                Auto Match
              </button>
              <label className="relative block w-full sm:max-w-sm">
                <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-med focus:ring-2 focus:ring-med/15"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search hospital or location"
                />
              </label>
            </div>
          </form>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-ink">Available hospitals</h2>
              <p className="text-sm text-slate-500">Cards only show hospitals with enough selected resources.</p>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-med shadow-sm">
              {autoMatch ? 'Auto Match on' : `${selectedHospitalIds.length} selected`}
            </span>
          </div>
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((item) => <div key={item} className="h-44 animate-pulse rounded-lg bg-white shadow-sm" />)}
            </div>
          ) : filteredHospitals.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              No hospitals currently match the selected resource and quantity.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredHospitals.map((item) => (
                <HospitalCard
                  key={item.id}
                  hospital={item}
                  resourceType={form.resource_type}
                  selected={selectedHospitalIds.includes(Number(item.id))}
                  onToggle={toggleHospital}
                />
              ))}
            </div>
          )}
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          {loading ? (
            <div className="rounded-lg bg-white p-8 text-slate-500 shadow-panel">Loading requests...</div>
          ) : (
            <Table columns={columns} rows={requests} emptyMessage="No incoming or outgoing requests yet." />
          )}
          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel">
            <h2 className="font-semibold text-ink">Accepted request chat</h2>
            {!chatRequest ? (
              <p className="mt-8 text-sm text-slate-500">Open chat from an accepted request to coordinate handoff details.</p>
            ) : (
              <div className="mt-4 flex h-[28rem] flex-col">
                <div className="rounded-lg bg-slate-50 p-3 text-sm">
                  <p className="font-semibold text-ink">Request #{chatRequest.id}</p>
                  <p className="text-slate-500">{resourceLabels[chatRequest.resource_type]} with {chatRequest.direction === 'incoming' ? chatRequest.from_hospital_name : chatRequest.to_hospital_name}</p>
                </div>
                <div className="mt-3 flex-1 space-y-3 overflow-y-auto pr-1">
                  {messages.length === 0 ? (
                    <p className="text-sm text-slate-500">No messages yet.</p>
                  ) : (
                    messages.map((message) => {
                      const mine = Number(message.sender_hospital_id) === Number(hospital?.id);
                      return (
                        <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${mine ? 'bg-med text-white' : 'bg-slate-100 text-slate-700'}`}>
                            <p className="text-xs font-semibold opacity-80">{message.sender_name}</p>
                            <p>{message.message}</p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
                <form className="mt-3 flex gap-2" onSubmit={sendMessage}>
                  <input
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-med focus:ring-2 focus:ring-med/15"
                    value={chatText}
                    onChange={(event) => setChatText(event.target.value)}
                    placeholder="Type a message"
                  />
                  <button type="submit" className="rounded-lg bg-med px-3 py-2 text-sm font-semibold text-white transition hover:bg-teal-800">
                    Send
                  </button>
                </form>
              </div>
            )}
          </section>
        </div>
      </div>
      <RequestModal
        open={confirmOpen}
        hospitals={selectedHospitals}
        form={form}
        autoMatch={autoMatch}
        sending={creating}
        onClose={() => setConfirmOpen(false)}
        onConfirm={createRequest}
      />
    </Layout>
  );
}
