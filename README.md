# Real-Time Patient Registration & Staff Monitoring System

A full-stack web application built with Next.js 15, TailwindCSS, and Supabase Realtime, designed for seamless patient registration and instant staff monitoring with session state resilience.

## 🚀 Live Demo & Repository
- **Deployed Application (Live URL):** [เดี๋ยวพอพี่เอาเว็บขึ้น Vercel ผ่านแล้ว ค่อยก๊อปลิงก์มาวางตรงนี้ครับ]
- **Code Repository:** https://github.com/ArtSoHandsome/Agnos-front-end-candidate-assignment

---

## 🛠️ Project Structure
```text
├── app/
│   ├── components/
│   │   └── Navbar.tsx         # Responsive glassmorphism navigation with dynamic active states
│   ├── Patient_Form/
│   │   ├── LanguageToggle.tsx # Custom multi-language switcher component
│   │   ├── page.tsx           # Patient form layout with debounce and idle timeout hooks
│   │   ├── patient.ts         # Server-safe Zod validation schema
│   │   └── translations.ts    # Centralized UI localization dictionary
│   ├── Staff_View/
│   │   └── page.tsx           # Live staff dashboard with Postgres replication streams
│   ├── globals.css
│   └── layout.tsx
├── supabase.ts                # Supabase client singleton setup
├── next.config.mjs            # Next.js configurations for external media assets
└── package.json

Design Decisions (UI/UX)
Fluid Architectural Transitions: Inside the LanguageToggle, localization shifts run asynchronously through managed state hooks to prevent visual micro-stutters and sudden DOM element layout shifts.

Form Interactivity and State Locking: Upon valid form submissions, inputs instantly transition to a clean disabled layout variant. The submit call-to-action morphs into an absolute checkmark status block, preventing subsequent form mutations or duplicate database inputs.

Highly Responsive Layout Topologies: Adaptive flex structures and grid breakpoint matrices (grid-cols-1 md:grid-cols-3) guarantee full device parity, rendering fluidly across native mobile viewports up to high-definition management console setups.

 Component Architecture
Navbar Component (Global Shell): Implements usePathname client hooks to compute and trigger reactive glowing background shapes on active sub-routes, complete with optimized external remote image loading configuration for animated brand assets.

Patient Intake Engine: Managed entirely via react-hook-form coupled with a runtime zodResolver. This delegates field-level parsing into decoupled data stores, ensuring high-frequency keypress events do not trigger cascading re-renders across parent components.

Staff Replication Grid: Built on an atomic array lifecycle state. Incoming network patches inject mutated objects directly into index rows without necessitating structural roundtrips or complete dashboard layout invalidations.

 Real-Time Synchronization Flow & Architecture
Dynamic Ingest Initialization: Upon mounting the registration screen, a single optimized database row is securely injected with an initial state configuration set to "filling". This establishes the session state identifier.

Debounced Live Serialization: Keystrokes are throttled inside a custom asynchronous execution handler using a 500ms debounce timer. This groups local mutation cycles into distinct jsonb payloads, cutting out high-velocity network spam while maintaining up-to-date data visibility for staff members.

Presence Fail-Safes via State Lifecycles: To sidestep common browser execution blocks during navigation departures or tab teardowns, the system tracks the session timeline through an active useEffect unmount pipeline. If a user becomes idle for a 5-minute window without keypress interaction, the local state engine securely marks the tracking status down to "inactive" instantly across database listeners.

Reactive Postgres Replication Ingest: The Staff Dashboard subscribes to a reactive realtime stream hook (postgres_changes). The channel listens directly to Postgres database event mutations, processing incoming updates instantly via WebSockets to keep dashboard data fresh.