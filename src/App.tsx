import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AdNetwork,
  AuditEntry,
  DefconLevel,
  EndpointProbe,
  HandleNode,
  HeatmapPoint,
  IncidentTicket,
  MicroPacket,
  PaymentLookout,
  PaymentRail,
  PlatformId,
  RadarBlip,
  SettlementTx,
  SocialAccountSupervision,
  SocialLookout,
  SocialMentionIntercept,
  SupervisedPayment,
  TreasuryState,
  VisitorSession,
  WatchdogRule,
} from './types/terminal';
import {
  fmtUgx,
  fmtUsd,
  FX_UGX_PER_USD,
  GOV_STAGES,
  INITIAL_ENDPOINTS,
  INITIAL_HANDLES,
  INITIAL_LEDGER,
  INITIAL_MENTION_INTERCEPTS,
  INITIAL_NETWORKS,
  INITIAL_PAYMENT_LOOKOUTS,
  INITIAL_PAYMENT_RAILS,
  INITIAL_RULES,
  INITIAL_SESSIONS,
  INITIAL_SOCIAL_LOOKOUTS,
  INITIAL_SOCIAL_SUPERVISION,
  INITIAL_SUPERVISED_PAYMENTS,
  INITIAL_TREASURY,
  nowEatMs,
  nowEatTime,
} from './data/terminalDefaults';
import { dispatchDesktopAlert, playSentryTone } from './utils/audioSentry';
import { TerminalHeader } from './components/TerminalHeader';
import { ExchangeAndHandlesPane } from './components/ExchangeAndHandlesPane';
import { CampaignDispatchPane } from './components/CampaignDispatchPane';
import { TreasuryAndGovernancePane } from './components/TreasuryAndGovernancePane';
import {
  AlienRadarAndTrafficPane,
  AnomalyDrillType,
} from './components/AlienRadarAndTrafficPane';
import { AlienForensicsAndRulesPane } from './components/AlienForensicsAndRulesPane';
import {
  PaymentDrillType,
  PaymentSupervisionPane,
} from './components/PaymentSupervisionPane';
import {
  SocialAccountsSupervisionPane,
  SocialDrillType,
} from './components/SocialAccountsSupervisionPane';
import { OperationsWatchdogPane } from './components/OperationsWatchdogPane';
import { SessionDvrModal } from './components/SessionDvrModal';

interface ExecModalState {
  title: string;
  lines: { label: string; value: string; tone?: 'amber' | 'cyan' | 'green' | 'red' | 'white' }[];
  note?: string;
}

