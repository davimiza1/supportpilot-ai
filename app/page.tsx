import {
  ArrowRight, Bot, CheckCircle2, Gauge, Inbox, MessageSquareText,
  ShieldCheck, Sparkles, WandSparkles,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const features = [
  { icon: WandSparkles, title: "AI-assisted replies", copy: "Generate context-aware drafts that agents can review, edit, and send in seconds." },
  { icon: Inbox, title: "Focused team inbox", copy: "Search, filter, prioritize, resolve, and archive conversations from one calm workspace." },
  { icon: MessageSquareText, title: "Complete customer context", copy: "See sentiment, customer history, account details, and recommended next actions together." },
];

export default function LandingPage() {
  return (
    <main className="landing">
      <nav className="landing-nav">
        <Link className="brand" href="/"><span><Sparkles size={17} /></span>SupportPilot AI</Link>
        <div>
          <a href="#features">Features</a><a href="#case-study">Case study</a>
          <a href="https://github.com/davimiza1/supportpilot-ai" target="_blank" rel="noreferrer">GitHub</a>
          <Link className="nav-cta" href="/workspace">Open workspace <ArrowRight size={14} /></Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><Bot size={14} /> AI-powered customer support</span>
          <h1>Smarter support.<br /><em>Faster resolutions.</em></h1>
          <p>SupportPilot gives modern support teams one intelligent workspace to understand customers, draft thoughtful replies, and resolve every conversation with confidence.</p>
          <div className="hero-actions">
            <Link className="hero-primary" href="/workspace">Explore the workspace <ArrowRight size={16} /></Link>
            <a className="hero-secondary" href="https://github.com/davimiza1/supportpilot-ai" target="_blank" rel="noreferrer">View source code</a>
          </div>
          <div className="trust-row"><span><CheckCircle2 size={14} /> Free demo</span><span><ShieldCheck size={14} /> Secure sign-in</span><span><Gauge size={14} /> Responsive UI</span></div>
        </div>
        <div className="hero-product"><div className="product-glow" /><Image src="/og.png" alt="SupportPilot AI customer support dashboard" width={1200} height={630} priority /></div>
      </section>

      <section className="proof">
        <div><strong>4m</strong><span>average first response</span></div><div><strong>25%</strong><span>faster ticket resolution</span></div>
        <div><strong>100%</strong><span>responsive experience</span></div><div><strong>$0</strong><span>required API cost</span></div>
      </section>

      <section className="feature-section" id="features">
        <div className="section-heading"><span>Built for focus</span><h2>Everything an agent needs.<br />Nothing they don’t.</h2><p>A polished frontend case study combining product design, application state, persistence, authentication, and responsive interaction.</p></div>
        <div className="feature-grid">{features.map(({ icon: Icon, title, copy }, index) => <article key={title}><span className="feature-number">0{index + 1}</span><div className="feature-icon"><Icon size={20} /></div><h3>{title}</h3><p>{copy}</p></article>)}</div>
      </section>

      <section className="case-study" id="case-study">
        <div><span className="eyebrow">Portfolio case study</span><h2>Designed like a real SaaS product.</h2><p>SupportPilot demonstrates end-to-end frontend thinking—from information architecture and reusable interface patterns to secure user-specific data and production deployment.</p><ul><li>Next.js and TypeScript</li><li>Cloud database persistence</li><li>Authenticated user state</li><li>Accessible responsive controls</li></ul></div>
        <div className="case-card"><Sparkles size={24} /><h3>Ready to explore?</h3><p>Open the interactive workspace and try the dashboard, inbox filters, customer records, saved replies, AI drafting, and ticket actions.</p><Link href="/workspace">Launch SupportPilot <ArrowRight size={16} /></Link></div>
      </section>

      <footer><Link className="brand" href="/"><span><Sparkles size={17} /></span>SupportPilot AI</Link><p>Designed and developed as a modern frontend portfolio project.</p><a href="https://github.com/davimiza1/supportpilot-ai" target="_blank" rel="noreferrer">GitHub repository ↗</a></footer>
    </main>
  );
}
