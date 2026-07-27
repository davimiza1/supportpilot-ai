"use client";

import {
  Archive,
  Bot,
  Check,
  ChevronDown,
  CircleHelp,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  MoreHorizontal,
  PanelRight,
  Plus,
  Search,
  Send,
  Settings,
  Sparkles,
  Tag,
  Users,
  WandSparkles,
  X,
  Zap,
} from "lucide-react";
import { FormEvent, useEffect, useState } from "react";

const tickets = [
  { id: 1, name: "Maya Chen", initials: "MC", subject: "Unable to update billing details", preview: "I keep getting an error when I try to...", time: "2m", priority: "Urgent", sentiment: "Frustrated", color: "#f4a89f" },
  { id: 2, name: "Noah Williams", initials: "NW", subject: "Question about team permissions", preview: "Can workspace members invite new...", time: "18m", priority: "Normal", sentiment: "Neutral", color: "#9ecdf5" },
  { id: 3, name: "Sophia Garcia", initials: "SG", subject: "Export completed successfully", preview: "Just wanted to confirm everything is...", time: "42m", priority: "Low", sentiment: "Positive", color: "#f2cf81" },
  { id: 4, name: "Ethan Brooks", initials: "EB", subject: "Missing invoices from June", preview: "The invoice page only shows May and...", time: "1h", priority: "High", sentiment: "Concerned", color: "#b9a7ed" },
];

type ChatItem = { from: "customer" | "agent" | "ai"; text: string; time: string };

const initialChat: ChatItem[] = [
  { from: "customer", text: "Hi, I’m trying to update the card on our account, but the billing page keeps showing an error after I click save.", time: "10:24 AM" },
  { from: "agent", text: "Hi Maya! I’m sorry you’re running into that. I can help. Is the error appearing before or after the verification step?", time: "10:26 AM" },
  { from: "customer", text: "After verification. It says “Something went wrong” and returns me to the same page. We need to renew today.", time: "10:28 AM" },
];