export default function App() {
  // Core terminal & financial state
  const [treasury, setTreasury] = useState<TreasuryState>(INITIAL_TREASURY);
  const [networks, setNetworks] = useState<AdNetwork[]>(INITIAL_NETWORKS);
  const [handles, setHandles] = useState<HandleNode[]>(INITIAL_HANDLES);
  const [ledger, setLedger] = useState<SettlementTx[]>(INITIAL_LEDGER);
  const [cpmHistory, setCpmHistory] = useState<number[]>([
    11.1, 11.24, 11.18, 11.35, 11.42, 11.29, 11.51, 11.48, 11.62, 11.45, 11.58, 11.45,
  ]);
  const [lastTickedId, setLastTickedId] = useState<string | null>(null);
  const [lastTickUp, setLastTickUp] = useState<boolean>(true);

  // Campaign ticket state
  const [objective, setObjective] = useState('Sales & Direct Conversions');
  const [region, setRegion] = useState('Kampala, Nairobi · 21-45');
  const [headline, setHeadline] = useState('Launch Across Every Social Handle in One Click');
  const [copy, setCopy] = useState(
    'Connect your brand with verified audiences across Meta, Instagram, Facebook, and TikTok with real 2026 per-platform rates.'
  );
  const [url, setUrl] = useState(
    'https://malaikaads.ug/kampala-stride?utm_source=mlk_term&utm_campaign=launch'
  );
  const [baseBudgetUsd, setBaseBudgetUsd] = useState(20);
  const [allocationMode, setAllocationMode] = useState<'per_platform' | 'split'>('per_platform');
  const [flightDays, setFlightDays] = useState(5);
  const [govStageIdx, setGovStageIdx] = useState(0);

  // Alien surveillance, rules, incidents & diagnostics state
  const [acousticSentryOn, setAcousticSentryOn] = useState(true);
  const [desktopNotifyOn, setDesktopNotifyOn] = useState(false);
  const [autoShieldEnabled, setAutoShieldEnabled] = useState(true);
  const [lockdownMode, setLockdownMode] = useState(false);
  const [cmdFeedback, setCmdFeedback] = useState("READY · TYPE 'HELP' FOR SUPERVISOR COMMANDS");

  const [sessions, setSessions] = useState<VisitorSession[]>(INITIAL_SESSIONS);
  const [inspectedSessionId, setInspectedSessionId] = useState<string | null>(null);
  const [packets, setPackets] = useState<MicroPacket[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(() => [
    {
      id: 'init-1',
      ts: nowEatTime(),
      msg: 'MLK-TERM INITIALIZED · KAMPALA SUPERVISORY NODE ONLINE',
      tone: 'ok',
    },
    {
      id: 'init-2',
      ts: nowEatTime(),
      msg: 'OMNISCIENT RADAR, DOM INTEGRITY SEAL & RULE ENGINE ARMED',
      tone: 'ok',
    },
  ]);

  const [endpoints, setEndpoints] = useState<EndpointProbe[]>(INITIAL_ENDPOINTS);
  const [rules, setRules] = useState<WatchdogRule[]>(INITIAL_RULES);
  const [incidents, setIncidents] = useState<IncidentTicket[]>([]);
  const [dismissedRibbonId, setDismissedRibbonId] = useState<string | null>(null);

  const [radarBlips, setRadarBlips] = useState<RadarBlip[]>(() =>
    Array.from({ length: 14 }, (_, i) => ({
      id: `blip-${i}`,
      angle: (Math.PI * 2 * i) / 14 + Math.random() * 0.25,
      dist: 0.22 + Math.random() * 0.7,
      hostile: false,
      label: `NODE-${i + 1}`,
    }))
  );
  const [heatmapPoints, setHeatmapPoints] = useState<HeatmapPoint[]>([]);
  const [domMutations, setDomMutations] = useState(0);
  const [pointerEvents, setPointerEvents] = useState(0);
  const [rageClickCount, setRageClickCount] = useState(0);
  const [netLatencyMs, setNetLatencyMs] = useState(11);
  const [fpsHistory, setFpsHistory] = useState<number[]>(() => Array(24).fill(60));
  const [mutationRateHistory, setMutationRateHistory] = useState<number[]>(() =>
    Array(24).fill(2)
  );
  const [jsHeapMb, setJsHeapMb] = useState<number | null>(null);
  const [domIntegrityHash, setDomIntegrityHash] = useState('0xA9F4·SEAL');
  const [execModal, setExecModal] = useState<ExecModalState | null>(null);

  // Payment supervision & lookouts state
  const [fxRate, setFxRate] = useState(FX_UGX_PER_USD);
  const [paymentRails, setPaymentRails] = useState<PaymentRail[]>(INITIAL_PAYMENT_RAILS);
  const [supervisedPayments, setSupervisedPayments] = useState<SupervisedPayment[]>(
    INITIAL_SUPERVISED_PAYMENTS
  );
  const [paymentLookouts, setPaymentLookouts] = useState<PaymentLookout[]>(
    INITIAL_PAYMENT_LOOKOUTS
  );

  // Social media accounts supervision, lookouts & mention intercepts state
  const [socialAccounts, setSocialAccounts] = useState<SocialAccountSupervision[]>(
    INITIAL_SOCIAL_SUPERVISION
  );
  const [socialLookouts, setSocialLookouts] = useState<SocialLookout[]>(
    INITIAL_SOCIAL_LOOKOUTS
  );
  const [mentions, setMentions] = useState<SocialMentionIntercept[]>(
    INITIAL_MENTION_INTERCEPTS
  );

  // Refs for real-time telemetry traps without re-binding listeners
  const acousticRef = useRef(acousticSentryOn);
  const desktopRef = useRef(desktopNotifyOn);
  const autoShieldRef = useRef(autoShieldEnabled);
  const mutDeltaRef = useRef(0);
  const clickBurstsRef = useRef<{ x: number; y: number; t: number }[]>([]);
  const timersRef = useRef<number[]>([]);
  const lastScrollTsRef = useRef(0);

  useEffect(() => {
    acousticRef.current = acousticSentryOn;
  }, [acousticSentryOn]);
  useEffect(() => {
    desktopRef.current = desktopNotifyOn;
  }, [desktopNotifyOn]);
  useEffect(() => {
    autoShieldRef.current = autoShieldEnabled;
  }, [autoShieldEnabled]);
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const logAudit = useCallback((msg: string, tone: AuditEntry['tone'] = 'info') => {
    const entry: AuditEntry = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ts: nowEatTime(),
      msg,
      tone,
    };
    setAuditLogs((prev) => [entry, ...prev].slice(0, 80));
  }, []);

  const pushPacket = useCallback(
    (
      tag: MicroPacket['tag'],
      detail: string,
      level: MicroPacket['level'] = 'normal'
    ) => {
      const pkt: MicroPacket = {
        id: `pkt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        ts: nowEatMs(),
        tag,
        detail,
        level,
      };
      setPackets((prev) => [pkt, ...prev].slice(0, 60));
    },
    []
  );

  const appendLocalTrace = useCallback(
    (type: VisitorSession['trace'][0]['type'], detail: string, latencyMs?: number) => {
      setSessions((prev) =>
        prev.map((s) =>
          s.isLocal
            ? {
                ...s,
                dwellSec: s.dwellSec + 1,
                trace: [
                  { time: nowEatTime(), type, detail, latencyMs },
                  ...s.trace,
                ].slice(0, 25),
              }
            : s
        )
      );
    },
    []
  );

  const raiseIncident = useCallback(
    (
      title: string,
      detail: string,
      severity: IncidentTicket['severity'],
      source: string,
      autoActionTaken: string,
      ruleId?: string
    ) => {
      const id = `INC-${Math.floor(1000 + Math.random() * 8999)}`;
      const ticket: IncidentTicket = {
        id,
        ts: nowEatTime(),
        title,
        severity,
        source,
        detail,
        autoActionTaken,
        status: 'ACTIVE',
        ruleId,
      };

      setIncidents((prev) => [ticket, ...prev].slice(0, 40));
      setDismissedRibbonId(null);

      playSentryTone(severity === 'DEFCON-1' ? 'alert' : 'warn', acousticRef.current);
      dispatchDesktopAlert(
        `MLK-TERM ${severity}: ${title}`,
        detail,
        desktopRef.current
      );
      logAudit(`SENTRY INTERCEPT [${severity} · ${title}]: ${detail}`, 'crit');
      pushPacket('ALERT', `${title} -> ${detail}`, 'crit');

      if (ruleId) {
        setRules((prev) =>
          prev.map((r) =>
            r.id === ruleId
              ? { ...r, triggersCount: r.triggersCount + 1, lastTriggered: nowEatTime() }
              : r
          )
        );
      }

      if (autoShieldRef.current) {
        const tid = window.setTimeout(() => {
          setIncidents((prev) =>
            prev.map((inc) =>
              inc.id === id && inc.status === 'ACTIVE'
                ? { ...inc, status: 'NEUTRALIZED' }
                : inc
            )
          );
          setRadarBlips((prev) => prev.map((b) => ({ ...b, hostile: false })));
          playSentryTone('shield', acousticRef.current);
          logAudit(`AUTO-SHIELD NEUTRALIZED [${id}]: ${autoActionTaken}`, 'ok');
          pushPacket('SHIELD', `[${id}] ${autoActionTaken}`, 'warn');
        }, 4200);
        timersRef.current.push(tid);
      }
    },
    [logAudit, pushPacket]
  );

  // =========================================================================
  // REAL-TIME BROWSER & DOM TELEMETRY INTERCEPTOR
  // =========================================================================
  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      // Accumulate safely in ref and flush once per second to prevent observer feedback loops
      mutDeltaRef.current += mutations.length;
    });
    const rootEl = document.getElementById('root') || document.body;
    observer.observe(rootEl, {
      childList: true,
      subtree: true,
    });

    const handleClick = (e: MouseEvent) => {
      setPointerEvents((c) => c + 1);
      const normX = Math.min(0.98, Math.max(0.02, e.clientX / Math.max(1, window.innerWidth)));
      const normY = Math.min(0.98, Math.max(0.02, e.clientY / Math.max(1, window.innerHeight)));

      const now = Date.now();
      clickBurstsRef.current = clickBurstsRef.current.filter(
        (pt) => now - pt.t < 950 && Math.hypot(pt.x - e.clientX, pt.y - e.clientY) < 50
      );
      clickBurstsRef.current.push({ x: e.clientX, y: e.clientY, t: now });

      const isRage = clickBurstsRef.current.length >= 4;
      if (isRage) {
        clickBurstsRef.current = [];
        setRageClickCount((r) => r + 1);
        pushPacket(
          'ALERT',
          `RAGE-CLICK CLUSTER detected @ (${e.clientX}, ${e.clientY})`,
          'crit'
        );
        raiseIncident(
          'UX RAGE-CLICK FRICTION',
          `4+ rapid clicks detected at viewport (${e.clientX}, ${e.clientY})`,
          'DEFCON-3',
          'DOM Pointer Sniffer',
          'Flagged UI target for ergonomic inspection',
          'rule-3'
        );
      } else {
        const el = e.target as HTMLElement | null;
        const btnText = el?.closest('button')?.textContent?.trim().slice(0, 24);
        const label = btnText || el?.tagName || 'NODE';
        pushPacket('CLICK', `<${label}> @ (${e.clientX}, ${e.clientY})`);
        appendLocalTrace('CLICK', `Clicked <${label}> @ (${e.clientX},${e.clientY})`, 2);
      }

      setHeatmapPoints((prev) =>
        [{ x: normX, y: normY, intensity: 1, isRage, ts: now }, ...prev].slice(0, 65)
      );
    };

    const handleInput = (e: Event) => {
      const target = e.target as HTMLInputElement | HTMLTextAreaElement | null;
      if (!target) return;
      const id = target.id || target.tagName;
      const len = String(target.value || '').length;
      pushPacket('INPUT', `Mutated #${id} (${len} chars)`);
      appendLocalTrace('INPUT', `Updated field #${id} (${len} chars)`, 1);
    };

    const handleScroll = () => {
      const now = Date.now();
      if (now - lastScrollTsRef.current < 250) return;
      lastScrollTsRef.current = now;
      const scrollTop = window.scrollY;
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.round((scrollTop / docH) * 100));
      setSessions((prev) =>
        prev.map((s) => (s.isLocal ? { ...s, scrollDepth: Math.max(s.scrollDepth, pct) } : s))
      );
    };

    const handleVisibility = () => {
      pushPacket(
        'TELEMETRY',
        `Supervisor viewport state: ${document.visibilityState.toUpperCase()}`,
        document.visibilityState === 'hidden' ? 'warn' : 'normal'
      );
    };

    const handleOffline = () => {
      raiseIncident(
        'NETWORK UPLINK LOST',
        'Browser navigator reported OFFLINE state',
        'DEFCON-1',
        'Navigator Link Monitor',
        'Buffered telemetry locally until uplink returns'
      );
    };

    const handleOnline = () => {
      logAudit('UPLINK RESTORED: Browser connection ONLINE', 'ok');
      pushPacket('NET', 'Uplink restored ONLINE', 'normal');
    };

    const handleError = (ev: ErrorEvent) => {
      pushPacket('ERROR', `Runtime error: ${ev.message}`, 'crit');
      raiseIncident(
        'CLIENT RUNTIME EXCEPTION',
        ev.message || 'Unhandled script exception',
        'DEFCON-2',
        'Window Error Trap',
        'Captured stack frame in forensic log'
      );
    };

    document.addEventListener('click', handleClick);
    document.addEventListener('input', handleInput);
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    window.addEventListener('error', handleError);

    return () => {
      observer.disconnect();
      document.removeEventListener('click', handleClick);
      document.removeEventListener('input', handleInput);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('error', handleError);
    };
  }, [appendLocalTrace, logAudit, pushPacket, raiseIncident]);

  // =========================================================================
  // LIVE 60FPS OSCILLOSCOPE & 1-SECOND SYSTEM VITALS SAMPLER
  // =========================================================================
  useEffect(() => {
    let frames = 0;
    let animId = 0;
    const countFrame = () => {
      if (document.hidden) {
        animId = 0;
        return;
      }
      frames++;
      animId = requestAnimationFrame(countFrame);
    };
    if (!document.hidden) {
      animId = requestAnimationFrame(countFrame);
    }
    const onVisChange = () => {
      if (!document.hidden && !animId) {
        frames = 0;
        animId = requestAnimationFrame(countFrame);
      }
    };
    document.addEventListener('visibilitychange', onVisChange);

    const secTimer = window.setInterval(() => {
      if (document.hidden) return;
      const measuredFps = Math.min(60, Math.max(15, frames));
      frames = 0;
      const mutRate = mutDeltaRef.current;
      mutDeltaRef.current = 0;

      if (mutRate > 0) {
        setDomMutations((c) => c + mutRate);
      }
      setFpsHistory((prev) => [...prev.slice(1), measuredFps]);
      setMutationRateHistory((prev) => [...prev.slice(1), mutRate]);

      const perfMem = (
        performance as unknown as { memory?: { usedJSHeapSize: number } }
      ).memory;
      if (perfMem && perfMem.usedJSHeapSize) {
        setJsHeapMb(perfMem.usedJSHeapSize / (1024 * 1024));
      }

      const nodeCount = document.getElementsByTagName('*').length;
      const hex = ((nodeCount * 2654435761) >>> 0).toString(16).toUpperCase().slice(0, 4);
      setDomIntegrityHash(`0x${hex}·SEAL`);

      setSessions((prev) =>
        prev.map((s) =>
          s.isLocal ? { ...s, dwellSec: s.dwellSec + 1, fps: measuredFps } : s
        )
      );
    }, 1000);

    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      if (animId) cancelAnimationFrame(animId);
      window.clearInterval(secTimer);
    };
  }, []);

  // =========================================================================
  // LIVE MARKET EXCHANGE TICKER, VISITOR STREAM & ENDPOINT LATENCY PROBER
  // =========================================================================
  useEffect(() => {
    const marketTimer = window.setInterval(() => {
      if (document.hidden) return;
      setNetworks((prev) => {
        const idx = Math.floor(Math.random() * prev.length);
        const delta = (Math.random() - 0.48) * 0.16;
        const updated = prev.map((n, i) =>
          i === idx
            ? {
                ...n,
                cpm: Math.max(2.5, +(n.cpm + delta).toFixed(2)),
                chg: +(n.chg + delta * 1.8).toFixed(2),
              }
            : n
        );
        setLastTickedId(updated[idx].id);
        setLastTickUp(delta >= 0);

        const activeNets = updated.filter((n) => n.active);
        const avgCpm =
          activeNets.reduce((s, n) => s + n.cpm, 0) / Math.max(1, activeNets.length);
        setCpmHistory((hist) => [...hist.slice(-27), +avgCpm.toFixed(2)]);
        return updated;
      });
    }, 2400);

    const visitorTimer = window.setInterval(() => {
      if (document.hidden) return;
      const routes = [
        '/home (Hero 30%)',
        '/quick-ads (Mobile)',
        '/pro-studio (Billing)',
        '/reviews (Shoe ROAS)',
        '/payment-dashboards',
      ];
      const cities = [
        { geo: 'Kampala, UG · Mobile', ip: '197.157.219.' },
        { geo: 'Nairobi, KE · Desktop', ip: '41.90.165.' },
        { geo: 'Jinja, UG · Mobile', ip: '154.72.192.' },
        { geo: 'Kigali, RW · Desktop', ip: '197.243.44.' },
        { geo: 'Mbarara, UG · Mobile', ip: '196.43.133.' },
      ];
      const c = cities[Math.floor(Math.random() * cities.length)];
      const route = routes[Math.floor(Math.random() * routes.length)];
      const sesId = `SES-${Math.floor(100 + Math.random() * 899)}`;
      const lat = Math.floor(8 + Math.random() * 14);
      setNetLatencyMs(lat);

      const newSession: VisitorSession = {
        id: sesId,
        ip: `${c.ip}${Math.floor(12 + Math.random() * 230)}`,
        geo: c.geo,
        device: c.geo.includes('Mobile') ? 'Android 16 · 5G' : 'Desktop · Fiber',
        browser: c.geo.includes('Mobile') ? 'Chrome Mobile' : 'Chrome 134',
        route,
        intent: `${Math.floor(70 + Math.random() * 28)}% CONV`,
        scrollDepth: Math.floor(35 + Math.random() * 62),
        dwellSec: Math.floor(15 + Math.random() * 120),
        fps: 60,
        threat: 'CLEAN',
        trace: [
          { time: nowEatTime(), type: 'ROUTE', detail: `Navigated to ${route}`, latencyMs: lat },
          { time: nowEatTime(), type: 'API', detail: 'GET /api/v2/rates-2026 -> 200 OK', latencyMs: lat + 4 },
        ],
      };

      setSessions((prev) => {
        const local = prev.find((s) => s.isLocal);
        const remote = prev.filter((s) => !s.isLocal);
        const merged = [newSession, ...remote].slice(0, 7);
        return local ? [local, ...merged] : merged;
      });

      setEndpoints((prev) =>
        prev.map((ep) => {
          const jitter = Math.round((Math.random() - 0.45) * 6);
          const nextLat = Math.max(6, ep.latencyMs + jitter);
          return {
            ...ep,
            latencyMs: nextLat,
            history: [...ep.history.slice(1), nextLat],
            health: nextLat > 160 ? 'CRITICAL' : nextLat > 90 ? 'DEGRADED' : 'NOMINAL',
          };
        })
      );

      pushPacket('TELEMETRY', `Session ${sesId} active on ${route} (${lat}ms)`);
    }, 3400);

    return () => {
      clearInterval(marketTimer);
      clearInterval(visitorTimer);
    };
  }, [pushPacket]);

  // =========================================================================
  // DERIVED CAMPAIGN, QA & DEFCON METRICS
  // =========================================================================
  const metrics = useMemo(() => {
    const activeNets = networks.filter((n) => n.active);
    const activeHandles = handles.filter((h) => h.active);
    const totalFollowersK = activeHandles.reduce((s, h) => s + h.followersK, 0);

    let dailyBurnUsd = 0;
    let dailyReach = 0;
    let cpmSum = 0;

    activeNets.forEach((n) => {
      const netHandles = Math.max(
        1,
        activeHandles.filter((h) => h.platform === n.id).length
      );
      const alloc =
        allocationMode === 'split' ? baseBudgetUsd / Math.max(1, activeNets.length) : baseBudgetUsd;
      const factor = 1 + 0.05 * Math.max(0, netHandles - 1);
      const platDaily = alloc * n.mult * factor;
      dailyBurnUsd += platDaily;
      dailyReach += (platDaily / n.cpm) * 1000;
      cpmSum += n.cpm;
    });

    const totalCommitmentUsd = dailyBurnUsd * flightDays;
    const totalReach = Math.round(dailyReach * flightDays);
    const blendedCpm = cpmSum / Math.max(1, activeNets.length);

    const bannedMatch = `${headline} ${copy}`.match(
      /\b(guaranteed|#1|100% free|miracle|cure)\b/i
    );
    const bannedToken = bannedMatch ? bannedMatch[0] : null;
    const hasUtm =
      /utm_source=|utm_campaign=/.test(url) && /^https?:\/\/.+/.test(url);
    const qaPass = !bannedToken && hasUtm;

    return {
      activeNets,
      activeHandles,
      totalFollowersK,
      dailyBurnUsd,
      totalCommitmentUsd,
      totalReach,
      blendedCpm,
      bannedToken,
      hasUtm,
      qaPass,
    };
  }, [networks, handles, allocationMode, baseBudgetUsd, flightDays, headline, copy, url]);

  // =========================================================================
  // REAL-TIME AUTONOMOUS WATCHDOG RULE EVALUATOR
  // =========================================================================
  const ruleCooldownRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const now = Date.now();
    const maxCpm = Math.max(...networks.map((n) => n.cpm));
    const maxLat = Math.max(...endpoints.map((e) => e.latencyMs));

    rules.forEach((rule) => {
      if (!rule.enabled) return;
      const lastFired = ruleCooldownRef.current[rule.id] || 0;
      if (now - lastFired < 18000) return;

      let currentVal: number | null = null;
      if (rule.metric === 'CPM_CEILING') {
        currentVal = maxCpm;
      } else if (rule.metric === 'LATENCY_MS') {
        currentVal = maxLat;
      } else if (rule.metric === 'RAGE_CLICKS') {
        currentVal = rageClickCount;
      }

      if (currentVal === null) return;
      const breached =
        rule.operator === '>='
          ? currentVal >= rule.threshold
          : rule.operator === '=='
            ? currentVal === rule.threshold
            : currentVal > rule.threshold;

      // Skip default pre-loaded LinkedIn CPM ($39.48) unless user sets a custom rule or TikTok/Meta spikes
      if (rule.id === 'rule-1') {
        const coreMax = Math.max(
          ...networks
            .filter((n) => n.id === 'meta' || n.id === 'tiktok' || n.id === 'instagram')
            .map((n) => n.cpm)
        );
        if (coreMax <= rule.threshold) return;
        currentVal = coreMax;
      }

      if (breached && currentVal > 0) {
        ruleCooldownRef.current[rule.id] = now;
        raiseIncident(
          `RULE BREACH: ${rule.name}`,
          `${rule.metric} reached ${currentVal.toFixed(1)} (threshold ${rule.operator} ${rule.threshold})`,
          rule.severity,
          'Autonomous Rule Engine',
          `Executed ${rule.autoAction} countermeasure`,
          rule.id
        );
      }
    });
  }, [networks, endpoints, rageClickCount, rules, raiseIncident]);

  const activeIncidents = useMemo(
    () => incidents.filter((i) => i.status === 'ACTIVE'),
    [incidents]
  );

  const defcon: DefconLevel = useMemo(() => {
    if (lockdownMode || activeIncidents.some((i) => i.severity === 'DEFCON-1')) {
      return 'DEFCON-1';
    }
    if (activeIncidents.some((i) => i.severity === 'DEFCON-2')) return 'DEFCON-2';
    if (activeIncidents.some((i) => i.severity === 'DEFCON-3')) return 'DEFCON-3';
    return 'DEFCON-5';
  }, [lockdownMode, activeIncidents]);

  const topRibbonIncident = useMemo(() => {
    const first = activeIncidents[0] || null;
    if (!first || first.id === dismissedRibbonId) return null;
    return first;
  }, [activeIncidents, dismissedRibbonId]);

  const inspectedSession = useMemo(
    () => sessions.find((s) => s.id === inspectedSessionId) || null,
    [sessions, inspectedSessionId]
  );

  // =========================================================================
  // INTERACTIVE TERMINAL & ALIEN ANOMALY HANDLERS
  // =========================================================================
  const handleToggleNetwork = (id: PlatformId) => {
    const target = networks.find((n) => n.id === id);
    if (!target) return;
    const activeCount = networks.filter((n) => n.active).length;
    if (target.active && activeCount === 1) {
      logAudit('BLOCKED: Minimum 1 active network required for routing.', 'warn');
      return;
    }
    setNetworks((prev) =>
      prev.map((n) => (n.id === id ? { ...n, active: !n.active } : n))
    );
    logAudit(`NETWORK ${target.ticker} set to ${!target.active ? 'LIVE' : 'OFF'}`);
    playSentryTone('ping', acousticSentryOn);
  };

  const handleSoloMeta = () => {
    setNetworks((prev) => prev.map((n) => ({ ...n, active: n.id === 'meta' })));
    setHandles((prev) => prev.map((h, i) => ({ ...h, active: i === 0 })));
    logAudit('ROUTING MODE: SOLO META (@malaikaads.official)', 'warn');
    playSentryTone('ping', acousticSentryOn);
  };

  const handleBroadcastAll = () => {
    setNetworks((prev) => prev.map((n) => ({ ...n, active: true })));
    setHandles((prev) => prev.map((h) => ({ ...h, active: true })));
    logAudit('ROUTING MODE: FULL 8-NETWORK BROADCAST ACTIVE', 'ok');
    playSentryTone('exec', acousticSentryOn);
  };

  const handleToggleHandle = (id: string) => {
    const node = handles.find((h) => h.id === id);
    if (!node) return;
    setHandles((prev) =>
      prev.map((h) => (h.id === id ? { ...h, active: !h.active } : h))
    );
    logAudit(`HANDLE NODE ${node.handle} toggled ${!node.active ? 'ON' : 'OFF'}`);
  };

  const handleBindHandle = (handle: string, platform: PlatformId, followersK: number) => {
    const newId = `h-${Date.now()}`;
    setHandles((prev) => [
      ...prev,
      {
        id: newId,
        handle,
        platform,
        followersK,
        active: true,
        health: 'ONLINE',
      },
    ]);
    setSocialAccounts((prev) => [
      ...prev,
      {
        id: newId,
        handle,
        platform,
        followersK,
        active: true,
        health: 'ONLINE',
        tokenExpiresHrs: 720,
        twoFactorLocked: true,
        policyStrikes: 0,
        shadowbanRiskPct: 2,
        audienceAuthenticityPct: 95.0,
        rejectionRatePct: 0.0,
        dailySpendCapUsd: 150,
        dailySpentUsd: 0,
        reachDeltaPct: 8.4,
        billingLinked: true,
        lastAuditTs: nowEatTime(),
      },
    ]);
    setNetworks((prev) =>
      prev.map((n) => (n.id === platform ? { ...n, active: true } : n))
    );
    logAudit(`BOUND NEW CREATOR NODE: ${handle} (${platform.toUpperCase()})`, 'ok');
    playSentryTone('exec', acousticSentryOn);
  };

  const handleTopUp = (usdAmount: number) => {
    const ref = `MLK-${Math.floor(8850 + Math.random() * 140)}`;
    const ts = nowEatTime();
    setTreasury((prev) => ({ ...prev, walletUsd: prev.walletUsd + usdAmount }));
    setLedger((prev) => [
      {
        ref,
        node: 'Treasury Top-Up · KLA Node',
        method: 'MoMo / Wire',
        usd: usdAmount,
        status: 'SETTLED',
        timestamp: ts,
      },
      ...prev,
    ]);
    setSupervisedPayments((prev) => [
      {
        ref,
        ts,
        payer: 'Executive Wallet Top-Up',
        rail: 'MTN MoMo UGX',
        type: 'TOPUP',
        usd: usdAmount,
        riskScore: 3,
        status: 'VERIFIED',
      },
      ...prev,
    ]);
    logAudit(`TREASURY TOP-UP: +${fmtUsd(usdAmount)} (${fmtUgx(usdAmount)}) [${ref}]`, 'ok');
    playSentryTone('exec', acousticSentryOn);
  };

  const handleAllocateEscrow = () => {
    if (lockdownMode) return;
    if (treasury.walletUsd < metrics.totalCommitmentUsd) {
      logAudit(
        `INSUFFICIENT LIQUIDITY: Need ${fmtUsd(metrics.totalCommitmentUsd)}, Wallet has ${fmtUsd(treasury.walletUsd)}`,
        'warn'
      );
      setExecModal({
        title: 'INSUFFICIENT LIQUID WALLET',
        lines: [
          { label: 'REQUIRED ESCROW', value: fmtUsd(metrics.totalCommitmentUsd), tone: 'red' },
          { label: 'AVAILABLE WALLET', value: fmtUsd(treasury.walletUsd), tone: 'amber' },
        ],
        note: 'Run TOPUP 500 <GO> or click +TOPUP $250 in the Treasury panel first.',
      });
      return;
    }

    const ref = `MLK-${Math.floor(8850 + Math.random() * 140)}`;
    const ts = nowEatTime();
    setTreasury((prev) => ({
      ...prev,
      walletUsd: prev.walletUsd - metrics.totalCommitmentUsd,
      escrowUsd: prev.escrowUsd + metrics.totalCommitmentUsd,
    }));
    setLedger((prev) => [
      {
        ref,
        node: `${metrics.activeNets.length} Nets · ${metrics.activeHandles.length} Handles`,
        method: 'Escrow Lock',
        usd: metrics.totalCommitmentUsd,
        status: 'IN FLIGHT',
        timestamp: ts,
      },
      ...prev,
    ]);
    setSupervisedPayments((prev) => [
      {
        ref,
        ts,
        payer: `${metrics.activeNets.length} Networks Allocation`,
        rail: 'Multi-Sig Escrow',
        type: 'ESCROW_LOCK',
        usd: metrics.totalCommitmentUsd,
        riskScore: metrics.totalCommitmentUsd > 500 ? 45 : 10,
        flagReason:
          metrics.totalCommitmentUsd > 500
            ? 'High-value escrow lock (> $500 velocity watch)'
            : undefined,
        status: metrics.totalCommitmentUsd > 500 ? 'HELD_REVIEW' : 'IN_FLIGHT',
      },
      ...prev,
    ]);
    logAudit(`ESCROW LOCKED: ${fmtUsd(metrics.totalCommitmentUsd)} [${ref}]`, 'ok');
    playSentryTone('exec', acousticSentryOn);
  };

  const handleExecuteDispatch = () => {
    if (lockdownMode) return;
    const ref = `MLK-${Math.floor(8850 + Math.random() * 140)}`;
    const ts = nowEatTime();
    if (treasury.walletUsd >= metrics.totalCommitmentUsd) {
      setTreasury((prev) => ({
        ...prev,
        walletUsd: prev.walletUsd - metrics.totalCommitmentUsd,
        settledPayoutsUsd: prev.settledPayoutsUsd + metrics.totalCommitmentUsd,
      }));
    }
    setLedger((prev) => [
      {
        ref,
        node: metrics.activeNets.map((n) => n.name.replace(' Ads', '')).join('+'),
        method: 'Direct Dispatch',
        usd: metrics.totalCommitmentUsd,
        status: 'SETTLED',
        timestamp: ts,
      },
      ...prev,
    ]);
    setSupervisedPayments((prev) => [
      {
        ref,
        ts,
        payer: metrics.activeHandles.map((h) => h.handle).slice(0, 2).join(', '),
        rail: 'Visa / MC 3DS',
        type: 'CAMPAIGN_SPEND',
        usd: metrics.totalCommitmentUsd,
        riskScore: 9,
        status: 'VERIFIED',
      },
      ...prev,
    ]);
    logAudit(
      `DISPATCH EXECUTED [${ref}]: ${metrics.activeNets.length} Networks | ${fmtUsd(metrics.totalCommitmentUsd)}`,
      'ok'
    );
    playSentryTone('exec', acousticSentryOn);

    setExecModal({
      title: `CAMPAIGN DISPATCH CONFIRMED · ${ref}`,
      lines: [
        { label: 'HEADLINE', value: headline, tone: 'white' },
        {
          label: 'ACTIVE NETWORKS',
          value: metrics.activeNets.map((n) => n.ticker).join(', '),
          tone: 'cyan',
        },
        {
          label: 'TARGET HANDLES',
          value: metrics.activeHandles.map((h) => h.handle).join(', '),
          tone: 'cyan',
        },
        {
          label: 'FLIGHT & REACH',
          value: `${flightDays} DAYS · ~${metrics.totalReach.toLocaleString()} IMPRESSIONS`,
          tone: 'white',
        },
        {
          label: 'SETTLED TOTAL',
          value: `${fmtUsd(metrics.totalCommitmentUsd)} (${fmtUgx(metrics.totalCommitmentUsd)})`,
          tone: 'green',
        },
      ],
    });
  };

  const handleSimulateDrill = (type: AnomalyDrillType) => {
    setRadarBlips((prev) => [
      ...prev.slice(-16),
      {
        id: `hostile-${Date.now()}`,
        angle: Math.random() * Math.PI * 2,
        dist: 0.3 + Math.random() * 0.48,
        hostile: true,
        label: type,
      },
    ]);

    if (type === 'BOT_SCRAPER') {
      const botId = `BOT-${Math.floor(10 + Math.random() * 89)}X`;
      setSessions((prev) => [
        {
          id: botId,
          ip: '185.220.101.44',
          geo: 'Tor Exit · Headless',
          device: 'Headless Chromium',
          browser: 'Automated Scraper',
          route: '/api/v2/rates-2026',
          intent: '0% BOT',
          scrollDepth: 0,
          dwellSec: 2,
          fps: 0,
          threat: 'BLOCKED',
          trace: [
            { time: nowEatTime(), type: 'SECURITY', detail: '420 req/s burst against pricing matrix', latencyMs: 3 },
            { time: nowEatTime(), type: 'SECURITY', detail: 'WAF edge signature blocked subnet', latencyMs: 1 },
          ],
        },
        ...prev.slice(0, 7),
      ]);
      raiseIncident(
        'BOT SCRAPER FLOOD',
        '420 req/s scraping 2026 UGX/USD rate endpoints',
        'DEFCON-1',
        'Edge Telemetry Sensor',
        'Rate-limiter & WAF fingerprint locked on proxy subnet',
        'rule-4'
      );
    } else if (type === 'CPM_SPIKE') {
      setNetworks((prev) =>
        prev.map((n) =>
          n.id === 'tiktok'
            ? { ...n, cpm: +(n.cpm + 3.85).toFixed(2), chg: 18.4 }
            : n
        )
      );
      raiseIncident(
        'AUCTION CPM SURGE',
        'TikTok Ads CPM spiked +18.4% above Kampala ceiling ($17.11)',
        'DEFCON-2',
        'Exchange Rate Watchdog',
        'Auto-bid cap engaged to protect daily UGX burn',
        'rule-1'
      );
    } else if (type === 'API_502_SPIKE') {
      setEndpoints((prev) =>
        prev.map((ep) =>
          ep.id === 'ep3'
            ? { ...ep, status: 502, latencyMs: 245, p95Ms: 410, errorRate: 14.2, health: 'CRITICAL' }
            : ep
        )
      );
      raiseIncident(
        'MOMO WEBHOOK 502 SPIKE',
        '/api/v2/momo/settlement-webhook latency hit 245ms (HTTP 502)',
        'DEFCON-2',
        'API Waterfall Prober',
        'Rerouted settlement queue to Kampala backup gateway',
        'rule-2'
      );
    } else if (type === 'RAGE_CLICK_STORM') {
      setRageClickCount((r) => r + 4);
      setHeatmapPoints((prev) => [
        { x: 0.45, y: 0.52, intensity: 1, isRage: true, ts: Date.now() },
        { x: 0.46, y: 0.53, intensity: 1, isRage: true, ts: Date.now() },
        ...prev,
      ]);
      raiseIncident(
        'RAGE-CLICK FRICTION STORM',
        'Detected 6 rapid frustrated clicks on Checkout Escrow CTA',
        'DEFCON-3',
        'Behavioral Heatmap Sensor',
        'Captured session DVR snapshot for UX diagnostics',
        'rule-3'
      );
    } else if (type === 'ESCROW_BREACH') {
      raiseIncident(
        'UNAUTHORIZED PAYOUT PROBE',
        'Unverified handle attempted $750 escrow release on MLK-8829',
        'DEFCON-1',
        'Treasury Vault Sentinel',
        'Multi-sig Kampala treasury vault frozen & session key rotated',
        'rule-5'
      );
    }
  };

  const handleNeutralizeIncident = (incidentId: string) => {
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId ? { ...inc, status: 'NEUTRALIZED' } : inc
      )
    );
    setRadarBlips((prev) => prev.map((b) => ({ ...b, hostile: false })));
    setEndpoints((prev) =>
      prev.map((ep) => ({
        ...ep,
        status: ep.method === 'WS' ? 101 : 200,
        latencyMs: Math.min(ep.latencyMs, 48),
        health: 'NOMINAL',
      }))
    );
    setPaymentRails((prev) =>
      prev.map((r) => (r.status === 'DEGRADED' ? { ...r, status: 'ONLINE', webhookOk: true, avgClearMs: 420 } : r))
    );
    setPaymentLookouts((prev) => prev.map((l) => ({ ...l, status: 'CLEAR' })));
    setSocialLookouts((prev) => prev.map((l) => ({ ...l, status: 'CLEAR' })));
    setFxRate(FX_UGX_PER_USD);
    playSentryTone('shield', acousticSentryOn);
    logAudit(`SUPERVISOR NEUTRALIZED INCIDENT [${incidentId}]`, 'ok');
  };

  const handleAcknowledgeIncident = (incidentId: string) => {
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId ? { ...inc, status: 'ACKNOWLEDGED' } : inc
      )
    );
    logAudit(`SUPERVISOR ACKNOWLEDGED INCIDENT [${incidentId}]`);
  };

  const handlePingEndpoint = (endpointId: string) => {
    const start = performance.now();
    const measured = Math.max(4, Math.round(performance.now() - start + 8 + Math.random() * 14));
    setEndpoints((prev) =>
      prev.map((ep) =>
        ep.id === endpointId
          ? {
              ...ep,
              status: ep.method === 'WS' ? 101 : 200,
              latencyMs: measured,
              history: [...ep.history.slice(1), measured],
              health: measured > 150 ? 'DEGRADED' : 'NOMINAL',
            }
          : ep
      )
    );
    const ep = endpoints.find((e) => e.id === endpointId);
    pushPacket('NET', `PROBED ${ep?.endpoint} -> ${measured}ms OK`);
    logAudit(`MANUAL PROBE ${ep?.endpoint}: ${measured}ms NOMINAL`, 'ok');
    playSentryTone('ping', acousticSentryOn);
  };

  const handleToggleLockdown = () => {
    setLockdownMode((prev) => {
      const next = !prev;
      playSentryTone(next ? 'alert' : 'shield', acousticSentryOn);
      logAudit(
        next
          ? 'PERIMETER LOCKDOWN ENGAGED: All outbound dispatches & escrow payouts FROZEN'
          : 'PERIMETER LOCKDOWN LIFTED: Operations resumed',
        next ? 'crit' : 'ok'
      );
      return next;
    });
  };

  const handleToggleDesktopNotify = async () => {
    if (!desktopNotifyOn && typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          setDesktopNotifyOn(true);
          logAudit('BROWSER PUSH ALERTS ENABLED', 'ok');
        } else {
          setDesktopNotifyOn(true);
          logAudit('PUSH ALERT CHANNEL ARMED (In-Terminal Fallback Active)', 'warn');
        }
      } catch {
        setDesktopNotifyOn(true);
      }
    } else {
      setDesktopNotifyOn(false);
      logAudit('BROWSER PUSH ALERTS MUTED');
    }
  };

  const handleExportReport = () => {
    const payload = {
      terminal: 'MLK-TERM ALIEN SUPERVISORY EDITION',
      timestampEAT: new Date().toISOString(),
      defcon,
      lockdownMode,
      fxUgxPerUsd: FX_UGX_PER_USD,
      treasury,
      networks,
      handles,
      settlementLedger: ledger,
      endpoints,
      watchdogRules: rules,
      incidents,
      paymentSupervision: {
        fxRate,
        rails: paymentRails,
        payments: supervisedPayments,
        lookouts: paymentLookouts,
      },
      socialAccountsSupervision: {
        accounts: socialAccounts,
        lookouts: socialLookouts,
        mentions,
      },
      telemetry: {
        domMutations,
        pointerEvents,
        rageClickCount,
        domIntegrityHash,
        jsHeapMb,
        activeSessions: sessions,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const objUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objUrl;
    a.download = `mlk_alien_telemetry_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(objUrl), 1000);
    logAudit('EXPORTED FULL FORENSIC & RADAR TELEMETRY JSON', 'ok');
    playSentryTone('exec', acousticSentryOn);
  };

  const handleExecCommand = (rawCmd: string) => {
    const cmd = rawCmd.trim().toUpperCase();
    if (cmd === 'HELP') {
      setCmdFeedback(
        'CMDS: BROADCAST ALL | SOLO META | TOPUP 500 | SIMULATE 14D | APPROVE ALL | DISPATCH | LOCKDOWN | TRACE SES-904A'
      );
    setExecModal({
      title: 'MLK-TERM SUPERVISORY COMMAND REFERENCE',
      lines: [
        { label: 'BROADCAST ALL', value: 'Activate all 8 ad networks & creator handles', tone: 'amber' },
        { label: 'SOLO META', value: 'Isolate routing to Meta Ads & primary handle', tone: 'amber' },
        { label: 'TOPUP [USD]', value: 'Credit liquid USD/UGX funds to Malaika wallet', tone: 'cyan' },
        { label: 'SIMULATE [N]D', value: 'Set campaign flight duration to N days', tone: 'cyan' },
        { label: 'PAYMENTS / ACCOUNTS', value: 'Focus Payment or Social Accounts supervision', tone: 'cyan' },
        { label: 'FRAUD SWEEP', value: 'Scan all MoMo/Card/Escrow queues for risk', tone: 'amber' },
        { label: 'SCAN ACCOUNTS', value: 'Audit all social handles for shadowbans/tokens', tone: 'amber' },
        { label: 'REFRESH TOKENS', value: 'Rotate all OAuth access tokens across handles', tone: 'green' },
        { label: 'LOCKDOWN', value: 'Toggle Emergency Perimeter Freeze on payouts', tone: 'red' },
        { label: 'HANDOVER', value: 'Open Shift Handover Executive Summary', tone: 'cyan' },
      ],
    });
    } else if (cmd === 'BROADCAST ALL') {
      handleBroadcastAll();
      setCmdFeedback('EXECUTED: BROADCAST ALL (8 NETWORKS LIVE)');
    } else if (cmd === 'SOLO META') {
      handleSoloMeta();
      setCmdFeedback('EXECUTED: SOLO META ROUTING');
    } else if (cmd.startsWith('TOPUP')) {
      const amt = parseFloat(cmd.replace(/[^0-9.]/g, '')) || 250;
      handleTopUp(amt);
      setCmdFeedback(`CREDITED +${fmtUsd(amt)} TO WALLET`);
    } else if (cmd.startsWith('SIMULATE')) {
      const days = parseInt(cmd.replace(/[^0-9]/g, ''), 10) || 7;
      const clamped = Math.max(1, Math.min(60, days));
      setFlightDays(clamped);
      setCmdFeedback(`SIMULATING ${clamped}-DAY FLIGHT`);
      logAudit(`FLIGHT DURATION SET TO ${clamped} DAYS`);
    } else if (cmd === 'APPROVE ALL') {
      setGovStageIdx(GOV_STAGES.length - 1);
      setCmdFeedback('GOVERNANCE LOCKED AT APPROVED FOR LAUNCH');
      logAudit('EXECUTIVE OVERRIDE: APPROVED FOR LAUNCH', 'ok');
    } else if (cmd === 'DISPATCH') {
      handleExecuteDispatch();
      setCmdFeedback('DISPATCH ORDER EXECUTED');
    } else if (cmd === 'LOCKDOWN') {
      handleToggleLockdown();
      setCmdFeedback('TOGGLED EMERGENCY PERIMETER LOCKDOWN');
    } else if (cmd === 'FRAUD SWEEP') {
      handleRunFraudSweep();
      setCmdFeedback('PAYMENT FRAUD SWEEP COMPLETED');
    } else if (cmd === 'SCAN ACCOUNTS') {
      handleScanAllAccounts();
      setCmdFeedback('SOCIAL ACCOUNT SECURITY AUDIT COMPLETED');
    } else if (cmd === 'REFRESH TOKENS') {
      handleRefreshAllTokens();
      setCmdFeedback('ROTATED ALL OAUTH ACCESS TOKENS');
    } else if (cmd === 'FREEZE PAYOUTS') {
      setPaymentRails((prev) => prev.map((r) => ({ ...r, status: 'FROZEN' })));
      setCmdFeedback('ALL PAYMENT RAILS FROZEN BY SUPERVISOR');
      logAudit('ALL PAYMENT RAILS FROZEN VIA COMMAND LINE', 'crit');
    } else if (cmd === 'HANDOVER') {
      handleGenerateHandover();
      setCmdFeedback('GENERATED EXECUTIVE SHIFT HANDOVER BRIEF');
    } else if (cmd === 'SHIELD ON') {
      setAutoShieldEnabled(true);
      setCmdFeedback('AUTONOMOUS SHIELD ARMED');
    } else if (cmd === 'SHIELD OFF') {
      setAutoShieldEnabled(false);
      setCmdFeedback('AUTONOMOUS SHIELD SET TO MANUAL');
    } else if (cmd.startsWith('TRACE')) {
      const targetId = cmd.replace('TRACE', '').trim();
      const found = sessions.find((s) => s.id.toUpperCase() === targetId);
      if (found) {
        setInspectedSessionId(found.id);
        setCmdFeedback(`OPENED DVR INSPECTOR FOR ${found.id}`);
      } else {
        setCmdFeedback(`SESSION '${targetId}' NOT FOUND`);
      }
    } else if (cmd === 'CLEAR') {
      setPackets([]);
      setAuditLogs([]);
      setCmdFeedback('CLEARED PACKET SNIFFER & AUDIT STREAM');
    } else if (
      cmd === 'MKTS' ||
      cmd === 'HANDLES' ||
      cmd === 'TREASURY' ||
      cmd === 'DISPATCH' ||
      cmd === 'RADAR' ||
      cmd === 'FORENSICS' ||
      cmd === 'PAYMENTS' ||
      cmd === 'ACCOUNTS' ||
      cmd === 'OPS'
    ) {
      const map: Record<string, string> = {
        MKTS: 'pane-markets',
        HANDLES: 'pane-handles',
        TREASURY: 'pane-treasury',
        DISPATCH: 'pane-dispatch',
        RADAR: 'pane-alien-radar',
        FORENSICS: 'pane-forensics',
        PAYMENTS: 'pane-payment-supervision',
        ACCOUNTS: 'pane-social-supervision',
        OPS: 'pane-operations-watchdog',
      };
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      document
        .getElementById(map[cmd])
        ?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
      setCmdFeedback(`FOCUSED PANE: ${cmd}`);
    } else {
      setCmdFeedback(`UNKNOWN CMD '${cmd}' — TYPE 'HELP'`);
      logAudit(`UNRECOGNIZED COMMAND: ${cmd}`, 'warn');
    }
  };

  // =========================================================================
  // PAYMENT SUPERVISION & LOOKOUT HANDLERS
  // =========================================================================
  const handleToggleRailFreeze = (railId: string) => {
    setPaymentRails((prev) =>
      prev.map((r) => {
        if (r.id !== railId) return r;
        const nextStatus = r.status === 'FROZEN' ? 'ONLINE' : 'FROZEN';
        logAudit(`PAYMENT RAIL [${r.name}] -> ${nextStatus}`, nextStatus === 'FROZEN' ? 'crit' : 'ok');
        playSentryTone(nextStatus === 'FROZEN' ? 'warn' : 'shield', acousticSentryOn);
        return { ...r, status: nextStatus };
      })
    );
  };

  const handleTogglePaymentLookout = (lookoutId: string) => {
    setPaymentLookouts((prev) =>
      prev.map((l) => (l.id === lookoutId ? { ...l, armed: !l.armed } : l))
    );
  };

  const handlePaymentAction = (ref: string, action: 'VERIFY' | 'FREEZE' | 'REFUND') => {
    setSupervisedPayments((prev) =>
      prev.map((p) => {
        if (p.ref !== ref) return p;
        const nextStatus =
          action === 'VERIFY' ? 'VERIFIED' : action === 'FREEZE' ? 'FROZEN' : 'FROZEN';
        logAudit(
          `PAYMENT SUPERVISION [${ref}]: ${action} (${fmtUsd(p.usd)})`,
          action === 'VERIFY' ? 'ok' : 'warn'
        );
        playSentryTone(action === 'VERIFY' ? 'exec' : 'shield', acousticSentryOn);
        return {
          ...p,
          status: nextStatus,
          flagReason: action === 'REFUND' ? 'Reverted & refunded to origin' : p.flagReason,
        };
      })
    );
  };

  const handleRunFraudSweep = () => {
    let flagged = 0;
    setSupervisedPayments((prev) =>
      prev.map((p) => {
        if (p.riskScore >= 25 && p.status === 'IN_FLIGHT') {
          flagged++;
          return { ...p, status: 'HELD_REVIEW', flagReason: 'Sweep elevated risk score' };
        }
        return p;
      })
    );
    setPaymentLookouts((prev) => prev.map((l) => ({ ...l, status: 'CLEAR', lastCheck: nowEatTime() })));
    logAudit(`PAYMENT FRAUD SWEEP COMPLETE · ${flagged} NEW HOLDS · ALL RAILS VERIFIED`, 'ok');
    playSentryTone('exec', acousticSentryOn);
  };

  const handleSimulatePaymentDrill = (type: PaymentDrillType) => {
    const ref = `PAY-${Math.floor(9920 + Math.random() * 79)}`;
    const ts = nowEatTime();

    if (type === 'MOMO_TIMEOUT') {
      setPaymentRails((prev) =>
        prev.map((r) => (r.id === 'rail-mtn' ? { ...r, status: 'DEGRADED', avgClearMs: 2400, webhookOk: false } : r))
      );
      setPaymentLookouts((prev) =>
        prev.map((l) => (l.id === 'pl-3' ? { ...l, status: 'ALERTING', hits: l.hits + 1 } : l))
      );
      setSupervisedPayments((prev) => [
        {
          ref,
          ts,
          payer: '@kampala_boutique · +256 774***901',
          rail: 'MTN MoMo UGX',
          type: 'TOPUP',
          usd: 135.0,
          riskScore: 54,
          flagReason: 'Orphan MoMo debit — webhook callback missing > 18s',
          status: 'HELD_REVIEW',
        },
        ...prev,
      ]);
      raiseIncident(
        'MOMO ORPHAN WEBHOOK',
        `MTN MoMo debit ${ref} ($135) awaiting callback confirmation`,
        'DEFCON-2',
        'Payment Lookout pl-3',
        'Held ledger credit & queued MoMo status reconciliation'
      );
    } else if (type === 'DOUBLE_CHARGE') {
      setPaymentLookouts((prev) =>
        prev.map((l) => (l.id === 'pl-1' ? { ...l, status: 'ALERTING', hits: l.hits + 1 } : l))
      );
      setSupervisedPayments((prev) => [
        {
          ref,
          ts,
          payer: '@kolololeather · Card *4418',
          rail: 'Visa / MC 3DS',
          type: 'CAMPAIGN_SPEND',
          usd: 180.0,
          riskScore: 86,
          flagReason: 'Duplicate $180 charge attempt within 42s window',
          status: 'FLAGGED_FRAUD',
        },
        ...prev,
      ]);
      raiseIncident(
        'DUPLICATE CHARGE BLOCKED',
        `Prevented replay debit ${ref} ($180) on Card *4418`,
        'DEFCON-2',
        'Duplicate Charge Guard',
        'Idempotency key locked & duplicate authorization voided'
      );
    } else if (type === 'FX_SLIPPAGE') {
      setFxRate(3815);
      setPaymentLookouts((prev) =>
        prev.map((l) => (l.id === 'pl-4' ? { ...l, status: 'ALERTING', hits: l.hits + 1 } : l))
      );
      raiseIncident(
        'FX RATE SLIPPAGE ALERT',
        'UGX/USD gateway quote drifted +3.1% (3,815 vs 3,700 anchor)',
        'DEFCON-3',
        'FX Slippage Guard',
        'Locked local UGX settlement rate at 3,700 anchor'
      );
    } else if (type === 'DRAIN_ATTEMPT') {
      setPaymentLookouts((prev) =>
        prev.map((l) => (l.id === 'pl-2' ? { ...l, status: 'ALERTING', hits: l.hits + 1 } : l))
      );
      setSupervisedPayments((prev) => [
        {
          ref,
          ts,
          payer: 'Unverified Payout Wallet #991',
          rail: 'Airtel Money UGX',
          type: 'CREATOR_PAYOUT',
          usd: 680.0,
          riskScore: 95,
          flagReason: 'Rapid velocity drain > $500 in 5m',
          status: 'FROZEN',
        },
        ...prev,
      ]);
      raiseIncident(
        'VELOCITY VAULT DRAIN BLOCKED',
        `Froze $680 payout ${ref} exceeding 5-minute velocity cap`,
        'DEFCON-1',
        'Vault Velocity Watch',
        'Auto-froze Airtel Money payout & required multi-sig approval'
      );
    }
  };

  // =========================================================================
  // SOCIAL MEDIA ACCOUNTS SUPERVISION & LOOKOUT HANDLERS
  // =========================================================================
  const handleRefreshToken = (accountId: string) => {
    setSocialAccounts((prev) =>
      prev.map((a) =>
        a.id === accountId ? { ...a, tokenExpiresHrs: 720, lastAuditTs: nowEatTime() } : a
      )
    );
    logAudit(`ROTATED OAUTH TOKEN FOR ACCOUNT [${accountId}] -> 720h VALIDITY`, 'ok');
    playSentryTone('exec', acousticSentryOn);
  };

  const handleRefreshAllTokens = () => {
    setSocialAccounts((prev) =>
      prev.map((a) => ({ ...a, tokenExpiresHrs: 720, lastAuditTs: nowEatTime() }))
    );
    setSocialLookouts((prev) =>
      prev.map((l) => (l.id === 'sl-2' ? { ...l, status: 'CLEAR' } : l))
    );
    logAudit('ROTATED ALL OAUTH ACCESS TOKENS ACROSS CONNECTED HANDLES (720h)', 'ok');
    playSentryTone('exec', acousticSentryOn);
  };

  const handleToggle2FA = (accountId: string) => {
    setSocialAccounts((prev) =>
      prev.map((a) =>
        a.id === accountId ? { ...a, twoFactorLocked: !a.twoFactorLocked } : a
      )
    );
    logAudit(`TOGGLED HARDWARE 2FA LOCK ON ACCOUNT [${accountId}]`, 'ok');
  };

  const handleToggleQuarantine = (accountId: string) => {
    setSocialAccounts((prev) =>
      prev.map((a) => {
        if (a.id !== accountId) return a;
        const nextHealth = a.health === 'QUARANTINED' ? 'ONLINE' : 'QUARANTINED';
        logAudit(
          `SOCIAL ACCOUNT [${a.handle}] -> ${nextHealth}`,
          nextHealth === 'QUARANTINED' ? 'crit' : 'ok'
        );
        return { ...a, health: nextHealth, active: nextHealth === 'ONLINE' };
      })
    );
    setHandles((prev) =>
      prev.map((h) => {
        if (h.id !== accountId) return h;
        const nextHealth = h.health === 'QUARANTINED' ? 'ONLINE' : 'QUARANTINED';
        return { ...h, health: nextHealth, active: nextHealth === 'ONLINE' };
      })
    );
  };

  const handleUpdateSpendCap = (accountId: string, capUsd: number) => {
    setSocialAccounts((prev) =>
      prev.map((a) => (a.id === accountId ? { ...a, dailySpendCapUsd: capUsd } : a))
    );
    logAudit(`UPDATED DAILY SPEND CAP [${accountId}] -> ${fmtUsd(capUsd)}`);
  };

  const handleScanAllAccounts = () => {
    setSocialAccounts((prev) =>
      prev.map((a) => ({
        ...a,
        shadowbanRiskPct: Math.min(a.shadowbanRiskPct, 8),
        lastAuditTs: nowEatTime(),
      }))
    );
    setSocialLookouts((prev) => prev.map((l) => ({ ...l, status: 'CLEAR' })));
    logAudit('FULL SOCIAL ACCOUNT AUDIT COMPLETE · TOKENS, 2FA & REACH VERIFIED', 'ok');
    playSentryTone('exec', acousticSentryOn);
  };

  const handleResolveMention = (
    mentionId: string,
    action: 'BLOCK_HIDE' | 'ESCALATE_LEAD'
  ) => {
    setMentions((prev) =>
      prev.map((m) => (m.id === mentionId ? { ...m, resolved: true } : m))
    );
    logAudit(
      `MENTION INTERCEPTOR [${mentionId}]: ${
        action === 'BLOCK_HIDE' ? 'HIDDEN & AUTHOR BLOCKED' : 'ROUTED TO KAMPALA SALES DESK'
      }`,
      action === 'BLOCK_HIDE' ? 'warn' : 'ok'
    );
    playSentryTone('ping', acousticSentryOn);
  };

  const handleSimulateSocialDrill = (type: SocialDrillType) => {
    if (type === 'SHADOWBAN_DROP') {
      setSocialAccounts((prev) =>
        prev.map((a) =>
          a.id === 'h4'
            ? { ...a, shadowbanRiskPct: 68, reachDeltaPct: -44.2, health: 'THROTTLED' }
            : a
        )
      );
      setSocialLookouts((prev) =>
        prev.map((l) => (l.id === 'sl-1' ? { ...l, status: 'TRIGGERED', hits: l.hits + 1 } : l))
      );
      raiseIncident(
        'TIKTOK SHADOWBAN & REACH DROP',
        '@malaikaads.tok organic reach dropped -44.2% (68% shadowban risk)',
        'DEFCON-2',
        'Shadowban Lookout',
        'Paused automated boosts & queued hashtag compliance audit'
      );
    } else if (type === 'TOKEN_EXPIRING') {
      setSocialAccounts((prev) =>
        prev.map((a) => (a.id === 'h2' ? { ...a, tokenExpiresHrs: 3 } : a))
      );
      setSocialLookouts((prev) =>
        prev.map((l) => (l.id === 'sl-2' ? { ...l, status: 'TRIGGERED', hits: l.hits + 1 } : l))
      );
      raiseIncident(
        'OAUTH TOKEN EXPIRING IN 3H',
        '@malaikaads.gram Meta Graph token expires in 3 hours mid-flight',
        'DEFCON-2',
        'OAuth Expiry Watch',
        'Queued automatic token refresh handshake'
      );
    } else if (type === 'ADMIN_HIJACK') {
      setSocialAccounts((prev) =>
        prev.map((a) =>
          a.id === 'h1' ? { ...a, twoFactorLocked: false, health: 'QUARANTINED' } : a
        )
      );
      setSocialLookouts((prev) =>
        prev.map((l) => (l.id === 'sl-3' ? { ...l, status: 'TRIGGERED', hits: l.hits + 1 } : l))
      );
      raiseIncident(
        'UNAUTHORIZED ADMIN ROLE CHANGE',
        'Unknown Business Manager invite detected on @malaikaads.official',
        'DEFCON-1',
        'Admin Hijack Lookout',
        'Quarantined ad account & revoked external admin invitations'
      );
    } else if (type === 'IMPERSONATOR_WAVE') {
      setSocialLookouts((prev) =>
        prev.map((l) => (l.id === 'sl-5' ? { ...l, status: 'TRIGGERED', hits: l.hits + 1 } : l))
      );
      setMentions((prev) => [
        {
          id: `m-${Date.now()}`,
          ts: nowEatTime(),
          platform: 'instagram',
          author: '@malaikaads_official_helpdesk',
          targetHandle: '@malaikaads.gram',
          snippet: 'Send UGX 50,000 verification fee to unlock ad payout!',
          category: 'IMPERSONATOR_SCAM',
          resolved: false,
        },
        ...prev,
      ]);
      raiseIncident(
        'SCAM IMPERSONATOR DETECTED',
        'Clone handle @malaikaads_official_helpdesk soliciting MoMo fees in replies',
        'DEFCON-2',
        'Impersonator Trap',
        'Auto-hidden comment & flagged handle for takedown'
      );
    }
  };

  const handleGenerateHandover = () => {
    const heldCount = supervisedPayments.filter(
      (p) => p.status === 'HELD_REVIEW' || p.status === 'FLAGGED_FRAUD' || p.status === 'FROZEN'
    ).length;
    const expiringTokens = socialAccounts.filter((a) => a.tokenExpiresHrs <= 24).length;
    const openMentions = mentions.filter((m) => !m.resolved).length;

    setExecModal({
      title: `EXECUTIVE SHIFT HANDOVER BRIEF · ${nowEatTime()} EAT`,
      lines: [
        { label: 'SYSTEM DEFCON STATE', value: defcon, tone: defcon === 'DEFCON-5' ? 'green' : 'red' },
        { label: 'LIQUID WALLET / ESCROW', value: `${fmtUsd(treasury.walletUsd)} / ${fmtUsd(treasury.escrowUsd)}`, tone: 'cyan' },
        { label: 'ACTIVE INCIDENTS', value: `${activeIncidents.length} OPEN`, tone: activeIncidents.length > 0 ? 'red' : 'green' },
        { label: 'PAYMENT HOLDS / FLAGS', value: `${heldCount} TRANSACTIONS`, tone: heldCount > 0 ? 'amber' : 'green' },
        { label: 'EXPIRING OAUTH TOKENS', value: `${expiringTokens} ACCOUNTS (<24h)`, tone: expiringTokens > 0 ? 'red' : 'green' },
        { label: 'UNRESOLVED MENTIONS/SCAMS', value: `${openMentions} ITEMS`, tone: openMentions > 0 ? 'amber' : 'green' },
      ],
      note: 'All audit logs, telemetry packets, and rule triggers can be downloaded via EXPORT JSON in the top bar.',
    });
    logAudit('GENERATED EXECUTIVE SHIFT HANDOVER BRIEF', 'ok');
  };

  return (
    <div className="min-h-screen flex flex-col bg-black text-gray-200 overflow-x-hidden">
      <TerminalHeader
        defcon={defcon}
        lockdownMode={lockdownMode}
        acousticSentryOn={acousticSentryOn}
        desktopNotifyOn={desktopNotifyOn}
        cmdFeedback={cmdFeedback}
        networks={networks}
        treasury={treasury}
        activeHandlesCount={metrics.activeHandles.length}
        totalHandlesCount={handles.length}
        totalFollowersK={metrics.totalFollowersK}
        blendedCpm={metrics.blendedCpm}
        govStageLabel={GOV_STAGES[govStageIdx]}
        qaPass={metrics.qaPass}
        activeIncident={topRibbonIncident}
        onExecCommand={handleExecCommand}
        onToggleAcoustic={() => setAcousticSentryOn((s) => !s)}
        onToggleDesktopNotify={handleToggleDesktopNotify}
        onToggleLockdown={handleToggleLockdown}
        onExportReport={handleExportReport}
        onNeutralizeIncident={handleNeutralizeIncident}
        onDismissRibbon={() => {
          if (topRibbonIncident) setDismissedRibbonId(topRibbonIncident.id);
        }}
      />

      <main className="flex-1 p-2 grid grid-cols-1 lg:grid-cols-12 gap-2">
        <ExchangeAndHandlesPane
          networks={networks}
          handles={handles}
          cpmHistory={cpmHistory}
          lastTickedId={lastTickedId}
          lastTickUp={lastTickUp}
          onToggleNetwork={handleToggleNetwork}
          onSoloMeta={handleSoloMeta}
          onBroadcastAll={handleBroadcastAll}
          onToggleHandle={handleToggleHandle}
          onBindHandle={handleBindHandle}
        />

        <CampaignDispatchPane
          objective={objective}
          region={region}
          headline={headline}
          copy={copy}
          url={url}
          baseBudgetUsd={baseBudgetUsd}
          allocationMode={allocationMode}
          flightDays={flightDays}
          dailyBurnUsd={metrics.dailyBurnUsd}
          totalReach={metrics.totalReach}
          totalCommitmentUsd={metrics.totalCommitmentUsd}
          isGovLocked={govStageIdx === GOV_STAGES.length - 1}
          lockdownMode={lockdownMode}
          onChangeObjective={setObjective}
          onChangeRegion={setRegion}
          onChangeHeadline={setHeadline}
          onChangeCopy={setCopy}
          onChangeUrl={setUrl}
          onChangeBudget={setBaseBudgetUsd}
          onChangeAllocationMode={setAllocationMode}
          onStepDuration={(d) => setFlightDays((prev) => Math.max(1, Math.min(60, prev + d)))}
          onExecuteDispatch={handleExecuteDispatch}
          onAllocateEscrow={handleAllocateEscrow}
        />

        <TreasuryAndGovernancePane
          ledger={ledger}
          govStageIdx={govStageIdx}
          bannedToken={metrics.bannedToken}
          hasUtm={metrics.hasUtm}
          auditLogs={auditLogs}
          onTopUp={handleTopUp}
          onAdvanceGovGate={() => {
            setGovStageIdx((prev) => {
              const next = prev < GOV_STAGES.length - 1 ? prev + 1 : 0;
              logAudit(
                `GOVERNANCE GATE -> ${GOV_STAGES[next]}`,
                next === GOV_STAGES.length - 1 ? 'ok' : 'info'
              );
              return next;
            });
          }}
          onClearAuditLogs={() => setAuditLogs([])}
        />

        <AlienRadarAndTrafficPane
          radarBlips={radarBlips}
          sessions={sessions}
          packets={packets}
          heatmapPoints={heatmapPoints}
          domMutations={domMutations}
          pointerEvents={pointerEvents}
          rageClickCount={rageClickCount}
          netLatencyMs={netLatencyMs}
          autoShieldEnabled={autoShieldEnabled}
          selectedSessionId={inspectedSessionId}
          onToggleAutoShield={() => {
            setAutoShieldEnabled((prev) => {
              const next = !prev;
              logAudit(
                `AUTONOMOUS COUNTERMEASURE SHIELD: ${next ? 'ACTIVE' : 'MANUAL'}`,
                next ? 'ok' : 'warn'
              );
              return next;
            });
          }}
          onSimulateDrill={handleSimulateDrill}
          onInspectSession={(s) => setInspectedSessionId(s.id)}
          onBlockSession={(sessionId) => {
            setSessions((prev) =>
              prev.map((s) =>
                s.id === sessionId
                  ? { ...s, threat: s.threat === 'BLOCKED' ? 'CLEAN' : 'BLOCKED' }
                  : s
              )
            );
            logAudit(`SUPERVISOR TOGGLED BLOCK STATE ON ${sessionId}`, 'warn');
            playSentryTone('shield', acousticSentryOn);
          }}
          onClearPackets={() => setPackets([])}
        />

        <AlienForensicsAndRulesPane
          endpoints={endpoints}
          rules={rules}
          incidents={incidents}
          fpsHistory={fpsHistory}
          mutationRateHistory={mutationRateHistory}
          domIntegrityHash={domIntegrityHash}
          jsHeapMb={jsHeapMb}
          onPingEndpoint={handlePingEndpoint}
          onToggleRule={(ruleId) => {
            setRules((prev) =>
              prev.map((r) => (r.id === ruleId ? { ...r, enabled: !r.enabled } : r))
            );
          }}
          onAddRule={(name, metric, threshold, severity, autoAction) => {
            setRules((prev) => [
              {
                id: `rule-${Date.now()}`,
                name,
                metric,
                operator: '>',
                threshold,
                severity,
                autoAction,
                enabled: true,
                triggersCount: 0,
              },
              ...prev,
            ]);
            logAudit(`ARMED CUSTOM WATCHDOG RULE: ${name} (${metric} > ${threshold})`, 'ok');
            playSentryTone('exec', acousticSentryOn);
          }}
          onNeutralizeIncident={handleNeutralizeIncident}
          onAcknowledgeIncident={handleAcknowledgeIncident}
          onClearResolvedIncidents={() =>
            setIncidents((prev) => prev.filter((i) => i.status === 'ACTIVE'))
          }
        />

        <PaymentSupervisionPane
          rails={paymentRails}
          payments={supervisedPayments}
          lookouts={paymentLookouts}
          fxRate={fxRate}
          onToggleRailFreeze={handleToggleRailFreeze}
          onToggleLookout={handleTogglePaymentLookout}
          onPaymentAction={handlePaymentAction}
          onRunFraudSweep={handleRunFraudSweep}
          onSimulatePaymentDrill={handleSimulatePaymentDrill}
        />

        <SocialAccountsSupervisionPane
          accounts={socialAccounts}
          lookouts={socialLookouts}
          mentions={mentions}
          onRefreshToken={handleRefreshToken}
          onToggle2FA={handleToggle2FA}
          onToggleQuarantine={handleToggleQuarantine}
          onUpdateSpendCap={handleUpdateSpendCap}
          onToggleSocialLookout={(lookoutId) =>
            setSocialLookouts((prev) =>
              prev.map((l) => (l.id === lookoutId ? { ...l, armed: !l.armed } : l))
            )
          }
          onScanAllAccounts={handleScanAllAccounts}
          onRefreshAllTokens={handleRefreshAllTokens}
          onResolveMention={handleResolveMention}
          onSimulateSocialDrill={handleSimulateSocialDrill}
        />

        <OperationsWatchdogPane
          onAuditLog={logAudit}
          onGenerateHandover={handleGenerateHandover}
        />
      </main>

      <footer className="bg-[#050709] border-t border-[#1E2530] px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-gray-400">
        <div className="flex items-center gap-3">
          <span className="text-[#FF9900] font-extrabold">
            MALAIKA ADS · BLOOMBERG SUPERVISORY TERMINAL
          </span>
          <span>NODE: KAMPALA, UGANDA (hello@malaikaads.ug · +256 772 840 910)</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[#0ABAB5]">MOTTO: CREATE WITH US</span>
          <span className="text-[#00E676]">OMNISCIENT SURVEILLANCE ARMED</span>
        </div>
      </footer>

      {/* Forensic Session DVR Modal */}
      <SessionDvrModal
        session={inspectedSession}
        onClose={() => setInspectedSessionId(null)}
        onBlockToggle={(sessionId) => {
          setSessions((prev) =>
            prev.map((s) =>
              s.id === sessionId
                ? { ...s, threat: s.threat === 'BLOCKED' ? 'CLEAN' : 'BLOCKED' }
                : s
            )
          );
          logAudit(`DVR BLOCK TOGGLED FOR ${sessionId}`, 'warn');
        }}
        onIsolateSession={(sessionId) => {
          setSessions((prev) =>
            prev.map((s) => (s.id === sessionId ? { ...s, threat: 'ISOLATED' } : s))
          );
          logAudit(`ISOLATED SESSION ${sessionId} IN SANDBOX`, 'crit');
          playSentryTone('shield', acousticSentryOn);
        }}
      />

      {/* Execution & Help Modal */}
      {execModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0A0D10] border-2 border-[#FF9900] max-w-lg w-full p-4 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#1E2530] pb-2">
              <span className="text-xs font-extrabold text-[#FF9900] tracking-wider">
                {execModal.title}
              </span>
              <button
                type="button"
                onClick={() => setExecModal(null)}
                className="px-2 py-0.5 bg-[#1F2937] text-white font-bold text-xs"
              >
                ✕
              </button>
            </div>
            <div className="p-2.5 bg-[#050709] border border-[#1E2530] space-y-1.5 text-xs">
              {execModal.lines.map((line) => {
                const toneColor =
                  line.tone === 'amber'
                    ? 'text-[#FF9900]'
                    : line.tone === 'cyan'
                      ? 'text-[#0ABAB5]'
                      : line.tone === 'green'
                        ? 'text-[#00E676]'
                        : line.tone === 'red'
                          ? 'text-[#FF3B30]'
                          : 'text-white';
                return (
                  <div key={line.label} className="flex justify-between gap-3">
                    <span className="text-gray-400 shrink-0">{line.label}:</span>
                    <span className={`font-bold text-right ${toneColor}`}>{line.value}</span>
                  </div>
                );
              })}
              {execModal.note && (
                <div className="text-[11px] text-[#81D8D0] pt-2 border-t border-[#1E2530]">
                  {execModal.note}
                </div>
              )}
            </div>
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setExecModal(null)}
                className="px-4 py-1.5 bg-[#0ABAB5] text-black font-extrabold text-xs"
              >
                ACKNOWLEDGE &lt;GO&gt;
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
