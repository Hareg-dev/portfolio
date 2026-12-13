export interface AgentNodeSpec {
  id: string;
  title: string;
  shortLabel: string;
  layer: 'Orchestration' | 'Backend API' | 'Applied ML' | 'Product Node' | 'Memory Store';
  stack: string;
  description: string;
  linkedProjectId?: string;
  position: [number, number, number];
  isHub?: boolean;
  scale?: number;
}

export interface PipelineLinkSpec {
  id: string;
  from: string;
  to: string;
  category: 'agents' | 'inference';
  archHeight: number;
}

export type CameraPresetKey = 'overview' | 'orchestrator' | 'pipelines' | 'memory';
export type FlowModeKey = 'all' | 'agents' | 'inference';

export interface ProjectCaseStudy {
  id: string;
  index: string;
  title: string;
  category: 'AI & Agents' | 'Fintech & Backend';
  status: string;
  stack: string;
  summary: string;
  problem: string;
  architecture: string;
  highlights: string[];
  programContext: string;
}

export interface StackDomain {
  index: string;
  title: string;
  subtitle: string;
  items: { name: string; detail: string }[];
}

export const PROFILE = {
  name: 'Abel Getachew',
  role: 'AI Engineer & Backend Systems Builder',
  university: 'Bahir Dar University — Software Engineering Student',
  location: 'Bahir Dar, Ethiopia',
  phone: '0908258915',
  experience: '3+ Years Independent Learning & Product Building',
  email: 'getachewab890@gmail.com',
  githubUrl: 'https://github.com/Hareg-dev',
  githubHandle: 'github.com/Hareg-dev',
  linkedinUrl: 'https://www.linkedin.com/in/abel-getachew-bel',
  linkedinHandle: 'linkedin.com/in/abel-getachew-bel',
  photoUrl: '/assets/aistudio/Abel_5fbc7967.jpg',
  cvPdfUrl: '/assets/aistudio/cv_abel_34d6bfd5.pdf',
  availability: 'Seeking AI Engineering Internship',
};

export const AGENT_NODES: AgentNodeSpec[] = [
  {
    id: 'orchestrator',
    title: 'LangChain Agent Orchestrator',
    shortLabel: 'Agent Core',
    layer: 'Orchestration',
    stack: 'Python · LangChain · Tool Routing',
    description:
      'Coordinates multi-step reasoning loops, structured tool execution, and state handoffs across backend services and LLM pipelines.',
    position: [0, 1.45, 0],
    isHub: true,
    scale: 1.25,
  },
  {
    id: 'fastapi',
    title: 'FastAPI Async Gateway',
    shortLabel: 'FastAPI Gateway',
    layer: 'Backend API',
    stack: 'Python · FastAPI · Pydantic',
    description:
      'High-throughput asynchronous API layer handling request validation, streaming LLM responses, and deterministic service orchestration.',
    position: [-3.5, 0.9, 1.5],
    scale: 1.0,
  },
  {
    id: 'procurement',
    title: 'Procurement Intelligence Engine',
    shortLabel: 'Procurement ML',
    layer: 'Applied ML',
    stack: 'Scikit-Learn · Python · FastAPI',
    description:
      'Machine learning pipeline built with team for national programs to surface vendor anomalies, pricing patterns, and procurement insights.',
    linkedProjectId: 'procurement-intelligence',
    position: [3.5, 1.2, 1.3],
    scale: 1.0,
  },
  {
    id: 'memarai',
    title: 'MemarAI Learning Studio',
    shortLabel: 'MemarAI Studio',
    layer: 'Product Node',
    stack: 'LangChain · FastAPI · Objective Graphs',
    description:
      'Objective-based AI learning studio for higher education students, currently in active testing with structured study workflows.',
    linkedProjectId: 'memarai',
    position: [3.0, 0.85, -2.5],
    scale: 0.96,
  },
  {
    id: 'efoypos',
    title: 'EfoyPOS Backend Stream',
    shortLabel: 'EfoyPOS Fintech',
    layer: 'Product Node',
    stack: 'Python · Backend APIs · POS Telemetry',
    description:
      'Local market point-of-sale engine developed with team as part of the national FinWise fintech acceleration program.',
    linkedProjectId: 'efoypos',
    position: [-3.1, 0.8, -2.4],
    scale: 0.96,
  },
  {
    id: 'memory',
    title: 'Vector Memory & Retrieval',
    shortLabel: 'Vector Memory',
    layer: 'Memory Store',
    stack: 'Embeddings · Retrieval · Grounding',
    description:
      'Semantic indexing and context retrieval layer grounding LLM outputs in curriculum objectives, procurement records, and domain documents.',
    position: [0, 0.65, -3.8],
    scale: 0.92,
  },
];

