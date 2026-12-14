import React, { memo, useEffect, useRef, useState } from 'react';
import {
  HeatmapPoint,
  MicroPacket,
  RadarBlip,
  VisitorSession,
} from '../types/terminal';

export type AnomalyDrillType =
  | 'BOT_SCRAPER'
  | 'CPM_SPIKE'
  | 'ESCROW_BREACH'
  | 'API_502_SPIKE'
  | 'RAGE_CLICK_STORM';

interface AlienRadarAndTrafficPaneProps {
  radarBlips: RadarBlip[];
  sessions: VisitorSession[];
  packets: MicroPacket[];
  heatmapPoints: HeatmapPoint[];
  domMutations: number;
  pointerEvents: number;
  rageClickCount: number;
  netLatencyMs: number;
  autoShieldEnabled: boolean;
  selectedSessionId: string | null;
  onToggleAutoShield: () => void;
  onSimulateDrill: (type: AnomalyDrillType) => void;
  onInspectSession: (session: VisitorSession) => void;
  onBlockSession: (sessionId: string) => void;
  onClearPackets: () => void;
}

export const AlienRadarAndTrafficPane: React.FC<AlienRadarAndTrafficPaneProps> = memo(({
  radarBlips,
  sessions,
  packets,
  heatmapPoints,
  domMutations,
  pointerEvents,
  rageClickCount,
  netLatencyMs,
  autoShieldEnabled,
  selectedSessionId,
  onToggleAutoShield,
  onSimulateDrill,
  onInspectSession,
  onBlockSession,
  onClearPackets,
}) => {
  const radarCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const blipsRef = useRef<RadarBlip[]>(radarBlips);

  const [visualMode, setVisualMode] = useState<'RADAR' | 'HEATMAP'>('RADAR');
  const [sessionFilter, setSessionFilter] = useState<'ALL' | 'CLEAN' | 'FLAGGED'>('ALL');
  const [packetFilter, setPacketFilter] = useState<'ALL' | 'DOM_INPUT' | 'ALERTS'>('ALL');
  const [streamPaused, setStreamPaused] = useState(false);

  useEffect(() => {
    blipsRef.current = radarBlips;
  }, [radarBlips]);

  useEffect(() => {
    const canvas = radarCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Static event-driven Heatmap mode (zero RAF CPU usage)
    if (visualMode === 'HEATMAP') {
      ctx.fillStyle = '#020406';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(30, 37, 48, 0.8)';
      ctx.lineWidth = 1;
      for (let x = 24; x < w; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 24; y < h; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      heatmapPoints.forEach((pt) => {
        const px = pt.x * w;
        const py = pt.y * h;
        const radius = pt.isRage ? 18 : 12;
        const grad = ctx.createRadialGradient(px, py, 1, px, py, radius);
        if (pt.isRage) {
          grad.addColorStop(0, 'rgba(255, 59, 48, 0.85)');
          grad.addColorStop(1, 'rgba(255, 59, 48, 0)');
        } else {
          grad.addColorStop(0, 'rgba(255, 153, 0, 0.65)');
          grad.addColorStop(0.5, 'rgba(10, 186, 181, 0.25)');
          grad.addColorStop(1, 'rgba(10, 186, 181, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#81D8D0';
      ctx.font = 'bold 9px "JetBrains Mono", monospace';
      ctx.fillText(`VIEWPORT MAP (${heatmapPoints.length} PTS)`, 8, 13);
      return;
    }

    // 360 Radar mode — throttled to ~30fps, paused when hidden or reduced-motion
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;
    let radarAngle = 0;
    let blipOffset = 0;
    let lastDraw = 0;

    const drawRadarFrame = (ts: number) => {
      if (document.hidden) {
        animId = requestAnimationFrame(drawRadarFrame);
        return;
      }

      if (ts - lastDraw >= 32 || prefersReduced) {
        lastDraw = ts;
        const cx = w / 2;
        const cy = h / 2;
        const maxR = Math.min(cx, cy) - 10;

        ctx.fillStyle = prefersReduced ? '#020406' : 'rgba(2, 4, 6, 0.28)';
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = 'rgba(10, 186, 181, 0.25)';
        ctx.lineWidth = 1;
        [0.33, 0.66, 1.0].forEach((scale) => {
          ctx.beginPath();
          ctx.arc(cx, cy, maxR * scale, 0, Math.PI * 2);
          ctx.stroke();
        });

        ctx.beginPath();
        ctx.moveTo(cx - maxR, cy);
        ctx.lineTo(cx + maxR, cy);
        ctx.moveTo(cx, cy - maxR);
        ctx.lineTo(cx, cy + maxR);
        ctx.stroke();

        if (!prefersReduced) {
          radarAngle = (radarAngle + 0.055) % (Math.PI * 2);
          blipOffset = (blipOffset + 0.006) % (Math.PI * 2);
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(radarAngle);
          const sweepGrad = ctx.createLinearGradient(0, 0, maxR, 0);
          sweepGrad.addColorStop(0, 'rgba(10, 186, 181, 0.48)');
          sweepGrad.addColorStop(1, 'rgba(10, 186, 181, 0.02)');
          ctx.fillStyle = sweepGrad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, maxR, -0.35, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        blipsRef.current.forEach((b) => {
          const ang = b.angle + blipOffset;
          const bx = cx + Math.cos(ang) * (b.dist * maxR);
          const by = cy + Math.sin(ang) * (b.dist * maxR);
          ctx.fillStyle = b.hostile ? '#FF3B30' : '#00E676';
          ctx.beginPath();
          ctx.arc(bx, by, b.hostile ? 4.2 : 2.5, 0, Math.PI * 2);
          ctx.fill();
          if (b.hostile) {
            ctx.strokeStyle = 'rgba(255, 59, 48, 0.65)';
            ctx.beginPath();
            ctx.arc(bx, by, 8, 0, Math.PI * 2);
            ctx.stroke();
          }
        });
      }

      if (!prefersReduced) {
        animId = requestAnimationFrame(drawRadarFrame);
      }
    };

    animId = requestAnimationFrame(drawRadarFrame);
    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [visualMode, heatmapPoints]);

  const filteredSessions = sessions.filter((s) => {
    if (sessionFilter === 'CLEAN') return s.threat === 'CLEAN';
    if (sessionFilter === 'FLAGGED') return s.threat !== 'CLEAN';
    return true;
  });

  const visiblePackets = (streamPaused ? packets.slice(0, 20) : packets).filter((p) => {
    if (packetFilter === 'DOM_INPUT') {
      return p.tag === 'DOM' || p.tag === 'INPUT' || p.tag === 'CLICK' || p.tag === 'KEY';
    }
    if (packetFilter === 'ALERTS') {
      return p.level === 'crit' || p.level === 'warn' || p.tag === 'ALERT' || p.tag === 'SHIELD';
    }
    return true;
  });

  return (
    <section
      id="pane-alien-radar"
      className="lg:col-span-12 bb-grid-cell flex flex-col border-[#0ABAB5]/60"
    >
      <div className="bb-header-bar px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="bb-key-tiffany">7</span>
          <span className="font-extrabold text-[#0ABAB5] tracking-wider">
            OMNISCIENT SURVEILLANCE · SUB-MILLISECOND DOM, VISITOR &amp; ANOMALY MATRIX
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
          <button
            type="button"
            onClick={() => onSimulateDrill('BOT_SCRAPER')}
            className="px-2 py-0.5 bg-[#1F1214] hover:bg-[#FF3B30] hover:text-black border border-[#FF3B30]/60 text-[#FF3B30] font-extrabold"
          >
            DRILL: BOT FLOOD
          </button>
          <button
            type="button"
            onClick={() => onSimulateDrill('CPM_SPIKE')}
            className="px-2 py-0.5 bg-[#1F1A10] hover:bg-[#FF9900] hover:text-black border border-[#FF9900]/60 text-[#FF9900] font-extrabold"
          >
            DRILL: CPM SURGE
          </button>
          <button
            type="button"
            onClick={() => onSimulateDrill('API_502_SPIKE')}
            className="px-2 py-0.5 bg-[#1F1A10] hover:bg-[#FF9900] hover:text-black border border-[#FF9900]/60 text-[#FF9900] font-extrabold"
          >
            DRILL: API 502 FAULT
          </button>
          <button
            type="button"
            onClick={() => onSimulateDrill('RAGE_CLICK_STORM')}
            className="px-2 py-0.5 bg-[#1F1214] hover:bg-[#FF9900] hover:text-black border border-[#FF9900]/60 text-[#FF9900] font-extrabold"
          >
            DRILL: RAGE CLICK
          </button>
          <button
            type="button"
            onClick={() => onSimulateDrill('ESCROW_BREACH')}
            className="px-2 py-0.5 bg-[#1F1214] hover:bg-[#FF3B30] hover:text-black border border-[#FF3B30]/60 text-[#FF3B30] font-extrabold"
          >
            DRILL: ESCROW DRAIN
          </button>
          <button
            type="button"
            onClick={onToggleAutoShield}
            className={`px-2 py-0.5 font-extrabold ${
              autoShieldEnabled ? 'bg-[#00E676] text-black' : 'bg-[#FF9900] text-black'
            }`}
          >
            AUTO-SHIELD: {autoShieldEnabled ? 'ACTIVE' : 'MANUAL'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#1E2530] bg-[#040608]">
        {/* Col 1 (3 cols): Live 360 Neural Radar / Viewport Click Heatmap */}
        <div className="lg:col-span-3 p-2.5 flex flex-col items-center justify-between bg-[#020304]">
          <div className="w-full flex items-center justify-between text-[10px] mb-1.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setVisualMode('RADAR')}
                className={`px-1.5 py-0.5 font-extrabold ${
                  visualMode === 'RADAR'
                    ? 'bg-[#0ABAB5] text-black'
                    : 'bg-[#12171E] text-gray-400'
                }`}
              >
                360 RADAR
              </button>
              <button
                type="button"
                onClick={() => setVisualMode('HEATMAP')}
                className={`px-1.5 py-0.5 font-extrabold ${
                  visualMode === 'HEATMAP'
                    ? 'bg-[#FF9900] text-black'
                    : 'bg-[#12171E] text-gray-400'
                }`}
              >
                HEATMAP
              </button>
            </div>
            <span className="text-[#00E676] font-bold">
              {radarBlips.length} NODES
            </span>
          </div>

          <canvas
            ref={radarCanvasRef}
            width={250}
            height={200}
            className="w-full max-w-[260px] h-[200px] block border border-[#141B24]"
          />

          <div className="w-full grid grid-cols-4 gap-1 pt-2 text-center text-[9px] border-t border-[#141B24] mt-1.5">
            <div>
              <span className="text-gray-500 block">DOM MUT</span>
              <span className="text-[#81D8D0] font-extrabold">
                {domMutations.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-gray-500 block">POINTERS</span>
              <span className="text-[#FF9900] font-extrabold">
                {pointerEvents.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-gray-500 block">RAGE CLICKS</span>
              <span
                className={`font-extrabold ${
                  rageClickCount > 0 ? 'text-[#FF3B30]' : 'text-[#00E676]'
                }`}
              >
                {rageClickCount}
              </span>
            </div>
            <div>
              <span className="text-gray-500 block">LATENCY</span>
              <span className="text-[#00E676] font-extrabold">{netLatencyMs}ms</span>
            </div>
          </div>
        </div>

        {/* Col 2 (5 cols): Live Visitor Session & DVR Surveillance Matrix */}
        <div className="lg:col-span-5 p-2.5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] mb-1.5">
            <span className="text-[#FF9900] font-extrabold">
              LIVE VISITOR SESSIONS · CLICK ANY ROW FOR DVR TRACE
            </span>
            <div className="flex items-center gap-1">
              {(['ALL', 'CLEAN', 'FLAGGED'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSessionFilter(f)}
                  className={`px-1.5 py-0.5 font-bold ${
                    sessionFilter === f
                      ? 'bg-[#FF9900] text-black'
                      : 'bg-[#12171E] text-gray-400 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto max-h-56 overflow-y-auto border border-[#161D26]">
            <table className="w-full text-left border-collapse text-[10px]">
              <thead>
                <tr className="bg-[#0C1016] text-gray-400 border-b border-[#1E2530]">
                  <th className="py-1 px-2">SESSION / IP</th>
                  <th className="py-1 px-2">GEO / DEVICE</th>
                  <th className="py-1 px-2">ROUTE / DEPTH</th>
                  <th className="py-1 px-2 text-right">INTENT</th>
                  <th className="py-1 px-2 text-center">SUPERVISE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#131921]">
                {filteredSessions.map((s) => {
                  const isSel = s.id === selectedSessionId;
                  return (
                    <tr
                      key={s.id}
                      onClick={() => onInspectSession(s)}
                      className={`cursor-pointer transition-colors ${
                        isSel ? 'bg-[#0ABAB5]/15' : 'hover:bg-[#0D1218]'
                      }`}
                    >
                      <td className="py-1 px-2">
                        <div
                          className={`font-bold ${
                            s.threat === 'BLOCKED' || s.threat === 'ISOLATED'
                              ? 'text-[#FF3B30]'
                              : s.isLocal
                                ? 'text-[#0ABAB5]'
                                : 'text-white'
                          }`}
                        >
                          {s.id}
                        </div>
                        <div className="text-[9px] text-gray-500">{s.ip}</div>
                      </td>
                      <td className="py-1 px-2 text-gray-300">
                        <div>{s.geo}</div>
                        <div className="text-[9px] text-gray-500">{s.browser}</div>
                      </td>
                      <td className="py-1 px-2">
                        <div className="text-[#81D8D0] truncate max-w-[135px]">{s.route}</div>
                        <div className="text-[9px] text-gray-500">
                          {s.scrollDepth}% depth · {s.dwellSec}s
                        </div>
                      </td>
                      <td className="py-1 px-2 text-right font-bold text-[#FF9900]">
                        {s.intent}
                      </td>
                      <td
                        className="py-1 px-2 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => onInspectSession(s)}
                            className="px-1.5 py-0.5 bg-[#141A22] hover:bg-[#0ABAB5] hover:text-black text-[#81D8D0] font-bold text-[9px]"
                          >
                            DVR
                          </button>
                          {!s.isLocal && (
                            <button
                              type="button"
                              onClick={() => onBlockSession(s.id)}
                              className={`px-1.5 py-0.5 font-extrabold text-[9px] ${
                                s.threat === 'BLOCKED'
                                  ? 'bg-[#FF3B30] text-black'
                                  : 'bg-[#1F1214] text-[#FF3B30] hover:bg-[#FF3B30] hover:text-black'
                              }`}
                            >
                              {s.threat === 'BLOCKED' ? 'LOCKED' : 'BLOCK'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Col 3 (4 cols): Sub-Millisecond DOM, Input & Network Packet Sniffer */}
        <div className="lg:col-span-4 p-2.5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] mb-1.5">
            <span className="text-[#0ABAB5] font-extrabold">
              MICRO-EVENT &amp; DOM PACKET SNIFFER
            </span>
            <div className="flex items-center gap-1">
              {(['ALL', 'DOM_INPUT', 'ALERTS'] as const).map((pf) => (
                <button
                  key={pf}
                  type="button"
                  onClick={() => setPacketFilter(pf)}
                  className={`px-1.5 py-0.5 font-bold text-[9px] ${
                    packetFilter === pf
                      ? 'bg-[#0ABAB5] text-black'
                      : 'bg-[#12171E] text-gray-400'
                  }`}
                >
                  {pf === 'DOM_INPUT' ? 'DOM/UI' : pf}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setStreamPaused((p) => !p)}
                className={`px-1.5 py-0.5 font-bold text-[9px] ${
                  streamPaused
                    ? 'bg-[#FF9900] text-black'
                    : 'bg-[#12171E] text-gray-300'
                }`}
              >
                {streamPaused ? 'RESUME' : 'PAUSE'}
              </button>
              <button
                type="button"
                onClick={onClearPackets}
                className="text-gray-400 hover:text-white underline text-[9px] ml-1"
              >
                PURGE
              </button>
            </div>
          </div>

          <div className="flex-1 max-h-56 overflow-y-auto space-y-1 p-1.5 bg-[#020304] border border-[#161D26] text-[10px] font-mono">
            {visiblePackets.length === 0 ? (
              <div className="text-gray-600 text-center py-8">
                AWAITING PACKET INTERCEPT...
              </div>
            ) : (
              visiblePackets.map((pkt) => {
                const color =
                  pkt.level === 'crit'
                    ? 'text-[#FF3B30] font-bold'
                    : pkt.level === 'warn'
                      ? 'text-[#FF9900]'
                      : 'text-[#81D8D0]';
                return (
                  <div key={pkt.id} className="border-b border-[#0F141C] pb-0.5 truncate">
                    <span className="text-gray-600">{pkt.ts}</span>{' '}
                    <span className="text-[#0ABAB5] font-bold">[{pkt.tag}]</span>{' '}
                    <span className={color}>{pkt.detail}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
});
