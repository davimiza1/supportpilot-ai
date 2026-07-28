"use client";

import {
  Archive, BarChart3, BookOpen, Bot, Check, ChevronDown, CircleHelp, Inbox,
  LayoutDashboard, MessageSquare, MoreHorizontal, PanelRight, Paperclip, Plus,
  Search, Send, Settings, Sparkles, Tag, Users, WandSparkles, X, Zap,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

type Status = "open" | "resolved" | "archived";
type View = "inbox" | "dashboard" | "customers" | "knowledge" | "settings";
type ChatItem = { from: "customer" | "agent" | "ai"; text: string; time: string };
type Ticket = {
  id: number; name: string; initials: string; email: string; company: string;
  subject: string; preview: string; time: string; priority: string;
  sentiment: string; color: string; status: Status; mine: boolean;
};

const seedTickets: Ticket[] = [
  { id: 1, name: "Maya Chen", initials: "MC", email: "maya@acmestudios.co", company: "Acme Studios", subject: "Unable to update billing details", preview: "I keep getting an error when I try to...", time: "2m", priority: "Urgent", sentiment: "Frustrated", color: "#f4a89f", status: "open", mine: true },
  { id: 2, name: "Noah Williams", initials: "NW", email: "noah@northstar.io", company: "Northstar", subject: "Question about team permissions", preview: "Can workspace members invite new...", time: "18m", priority: "Normal", sentiment: "Neutral", color: "#9ecdf5", status: "open", mine: true },
  { id: 3, name: "Sophia Garcia", initials: "SG", email: "sophia@sunbeam.co", company: "Sunbeam", subject: "Export completed successfully", preview: "Just wanted to confirm everything is...", time: "42m", priority: "Low", sentiment: "Positive", color: "#f2cf81", status: "resolved", mine: false },
  { id: 4, name: "Ethan Brooks", initials: "EB", email: "ethan@orbitlabs.dev", company: "Orbit Labs", subject: "Missing invoices from June", preview: "The invoice page only shows May and...", time: "1h", priority: "High", sentiment: "Concerned", color: "#b9a7ed", status: "open", mine: true },
];

const initialChat: ChatItem[] = [
  { from: "customer", text: "Hi, I’m trying to update the card on our account, but the billing page keeps showing an error after I click save.", time: "10:24 AM" },
  { from: "agent", text: "Hi Maya! I’m sorry you’re running into that. I can help. Is the error appearing before or after the verification step?", time: "10:26 AM" },
  { from: "customer", text: "After verification. It says “Something went wrong” and returns me to the same page. We need to renew today.", time: "10:28 AM" },
];

const nav = [
  { id: "dashboard" as View, label: "Dashboard", icon: LayoutDashboard },
  { id: "inbox" as View, label: "Inbox", icon: Inbox },
  { id: "customers" as View, label: "Customers", icon: Users },
  { id: "knowledge" as View, label: "Knowledge base", icon: MessageSquare },
];

export default function Home() {
  const [view, setView] = useState<View>("inbox");
  const [tickets, setTickets] = useState(seedTickets);
  const [activeTicket, setActiveTicket] = useState(1);
  const [filter, setFilter] = useState<"open" | "mine" | "resolved">("open");
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<ChatItem[]>(initialChat);
  const [reply, setReply] = useState("");
  const [generating, setGenerating] = useState(false);
  const [showProfile, setShowProfile] = useState(true);
  const [agent, setAgent] = useState("HD");
  const [saveState, setSaveState] = useState<"ready" | "saving" | "saved" | "error">("ready");
  const [toast, setToast] = useState("");
  const [modal, setModal] = useState<"new" | "help" | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [contextOpen, setContextOpen] = useState(false);
  const [replyMode, setReplyMode] = useState<"Reply" | "Internal note">("Reply");
  const [attachment, setAttachment] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const active = tickets.find((ticket) => ticket.id === activeTicket) ?? tickets[0];

  useEffect(() => {
    fetch("/api/session").then((r) => r.json()).then(({ user }) => {
      if (!user) return;
      const initials = user.displayName.split(/\s+/).map((p: string) => p[0]).join("").slice(0, 2).toUpperCase();
      setAgent(initials || "HD");
    }).catch(() => undefined);
    fetch("/api/ticket-state").then((r) => r.json()).then(({ states }) => {
      if (!states) return;
      setTickets((current) => current.map((ticket) => {
        const saved = states.find((state: { ticketId: number }) => state.ticketId === ticket.id);
        return saved ? { ...ticket, status: saved.status as Status, priority: saved.priority } : ticket;
      }));
    }).catch(() => undefined);
  }, []);

  useEffect(() => {
    setMessages(initialChat);
    setSaveState("ready");
    fetch(`/api/replies?ticketId=${activeTicket}`).then((r) => {
      if (!r.ok) throw new Error();
      return r.json();
    }).then(({ replies }) => {
      const restored = replies.map((item: { body: string; createdAt: string }) => ({
        from: "agent" as const, text: item.body,
        time: new Date(item.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
      }));
      setMessages([...initialChat, ...restored]);
      if (restored.length) setSaveState("saved");
    }).catch(() => setSaveState("error"));
  }, [activeTicket]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const visibleTickets = useMemo(() => tickets.filter((ticket) => {
    const matchesTab = filter === "mine" ? ticket.mine && ticket.status === "open" : ticket.status === filter;
    const haystack = `${ticket.name} ${ticket.subject} ${ticket.company}`.toLowerCase();
    return matchesTab && haystack.includes(query.toLowerCase());
  }), [tickets, filter, query]);

  async function sendReply(event: FormEvent) {
    event.preventDefault();
    if (!reply.trim()) return;
    const body = replyMode === "Internal note" ? `[Internal note] ${reply.trim()}` : reply.trim();
    setMessages((current) => [...current, { from: "agent", text: body, time: "Now" }]);
    setReply(""); setAttachment(""); setSaveState("saving");
    try {
      const response = await fetch("/api/replies", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId: activeTicket, body }),
      });
      if (!response.ok) throw new Error();
      setSaveState("saved"); setToast(replyMode === "Reply" ? "Reply sent and saved" : "Internal note added");
    } catch { setSaveState("error"); setToast("Reply added in demo mode"); }
  }

  function generateReply() {
    setGenerating(true);
    window.setTimeout(() => {
      setReply(`Thanks for confirming, ${active.name.split(" ")[0]}. I’ve reviewed your request and can help resolve this. I’ll keep you updated while I handle the next step for your ${active.subject.toLowerCase()}.`);
      setGenerating(false); setToast("AI draft ready to review");
    }, 700);
  }

  function saveTicketState(ticketId: number, status: Status, priority: string) {
    fetch("/api/ticket-state", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticketId, status, priority }),
    }).catch(() => undefined);
  }

  function updateStatus(status: Status) {
    setTickets((current) => current.map((ticket) => ticket.id === active.id ? { ...ticket, status } : ticket));
    saveTicketState(active.id, status, active.priority);
    setToast(status === "resolved" ? "Conversation resolved" : "Conversation archived");
    setFilter(status === "resolved" ? "resolved" : "open");
  }

  function createTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "New customer");
    const ticket: Ticket = {
      id: Date.now(), name, initials: name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase(),
      email: String(data.get("email")), company: String(data.get("company") || "Independent"),
      subject: String(data.get("subject")), preview: "New conversation created", time: "Now",
      priority: "Normal", sentiment: "Neutral", color: "#a9d9c2", status: "open", mine: true,
    };
    setTickets((current) => [ticket, ...current]); setActiveTicket(ticket.id); setFilter("open");
    setModal(null); setView("inbox"); setToast("New conversation created");
  }

  const openCount = tickets.filter((ticket) => ticket.status === "open").length;
  const resolvedCount = tickets.filter((ticket) => ticket.status === "resolved").length;

  return (
    <main className="app">
      <aside className="rail">
        <button className="logo" aria-label="SupportPilot home" onClick={() => setView("dashboard")}><Sparkles size={18} /></button>
        <nav aria-label="Primary">{nav.map(({ id, label, icon: Icon }) => (
          <button key={id} className={view === id ? "active" : ""} aria-label={label} title={label} onClick={() => setView(id)}>
            <Icon size={19} />{id === "inbox" && <i>{openCount}</i>}
          </button>
        ))}</nav>
        <div className="rail-bottom">
          <button aria-label="Help" title="Help" onClick={() => setModal("help")}><CircleHelp size={18} /></button>
          <button className={view === "settings" ? "active" : ""} aria-label="Settings" title="Settings" onClick={() => setView("settings")}><Settings size={18} /></button>
          <button className="avatar avatar-me" title="Signed-in agent" onClick={() => setView("settings")}>{agent}</button>
        </div>
      </aside>

      {view === "inbox" ? <>
        <aside className="ticket-panel">
          <header><div><h1>Inbox</h1><span>{openCount} open conversations</span></div><button aria-label="New conversation" title="New conversation" onClick={() => setModal("new")}><Plus size={17} /></button></header>
          <div className="inbox-tabs">
            <button className={filter === "open" ? "active" : ""} onClick={() => setFilter("open")}>Open <b>{openCount}</b></button>
            <button className={filter === "mine" ? "active" : ""} onClick={() => setFilter("mine")}>Mine <b>{tickets.filter((t) => t.mine && t.status === "open").length}</b></button>
            <button className={filter === "resolved" ? "active" : ""} onClick={() => setFilter("resolved")}>Resolved <b>{resolvedCount}</b></button>
          </div>
          <div className="ticket-search"><Search size={15} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search conversations..." aria-label="Search conversations" /></div>
          <div className="ticket-list">{visibleTickets.length ? visibleTickets.map((ticket) => (
            <button key={ticket.id} onClick={() => setActiveTicket(ticket.id)} className={`ticket ${activeTicket === ticket.id ? "active" : ""}`}>
              <span className="avatar" style={{ background: ticket.color }}>{ticket.initials}</span>
              <span className="ticket-copy"><span className="ticket-name"><strong>{ticket.name}</strong><small>{ticket.time}</small></span><strong className="subject">{ticket.subject}</strong><span className="preview">{ticket.preview}</span><span className={`priority ${ticket.priority.toLowerCase()}`}>{ticket.priority}</span></span>
            </button>
          )) : <div className="empty-list">No conversations found.</div>}</div>
        </aside>

        <section className="conversation">
          <header className="conversation-header">
            <div><span className="avatar" style={{ background: active.color }}>{active.initials}</span><span><strong>{active.name}</strong><small><i /> Online · {active.company}</small></span></div>
            <div className="conversation-actions">
              <button title="Archive" onClick={() => updateStatus("archived")}><Archive size={16} /></button>
              <button onClick={() => updateStatus(active.status === "resolved" ? "open" : "resolved")}><Check size={16} /> {active.status === "resolved" ? "Reopen" : "Resolve"}</button>
              <button aria-label="Customer details" title="Customer details" onClick={() => setShowProfile(!showProfile)}><PanelRight size={17} /></button>
              <span className="menu-wrap"><button aria-label="More" title="More actions" onClick={() => setMoreOpen(!moreOpen)}><MoreHorizontal size={17} /></button>{moreOpen && <span className="action-menu"><button onClick={() => { navigator.clipboard?.writeText(active.email); setToast("Email copied"); setMoreOpen(false); }}>Copy email</button><button onClick={() => { setTickets((all) => all.map((t) => t.id === active.id ? { ...t, priority: "Urgent" } : t)); saveTicketState(active.id, active.status, "Urgent"); setToast("Priority set to urgent"); setMoreOpen(false); }}>Mark urgent</button></span>}</span>
            </div>
          </header>

          <div className="chat">
            <div className="day-label"><span>Today</span></div>
            {messages.map((message, index) => <div className={`message ${message.from}`} key={`${message.time}-${index}`}><span className="avatar">{message.from === "customer" ? active.initials : message.from === "ai" ? <Bot size={15} /> : agent}</span><div><span className="message-author"><strong>{message.from === "customer" ? active.name : message.from === "ai" ? "SupportPilot AI" : "You"}</strong><small>{message.time}</small></span><p>{message.text}</p></div></div>)}
            <div className="ai-insight"><WandSparkles size={17} /><div><strong>AI insight</strong><p>{contextOpen ? `This ${active.priority.toLowerCase()} priority conversation has ${messages.length} messages. The customer sentiment is ${active.sentiment.toLowerCase()}. Acknowledge the issue, provide a clear next step, and set expectations.` : "AI has summarized the best next action for this conversation."}</p></div><button onClick={() => setContextOpen(!contextOpen)}>{contextOpen ? "Hide context" : "View context"}</button></div>
          </div>

          <form className="composer" onSubmit={sendReply}>
            <div className="composer-top"><button type="button" onClick={() => setReplyMode(replyMode === "Reply" ? "Internal note" : "Reply")}>{replyMode} <ChevronDown size={14} /></button><span>{replyMode === "Reply" ? `to ${active.email}` : "visible to teammates only"}</span><span className={`save-state ${saveState}`}>{saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved" : saveState === "error" ? "Demo mode" : ""}</span></div>
            <textarea value={reply} onChange={(event) => setReply(event.target.value)} placeholder={replyMode === "Reply" ? "Write a reply..." : "Write an internal note..."} aria-label={replyMode} />
            {attachment && <div className="attachment"><Paperclip size={12} /> {attachment}<button type="button" onClick={() => setAttachment("")}><X size={12} /></button></div>}
            <div className="composer-bottom"><div>
              <input ref={fileRef} type="file" hidden onChange={(e) => setAttachment(e.target.files?.[0]?.name || "")} />
              <button type="button" aria-label="Add attachment" title="Add attachment" onClick={() => fileRef.current?.click()}><Plus size={17} /></button>
              <span className="menu-wrap"><button type="button" onClick={() => setSavedOpen(!savedOpen)}><Zap size={16} /> Saved reply</button>{savedOpen && <span className="action-menu saved-menu"><button type="button" onClick={() => { setReply("Thanks for reaching out. I’m looking into this now and will update you shortly."); setSavedOpen(false); }}>Quick acknowledgement</button><button type="button" onClick={() => { setReply("Thanks for your patience. The issue is now resolved. Please refresh and try again."); setSavedOpen(false); }}>Issue resolved</button></span>}</span>
            </div><div><button className="ai-button" type="button" onClick={generateReply} disabled={generating}><WandSparkles size={16} /> {generating ? "Drafting..." : "Draft with AI"}</button><button className="send-button" type="submit" disabled={!reply.trim()}><Send size={15} /> Send</button></div></div>
          </form>
        </section>

        <aside className={`profile ${showProfile ? "" : "hidden"}`}>
          <header><strong>Customer details</strong><button aria-label="Close details" onClick={() => setShowProfile(false)}><X size={17} /></button></header>
          <div className="profile-hero"><span className="avatar large" style={{ background: active.color }}>{active.initials}</span><h2>{active.name}</h2><p>{active.email}</p><span className="customer-tag">Pro customer</span></div>
          <section><h3>Conversation</h3><dl><div><dt>Priority</dt><dd className="red-dot">{active.priority}</dd></div><div><dt>Sentiment</dt><dd>{active.sentiment}</dd></div><div><dt>Assignee</dt><dd><span className="mini-avatar">{agent}</span> You</dd></div><div><dt>Tags</dt><dd><button className="tag" onClick={() => setToast("Billing tag selected")}><Tag size={11} /> Billing</button></dd></div></dl></section>
          <section><h3>Customer</h3><dl><div><dt>Company</dt><dd>{active.company}</dd></div><div><dt>Plan</dt><dd>Pro · $49/mo</dd></div><div><dt>Member since</dt><dd>Jan 12, 2025</dd></div><div><dt>Conversations</dt><dd>8 total</dd></div></dl></section>
          <section className="ai-summary"><span><Bot size={16} /> AI customer summary</span><p>{active.name} is a Pro customer at {active.company}. Their current sentiment is {active.sentiment.toLowerCase()} and they prefer concise, practical support.</p></section>
        </aside>
      </> : <WorkspaceView view={view} tickets={tickets} onOpenInbox={() => setView("inbox")} onNew={() => setModal("new")} />}

      {modal && <div className="modal-backdrop" onMouseDown={() => setModal(null)}><section className="modal" onMouseDown={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setModal(null)}><X size={18} /></button>{modal === "new" ? <><h2>New conversation</h2><p>Create a customer support ticket.</p><form onSubmit={createTicket}><input name="name" required placeholder="Customer name" /><input name="email" type="email" required placeholder="Email address" /><input name="company" placeholder="Company" /><input name="subject" required placeholder="What can we help with?" /><button className="primary" type="submit">Create conversation</button></form></> : <><h2>SupportPilot help</h2><p>Search and filter tickets, send saved or AI-assisted replies, attach a file, resolve or archive conversations, and explore each workspace from the left navigation.</p><button className="primary" onClick={() => setModal(null)}>Got it</button></>}</section></div>}
      {toast && <div className="toast" role="status"><Check size={14} /> {toast}</div>}
    </main>
  );
}

