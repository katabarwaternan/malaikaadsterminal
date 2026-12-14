import React, { memo, useState } from 'react';
import {
  SocialAccountSupervision,
  SocialLookout,
  SocialMentionIntercept,
} from '../types/terminal';
import { fmtUsd } from '../data/terminalDefaults';

export type SocialDrillType =
  | 'SHADOWBAN_DROP'
  | 'TOKEN_EXPIRING'
  | 'ADMIN_HIJACK'
  | 'IMPERSONATOR_WAVE';

interface SocialAccountsSupervisionPaneProps {
  accounts: SocialAccountSupervision[];
  lookouts: SocialLookout[];
  mentions: SocialMentionIntercept[];
  onRefreshToken: (accountId: string) => void;
  onToggle2FA: (accountId: string) => void;
  onToggleQuarantine: (accountId: string) => void;
  onUpdateSpendCap: (accountId: string, capUsd: number) => void;
  onToggleSocialLookout: (lookoutId: string) => void;
  onScanAllAccounts: () => void;
  onRefreshAllTokens: () => void;
  onResolveMention: (mentionId: string, action: 'BLOCK_HIDE' | 'ESCALATE_LEAD') => void;
  onSimulateSocialDrill: (type: SocialDrillType) => void;
}

export const SocialAccountsSupervisionPane: React.FC<SocialAccountsSupervisionPaneProps> = memo(({
  accounts,
  lookouts,
  mentions,
  onRefreshToken,
  onToggle2FA,
  onToggleQuarantine,
  onUpdateSpendCap,
  onToggleSocialLookout,
  onScanAllAccounts,
  onRefreshAllTokens,
  onResolveMention,
  onSimulateSocialDrill,
}) => {
  const [selectedAccountId, setSelectedAccountId] = useState<string>(
    accounts[0]?.id || 'h1'
  );
  const [mentionFilter, setMentionFilter] = useState<'OPEN' | 'ALL'>('OPEN');

  const selectedAcc =
    accounts.find((a) => a.id === selectedAccountId) || accounts[0] || null;

  const visibleMentions = mentions.filter((m) =>
    mentionFilter === 'OPEN' ? !m.resolved : true
  );

  return (
    <section
      id="pane-social-supervision"
      className="lg:col-span-12 bb-grid-cell flex flex-col border-[#0ABAB5]/60"
    >
      <div className="bb-header-bar px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="bb-key-tiffany">11</span>
          <span className="font-extrabold text-[#0ABAB5] tracking-wider">
            ACCOUNTS &amp; SOCIAL MEDIA SUPERVISION · OAUTH TOKENS, SHADOWBAN LOOKOUTS &amp; IMPERSONATOR SHIELD
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
          <button
            type="button"
            onClick={onScanAllAccounts}
            className="px-2 py-0.5 bg-[#00E676] hover:bg-[#00C853] text-black font-extrabold"
          >
            SCAN ALL ACCOUNTS
          </button>
          <button
            type="button"
            onClick={onRefreshAllTokens}
            className="px-2 py-0.5 bg-[#0ABAB5] hover:bg-[#81D8D0] text-black font-extrabold"
          >
            ROTATE ALL TOKENS
          </button>
          <button
            type="button"
            onClick={() => onSimulateSocialDrill('SHADOWBAN_DROP')}
            className="px-2 py-0.5 bg-[#1F1A10] hover:bg-[#FF9900] hover:text-black border border-[#FF9900]/60 text-[#FF9900] font-extrabold"
          >
            DRILL: SHADOWBAN
          </button>
          <button
            type="button"
            onClick={() => onSimulateSocialDrill('TOKEN_EXPIRING')}
            className="px-2 py-0.5 bg-[#1F1A10] hover:bg-[#FF9900] hover:text-black border border-[#FF9900]/60 text-[#FF9900] font-extrabold"
          >
            DRILL: TOKEN EXPIRY
          </button>
          <button
            type="button"
            onClick={() => onSimulateSocialDrill('ADMIN_HIJACK')}
            className="px-2 py-0.5 bg-[#1F1214] hover:bg-[#FF3B30] hover:text-black border border-[#FF3B30]/60 text-[#FF3B30] font-extrabold"
          >
            DRILL: ADMIN HIJACK
          </button>
          <button
            type="button"
            onClick={() => onSimulateSocialDrill('IMPERSONATOR_WAVE')}
            className="px-2 py-0.5 bg-[#1F1214] hover:bg-[#FF3B30] hover:text-black border border-[#FF3B30]/60 text-[#FF3B30] font-extrabold"
          >
            DRILL: SCAM IMPERSONATOR
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#1E2530] bg-[#040608]">
        {/* Col 1 (6 cols): Connected Social Media Accounts Matrix */}
        <div className="lg:col-span-6 p-2.5 flex flex-col">
          <div className="flex items-center justify-between text-[10px] mb-1.5">
            <span className="font-extrabold text-[#FF9900]">
              ACCOUNT SECURITY, OAUTH EXPIRY &amp; DAILY SPEND CAP WATCH
            </span>
            <span className="text-[#81D8D0] font-bold">
              {accounts.filter((a) => a.health === 'ONLINE').length}/{accounts.length} HEALTHY
            </span>
          </div>

          <div className="overflow-x-auto max-h-64 overflow-y-auto border border-[#161D26]">
            <table className="w-full text-left border-collapse text-[10px]">
              <thead>
                <tr className="bg-[#0C1016] text-gray-400 border-b border-[#1E2530]">
                  <th className="py-1 px-2">ACCOUNT / PLATFORM</th>
                  <th className="py-1 px-2 text-right">TOKEN TTL</th>
                  <th className="py-1 px-2 text-right">STRIKES / SBAN</th>
                  <th className="py-1 px-2 text-right">AUTH% / REACH</th>
                  <th className="py-1 px-2 text-right">SPEND / CAP</th>
                  <th className="py-1 px-2 text-center">SUPERVISE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#131921]">
                {accounts.map((acc) => {
                  const isSel = selectedAcc?.id === acc.id;
                  const tokenWarn = acc.tokenExpiresHrs <= 24;
                  const sbanWarn = acc.shadowbanRiskPct >= 30;
                  return (
                    <tr
                      key={acc.id}
                      onClick={() => setSelectedAccountId(acc.id)}
                      className={`cursor-pointer ${
                        isSel ? 'bg-[#0ABAB5]/15' : 'hover:bg-[#0D1218]'
                      }`}
                    >
                      <td className="py-1.5 px-2">
                        <div className="font-bold text-white flex items-center gap-1.5">
                          <span>{acc.handle}</span>
                          {!acc.twoFactorLocked && (
                            <span className="text-[#FF3B30] text-[8px] font-extrabold">
                              NO-2FA
                            </span>
                          )}
                        </div>
                        <div className="text-[9px] text-gray-400 uppercase">
                          {acc.platform} · {acc.followersK.toFixed(1)}K ·{' '}
                          <span
                            className={
                              acc.health === 'ONLINE'
                                ? 'text-[#00E676]'
                                : acc.health === 'THROTTLED'
                                  ? 'text-[#FF9900]'
                                  : 'text-[#FF3B30]'
                            }
                          >
                            {acc.health}
                          </span>
                        </div>
                      </td>
                      <td
                        className={`py-1.5 px-2 text-right font-extrabold ${
                          tokenWarn ? 'text-[#FF3B30]' : 'text-[#81D8D0]'
                        }`}
                      >
                        {acc.tokenExpiresHrs}h
                      </td>
                      <td className="py-1.5 px-2 text-right">
                        <span
                          className={
                            acc.policyStrikes > 0
                              ? 'text-[#FF3B30] font-extrabold'
                              : 'text-[#00E676]'
                          }
                        >
                          {acc.policyStrikes}/3
                        </span>
                        <span className="text-gray-500"> · </span>
                        <span
                          className={
                            sbanWarn ? 'text-[#FF3B30] font-extrabold' : 'text-gray-300'
                          }
                        >
                          {acc.shadowbanRiskPct}%
                        </span>
                      </td>
                      <td className="py-1.5 px-2 text-right">
                        <div className="text-white font-bold">
                          {acc.audienceAuthenticityPct.toFixed(1)}%
                        </div>
                        <div
                          className={`text-[9px] font-bold ${
                            acc.reachDeltaPct < 0 ? 'text-[#FF3B30]' : 'text-[#00E676]'
                          }`}
                        >
                          {acc.reachDeltaPct >= 0 ? '+' : ''}
                          {acc.reachDeltaPct.toFixed(1)}%
                        </div>
                      </td>
                      <td className="py-1.5 px-2 text-right">
                        <div className="text-white font-bold">
                          {fmtUsd(acc.dailySpentUsd)}
                        </div>
                        <div className="text-[9px] text-[#FF9900]">
                          CAP {fmtUsd(acc.dailySpendCapUsd)}
                        </div>
                      </td>
                      <td
                        className="py-1.5 px-2 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => onRefreshToken(acc.id)}
                            className="px-1.5 py-0.5 bg-[#12171E] hover:bg-[#0ABAB5] hover:text-black text-[#81D8D0] font-bold text-[9px]"
                          >
                            TOKEN
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleQuarantine(acc.id)}
                            className={`px-1.5 py-0.5 font-extrabold text-[9px] ${
                              acc.health === 'QUARANTINED'
                                ? 'bg-[#00E676] text-black'
                                : 'bg-[#1F1214] text-[#FF3B30] hover:bg-[#FF3B30] hover:text-black'
                            }`}
                          >
                            {acc.health === 'QUARANTINED' ? 'RESTORE' : 'ISOLATE'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Selected Account Deep Inspector Strip */}
          {selectedAcc && (
            <div className="mt-2 p-2 bg-[#0A0E14] border border-[#1E2530] flex flex-wrap items-center justify-between gap-2 text-[10px]">
              <div className="space-y-0.5">
                <div className="font-extrabold text-[#0ABAB5]">
                  INSPECTING: {selectedAcc.handle} ({selectedAcc.platform.toUpperCase()})
                </div>
                <div className="text-gray-400">
                  Rejection Rate: {selectedAcc.rejectionRatePct}% · Billing:{' '}
                  {selectedAcc.billingLinked ? 'LINKED' : 'MISSING'} · Last Audit:{' '}
                  {selectedAcc.lastAuditTs}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggle2FA(selectedAcc.id)}
                  className={`px-2 py-0.5 font-extrabold text-[9px] ${
                    selectedAcc.twoFactorLocked
                      ? 'bg-[#00E676]/20 text-[#00E676] border border-[#00E676]/50'
                      : 'bg-[#FF3B30] text-black'
                  }`}
                >
                  {selectedAcc.twoFactorLocked ? '2FA HARDWARE LOCKED' : 'ENABLE 2FA LOCK'}
                </button>
                <div className="flex items-center gap-1 bg-black border border-[#2D3748] px-1.5 py-0.5">
                  <span className="text-gray-400 text-[9px]">CAP $</span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSpendCap(
                        selectedAcc.id,
                        Math.max(50, selectedAcc.dailySpendCapUsd - 50)
                      )
                    }
                    className="px-1 text-white font-bold"
                  >
                    -
                  </button>
                  <span className="text-[#FF9900] font-extrabold">
                    {selectedAcc.dailySpendCapUsd}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSpendCap(selectedAcc.id, selectedAcc.dailySpendCapUsd + 50)
                    }
                    className="px-1 text-white font-bold"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Col 2 (3 cols): Social Media Account Lookouts */}
        <div className="lg:col-span-3 p-2.5 flex flex-col space-y-2">
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-extrabold text-[#0ABAB5]">
              SOCIAL ACCOUNT LOOKOUTS
            </span>
            <span className="text-[#00E676] font-bold">
              {lookouts.filter((l) => l.armed).length}/{lookouts.length} ARMED
            </span>
          </div>

          <div className="space-y-1.5 max-h-72 overflow-y-auto">
            {lookouts.map((lk) => (
              <div
                key={lk.id}
                className={`p-2 border text-[10px] space-y-1 ${
                  lk.status === 'TRIGGERED'
                    ? 'bg-[#1D0E12] border-[#FF3B30]'
                    : 'bg-[#090D12] border-[#1E2530]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white">{lk.name}</span>
                  <button
                    type="button"
                    onClick={() => onToggleSocialLookout(lk.id)}
                    className={`px-1.5 py-0.5 font-extrabold text-[9px] shrink-0 ${
                      lk.armed
                        ? 'bg-[#00E676] text-black'
                        : 'bg-[#1F2937] text-gray-400'
                    }`}
                  >
                    {lk.armed ? 'ARMED' : 'OFF'}
                  </button>
                </div>
                <div className="flex items-center justify-between text-[9px] text-gray-400">
                  <span>{lk.scope}</span>
                  <span
                    className={`font-extrabold ${
                      lk.status === 'TRIGGERED' ? 'text-[#FF3B30]' : 'text-[#00E676]'
                    }`}
                  >
                    {lk.status} ({lk.hits})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Col 3 (3 cols): Brand Mention, Comment & Impersonator Interceptor */}
        <div className="lg:col-span-3 p-2.5 flex flex-col">
          <div className="flex items-center justify-between text-[10px] mb-1.5">
            <span className="font-extrabold text-[#FF9900]">
              MENTION &amp; SCAM INTERCEPTOR
            </span>
            <div className="flex items-center gap-1">
              {(['OPEN', 'ALL'] as const).map((mf) => (
                <button
                  key={mf}
                  type="button"
                  onClick={() => setMentionFilter(mf)}
                  className={`px-1.5 py-0.5 font-bold text-[9px] ${
                    mentionFilter === mf
                      ? 'bg-[#FF9900] text-black'
                      : 'bg-[#12171E] text-gray-400'
                  }`}
                >
                  {mf}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 max-h-72 overflow-y-auto">
            {visibleMentions.length === 0 ? (
              <div className="text-center text-gray-500 text-[10px] py-10 border border-dashed border-[#1E2530]">
                INBOX CLEAR — NO UNRESOLVED MENTIONS OR IMPERSONATORS
              </div>
            ) : (
              visibleMentions.map((m) => (
                <div
                  key={m.id}
                  className={`p-2 border text-[10px] space-y-1 ${
                    m.resolved
                      ? 'bg-[#080B0F] border-[#161D26] opacity-60'
                      : m.category === 'IMPERSONATOR_SCAM' || m.category === 'SPAM_BOT'
                        ? 'bg-[#1A0D10] border-[#FF3B30]/70'
                        : 'bg-[#0A1116] border-[#0ABAB5]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`font-extrabold text-[9px] ${
                        m.category === 'IMPERSONATOR_SCAM' || m.category === 'SPAM_BOT'
                          ? 'text-[#FF3B30]'
                          : 'text-[#00E676]'
                      }`}
                    >
                      {m.category}
                    </span>
                    <span className="text-[9px] text-gray-500">
                      {m.platform.toUpperCase()} · {m.ts}
                    </span>
                  </div>
                  <div className="text-white font-bold">
                    {m.author} → <span className="text-[#81D8D0]">{m.targetHandle}</span>
                  </div>
                  <div className="text-gray-300 text-[10px]">{m.snippet}</div>
                  {!m.resolved && (
                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => onResolveMention(m.id, 'BLOCK_HIDE')}
                        className="px-2 py-0.5 bg-[#FF3B30] text-black font-extrabold text-[9px]"
                      >
                        HIDE &amp; BLOCK
                      </button>
                      <button
                        type="button"
                        onClick={() => onResolveMention(m.id, 'ESCALATE_LEAD')}
                        className="px-2 py-0.5 bg-[#00E676] text-black font-extrabold text-[9px]"
                      >
                        ROUTE TO SALES
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
});
