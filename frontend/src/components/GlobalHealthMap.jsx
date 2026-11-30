import React, { useState, useMemo } from 'react';
import {
  Globe,
  Radio,
  Activity,
  ShieldCheck,
  AlertTriangle,
  Clock,
  RefreshCw,
  Search,
  Zap,
  ArrowUpRight,
  Wifi,
  ExternalLink
} from 'lucide-react';

const DEFAULT_REGIONS = [
  {
    id: 'us-east-1',
    name: 'US East (N. Virginia)',
    city: 'Ashburn, VA',
    x: 280, // SVG coordinates on 1000x500 canvas
    y: 190,
    latencyMs: 28,
    ttfbMs: 14,
    uptimePct: 99.99,
    status: 'OPERATIONAL',
    dnsTimeMs: 4,
    tlsTimeMs: 9,
    sslDaysLeft: 82,
    packetLossPct: 0.0,
    history: [26, 28, 27, 29, 28, 28, 27, 30, 28, 28]
  },
  {
    id: 'us-west-2',
    name: 'US West (Oregon)',
    city: 'Boardman, OR',
    x: 180,
    y: 175,
    latencyMs: 54,
    ttfbMs: 28,
    uptimePct: 99.98,
    status: 'OPERATIONAL',
    dnsTimeMs: 6,
    tlsTimeMs: 18,
    sslDaysLeft: 82,
    packetLossPct: 0.0,
    history: [52, 55, 54, 56, 53, 54, 55, 54, 53, 54]
  },
  {
    id: 'eu-west-1',
    name: 'Europe (Ireland)',
    city: 'Dublin, IE',
    x: 480,
    y: 150,
    latencyMs: 82,
    ttfbMs: 42,
    uptimePct: 99.95,
    status: 'OPERATIONAL',
    dnsTimeMs: 8,
    tlsTimeMs: 29,
    sslDaysLeft: 45,
    packetLossPct: 0.01,
    history: [80, 84, 82, 83, 85, 81, 82, 84, 83, 82]
  },
  {
    id: 'eu-central-1',
    name: 'Europe (Frankfurt)',
    city: 'Frankfurt, DE',
    x: 525,
    y: 165,
    latencyMs: 96,
    ttfbMs: 51,
    uptimePct: 99.92,
    status: 'OPERATIONAL',
    dnsTimeMs: 9,
    tlsTimeMs: 34,
    sslDaysLeft: 45,
    packetLossPct: 0.02,
    history: [92, 98, 95, 99, 102, 94, 96, 97, 95, 96]
  },
  {
    id: 'ap-southeast-1',
    name: 'Asia Pacific (Singapore)',
    city: 'Singapore, SG',
    x: 775,
    y: 295,
    latencyMs: 178,
    ttfbMs: 94,
    uptimePct: 99.78,
    status: 'DEGRADED',
    dnsTimeMs: 18,
    tlsTimeMs: 62,
    sslDaysLeft: 14,
    packetLossPct: 0.85,
    history: [142, 160, 185, 210, 195, 178, 182, 175, 190, 178]
  },
  {
    id: 'ap-northeast-1',
    name: 'Asia Pacific (Tokyo)',
    city: 'Tokyo, JP',
    x: 860,
    y: 200,
    latencyMs: 132,
    ttfbMs: 68,
    uptimePct: 99.96,
    status: 'OPERATIONAL',
    dnsTimeMs: 12,
    tlsTimeMs: 48,
    sslDaysLeft: 82,
    packetLossPct: 0.0,
    history: [130, 134, 131, 135, 133, 132, 130, 133, 135, 132]
  }
];

