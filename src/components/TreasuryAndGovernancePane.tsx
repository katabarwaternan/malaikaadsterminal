import React, { memo } from 'react';
import { AuditEntry, SettlementTx } from '../types/terminal';
import { fmtUgx, fmtUsd, GOV_STAGES } from '../data/terminalDefaults';

interface TreasuryAndGovernancePaneProps {
  ledger: SettlementTx[];
  govStageIdx: number;
  bannedToken: string | null;
  hasUtm: boolean;
  auditLogs: AuditEntry[];
  onTopUp: (usd: number) => void;
  onAdvanceGovGate: () => void;
  onClearAuditLogs: () => void;
}

export const TreasuryAndGovernancePane: React.FC<TreasuryAndGovernancePaneProps> = memo(({
  ledger,
  govStageIdx,
  bannedToken,
  hasUtm,
  auditLogs,
  onTopUp,
  onAdvanceGovGate,
  onClearAuditLogs,
}) => {
  return (
    <div className="lg:col-span-3 flex flex-col gap-2">
      {/* Panel 5: Treasury & Settlement Ledger */}
      <section id="pane-treasury" className="bb-grid-cell flex flex-col">
        <div className="bb-header-bar px-2.5 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bb-key">5</span>
            <span className="font-extrabold text-[#FF9900] tracking-wider">
              TREASURY &amp; SETTLEMENT LEDGER
            </span>
          </div>
          <button
            type="button"
            onClick={() => onTopUp(250)}
            className="px-2 py-0.5 bg-[#0ABAB5] hover:bg-[#81D8D0] text-black font-extrabold text-[10px]"
          >
            +TOPUP $250
          </button>
        </div>

        <div className="overflow-x-auto max-h-48 overflow-y-auto">
          <table className="w-full text-left border-collapse text-[10px]">
            <thead>
              <tr className="bg-[#0E1319] text-gray-400 border-b border-[#1F2937]">
                <th className="py-1 px-2">REF</th>
                <th className="py-1 px-2">NODE / METHOD</th>
                <th className="py-1 px-2 text-right">AMOUNT</th>
                <th className="py-1 px-2 text-right">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#161D26]">
              {ledger.map((tx) => (
                <tr key={tx.ref + tx.timestamp} className="hover:bg-[#111720]">
                  <td className="py-1.5 px-2 font-bold text-[#81D8D0]">{tx.ref}</td>
                  <td className="py-1.5 px-2">
                    <div className="text-white font-semibold truncate max-w-[130px]">
                      {tx.node}
                    </div>
                    <div className="text-[9px] text-gray-500">
                      {tx.method} · {tx.timestamp}
                    </div>
                  </td>
                  <td className="py-1.5 px-2 text-right font-bold text-white">
                    <div>{fmtUsd(tx.usd)}</div>
                    <div className="text-[9px] text-gray-400">{fmtUgx(tx.usd)}</div>
                  </td>
                  <td className="py-1.5 px-2 text-right">
                    <span
                      className={`px-1.5 py-0.5 font-extrabold text-[9px] ${
                        tx.status === 'SETTLED'
                          ? 'bg-[#00E676]/20 text-[#00E676]'
                          : tx.status === 'FROZEN'
                            ? 'bg-[#FF3B30]/20 text-[#FF3B30]'
                            : 'bg-[#FF9900]/20 text-[#FF9900]'
                      }`}
                    >
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Panel 6: Governance & Approval Pipeline */}
      <section id="pane-qa" className="bb-grid-cell flex flex-col">
        <div className="bb-header-bar px-2.5 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bb-key-tiffany">6</span>
            <span className="font-extrabold text-[#0ABAB5] tracking-wider">
              GOVERNANCE &amp; QA PIPELINE
            </span>
          </div>
          <button
            type="button"
            onClick={onAdvanceGovGate}
            className="px-2 py-0.5 bg-[#FF9900] text-black font-extrabold text-[10px]"
          >
            ADVANCE GATE →
          </button>
        </div>

        <div className="p-2.5 space-y-2 text-[11px]">
          <div className="grid grid-cols-2 gap-1.5">
            {GOV_STAGES.map((st, idx) => {
              const isCur = idx === govStageIdx;
              const isDone = idx < govStageIdx;
              return (
                <div
                  key={st}
                  className={`p-1.5 border text-center text-[10px] font-extrabold ${
                    isCur
                      ? 'bg-[#FF9900] text-black border-[#FF9900]'
                      : isDone
                        ? 'bg-[#0ABAB5]/20 text-[#81D8D0] border-[#0ABAB5]'
                        : 'bg-[#050709] text-gray-500 border-[#1E2530]'
                  }`}
                >
                  0{idx + 1}. {st}
                </div>
              );
            })}
          </div>

          <div className="p-2 bg-[#050709] border border-[#1E2530] space-y-1 text-[10px]">
            <div className="text-[#81D8D0] font-extrabold">
              AUTOMATED PRE-FLIGHT QA TELEMETRY
            </div>
            <div className={bannedToken ? 'text-[#FF3B30] font-bold' : 'text-[#00E676]'}>
              {bannedToken
                ? `ALERT: Restricted token "${bannedToken}" detected in copy`
                : 'PASS: Policy Linter — Zero banned claims'}
            </div>
            <div className={hasUtm ? 'text-[#00E676]' : 'text-[#FF9900] font-bold'}>
              {hasUtm
                ? 'PASS: UTM Attribution — Active & reachable'
                : 'WARN: Missing utm_source / utm_campaign parameters'}
            </div>
            <div className="text-[#00E676]">
              PASS: Safe-Zone Guardrails — 9:16 &amp; 4:5 verified
            </div>
            <div className="text-[#00E676]">
              PASS: Brand Governance — Malaika Identity Locked
            </div>
          </div>
        </div>
      </section>

      {/* Panel 7: Live Supervisor Audit Stream */}
      <section className="bb-grid-cell flex-1 flex flex-col">
        <div className="bb-header-bar px-2.5 py-1.5 flex items-center justify-between">
          <span className="font-extrabold text-gray-300 tracking-wider">
            LIVE TERMINAL AUDIT STREAM
          </span>
          <button
            type="button"
            onClick={onClearAuditLogs}
            className="text-[10px] text-[#FF9900] hover:text-white font-bold"
          >
            CLEAR LOG
          </button>
        </div>
        <div className="p-2 space-y-1 max-h-48 overflow-y-auto text-[10px] font-mono bg-[#030405]">
          {auditLogs.length === 0 ? (
            <div className="text-gray-600 py-4 text-center">
              AUDIT BUFFER EMPTY — MONITORING ACTIVE
            </div>
          ) : (
            auditLogs.map((entry) => {
              const color =
                entry.tone === 'crit'
                  ? 'text-[#FF3B30] font-bold'
                  : entry.tone === 'warn'
                    ? 'text-[#FF9900]'
                    : entry.tone === 'ok'
                      ? 'text-[#00E676]'
                      : 'text-[#81D8D0]';
              return (
                <div key={entry.id} className="border-b border-[#11161C] pb-0.5">
                  <span className="text-gray-500">[{entry.ts}]</span>{' '}
                  <span className={color}>{entry.msg}</span>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
});