export default function Home() {
  const [activeTicket, setActiveTicket] = useState(1);
  const [messages, setMessages] = useState<ChatItem[]>(initialChat);
  const [reply, setReply] = useState("");
  const [generating, setGenerating] = useState(false);
  const [showProfile, setShowProfile] = useState(true);
  const [agent, setAgent] = useState("HD");
  const [saveState, setSaveState] = useState<"ready" | "saving" | "saved" | "error">("ready");

  useEffect(() => {
    fetch("/api/session")
      .then((response) => response.json())
      .then(({ user }) => {
        if (!user) return;
        const initials = user.displayName.split(/\s+/).map((part: string) => part[0]).join("").slice(0, 2).toUpperCase();
        setAgent(initials || "HD");
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    setMessages(initialChat);
    setSaveState("ready");
    fetch(`/api/replies?ticketId=${activeTicket}`)
      .then((response) => {
        if (!response.ok) throw new Error("Replies unavailable");
        return response.json();
      })
      .then(({ replies: savedReplies }) => {
        const restored = savedReplies.map((item: { body: string; createdAt: string }) => ({
          from: "agent" as const,
          text: item.body,
          time: new Date(item.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
        }));
        setMessages([...initialChat, ...restored]);
        if (restored.length) setSaveState("saved");
      })
      .catch(() => setSaveState("error"));
  }, [activeTicket]);

  async function sendReply(event: FormEvent) {
    event.preventDefault();
    if (!reply.trim()) return;
    const body = reply.trim();
    setMessages((current) => [...current, { from: "agent", text: body, time: "Now" }]);
    setReply("");
    setSaveState("saving");
    try {
      const response = await fetch("/api/replies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId: activeTicket, body }),
      });
      if (!response.ok) throw new Error("Save failed");
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }

  function generateReply() {
    setGenerating(true);
    window.setTimeout(() => {
      setReply("Thanks for confirming, Maya. I’ve identified a temporary verification issue on the billing page. I can securely reset the payment session for you—your current subscription will remain active while we resolve this.");
      setGenerating(false);
    }, 900);
  }

  return (
    <main className="app">
      <aside className="rail">
        <div className="logo"><Sparkles size={18} /></div>
        <nav aria-label="Primary">
          <button aria-label="Dashboard"><LayoutDashboard size={19} /></button>
          <button className="active" aria-label="Inbox"><Inbox size={19} /><i>4</i></button>
          <button aria-label="Customers"><Users size={19} /></button>
          <button aria-label="Knowledge base"><MessageSquare size={19} /></button>
        </nav>
        <div className="rail-bottom">
          <button aria-label="Help"><CircleHelp size={18} /></button>
          <button aria-label="Settings"><Settings size={18} /></button>
          <span className="avatar avatar-me" title="Signed-in agent">{agent}</span>
        </div>
      </aside>

      <aside className="ticket-panel">
        <header>
          <div><h1>Inbox</h1><span>12 open conversations</span></div>
          <button aria-label="New conversation"><Plus size={17} /></button>
        </header>
        <div className="inbox-tabs"><button className="active">Open <b>12</b></button><button>Mine <b>4</b></button><button>Resolved</button></div>
        <div className="ticket-search"><Search size={15} /><input placeholder="Search conversations..." aria-label="Search conversations" /></div>
        <div className="ticket-list">
          {tickets.map((ticket) => (
            <button key={ticket.id} onClick={() => setActiveTicket(ticket.id)} className={`ticket ${activeTicket === ticket.id ? "active" : ""}`}>
              <span className="avatar" style={{ background: ticket.color }}>{ticket.initials}</span>
              <span className="ticket-copy">
                <span className="ticket-name"><strong>{ticket.name}</strong><small>{ticket.time}</small></span>
                <strong className="subject">{ticket.subject}</strong>
                <span className="preview">{ticket.preview}</span>
                <span className={`priority ${ticket.priority.toLowerCase()}`}>{ticket.priority}</span>
              </span>
            </button>
          ))}
        </div>
      </aside>

      <section className="conversation">
        <header className="conversation-header">
          <div><span className="avatar" style={{ background: "#f4a89f" }}>MC</span><span><strong>Maya Chen</strong><small><i /> Online · Acme Studios</small></span></div>
          <div className="conversation-actions">
            <button><Archive size={16} /></button>
            <button><Check size={16} /> Resolve</button>
            <button aria-label="Customer details" onClick={() => setShowProfile(!showProfile)}><PanelRight size={17} /></button>
            <button aria-label="More"><MoreHorizontal size={17} /></button>
          </div>
        </header>

        <div className="chat">
          <div className="day-label"><span>Today</span></div>
          {messages.map((message, index) => (
            <div className={`message ${message.from}`} key={`${message.time}-${index}`}>
              <span className="avatar">{message.from === "customer" ? "MC" : message.from === "ai" ? <Bot size={15} /> : "HD"}</span>
              <div><span className="message-author"><strong>{message.from === "customer" ? "Maya Chen" : message.from === "ai" ? "SupportPilot AI" : "You"}</strong><small>{message.time}</small></span><p>{message.text}</p></div>
            </div>
          ))}
          <div className="ai-insight">
            <WandSparkles size={17} />
            <div><strong>AI insight</strong><p>Customer renewal is due today. Prioritize reassurance and offer a temporary billing-session reset.</p></div>
            <button>View context</button>
          </div>
        </div>

        <form className="composer" onSubmit={sendReply}>
          <div className="composer-top"><button type="button">Reply <ChevronDown size={14} /></button><span>to maya@acmestudios.co</span><span className={`save-state ${saveState}`}>{saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved" : saveState === "error" ? "Demo mode" : ""}</span></div>
          <textarea value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Write a reply..." aria-label="Reply" />
          <div className="composer-bottom">
            <div><button type="button" aria-label="Add attachment"><Plus size={17} /></button><button type="button"><Zap size={16} /> Saved reply</button></div>
            <div><button className="ai-button" type="button" onClick={generateReply} disabled={generating}><WandSparkles size={16} /> {generating ? "Drafting..." : "Draft with AI"}</button><button className="send-button" type="submit" disabled={!reply.trim()}><Send size={15} /> Send</button></div>
          </div>
        </form>
      </section>

      <aside className={`profile ${showProfile ? "" : "hidden"}`}>
        <header><strong>Customer details</strong><button aria-label="Close details" onClick={() => setShowProfile(false)}><X size={17} /></button></header>
        <div className="profile-hero"><span className="avatar large">MC</span><h2>Maya Chen</h2><p>maya@acmestudios.co</p><span className="customer-tag">Pro customer</span></div>
        <section><h3>Conversation</h3><dl><div><dt>Priority</dt><dd className="red-dot">Urgent</dd></div><div><dt>Sentiment</dt><dd>Frustrated</dd></div><div><dt>Assignee</dt><dd><span className="mini-avatar">HD</span> Hassan</dd></div><div><dt>Tags</dt><dd><span className="tag"><Tag size={11} /> Billing</span></dd></div></dl></section>
        <section><h3>Customer</h3><dl><div><dt>Company</dt><dd>Acme Studios</dd></div><div><dt>Plan</dt><dd>Pro · $49/mo</dd></div><div><dt>Member since</dt><dd>Jan 12, 2025</dd></div><div><dt>Conversations</dt><dd>8 total</dd></div></dl></section>
        <section className="ai-summary"><span><Bot size={16} /> AI customer summary</span><p>Maya manages billing for a 14-person design team. Prefers concise instructions and has a positive support history.</p></section>
      </aside>
    </main>
  );
}