export default function GlobalHealthMap({
  regions = DEFAULT_REGIONS,
  onTriggerProbe
}) {
  const [selectedRegionId, setSelectedRegionId] = useState(regions[0]?.id || 'us-east-1');
  const [activeMetric, setActiveMetric] = useState('LATENCY'); // LATENCY | UPTIME | TTFB
  const [isProbing, setIsProbing] = useState(false);

  const selectedRegion = useMemo(() => {
    return regions.find(r => r.id === selectedRegionId) || regions[0];
  }, [regions, selectedRegionId]);

  const fleetStats = useMemo(() => {
    const total = regions.length;
    const avgLatency = Math.round(regions.reduce((a, r) => a + r.latencyMs, 0) / total);
    const avgUptime = (regions.reduce((a, r) => a + r.uptimePct, 0) / total).toFixed(2);
    const degradedCount = regions.filter(r => r.status !== 'OPERATIONAL').length;
    return { total, avgLatency, avgUptime, degradedCount };
  }, [regions]);

  const handleProbeRefresh = () => {
    setIsProbing(true);
    if (onTriggerProbe) onTriggerProbe();
    setTimeout(() => {
      setIsProbing(false);
    }, 1200);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6 text-slate-100">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center space-x-2">
              <span>Global Synthetic Probe Health Map</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-mono font-normal">
                6 Global Regions
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Real-time multi-region edge synthetic HTTP/TLS ping probes, TTFB benchmarks, and regional availability
            </p>
          </div>
        </div>

        {/* Global Metric & Actions */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1 bg-slate-950/60 border border-slate-800 p-1 rounded-xl text-xs">
            {['LATENCY', 'UPTIME', 'TTFB'].map(m => (
              <button
                key={m}
                onClick={() => setActiveMetric(m)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                  activeMetric === m
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleProbeRefresh}
            disabled={isProbing}
            className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-md transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isProbing ? 'animate-spin' : ''}`} />
            <span>{isProbing ? 'Probing...' : 'Probe Fleet'}</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
          <div className="text-slate-400 text-[10px]">Active Synthetic Probes</div>
          <div className="text-lg font-bold font-mono text-white mt-0.5">{fleetStats.total} Edge Nodes</div>
          <div className="text-[10px] text-slate-500">Every 60s execution cadence</div>
        </div>
        <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
          <div className="text-slate-400 text-[10px]">Global Mean Latency</div>
          <div className="text-lg font-bold font-mono text-cyan-400 mt-0.5">{fleetStats.avgLatency} ms</div>
          <div className="text-[10px] text-slate-500">HTTP/2 Handshake + TTFB</div>
        </div>
        <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
          <div className="text-slate-400 text-[10px]">Global Fleet Uptime</div>
          <div className="text-lg font-bold font-mono text-emerald-400 mt-0.5">{fleetStats.avgUptime}%</div>
          <div className="text-[10px] text-slate-500">Last 30 days trailing</div>
        </div>
        <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
          <div className="text-slate-400 text-[10px]">Regional Anomalies</div>
          <div className={`text-lg font-bold font-mono mt-0.5 ${fleetStats.degradedCount > 0 ? 'text-amber-400' : 'text-slate-300'}`}>
            {fleetStats.degradedCount} Degraded
          </div>
          <div className="text-[10px] text-slate-500">Packet jitter detected in APAC</div>
        </div>
      </div>

      {/* Interactive World Map SVG Canvas */}
      <div className="relative bg-slate-950 border border-slate-800 rounded-2xl p-4 overflow-hidden shadow-inner">
        <svg
          viewBox="0 0 1000 500"
          className="w-full h-auto max-h-[420px] select-none"
        >
          {/* Subtle Grid Lat/Long Lines */}
          {[100, 200, 300, 400].map(y => (
            <line key={`y-${y}`} x1="0" y1={y} x2="1000" y2={y} stroke="#1e293b" strokeWidth="0.5" strokeDasharray="3,3" />
          ))}
          {[200, 400, 600, 800].map(x => (
            <line key={`x-${x}`} x1={x} y1="0" x2={x} y2="500" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="3,3" />
          ))}

          {/* Continents Outline Path (Stylized Geometric Silhouettes) */}
          {/* North America */}
          <path
            d="M 120 100 L 290 90 L 330 150 L 300 230 L 260 260 L 230 330 L 210 320 L 170 240 L 120 220 L 90 150 Z"
            fill="#0f172a"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          {/* South America */}
          <path
            d="M 270 330 L 350 360 L 380 420 L 330 480 L 290 440 L 260 370 Z"
            fill="#0f172a"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          {/* Europe */}
          <path
            d="M 460 120 L 580 110 L 610 160 L 580 210 L 490 220 L 450 170 Z"
            fill="#0f172a"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          {/* Africa */}
          <path
            d="M 480 230 L 590 230 L 630 310 L 570 420 L 510 400 L 470 300 Z"
            fill="#0f172a"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          {/* Asia */}
          <path
            d="M 600 90 L 890 100 L 920 180 L 870 260 L 760 290 L 670 240 L 620 170 Z"
            fill="#0f172a"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          {/* Australia */}
          <path
            d="M 800 370 L 910 370 L 920 440 L 830 450 Z"
            fill="#0f172a"
            stroke="#1e293b"
            strokeWidth="1.2"
          />

          {/* Regional Connection Arcs back to Primary Core (us-east-1) */}
          {regions.filter(r => r.id !== 'us-east-1').map(r => (
            <path
              key={`line-${r.id}`}
              d={`M 280 190 Q ${(280 + r.x)/2} ${Math.min(190, r.y) - 40} ${r.x} ${r.y}`}
              fill="none"
              stroke="#0ea5e9"
              strokeWidth="1"
              strokeDasharray="4,4"
              opacity="0.35"
            />
          ))}

          {/* Regional Probe Pins */}
          {regions.map(r => {
            const isSelected = selectedRegionId === r.id;
            const isDegraded = r.status !== 'OPERATIONAL';
            const color = isDegraded ? '#f59e0b' : (r.latencyMs > 120 ? '#38bdf8' : '#10b981');

            return (
              <g
                key={r.id}
                onClick={() => setSelectedRegionId(r.id)}
                className="cursor-pointer group"
              >
                {/* Pulsing Ping Animation */}
                <circle
                  cx={r.x}
                  cy={r.y}
                  r={isSelected ? "14" : "10"}
                  fill="none"
                  stroke={color}
                  strokeWidth="1.5"
                  className="animate-ping opacity-75"
                />

                {/* Outer Base Circle */}
                <circle
                  cx={r.x}
                  cy={r.y}
                  r={isSelected ? "8" : "6"}
                  fill="#020617"
                  stroke={color}
                  strokeWidth={isSelected ? "3" : "2"}
                />

                {/* Core Dot */}
                <circle
                  cx={r.x}
                  cy={r.y}
                  r="3"
                  fill={color}
                />

                {/* Region Text Badge */}
                <text
                  x={r.x}
                  y={r.y - 12}
                  textAnchor="middle"
                  className="text-[10px] font-mono font-bold fill-slate-200 group-hover:fill-cyan-300 transition-colors pointer-events-none"
                >
                  {r.id} ({activeMetric === 'LATENCY' ? `${r.latencyMs}ms` : activeMetric === 'UPTIME' ? `${r.uptimePct}%` : `${r.ttfbMs}ms`})
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Active Selected Region Inspection Card */}
      {selectedRegion && (
        <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/80 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-mono text-sm font-bold text-white">{selectedRegion.name}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {selectedRegion.city}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Synthetic Edge Probe ID: <span className="font-mono text-cyan-400">{selectedRegion.id}</span></p>
            </div>

            <div className="flex items-center space-x-2">
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                selectedRegion.status === 'OPERATIONAL'
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
              }`}>
                {selectedRegion.status}
              </span>
              <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded font-mono">
                SSL: {selectedRegion.sslDaysLeft}d valid
              </span>
            </div>
          </div>

          {/* Granular Breakdown Timers */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono">
            <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
              <span className="text-slate-400 text-[10px] block">Total Latency</span>
              <span className="text-base font-bold text-cyan-400 mt-0.5 block">{selectedRegion.latencyMs} ms</span>
            </div>
            <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
              <span className="text-slate-400 text-[10px] block">Time to First Byte (TTFB)</span>
              <span className="text-base font-bold text-slate-200 mt-0.5 block">{selectedRegion.ttfbMs} ms</span>
            </div>
            <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
              <span className="text-slate-400 text-[10px] block">DNS Resolution</span>
              <span className="text-base font-bold text-slate-200 mt-0.5 block">{selectedRegion.dnsTimeMs} ms</span>
            </div>
            <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
              <span className="text-slate-400 text-[10px] block">TLS Handshake</span>
              <span className="text-base font-bold text-slate-200 mt-0.5 block">{selectedRegion.tlsTimeMs} ms</span>
            </div>
            <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
              <span className="text-slate-400 text-[10px] block">Packet Loss</span>
              <span className={`text-base font-bold mt-0.5 block ${selectedRegion.packetLossPct > 0.5 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {selectedRegion.packetLossPct}%
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
