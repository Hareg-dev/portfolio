import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  AGENT_NODES,
  CAMERA_PRESETS,
  CameraPresetKey,
  FlowModeKey,
  PROFILE,
} from '../data/portfolioData';
import { AgentNetworkSceneController } from '../three/AgentNetworkScene';

interface HeroScene3DProps {
  onSelectProject: (projectId: string) => void;
}

export const HeroScene3D: React.FC<HeroScene3DProps> = ({ onSelectProject }) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<AgentNetworkSceneController | null>(null);

  const [selectedNodeId, setSelectedNodeId] = useState<string>('orchestrator');
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetKey>('overview');
  const [flowMode, setFlowMode] = useState<FlowModeKey>('all');
  const [paused, setPaused] = useState(false);
  const [fastMode, setFastMode] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount || reducedMotion) return;

    const controller = new AgentNetworkSceneController(mount, {
      onSelectNode: (nodeId) => {
        if (nodeId) {
          setSelectedNodeId(nodeId);
          controller.setSelectedNode(nodeId);
        }
      },
      onHoverNode: (nodeId) => {
        setHoveredNodeId(nodeId);
      },
      onContextLost: () => setContextLost(true),
      onContextRestored: () => setContextLost(false),
    });

    controller.setSelectedNode('orchestrator');
    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, [reducedMotion]);

  const handlePresetClick = (preset: CameraPresetKey) => {
    setCameraPreset(preset);
    controllerRef.current?.setCameraPreset(preset);
  };

  const handleFlowChange = (mode: FlowModeKey) => {
    setFlowMode(mode);
    controllerRef.current?.setFlowMode(mode);
  };

  const handleNodeQuickSelect = (nodeId: string) => {
    setSelectedNodeId(nodeId);
    controllerRef.current?.setSelectedNode(nodeId);
    controllerRef.current?.focusOnNode(nodeId);
  };

  const handleTogglePause = () => {
    const next = !paused;
    setPaused(next);
    controllerRef.current?.setPaused(next);
  };

  const handleToggleSpeed = () => {
    const next = !fastMode;
    setFastMode(next);
    controllerRef.current?.setSpeedMultiplier(next ? 1.75 : 1.0);
  };

  const handleReset = () => {
    setCameraPreset('overview');
    setFlowMode('all');
    setPaused(false);
    setFastMode(false);
    setSelectedNodeId('orchestrator');
    controllerRef.current?.setFlowMode('all');
    controllerRef.current?.setPaused(false);
    controllerRef.current?.setSpeedMultiplier(1.0);
    controllerRef.current?.setSelectedNode('orchestrator');
    controllerRef.current?.setCameraPreset('overview');
  };

  const activeNode =
    AGENT_NODES.find((n) => n.id === (hoveredNodeId ?? selectedNodeId)) ??
    AGENT_NODES[0];

  return (
    <section
      id="top"
      className="relative w-full min-h-[680px] h-[calc(100vh-65px)] max-h-[860px] overflow-hidden bg-[#090A0D] border-b border-white/[0.08]"
    >
      {/* Isolated WebGL Mount */}
      <div
        ref={canvasMountRef}
        aria-label="Interactive 3D AI agent network and data pipelines"
        className="absolute inset-0 z-0"
      />

      {/* Reduced-motion or WebGL fallback */}
      {(reducedMotion || contextLost) && (
        <div className="absolute inset-0 z-0 flex items-center justify-center bg-[#090A0D] px-6">
          <div className="grid max-w-3xl grid-cols-2 md:grid-cols-3 gap-4">
            {AGENT_NODES.map((node) => (
              <button
                key={node.id}
                type="button"
                onClick={() => setSelectedNodeId(node.id)}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  selectedNodeId === node.id
                    ? 'border-[#F59E0B] bg-[#171A21]'
                    : 'border-white/10 bg-[#12141A]'
                }`}
              >
                <div className="font-mono text-xs text-[#F59E0B]">{node.layer}</div>
                <div className="mt-1 font-display text-sm font-semibold text-[#F4F4F6]">
                  {node.title}
                </div>
                <div className="mt-1 text-xs text-[#9CA3AF]">{node.stack}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Subtle left contrast scrim for headline legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-full md:w-[55%] bg-gradient-to-r from-[#090A0D]/90 via-[#090A0D]/55 to-transparent"
      />

      {/* Semantic DOM Hero Copy Overlay */}
      <div className="pointer-events-none relative z-20 mx-auto flex h-full max-w-[1360px] flex-col justify-between px-6 pt-10 pb-6 md:pt-14">
        <div className="max-w-xl">
          <p className="font-mono text-xs tracking-wide text-[#F59E0B]">
            {PROFILE.availability} · {PROFILE.university}
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.25rem,4.2vw,3.65rem)] font-semibold leading-[1.08] tracking-tight text-[#F4F4F6]">
            AI Engineering &amp; Backend Agent Systems
          </h1>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-[#D1D5DB]">
            I’m <span className="font-medium text-[#F4F4F6]">Abel Getachew</span>, an
            AI Engineer and Product Builder with three years of hands-on experience
            building Python, FastAPI, ML, and LangChain systems—ready to contribute and
            grow on your engineering team.
          </p>

          <div className="pointer-events-auto mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-5 py-2.5 text-sm font-semibold text-[#090A0D] hover:bg-[#FBBF24] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Explore Projects</span>
              <ArrowDownRight className="h-4 w-4" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center rounded-lg border border-white/15 bg-[#12141A] px-5 py-2.5 text-sm font-medium text-[#F4F4F6] hover:border-[#F59E0B]/60 hover:text-[#FBBF24] transition-colors whitespace-nowrap shrink-0"
            >
              Internship Inquiry
            </a>
          </div>

          <p className="mt-4 font-mono text-xs text-[#9CA3AF]">
            Drag to orbit · Scroll to zoom · Click any 3D node to inspect pipeline role
          </p>
        </div>

        {/* Collapsible Bottom Dock */}
        <div className="pointer-events-auto mx-auto w-full max-w-[960px]">
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setDockCollapsed((v) => !v)}
              aria-expanded={!dockCollapsed}
              className="inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/10 bg-[#12141A] px-3.5 py-1 text-xs font-medium text-[#9CA3AF] hover:text-[#F4F4F6] transition-colors cursor-pointer"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  <span>Show Controls (H)</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  <span>Hide Controls (H)</span>
                </>
              )}
            </button>
          </div>

          {!dockCollapsed && (
            <div className="rounded-xl border border-white/10 bg-[#12141A]/95 p-4 shadow-2xl">
              {/* Top row: Inspected 3D Node details */}
              <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-3 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#9CA3AF]">
                    <span className="font-mono text-[#F59E0B]">{activeNode.layer}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{activeNode.stack}</span>
                    <span aria-hidden="true" className="hidden sm:inline">·</span>
                    <span className="hidden sm:inline font-mono text-[11px] text-[#6B7280]">
                      Amber: Agent Bus / Cyan: Inference Bus
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-baseline gap-3">
                    <h2 className="font-display text-base font-semibold text-[#F4F4F6]">
                      {activeNode.title}
                    </h2>
                    <p className="text-xs text-[#9CA3AF] line-clamp-1">
                      {activeNode.description}
                    </p>
                  </div>
                </div>

                {activeNode.linkedProjectId && (
                  <button
                    type="button"
                    onClick={() => onSelectProject(activeNode.linkedProjectId!)}
                    className="shrink-0 self-start md:self-center rounded-md border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3 py-1.5 text-xs font-medium text-[#FBBF24] hover:bg-[#F59E0B]/20 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Open Case Study
                  </button>
                )}
              </div>

              {/* Bottom row: Camera, Node switcher, Flow filter, Playback */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                {/* Node Quick-Select */}
                <div className="flex items-center gap-1 overflow-x-auto py-0.5">
                  {AGENT_NODES.map((node) => (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => handleNodeQuickSelect(node.id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selectedNodeId === node.id
                          ? 'bg-[#F59E0B] text-[#090A0D]'
                          : 'bg-[#171A21] text-[#9CA3AF] hover:text-[#F4F4F6]'
                      }`}
                    >
                      {node.shortLabel}
                    </button>
                  ))}
                </div>

                {/* Camera + Flow + Playback Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center rounded-md bg-[#171A21] p-0.5">
                    {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handlePresetClick(key)}
                        className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          cameraPreset === key
                            ? 'bg-[#090A0D] text-[#F4F4F6]'
                            : 'text-[#9CA3AF] hover:text-[#F4F4F6]'
                        }`}
                      >
                        {CAMERA_PRESETS[key].label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center rounded-md bg-[#171A21] p-0.5">
                    {(
                      [
                        { key: 'all', label: 'All Flows' },
                        { key: 'agents', label: 'Agents' },
                        { key: 'inference', label: 'Inference' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => handleFlowChange(item.key)}
                        className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          flowMode === item.key
                            ? 'bg-[#090A0D] text-[#FBBF24]'
                            : 'text-[#9CA3AF] hover:text-[#F4F4F6]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleSpeed}
                    className="rounded-md bg-[#171A21] px-2.5 py-1.5 font-mono text-xs text-[#D1D5DB] hover:text-[#FBBF24] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                    title="Toggle pipeline stream speed"
                  >
                    {fastMode ? '1.8x' : '1.0x'}
                  </button>

                  <button
                    type="button"
                    onClick={handleTogglePause}
                    aria-label={paused ? 'Resume pipeline animation' : 'Pause pipeline animation'}
                    className="rounded-md bg-[#171A21] p-1.5 text-[#D1D5DB] hover:text-[#FBBF24] transition-colors cursor-pointer"
                  >
                    {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Reset 3D view"
                    className="rounded-md bg-[#171A21] p-1.5 text-[#D1D5DB] hover:text-[#FBBF24] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
