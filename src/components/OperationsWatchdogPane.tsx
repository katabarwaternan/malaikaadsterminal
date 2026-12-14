import React, { memo, useState } from 'react';
import { fmtUgx, fmtUsd } from '../data/terminalDefaults';

interface PacingCampaign {
  id: string;
  name: string;
  network: string;
  spentUsd: number;
  budgetUsd: number;
  roas: number;
  minRoasFloor: number;
  autoGuard: boolean;
  status: 'PACING' | 'PAUSED' | 'OVER_CAP';
}

interface HeartbeatJob {
  id: string;
  job: string;
  interval: string;
  lastRun: string;
  status: 'OK' | 'SYNCING' | 'WARN';
  detail: string;
}

interface OperationsWatchdogPaneProps {
  onAuditLog: (msg: string, tone?: 'info' | 'warn' | 'ok' | 'crit') => void;
  onGenerateHandover: () => void;
}

export const OperationsWatchdogPane: React.FC<OperationsWatchdogPaneProps> = memo(({
  onAuditLog,
  onGenerateHandover,
}) => {
  const [campaigns, setCampaigns] = useState<PacingCampaign[]>([
    {
      id: 'cmp-1',
      name: 'SHOE-CAM-204 · @nakaserokicks',
      network: 'Meta + IG + TikTok',
      spentUsd: 192.5,
      budgetUsd: 250,
      roas: 4.8,
      minRoasFloor: 2.5,
      autoGuard: true,
      status: 'PACING',
    },
    {
      id: 'cmp-2',
      name: 'SHOE-CAM-319 · @kolololeather',
      network: 'IG + Facebook',
      spentUsd: 138.0,
      budgetUsd: 180,
      roas: 5.2,
      minRoasFloor: 3.0,
      autoGuard: true,
      status: 'PACING',
    },
    {
      id: 'cmp-3',
      name: 'KLA-STRIDE-LAUNCH · Multi-Net',
      network: 'Meta + TikTok',
      spentUsd: 74.0,
      budgetUsd: 100,
      roas: 3.6,
      minRoasFloor: 2.2,
      autoGuard: true,
      status: 'PACING',
    },
  ]);

  const [jobs, setJobs] = useState<HeartbeatJob[]>([
    {
      id: 'job-1',
      job: '2026 Rate Matrix Engine Sync',
      interval: 'Every 30s',
      lastRun: 'LIVE',
      status: 'OK',
      detail: '8/8 ad networks calibrated',
    },
    {
      id: 'job-2',
      job: 'MTN / Airtel MoMo Recon Cron',
      interval: 'Every 60s',
      lastRun: '12s ago',
      status: 'OK',
      detail: 'Zero orphan callbacks',
    },
    {
      id: 'job-3',
      job: 'Meta Graph & TikTok Webhook',
      interval: 'Stream',
      lastRun: 'LIVE',
      status: 'OK',
      detail: 'TLS 1.3 mTLS verified',
    },
    {
      id: 'job-4',
      job: 'SSL/TLS (*.malaikaads.ug)',
      interval: 'Daily',
      lastRun: '00:00 EAT',
      status: 'OK',
      detail: '84 days until renewal · DNSSEC OK',
    },
  ]);

  const toggleCampaignStatus = (id: string) => {
    setCampaigns((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const nextStatus = c.status === 'PAUSED' ? 'PACING' : 'PAUSED';
        onAuditLog(`PACING GUARD: ${c.name} -> ${nextStatus}`, nextStatus === 'PAUSED' ? 'warn' : 'ok');
        return { ...c, status: nextStatus };
      })
    );
  };

  const boostBudget = (id: string) => {
    setCampaigns((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const nextBudget = Math.round(c.budgetUsd * 1.2);
        onAuditLog(`BOOSTED BUDGET +20% for ${c.name} -> ${fmtUsd(nextBudget)}`, 'ok');
        return { ...c, budgetUsd: nextBudget };
      })
    );
  };

  const forceSyncAll = () => {
    setJobs((prev) =>
      prev.map((j) => ({ ...j, lastRun: 'JUST NOW', status: 'OK' }))
    );
    onAuditLog('FORCED FULL INFRASTRUCTURE, CRON & SSL HEARTBEAT SYNC (4/4 OK)', 'ok');
  };

  return (
    <section
      id="pane-operations-watchdog"
      className="lg:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-2"
    >
      {/* Campaign Pacing & ROAS Floor Guardrail */}
      <div className="lg:col-span-7 bb-grid-cell flex flex-col">
        <div className="bb-header-bar px-2.5 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bb-key">12</span>
            <span className="font-extrabold text-[#FF9900] tracking-wider">
              CAMPAIGN PACING, BURN VELOCITY &amp; ROAS FLOOR GUARDRAILS
            </span>
          </div>
          <button
            type="button"
            onClick={onGenerateHandover}
            className="px-2 py-0.5 bg-[#0ABAB5] hover:bg-[#81D8D0] text-black font-extrabold text-[10px]"
          >
            SHIFT HANDOVER BRIEF
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[10px]">
            <thead>
              <tr className="bg-[#0E1319] text-gray-400 border-b border-[#1F2937]">
                <th className="py-1.5 px-2">CAMPAIGN / NETWORK</th>
                <th className="py-1.5 px-2 text-right">SPENT / BUDGET</th>
                <th className="py-1.5 px-2 text-right">PACING</th>
                <th className="py-1.5 px-2 text-right">LIVE ROAS / FLOOR</th>
                <th className="py-1.5 px-2 text-center">GUARD CONTROLS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#161D26]">
              {campaigns.map((c) => {
                const pct = Math.min(100, Math.round((c.spentUsd / c.budgetUsd) * 100));
                return (
                  <tr key={c.id} className="hover:bg-[#0D1218]">
                    <td className="py-1.5 px-2">
                      <div className="font-bold text-white">{c.name}</div>
                      <div className="text-[9px] text-gray-400">{c.network}</div>
                    </td>
                    <td className="py-1.5 px-2 text-right">
                      <div className="text-white font-bold">
                        {fmtUsd(c.spentUsd)} / {fmtUsd(c.budgetUsd)}
                      </div>
                      <div className="text-[9px] text-gray-400">{fmtUgx(c.spentUsd)}</div>
                    </td>
                    <td className="py-1.5 px-2 text-right">
                      <div className="text-[#81D8D0] font-extrabold">{pct}%</div>
                      <div className="w-16 h-1 bg-[#141B24] ml-auto mt-0.5">
                        <div
                          className="h-full bg-[#0ABAB5]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-1.5 px-2 text-right">
                      <span className="text-[#00E676] font-extrabold">
                        {c.roas.toFixed(2)}x
                      </span>
                      <span className="text-gray-500"> / {c.minRoasFloor.toFixed(1)}x</span>
                    </td>
                    <td className="py-1.5 px-2 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => boostBudget(c.id)}
                          className="px-1.5 py-0.5 bg-[#12171E] hover:bg-[#0ABAB5] hover:text-black text-[#81D8D0] font-bold text-[9px]"
                        >
                          +20% CAP
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCampaignStatus(c.id)}
                          className={`px-1.5 py-0.5 font-extrabold text-[9px] ${
                            c.status === 'PAUSED'
                              ? 'bg-[#FF9900] text-black'
                              : 'bg-[#00E676]/20 text-[#00E676] hover:bg-[#FF3B30] hover:text-black'
                          }`}
                        >
                          {c.status === 'PAUSED' ? 'RESUME' : 'PAUSE'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Infrastructure, Cron & SSL Heartbeat Watchdog */}
      <div className="lg:col-span-5 bb-grid-cell flex flex-col">
        <div className="bb-header-bar px-2.5 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bb-key-tiffany">13</span>
            <span className="font-extrabold text-[#0ABAB5] tracking-wider">
              CRON, WEBHOOK &amp; SSL/DNS HEARTBEAT
            </span>
          </div>
          <button
            type="button"
            onClick={forceSyncAll}
            className="px-2 py-0.5 bg-[#FF9900] hover:bg-[#FFB84D] text-black font-extrabold text-[10px]"
          >
            FORCE SYNC ALL
          </button>
        </div>

        <div className="p-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {jobs.map((j) => (
            <div
              key={j.id}
              className="p-2 bg-[#090D12] border border-[#1E2530] text-[10px] space-y-0.5"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-bold text-white truncate">{j.job}</span>
                <span className="text-[#00E676] font-extrabold text-[9px]">{j.status}</span>
              </div>
              <div className="text-[9px] text-[#81D8D0]">{j.detail}</div>
              <div className="text-[9px] text-gray-500">
                {j.interval} · Last: {j.lastRun}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});