export const PIPELINE_LINKS: PipelineLinkSpec[] = [
  { id: 'l1', from: 'fastapi', to: 'orchestrator', category: 'agents', archHeight: 1.1 },
  { id: 'l2', from: 'orchestrator', to: 'procurement', category: 'inference', archHeight: 1.2 },
  { id: 'l3', from: 'orchestrator', to: 'memarai', category: 'agents', archHeight: 1.0 },
  { id: 'l4', from: 'orchestrator', to: 'efoypos', category: 'inference', archHeight: 1.0 },
  { id: 'l5', from: 'orchestrator', to: 'memory', category: 'agents', archHeight: 0.95 },
  { id: 'l6', from: 'fastapi', to: 'efoypos', category: 'inference', archHeight: 0.7 },
  { id: 'l7', from: 'memory', to: 'memarai', category: 'agents', archHeight: 0.75 },
  { id: 'l8', from: 'procurement', to: 'memory', category: 'inference', archHeight: 0.85 },
];

export const CAMERA_PRESETS: Record<
  CameraPresetKey,
  { label: string; position: [number, number, number]; target: [number, number, number] }
> = {
  overview: {
    label: 'Overview',
    position: [0.4, 4.8, 9.2],
    target: [0, 0.8, -0.6],
  },
  orchestrator: {
    label: 'Orchestrator',
    position: [2.8, 2.9, 4.2],
    target: [0, 1.35, 0],
  },
  pipelines: {
    label: 'Pipelines',
    position: [-6.4, 3.6, 5.4],
    target: [0, 0.9, -0.4],
  },
  memory: {
    label: 'Memory',
    position: [3.2, 2.7, -7.2],
    target: [0, 0.85, -2.0],
  },
};

