import { Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import ChatSidebar from '../components/ChatSidebar';
import Layout from '../components/Layout';
import MessageBubble from '../components/MessageBubble';
import { useAuth } from '../context/AuthContext';
import { directMessageApi, hospitalApi } from '../services/api';

export default function Chat() {
  const { hospital } = useAuth();
  const [hospitals, setHospitals] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loadingMessages, setLoadingMessages] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    async function loadHospitals() {
      const response = await hospitalApi.list();
      const rows = response.data.hospitals || [];
      setHospitals(rows);
      setSelected((current) => current || rows[0] || null);
    }
    loadHospitals();
  }, []);

  useEffect(() => {
    if (!selected) return undefined;
    let mounted = true;

    const loadMessages = async (showLoading = false) => {
      if (showLoading) setLoadingMessages(true);
      try {
        const response = await directMessageApi.list(selected.id);
        if (mounted) setMessages(response.data.messages || []);
      } finally {
        if (mounted) setLoadingMessages(false);
      }
    };

    loadMessages(true);
    const interval = window.setInterval(() => loadMessages(false).catch(() => {}), 3000);
    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, [selected]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length, selected]);

  const sendMessage = async (event) => {
    event.preventDefault();
    if (!selected || !text.trim()) return;
    const body = text.trim();
    setText('');
    try {
      const response = await directMessageApi.send({ receiver_id: selected.id, message: body });
      setMessages((current) => [...current, response.data.message]);
    } catch (error) {
      setText(body);
      toast.error(error.message);
    }
  };

  return (
    <Layout title="Messages" subtitle="Coordinate directly with partner hospitals">
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-panel dark:border-slate-700 dark:bg-slate-900">
        <div className="grid min-h-[34rem] lg:grid-cols-[320px_1fr]">
          <ChatSidebar hospitals={hospitals} selectedId={selected?.id} onSelect={setSelected} />
          <div className="flex min-h-[34rem] flex-col bg-slate-50 dark:bg-slate-950">
            {selected ? (
              <>
                <header className="border-b border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="font-semibold text-ink dark:text-white">{selected.name}</p>
                  <p className="text-sm text-slate-500">{selected.location}</p>
                </header>
                <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-5">
                  {loadingMessages ? (
                    [1, 2, 3].map((item) => <div key={item} className="h-14 animate-pulse rounded-lg bg-white dark:bg-slate-800" />)
                  ) : messages.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-sm text-slate-500">No messages yet.</div>
                  ) : (
                    messages.map((message) => (
                      <MessageBubble key={message.id} message={message} mine={Number(message.sender_id) === Number(hospital?.id)} />
                    ))
                  )}
                </div>
                <form className="flex gap-2 border-t border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900" onSubmit={sendMessage}>
                  <input
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    placeholder="Type a message"
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none transition focus:border-med focus:ring-2 focus:ring-med/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                  <button type="submit" className="grid h-11 w-11 place-items-center rounded-lg bg-med text-white transition hover:bg-teal-800" aria-label="Send message">
                    <Send size={18} />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">No hospitals available to message.</div>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}
