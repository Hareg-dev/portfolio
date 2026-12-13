<div align="center">

# Abel Getachew — 3D AI Engineering Portfolio

**AI Engineer & Backend Systems Builder**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?style=for-the-badge&logo=vercel)](https://portfolio-hareg.vercel.app)
[![GitHub](https://img.shields.io/badge/GitHub-Hareg--dev-181717?style=for-the-badge&logo=github)](https://github.com/Hareg-dev)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-abel--getachew--bel-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/abel-getachew-bel)

</div>

---

## Overview

A fully interactive 3D portfolio built to showcase three years of independent AI engineering and product building. The centrepiece is a live WebGL scene — a navigable server rack network visualising real projects, LLM pipelines, and backend architectures built with Python, FastAPI, LangChain, and machine learning.

## Features

- **Interactive 3D Scene** — drag to orbit, scroll to zoom, click any node to inspect its pipeline role
- **Camera Presets** — jump between Overview, Orchestrator, Pipelines, and Memory views
- **Flow Filtering** — isolate Agent Bus (amber) or Inference Bus (cyan) data flows
- **Case Study Modals** — full write-ups for each project: problem, architecture, highlights
- **CV Modal** — inline CV viewer
- **Contact Form** — serverless `/api/contact` endpoint with Resend email forwarding
- **Reduced-motion fallback** — card grid replaces the WebGL scene for users with motion preferences set

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Tailwind CSS v4, Vite 8 |
| 3D Scene | Three.js, OrbitControls, instanced meshes, custom shaders |
| Animation | Motion (Framer Motion) |
| Backend / API | Vercel Serverless Functions, Resend |
| Deployment | Vercel |

## Projects Showcased

| # | Project | Category | Context |
|---|---|---|---|
| 01 | **Procurement Intelligence** | AI & Agents | National program ML pipeline for vendor anomaly detection |
| 02 | **MemarAI** | AI & Agents | Objective-based LangChain learning studio for higher ed |
| 03 | **EfoyPOS** | Fintech & Backend | Local POS product — FinWise national accelerator cohort |
| 04 | **Hackathons & Agentic Prototypes** | AI & Agents | 3 years of multi-step tool-use agents and RAG systems |

## Run Locally

**Prerequisites:** Node.js 18+

```bash
# Clone
git clone https://github.com/Hareg-dev/portfolio.git
cd portfolio

# Install
npm install

# Start dev server
npm run dev
```

The app runs at `http://localhost:3000`. No environment variables are required to run locally — the contact form falls back gracefully when `RESEND_API_KEY` is absent.

## Project Structure

```
├── api/
│   └── contact.ts          # Vercel serverless contact form handler
├── public/
│   └── assets/             # Static images and CV PDF
├── src/
│   ├── components/         # React section components
│   ├── data/
│   │   └── portfolioData.ts # All content, node specs, and camera presets
│   ├── three/
│   │   └── AgentNetworkScene.ts  # Full Three.js scene controller
│   └── App.tsx
├── vercel.json             # Vercel deployment config
└── vite.config.ts
```

## Deployment

Deployed on Vercel via the GitHub integration. Every push to `main` triggers a new production build automatically.

---

<div align="center">

Built by **Abel Getachew** · Bahir Dar University, Software Engineering · Seeking AI Engineering Internship

</div>