export const METRICS = [
  {
    value: '3+ Years',
    label: 'Hands-On AI & Backend',
    detail: 'Independent learning & product engineering',
  },
  {
    value: '3 Products',
    label: 'Real-World Builds',
    detail: 'Procurement ML · MemarAI · EfoyPOS',
  },
  {
    value: 'FinWise',
    label: 'National Accelerator',
    detail: 'Fintech cohort participant with EfoyPOS',
  },
  {
    value: 'BDU SE',
    label: 'Bahir Dar University',
    detail: 'Software Engineering undergraduate',
  },
];

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'procurement-intelligence',
    index: '01.',
    title: 'Procurement Intelligence',
    category: 'AI & Agents',
    status: 'National Program Build',
    stack: 'Python · Machine Learning · FastAPI · Data Analysis',
    summary:
      'Machine learning-driven procurement intelligence platform developed collaboratively with a team during national innovation programs to improve transparency and decision accuracy.',
    problem:
      'Manual procurement reviews struggle to spot pricing outliers, recurring supplier patterns, and process bottlenecks across large tender datasets.',
    architecture:
      'Designed Python preprocessing and ML scoring pipelines exposed through FastAPI services, turning raw procurement records into structured risk indicators and searchable summaries.',
    highlights: [
      'Built end-to-end data ingestion and ML evaluation workflows in Python',
      'Collaborated across product discovery and national program demo iterations',
      'Packaged model outputs behind clean backend endpoints for team integration',
    ],
    programContext: 'National Programs · Team Engineering Build',
  },
  {
    id: 'memarai',
    index: '02.',
    title: 'MemarAI',
    category: 'AI & Agents',
    status: 'Currently in Testing',
    stack: 'Python · LangChain · FastAPI · Objective-Based LLM Flows',
    summary:
      'An objective-based AI learning studio tailored for higher education students, guiding learners toward measurable mastery rather than open-ended chat.',
    problem:
      'Generic AI chatbots often give students passive answers without tracking course objectives, prerequisite gaps, or retention progress.',
    architecture:
      'Structured around LangChain agent workflows and FastAPI orchestration that decompose syllabi into learning objectives, adapt explanations, and validate student comprehension.',
    highlights: [
      'Currently in active testing with higher education student workflows',
      'Implemented structured LangChain chains and objective-tracking backend state',
      'Focused on reliable prompt boundaries and fast API response cycles',
    ],
    programContext: 'Higher Education Studio · Active Testing',
  },
  {
    id: 'efoypos',
    index: '03.',
    title: 'EfoyPOS',
    category: 'Fintech & Backend',
    status: 'Local Market · FinWise Cohort',
    stack: 'Python · Backend Services · POS Architecture · Fintech',
    summary:
      'A practical point-of-sale software product built for local merchants, taken from early prototype through last year’s national FinWise fintech acceleration program.',
    problem:
      'Local merchants need dependable, low-friction sales, inventory, and transaction tracking that fits real retail workflows without heavy enterprise overhead.',
    architecture:
      'Engineered resilient backend transaction handling and merchant reporting workflows designed for local market reliability and iterative field feedback.',
    highlights: [
      'Selected for and participated in the national FinWise fintech acceleration program',
      'Translated direct local merchant feedback into practical software improvements',
      'Strengthened production mindset around reliability, validation, and product iteration',
    ],
    programContext: 'FinWise Fintech Acceleration Program · Local Market',
  },
  {
    id: 'hackathon-agents',
    index: '04.',
    title: 'Hackathons & Agentic Prototypes',
    category: 'AI & Agents',
    status: 'Continuous R&D',
    stack: 'LangChain Ecosystem · FastAPI · Tool-Use Agents · Python',
    summary:
      'Rapidly engineered prototypes exploring multi-step LLM tool calling, retrieval-augmented generation, and backend API integration across hackathons and independent labs.',
    problem:
      'Bridging the gap between fragile notebook demos and dependable backend services capable of deterministic schema output and real tool execution.',
    architecture:
      'Modular FastAPI microservices paired with LangChain runnables, Pydantic output parsers, and structured error handling for predictable agent behavior.',
    highlights: [
      'Three years of consistent independent building and rapid hackathon execution',
      'Hands-on fluency moving from initial concept to working software demos',
      'Eager to apply and refine these patterns within a senior engineering team',
    ],
    programContext: 'Independent Labs & Hackathons · 3-Year Journey',
  },
];

export const STACK_DOMAINS: StackDomain[] = [
  {
    index: '01.',
    title: 'Backend & API Systems',
    subtitle: 'Clean, typed service architecture built for reliability and speed.',
    items: [
      {
        name: 'Python & FastAPI',
        detail: 'Async endpoints, Pydantic schemas, dependency injection, and modular service layers.',
      },
      {
        name: 'REST & Streaming APIs',
        detail: 'Structured error handling, request validation, and low-latency AI endpoint integration.',
      },
      {
        name: 'Data & Persistence Modeling',
        detail: 'Translating product workflows into clear relational and document data pipelines.',
      },
    ],
  },
  {
    index: '02.',
    title: 'LLM Applications & Agentic Systems',
    subtitle: 'Moving beyond chat wrappers to grounded, goal-oriented workflows.',
    items: [
      {
        name: 'LangChain Ecosystem',
        detail: 'Composable chains, tool-calling agents, structured outputs, and multi-step orchestration.',
      },
      {
        name: 'Retrieval & Context Grounding',
        detail: 'Chunking, embedding pipelines, and objective-aligned context injection as used in MemarAI.',
      },
      {
        name: 'Evaluation & Guardrails',
        detail: 'Schema validation, deterministic fallbacks, and iterative testing with real users.',
      },
    ],
  },
  {
    index: '03.',
    title: 'Applied ML & Product Execution',
    subtitle: 'Taking ideas from concept to tested software in national programs.',
    items: [
      {
        name: 'Applied Machine Learning',
        detail: 'Feature preparation, model training, and inference integration for Procurement Intelligence.',
      },
      {
        name: 'Accelerator & Hackathon Delivery',
        detail: 'Field iteration in FinWise Fintech Acceleration (EfoyPOS) and rapid team prototyping.',
      },
      {
        name: 'Continuous Engineering Growth',
        detail: 'Three years of self-directed learning, ready to absorb team best practices during an internship.',
      },
    ],
  },
];
