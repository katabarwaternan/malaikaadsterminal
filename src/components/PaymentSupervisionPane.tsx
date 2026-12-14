import React, { memo, useState } from 'react';
import {
  PaymentLookout,
  PaymentRail,
  SupervisedPayment,
} from '../types/terminal';
import { fmtUgx, fmtUsd } from '../data/terminalDefaults';

export type PaymentDrillType =
  | 'MOMO_TIMEOUT'
  | 'DOUBLE_CHARGE'
  | 'FX_SLIPPAGE'
  | 'DRAIN_ATTEMPT';

interface PaymentSupervisionPaneProps {
  rails: PaymentRail[];
  payments: SupervisedPayment[];
  lookouts: PaymentLookout[];
  fxRate: number;
  onToggleRailFreeze: (railId: string) => void;
  onToggleLookout: (lookoutId: string) => void;
  onPaymentAction: (
    ref: string,
    action: 'VERIFY' | 'FREEZE' | 'REFUND'
  ) => void;
  onRunFraudSweep: () => void;
  onSimulatePaymentDrill: (type: PaymentDrillType) => void;
}

export const PaymentSupervisionPane: React.FC<PaymentSupervisionPaneProps> = memo(({
  rails,
  payments,
  lookouts,
  fxRate,
  onToggleRailFreeze,
  onToggleLookout,
  onPaymentAction,
  onRunFraudSweep,
  onSimulatePaymentDrill,
}) => {
  const [filter, setFilter] = useState<
    'ALL' | 'FLAGGED' | 'IN_FLIGHT' | 'VERIFIED' | 'FROZEN'
  >('ALL');

  const filteredPayments = payments.filter((p) => {
    if (filter === 'FLAGGED') {
      return p.status === 'HELD_REVIEW' || p.status === 'FLAGGED_FRAUD';
    }
    if (filter === 'IN_FLIGHT') return p.status === 'IN_FLIGHT';
    if (filter === 'VERIFIED') return p.status === 'VERIFIED';
    if (filter === 'FROZEN') return p.status === 'FROZEN';
    return true;
  });

  const flaggedCount = payments.filter(
    (p) =>
      p.status === 'HELD_REVIEW' ||
      p.status === 'FLAGGED_FRAUD' ||
      p.status === 'FROZEN'
  ).length;

  return (
    <section
      id="pane-payment-supervision"
      className="lg:col-span-12 bb-grid-cell flex flex-col border-[#FF9900]/50"
    >
      <div className="bb-header-bar px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="bb-key">10</span>
          <span className="font-extrabold text-[#FF9900] tracking-wider">
            PAYMENT SUPERVISION · MOMO / CARD RAILS, ESCROW LOOKOUTS &amp; FRAUD GUARD
          </span>
          <span className="text-[10px] text-[#81D8D0] font-bold">
            FX ANCHOR: {fxRate.toLocaleString()} UGX/USD
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
          <button
            type="button"
            onClick={onRunFraudSweep}
            className="px-2 py-0.5 bg-[#0ABAB5] hover:bg-[#81D8D0] text-black font-extrabold"
          >
            RUN FRAUD SWEEP
          </button>
          <button
            type="button"
            onClick={() => onSimulatePaymentDrill('MOMO_TIMEOUT')}
            className="px-2 py-0.5 bg-[#1F1A10] hover:bg-[#FF9900] hover:text-black border border-[#FF9900]/60 text-[#FF9900] font-extrabold"
          >
            DRILL: MOMO ORPHAN
          </button>
          <button
            type="button"
            onClick={() => onSimulatePaymentDrill('DOUBLE_CHARGE')}
            className="px-2 py-0.5 bg-[#1F1214] hover:bg-[#FF3B30] hover:text-black border border-[#FF3B30]/60 text-[#FF3B30] font-extrabold"
          >
            DRILL: DOUBLE CHARGE
          </button>
          <button
            type="button"
            onClick={() => onSimulatePaymentDrill('FX_SLIPPAGE')}
            className="px-2 py-0.5 bg-[#1F1A10] hover:bg-[#FF9900] hover:text-black border border-[#FF9900]/60 text-[#FF9900] font-extrabold"
          >
            DRILL: FX DRIFT
          </button>
          <button
            type="button"
            onClick={() => onSimulatePaymentDrill('DRAIN_ATTEMPT')}
            className="px-2 py-0.5 bg-[#1F1214] hover:bg-[#FF3B30] hover:text-black border border-[#FF3B30]/60 text-[#FF3B30] font-extrabold"
          >
            DRILL: VELOCITY DRAIN
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#1E2530] bg-[#040608]">
        {/* Col 1 (4 cols): Payment Rail Watchdog */}
        <div className="lg:col-span-4 p-2.5 space-y-2">
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-extrabold text-[#81D8D0]">
              LIVE GATEWAY RAILS &amp; DAILY CAPACITY
            </span>
            <span className="text-[#00E676] font-bold">
              {rails.filter((r) => r.status === 'ONLINE').length}/{rails.length} ONLINE
            </span>
          </div>

          <div className="space-y-1.5">
            {rails.map((rail) => {
              const capPct = Math.min(
                100,
                Math.round((rail.dailyVolumeUsd / Math.max(1, rail.dailyLimitUsd)) * 100)
              );
              return (
                <div
                  key={rail.id}
                  className="p-2 bg-[#0A0E14] border border-[#1E2530] text-[10px] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="font-extrabold text-white">{rail.name}</span>
                      <span className="text-gray-400 ml-1.5">({rail.currency})</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-1.5 py-0.5 font-extrabold text-[9px] ${
                          rail.status === 'ONLINE'
                            ? 'bg-[#00E676]/20 text-[#00E676]'
                            : rail.status === 'DEGRADED'
                              ? 'bg-[#FF9900]/20 text-[#FF9900]'
                              : 'bg-[#FF3B30]/20 text-[#FF3B30]'
                        }`}
                      >
                        {rail.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleRailFreeze(rail.id)}
                        className={`px-1.5 py-0.5 font-extrabold text-[9px] ${
                          rail.status === 'FROZEN'
                            ? 'bg-[#00E676] text-black'
                            : 'bg-[#1F1214] text-[#FF3B30] hover:bg-[#FF3B30] hover:text-black'
                        }`}
                      >
                        {rail.status === 'FROZEN' ? 'UNFREEZE' : 'FREEZE'}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[9px] text-gray-400">
                    <span>
                      OK: <strong className="text-[#00E676]">{rail.successRate.toFixed(1)}%</strong> ·{' '}
                      {rail.avgClearMs}ms · {rail.pendingCount} pending
                    </span>
                    <span className="text-[#FF9900]">
                      {fmtUsd(rail.dailyVolumeUsd)} / {fmtUsd(rail.dailyLimitUsd)}
                    </span>
                  </div>

                  <div className="w-full h-1 bg-[#141B24]">
                    <div
                      className={`h-full ${
                        capPct > 85 ? 'bg-[#FF3B30]' : 'bg-[#0ABAB5]'
                      }`}
                      style={{ width: `${capPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Col 2 (5 cols): Payment Authorization & Fraud Supervision Queue */}
        <div className="lg:col-span-5 p-2.5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] mb-1.5">
            <span className="font-extrabold text-[#FF9900]">
              TRANSACTION SUPERVISION QUEUE ({flaggedCount} REVIEW)
            </span>
            <div className="flex items-center gap-1">
              {(['ALL', 'FLAGGED', 'IN_FLIGHT', 'VERIFIED', 'FROZEN'] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`px-1.5 py-0.5 font-bold text-[9px] ${
                      filter === tab
                        ? 'bg-[#FF9900] text-black'
                        : 'bg-[#12171E] text-gray-400 hover:text-white'
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="overflow-x-auto max-h-64 overflow-y-auto border border-[#161D26]">
            <table className="w-full text-left border-collapse text-[10px]">
              <thead>
                <tr className="bg-[#0C1016] text-gray-400 border-b border-[#1E2530]">
                  <th className="py-1 px-2">REF / RAIL</th>
                  <th className="py-1 px-2">ENTITY / NOTE</th>
                  <th className="py-1 px-2 text-right">AMOUNT</th>
                  <th className="py-1 px-2 text-right">RISK</th>
                  <th className="py-1 px-2 text-center">SUPERVISE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#131921]">
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-gray-500">
                      NO TRANSACTIONS MATCH FILTER
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((tx) => (
                    <tr key={tx.ref} className="hover:bg-[#0D1218]">
                      <td className="py-1.5 px-2">
                        <div className="font-bold text-[#81D8D0]">{tx.ref}</div>
                        <div className="text-[9px] text-gray-500">
                          {tx.rail} · {tx.ts}
                        </div>
                      </td>
                      <td className="py-1.5 px-2">
                        <div className="text-white font-semibold truncate max-w-[140px]">
                          {tx.payer}
                        </div>
                        <div className="text-[9px] text-gray-400 truncate max-w-[150px]">
                          {tx.flagReason || tx.type}
                        </div>
                      </td>
                      <td className="py-1.5 px-2 text-right font-bold text-white">
                        <div>{fmtUsd(tx.usd)}</div>
                        <div className="text-[9px] text-gray-400">{fmtUgx(tx.usd)}</div>
                      </td>
                      <td className="py-1.5 px-2 text-right">
                        <span
                          className={`font-extrabold ${
                            tx.riskScore >= 65
                              ? 'text-[#FF3B30]'
                              : tx.riskScore >= 25
                                ? 'text-[#FF9900]'
                                : 'text-[#00E676]'
                          }`}
                        >
                          {tx.riskScore}/100
                        </span>
                        <div className="text-[8px] text-gray-400">{tx.status}</div>
                      </td>
                      <td className="py-1.5 px-2 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {tx.status !== 'VERIFIED' && (
                            <button
                              type="button"
                              onClick={() => onPaymentAction(tx.ref, 'VERIFY')}
                              className="px-1.5 py-0.5 bg-[#00E676] text-black font-extrabold text-[9px]"
                            >
                              APPROVE
                            </button>
                          )}
                          {tx.status !== 'FROZEN' && (
                            <button
                              type="button"
                              onClick={() => onPaymentAction(tx.ref, 'FREEZE')}
                              className="px-1.5 py-0.5 bg-[#1F1214] hover:bg-[#FF3B30] hover:text-black text-[#FF3B30] font-extrabold text-[9px]"
                            >
                              HOLD
                            </button>
                          )}
                          {(tx.status === 'FLAGGED_FRAUD' || tx.status === 'FROZEN') && (
                            <button
                              type="button"
                              onClick={() => onPaymentAction(tx.ref, 'REFUND')}
                              className="px-1.5 py-0.5 bg-[#FF9900] text-black font-extrabold text-[9px]"
                            >
                              REVERT
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Col 3 (3 cols): Automated Financial Lookouts */}
        <div className="lg:col-span-3 p-2.5 flex flex-col space-y-2">
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-extrabold text-[#0ABAB5]">
              ACTIVE PAYMENT LOOKOUTS
            </span>
            <span className="text-[#00E676] font-bold">
              {lookouts.filter((l) => l.armed).length}/{lookouts.length} ARMED
            </span>
          </div>

          <div className="space-y-1.5 max-h-64 overflow-y-auto">
            {lookouts.map((lk) => (
              <div
                key={lk.id}
                className={`p-2 border text-[10px] space-y-1 ${
                  lk.status === 'ALERTING'
                    ? 'bg-[#1D0E12] border-[#FF3B30]'
                    : 'bg-[#090D12] border-[#1E2530]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white">{lk.name}</span>
                  <button
                    type="button"
                    onClick={() => onToggleLookout(lk.id)}
                    className={`px-1.5 py-0.5 font-extrabold text-[9px] shrink-0 ${
                      lk.armed
                        ? 'bg-[#00E676] text-black'
                        : 'bg-[#1F2937] text-gray-400'
                    }`}
                  >
                    {lk.armed ? 'ARMED' : 'OFF'}
                  </button>
                </div>
                <div className="text-[9px] text-gray-400">{lk.description}</div>
                <div className="flex items-center justify-between text-[9px]">
                  <span
                    className={`font-extrabold ${
                      lk.status === 'ALERTING' ? 'text-[#FF3B30]' : 'text-[#00E676]'
                    }`}
                  >
                    {lk.status}
                  </span>
                  <span className="text-gray-500">HITS: {lk.hits}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});