function WorkspaceView({ view, tickets, onOpenInbox, onNew }: { view: View; tickets: Ticket[]; onOpenInbox: () => void; onNew: () => void }) {
  const content = {
    dashboard: { title: "Support dashboard", subtitle: "A live snapshot of your support operation.", icon: BarChart3 },
    customers: { title: "Customers", subtitle: "People and companies your team supports.", icon: Users },
    knowledge: { title: "Knowledge base", subtitle: "Reusable answers for faster, consistent support.", icon: BookOpen },
    settings: { title: "Workspace settings", subtitle: "Manage your profile and support preferences.", icon: Settings },
    inbox: { title: "Inbox", subtitle: "", icon: Inbox },
  }[view];
  const Icon = content.icon;
  return <section className="workspace"><header><span><Icon size={22} /><span><h1>{content.title}</h1><p>{content.subtitle}</p></span></span><button className="primary" onClick={view === "customers" ? onNew : onOpenInbox}>{view === "customers" ? "Add customer" : "Open inbox"}</button></header>
    {view === "dashboard" && <div className="metric-grid"><article><span>Open conversations</span><strong>{tickets.filter((t) => t.status === "open").length}</strong><small>Ready for your team</small></article><article><span>Resolved today</span><strong>{tickets.filter((t) => t.status === "resolved").length}</strong><small>25% resolution rate</small></article><article><span>Avg. first response</span><strong>4m</strong><small>2m faster this week</small></article><article className="wide"><h3>Conversation volume</h3><div className="bars">{[38, 62, 47, 78, 55, 88, 68].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}</div></article></div>}
    {view === "customers" && <div className="data-card">{tickets.map((ticket) => <button key={ticket.id} onClick={onOpenInbox}><span className="avatar" style={{ background: ticket.color }}>{ticket.initials}</span><span><strong>{ticket.name}</strong><small>{ticket.email}</small></span><span>{ticket.company}</span><b>{ticket.priority}</b></button>)}</div>}
    {view === "knowledge" && <div className="article-grid">{["Reset a failed billing session", "Manage workspace permissions", "Export account data", "Find and download invoices"].map((title, i) => <article key={title}><span><BookOpen size={16} /> Article 0{i + 1}</span><h3>{title}</h3><p>Step-by-step guidance your support team can insert into replies.</p><button onClick={() => navigator.clipboard?.writeText(title)}>Copy article link</button></article>)}</div>}
    {view === "settings" && <div className="settings-card"><h3>Agent preferences</h3><label>Display name<input defaultValue="Hassan" /></label><label>Default inbox<select defaultValue="mine"><option value="mine">My conversations</option><option value="all">All open conversations</option></select></label><label className="toggle-row"><span><strong>AI reply suggestions</strong><small>Show context-aware drafts in the composer.</small></span><input type="checkbox" defaultChecked /></label><button className="primary" onClick={() => alert("Preferences saved")}>Save preferences</button></div>}
  </section>;
}
