<div align="center">

<br/>

<img src="https://capsule-render.vercel.app/api?type=waving&color=F59E0B&height=200&section=header&text=Abel%20Getachew&fontSize=52&fontColor=ffffff&fontAlignY=38&desc=AI%20Engineer%20%26%20Backend%20Systems%20Builder&descAlignY=58&descSize=20" width="100%"/>

<br/>

[![Live Portfolio](https://img.shields.io/badge/🚀%20Live%20Portfolio-Visit%20Now-F59E0B?style=for-the-badge&logoColor=white)](https://portfolio-abella.vercel.app)
&nbsp;
[![GitHub](https://img.shields.io/badge/GitHub-Hareg--dev-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Hareg-dev)
&nbsp;
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Abel%20Getachew-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/abel-getachew-bel)
&nbsp;
[![Email](https://img.shields.io/badge/Email-getachewab890@gmail.com-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:getachewab890@gmail.com)

<br/>

> **Seeking AI Engineering Internship** · Bahir Dar University, Software Engineering · Bahir Dar, Ethiopia

<br/>

</div>

---

## ✦ What This Is

This is not a template — it's a hand-engineered, fully interactive **3D portfolio** that puts my actual engineering work on display. The centrepiece is a real-time WebGL scene rendered entirely with Three.js: a navigable server rack environment where each 3D node represents a live project, an LLM pipeline, or a backend service I built. Click any rack, orbit the camera, filter data flows — it behaves like a product, because it was built like one.

Three years of independent learning. Three real products shipped. One portfolio that shows the work instead of describing it.

---

## 🎮 Interactive 3D Scene

<div align="center">

| Control | Action |
|:---:|:---|
| 🖱️ **Drag** | Orbit the 3D server room |
| 🖱️ **Scroll** | Zoom in and out |
| 👆 **Click a node** | Inspect that node's pipeline role, stack, and case study |
| ⌨️ **H key** | Toggle the control dock |

</div>

**Camera Presets** jump to four curated viewpoints:

- `Overview` — full rack room, all 6 nodes visible
- `Orchestrator` — close-up of the LangChain Agent Core hub
- `Pipelines` — side angle showing all fiber conduit arches
- `Memory` — focused on the Vector Memory & Retrieval node

**Flow Filters** let you isolate traffic by bus type:

- 🟡 **Amber — Agent Bus** — LangChain orchestration and tool-calling flows
- 🔵 **Cyan — Inference Bus** — ML scoring, retrieval, and API inference flows

---

## 🏗️ Architecture of the 3D Scene

The WebGL scene is a custom Three.js controller (`AgentNetworkScene.ts`) with no scene graph library on top — everything is hand-built:

- **6 server rack assemblies** — each one is a multi-part Three.js `Group`: floor plinth, 4 upright rail posts, stacked compute blades with procedural faceplate textures, copper heatpipes, patch-panel manifold, fiber transceiver, and an angled terminal screen displaying real code for that node
- **8 fiber pipeline conduits** — `CatmullRomCurve3` splines with `TubeGeometry`, custom GLSL shaders for animated signal pulses, and steel cable clamp instancedMesh repeaters along each arch
- **Instanced packet mesh** — hundreds of animated data packets flying along every conduit, zero per-frame GC allocations using reusable `Vector3`/`Quaternion` math objects at module scope
- **Procedural textures** — every surface texture (server floor tiles, blade faceplates, terminal screens, fiber sheaths) is generated at runtime on `OffscreenCanvas` — no image assets required
- **WebGL context loss handling** — recovers gracefully; falls back to a static card grid for `prefers-reduced-motion` users and software-rendered WebGL environments

---

## 🧠 Projects Inside the Scene

<details>
<summary><b>01 · Procurement Intelligence</b> — AI & Agents · National Program Build</summary>

<br/>

**Problem:** Manual procurement reviews struggle to catch pricing outliers, recurring supplier patterns, and process bottlenecks across large national tender datasets.

**What I built:** An end-to-end machine learning pipeline in Python — data ingestion, feature preparation, anomaly scoring with scikit-learn, and FastAPI endpoints exposing structured risk indicators to the team. Built collaboratively during a national innovation program.

**Stack:** `Python` · `scikit-learn` · `FastAPI` · `Pandas` · `Data Analysis`

</details>

<details>
<summary><b>02 · MemarAI</b> — AI & Agents · Currently in Testing</summary>

<br/>

**Problem:** Generic AI chatbots give students passive answers without tracking course objectives, prerequisite gaps, or retention progress.

**What I built:** An objective-based AI learning studio for higher education. LangChain agent workflows decompose syllabi into learning objectives, adapt explanations to the student's current mastery, and validate comprehension before advancing. Currently in active testing with real university students.

**Stack:** `Python` · `LangChain` · `FastAPI` · `Objective Graphs` · `Pydantic`

</details>

<details>
<summary><b>03 · EfoyPOS</b> — Fintech & Backend · FinWise National Accelerator</summary>

<br/>

**Problem:** Local merchants need dependable sales, inventory, and transaction tracking that fits real retail workflows — without enterprise overhead.

**What I built:** A point-of-sale backend built for local merchants: resilient transaction handling, inventory sync, and merchant reporting, iterated on direct field feedback. Selected for and participated in the national **FinWise Fintech Acceleration Program**.

**Stack:** `Python` · `Backend Services` · `POS Architecture` · `REST APIs`

</details>

<details>
<summary><b>04 · Hackathons & Agentic Prototypes</b> — AI & Agents · Continuous R&D</summary>

<br/>

**Problem:** Bridging the gap between fragile notebook demos and dependable backend services capable of deterministic schema output and real tool execution.

**What I built:** Modular FastAPI microservices paired with LangChain runnables, Pydantic output parsers, structured error handling, and retrieval-augmented generation pipelines — across three years of hackathons and independent labs.

**Stack:** `LangChain` · `FastAPI` · `Tool-Use Agents` · `RAG` · `Python`

</details>

---

## 🛠️ Tech Stack

<div align="center">

![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=three.js&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

</div>

| Layer | Detail |
|---|---|
| **UI Framework** | React 19 with TypeScript — fully typed props and data layer |
| **3D Engine** | Three.js — custom scene controller, instanced meshes, GLSL shader injection |
| **Styling** | Tailwind CSS v4 via Vite plugin — no config file needed |
| **Animation** | Motion (Framer Motion v12) for UI transitions |
| **Build** | Vite 8 with Rolldown bundler |
| **Serverless API** | Vercel Functions — `api/contact.ts` with Resend email forwarding |
| **Deployment** | Vercel — auto-deploys on every push to `main` |

---

## 📁 Project Structure

```
abel-getachew-3d-portfolio/
│
├── api/
│   └── contact.ts              # Vercel serverless function — contact form email handler
│
├── public/
│   └── assets/
│       └── aistudio/
│           ├── Abel_5fbc7967.jpg   # Profile photo
│           └── cv_abel_34d6bfd5.pdf # CV (opens in inline modal)
│
├── src/
│   ├── components/
│   │   ├── HeroScene3D.tsx     # 3D scene section + all UI controls overlay
│   │   ├── Navbar.tsx          # Top navigation bar
│   │   ├── MetricsStrip.tsx    # 4 key stats banner
│   │   ├── ProjectsSection.tsx # Project cards grid
│   │   ├── ArchitectureSection.tsx # Stack domains breakdown
│   │   ├── AboutSection.tsx    # Bio and photo
│   │   ├── ContactSection.tsx  # Contact form with serverless backend
│   │   ├── CaseStudyModal.tsx  # Full project deep-dive modal
│   │   └── CvModal.tsx         # Inline CV PDF viewer
│   │
│   ├── data/
│   │   └── portfolioData.ts    # Single source of truth — all content, node specs,
│   │                           # pipeline links, camera presets, metrics, projects
│   │
│   ├── three/
│   │   └── AgentNetworkScene.ts # Full Three.js scene controller (~900 lines)
│   │                            # Nodes, pipelines, packets, raycasting, camera
│   │
│   ├── App.tsx                 # Root layout and modal state
│   ├── main.tsx                # React entry point
│   └── index.css               # Tailwind base + custom font imports
│
├── index.html                  # HTML shell with font preloads
├── vercel.json                 # Framework: vite, SPA rewrites, output: dist
├── vite.config.ts              # Vite + React + Tailwind plugins
└── tsconfig.json
```

---

## 🚀 Run Locally

```bash
# 1. Clone the repo
git clone https://github.com/Hareg-dev/portfolio.git
cd portfolio

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
# → http://localhost:3000
```

No `.env` file needed. The contact form falls back to a client-side handler when `RESEND_API_KEY` is not set, so the full site works out of the box.

```bash
# Type-check
npm run lint

# Production build (outputs to dist/)
npm run build
```

---

## 📬 Contact Form

The `/api/contact` Vercel serverless function handles form submissions:

1. **With `RESEND_API_KEY`** — sends email via [Resend](https://resend.com) to `getachewab890@gmail.com`
2. **Without it** — returns `{ ok: true, delivered: false, reason: "no_server_mailer" }` and the frontend falls back to a FormSubmit client-side relay

All inputs are sanitised server-side before processing.

---

<div align="center">

<br/>

**Abel Getachew** · AI Engineer & Backend Systems Builder

Bahir Dar University — Software Engineering · Bahir Dar, Ethiopia

*Seeking AI Engineering Internship — ready to contribute and grow on your team*

<br/>

<img src="https://capsule-render.vercel.app/api?type=waving&color=F59E0B&height=100&section=footer" width="100%"/>

</div>
