# SupportPilot AI

An AI-assisted customer support workspace designed to help teams understand customer context, draft thoughtful replies, and resolve conversations faster.

[Live demo](https://supportpilot-ai.do-minicalberter8273.chatgpt.site) · [Source code](https://github.com/davimiza1/supportpilot-ai)

![SupportPilot AI product preview](public/og.png)

## Why I built it

Support tools are a strong frontend challenge: they combine dense information, fast navigation, persistent state, and many small interactions without overwhelming the agent. SupportPilot explores how a calm, focused interface can make that workflow feel clear.

## Highlights

- Recruiter-facing product landing page and interactive support workspace
- Dashboard with support metrics and conversation-volume visualization
- Searchable ticket inbox with Open, Mine, and Resolved filters
- Create, prioritize, resolve, reopen, and archive conversation flows
- AI-assisted draft replies and contextual response guidance
- Saved replies, internal notes, and attachment selection
- Customer profiles, sentiment, plan, and conversation context
- User-specific replies and ticket-state persistence
- Secure signed-in identity and responsive mobile layout

## Technology

- Next.js, React, and TypeScript
- Vinext and Cloudflare Workers-compatible deployment
- Cloudflare D1 with Drizzle ORM
- Lucide React icons
- CSS Grid, Flexbox, and responsive breakpoints
- GitHub for source control

## Product structure

- `/` — product landing page and portfolio case study
- `/workspace` — interactive customer-support application
- `/api/replies` — authenticated reply persistence
- `/api/ticket-state` — authenticated ticket status and priority persistence
- `/api/session` — signed-in agent identity

## Run locally

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```

## Cost

The deployed portfolio version does not require a paid AI API. AI drafting is simulated for demonstration, and hosting/database usage stays within the free project setup.

## Roadmap

- Persist newly created customer records and conversations
- Add team assignment and activity history
- Add knowledge-base authoring
- Connect an optional real AI provider
- Add end-to-end interaction tests
