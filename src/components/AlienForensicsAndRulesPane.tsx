import React, { memo, useEffect, useRef, useState } from 'react';
import {
  EndpointProbe,
  IncidentTicket,
  WatchdogRule,
} from '../types/terminal';

interface AlienForensicsAndRulesPaneProps {
  endpoints: EndpointProbe[];
  rules: WatchdogRule[];
  incidents: IncidentTicket[];
  fpsHistory: number[];
  mutationRateHistory: number[];
  domIntegrityHash: string;
  jsHeapMb: number | null;
  onPingEndpoint: (endpointId: string) => void;
  onToggleRule: (ruleId: string) => void;
  onAddRule: (
    name: string,
    metric: WatchdogRule['metric'],
    threshold: number,
    severity: WatchdogRule['severity'],
    autoAction: WatchdogRule['autoAction']
  ) => void;
  onNeutralizeIncident: (incidentId: string) => void;
  onAcknowledgeIncident: (incidentId: string) => void;
  onClearResolvedIncidents: () => void;
}

export const AlienForensicsAndRulesPane: React.FC<AlienForensicsAndRulesPaneProps> = memo(({
  endpoints,
  rules,
  incidents,
  fpsHistory,
  mutationRateHistory,
  domIntegrityHash,
  jsHeapMb,
  onPingEndpoint,
  onToggleRule,
  onAddRule,
  onNeutralizeIncident,
  onAcknowledgeIncident,
  onClearResolvedIncidents,
}) => {
  const oscCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showAddRule, setShowAddRule] = useState(false);
  const [ruleName, setRuleName] = useState('');
  const [ruleMetric, setRuleMetric] = useState<WatchdogRule['metric']>('LATENCY_MS');
  const [ruleThreshold, setRuleThreshold] = useState('150');
  const [ruleSeverity, setRuleSeverity] = useState<WatchdogRule['severity']>('DEFCON-2');
  const [ruleAction, setRuleAction] = useState<WatchdogRule['autoAction']>('ALERT_ONLY');

  useEffect(() => {
    const canvas = oscCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(110 * dpr);
    if (rect.width > 0 && (canvas.width !== targetW || canvas.height !== targetH)) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#020304';
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = '#111821';
    ctx.lineWidth = 1;
    for (let y = 20; y < h; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Plot FPS (Emerald)
    if (fpsHistory.length > 1) {
      const stepX = (w - 16) / (fpsHistory.length - 1);
      ctx.beginPath();
      fpsHistory.forEach((fps, i) => {
        const x = 8 + i * stepX;
        const y = h - 12 - (Math.min(65, Math.max(10, fps)) / 65) * (h - 28);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = '#00E676';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // Plot DOM Mutation Velocity (Amber)
    if (mutationRateHistory.length > 1) {
      const maxMut = Math.max(15, ...mutationRateHistory);
      const stepX = (w - 16) / (mutationRateHistory.length - 1);
      ctx.beginPath();
      mutationRateHistory.forEach((m, i) => {
        const x = 8 + i * stepX;
        const y = h - 12 - (m / maxMut) * (h - 28);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = '#FF9900';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    const latestFps = fpsHistory[fpsHistory.length - 1] ?? 60;
    const latestMut = mutationRateHistory[mutationRateHistory.length - 1] ?? 0;
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.fillStyle = '#00E676';
    ctx.fillText(`FPS: ${latestFps}`, 8, 12);
    ctx.fillStyle = '#FF9900';
    ctx.fillText(`DOM/s: ${latestMut}`, 72, 12);

    ctx.restore();
  }, [fpsHistory, mutationRateHistory]);

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleName.trim()) return;
    onAddRule(
      ruleName.trim(),
      ruleMetric,
      parseFloat(ruleThreshold) || 100,
      ruleSeverity,
      ruleAction
    );
    setRuleName('');
    setShowAddRule(false);
  };

  return (
    <section
      id="pane-forensics"
      className="lg:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-2"
    >
      {/* Pane 8 (5 cols): Deep Network, API Waterfall & System Vitals Oscilloscope */}
      <div className="lg:col-span-5 bb-grid-cell flex flex-col">
        <div className="bb-header-bar px-2.5 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bb-key">8</span>
            <span className="font-extrabold text-[#FF9900] tracking-wider">
              API WATERFALL PROBE &amp; SYSTEM VITALS OSCILLOSCOPE
            </span>
          </div>
          <span className="text-[10px] text-[#00E676] font-bold">
            HASH: {domIntegrityHash}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[10px]">
            <thead>
              <tr className="bg-[#0E1319] text-gray-400 border-b border-[#1F2937]">
                <th className="py-1.5 px-2">ENDPOINT / PROTOCOL</th>
                <th className="py-1.5 px-2 text-right">CODE</th>
                <th className="py-1.5 px-2 text-right">TTFB / P95</th>
                <th className="py-1.5 px-2 text-right">RPS</th>
                <th className="py-1.5 px-2 text-center">PROBE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#161D26]">
              {endpoints.map((ep) => {
                const barWidth = Math.min(100, Math.max(8, (ep.latencyMs / 250) * 100));
                return (
                  <tr key={ep.id} className="hover:bg-[#111720]">
                    <td className="py-1.5 px-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#FF9900] font-extrabold">{ep.method}</span>
                        <span className="text-white font-semibold">{ep.endpoint}</span>
                      </div>
                      <div className="w-full h-1 bg-[#141A22] mt-1">
                        <div
                          className={`h-full ${
                            ep.health === 'CRITICAL'
                              ? 'bg-[#FF3B30]'
                              : ep.health === 'DEGRADED'
                                ? 'bg-[#FF9900]'
                                : 'bg-[#0ABAB5]'
                          }`}
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </td>
                    <td
                      className={`py-1.5 px-2 text-right font-extrabold ${
                        ep.status >= 500
                          ? 'text-[#FF3B30]'
                          : ep.status >= 400
                            ? 'text-[#FF9900]'
                            : 'text-[#00E676]'
                      }`}
                    >
                      {ep.status}
                    </td>
                    <td className="py-1.5 px-2 text-right text-[#81D8D0]">
                      {ep.latencyMs}ms / {ep.p95Ms}ms
                    </td>
                    <td className="py-1.5 px-2 text-right text-gray-300">{ep.rps}/s</td>
                    <td className="py-1.5 px-2 text-center">
                      <button
                        type="button"
                        onClick={() => onPingEndpoint(ep.id)}
                        className="px-2 py-0.5 bg-[#12171E] hover:bg-[#0ABAB5] hover:text-black border border-[#2D3748] text-[#81D8D0] font-bold text-[9px]"
                      >
                        PING
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Oscilloscope & Integrity Strip */}
        <div className="p-2.5 border-t border-[#1E2530] bg-[#050709] space-y-1.5">
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-[#81D8D0] font-bold">
              RENDER ENGINE OSCILLOSCOPE (FRAME RATE &amp; DOM VELOCITY)
            </span>
            <span className="text-gray-400">
              {jsHeapMb !== null ? `JS HEAP: ${jsHeapMb.toFixed(1)} MB` : 'SANDBOX INTEGRITY: SEALED'}
            </span>
          </div>
          <canvas
            ref={oscCanvasRef}
            height={110}
            className="w-full h-[110px] block border border-[#1A222C]"
          />
        </div>
      </div>

      {/* Pane 9 (7 cols): Autonomous Watchdog Rules & Incident Command Queue */}
      <div className="lg:col-span-7 bb-grid-cell flex flex-col">
        <div className="bb-header-bar px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="bb-key-tiffany">9</span>
            <span className="font-extrabold text-[#0ABAB5] tracking-wider">
              AUTONOMOUS WATCHDOG RULES &amp; INCIDENT ESCALATION QUEUE
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowAddRule((s) => !s)}
              className="px-2 py-0.5 bg-[#FF9900] hover:bg-[#FFB84D] text-black font-extrabold text-[10px]"
            >
              {showAddRule ? 'CLOSE BUILDER' : '+ NEW ALERT RULE'}
            </button>
            <button
              type="button"
              onClick={onClearResolvedIncidents}
              className="px-2 py-0.5 bg-[#141A22] hover:bg-[#1E2631] border border-[#2D3748] text-gray-300 font-bold text-[10px]"
            >
              CLEAR RESOLVED
            </button>
          </div>
        </div>

        {/* Add Custom Rule Drawer */}
        {showAddRule && (
          <form
            onSubmit={handleCreateRule}
            className="p-2.5 bg-[#0D1218] border-b border-[#1E2530] grid grid-cols-2 sm:grid-cols-6 gap-1.5 text-[10px]"
          >
            <input
              type="text"
              value={ruleName}
              onChange={(e) => setRuleName(e.target.value)}
              placeholder="Rule name (e.g. Strict CPM Cap)"
              required
              className="col-span-2 bg-black border border-[#2D3748] px-2 py-1 text-white font-bold focus:outline-none focus:border-[#0ABAB5]"
            />
            <select
              value={ruleMetric}
              onChange={(e) => setRuleMetric(e.target.value as WatchdogRule['metric'])}
              className="bg-black border border-[#2D3748] px-1.5 py-1 text-[#FF9900] font-bold"
            >
              <option value="CPM_CEILING">CPM ($)</option>
              <option value="LATENCY_MS">LATENCY (ms)</option>
              <option value="RAGE_CLICKS">RAGE CLICKS</option>
              <option value="BOT_RPS">BOT RPS</option>
              <option value="WALLET_DRAIN">DRAIN ($)</option>
            </select>
            <input
              type="number"
              step="0.5"
              value={ruleThreshold}
              onChange={(e) => setRuleThreshold(e.target.value)}
              className="bg-black border border-[#2D3748] px-2 py-1 text-[#81D8D0] font-bold text-right"
            />
            <select
              value={ruleSeverity}
              onChange={(e) => setRuleSeverity(e.target.value as WatchdogRule['severity'])}
              className="bg-black border border-[#2D3748] px-1.5 py-1 text-white font-bold"
            >
              <option value="DEFCON-1">DEFCON-1</option>
              <option value="DEFCON-2">DEFCON-2</option>
              <option value="DEFCON-3">DEFCON-3</option>
            </select>
            <button
              type="submit"
              className="bg-[#00E676] text-black font-extrabold px-2 py-1"
            >
              ARM RULE
            </button>
            <div className="col-span-2 sm:col-span-6 flex items-center gap-2 text-gray-400">
              <span>AUTO-ACTION ON TRIGGER:</span>
              <select
                value={ruleAction}
                onChange={(e) => setRuleAction(e.target.value as WatchdogRule['autoAction'])}
                className="bg-black border border-[#2D3748] px-2 py-0.5 text-[#0ABAB5] font-bold"
              >
                <option value="ALERT_ONLY">ALERT &amp; LOG</option>
                <option value="CAP_BID">AUTO-CAP BID</option>
                <option value="RATE_LIMIT">RATE-LIMIT SUBNET</option>
                <option value="LOCK_ESCROW">FREEZE ESCROW VAULT</option>
              </select>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#1E2530] flex-1">
          {/* Active Watchdog Rules */}
          <div className="p-2 space-y-1.5 max-h-72 overflow-y-auto">
            <div className="text-[10px] font-extrabold text-[#FF9900] mb-1">
              ARMED THRESHOLD RULES ({rules.filter((r) => r.enabled).length}/{rules.length})
            </div>
            {rules.map((r) => (
              <div
                key={r.id}
                className="p-1.5 bg-[#0C1016] border border-[#1E2530] flex items-center justify-between gap-2 text-[10px]"
              >
                <div className="min-w-0">
                  <div className="font-bold text-white truncate">{r.name}</div>
                  <div className="text-[9px] text-gray-400">
                    {r.metric} {r.operator} {r.threshold} · {r.severity} · {r.autoAction}
                    {r.triggersCount > 0 && (
                      <span className="text-[#FF9900] ml-1">({r.triggersCount}x)</span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleRule(r.id)}
                  className={`px-2 py-0.5 font-extrabold text-[9px] shrink-0 ${
                    r.enabled ? 'bg-[#00E676] text-black' : 'bg-[#1F2937] text-gray-400'
                  }`}
                >
                  {r.enabled ? 'ARMED' : 'PAUSED'}
                </button>
              </div>
            ))}
          </div>

          {/* Incident Command Queue */}
          <div className="p-2 space-y-1.5 max-h-72 overflow-y-auto bg-[#040608]">
            <div className="flex items-center justify-between text-[10px] mb-1">
              <span className="font-extrabold text-[#0ABAB5]">
                INCIDENT COMMAND QUEUE ({incidents.filter((i) => i.status === 'ACTIVE').length} ACTIVE)
              </span>
            </div>
            {incidents.length === 0 ? (
              <div className="text-center text-gray-600 text-[10px] py-10 border border-dashed border-[#1E2530]">
                ALL SYSTEMS NOMINAL — ZERO ACTIVE INCIDENTS. RUN A DRILL ABOVE OR EXCEED A RULE THRESHOLD TO TEST ESCALATION.
              </div>
            ) : (
              incidents.map((inc) => (
                <div
                  key={inc.id}
                  className={`p-2 border text-[10px] space-y-1 ${
                    inc.status === 'ACTIVE'
                      ? 'bg-[#1B0D10] border-[#FF3B30]/70'
                      : 'bg-[#0B0F14] border-[#1E2530] opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`font-extrabold ${
                        inc.status === 'ACTIVE' ? 'text-[#FF3B30]' : 'text-[#00E676]'
                      }`}
                    >
                      {inc.severity} · {inc.title}
                    </span>
                    <span className="text-[9px] text-gray-500">{inc.ts}</span>
                  </div>
                  <div className="text-gray-300 text-[10px]">{inc.detail}</div>
                  <div className="text-[9px] text-[#81D8D0]">
                    SHIELD: {inc.autoActionTaken}
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span
                      className={`text-[9px] font-extrabold ${
                        inc.status === 'ACTIVE' ? 'text-[#FF9900]' : 'text-[#00E676]'
                      }`}
                    >
                      STATE: {inc.status}
                    </span>
                    {inc.status === 'ACTIVE' && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onNeutralizeIncident(inc.id)}
                          className="px-2 py-0.5 bg-[#00E676] text-black font-extrabold text-[9px]"
                        >
                          NEUTRALIZE
                        </button>
                        <button
                          type="button"
                          onClick={() => onAcknowledgeIncident(inc.id)}
                          className="px-2 py-0.5 bg-[#1F2937] text-white font-bold text-[9px]"
                        >
                          ACK
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
});
