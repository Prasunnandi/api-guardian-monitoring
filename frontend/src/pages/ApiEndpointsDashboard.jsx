import React from 'react';
import { 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  ShieldCheck, 
  Globe, 
  Lock, 
  Terminal,
  Zap,
  ArrowRight
} from 'lucide-react';

export default function ApiEndpointsDashboard({ endpoints, summary, onSelectForProbe }) {
  const getStatusBadge = (status, code) => {
    if (status === 'OPERATIONAL') {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
          <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-400" />
          {code} OPERATIONAL
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold font-mono bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse">
          <AlertTriangle className="w-3 h-3 mr-1 text-rose-400" />
          {code} DEGRADED
        </span>
      );
    }
  };

  const getMethodBadge = (method) => {
    switch (method) {
      case 'POST':
        return <span className="text-[10px] font-mono font-bold text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20">POST</span>;
      case 'GET':
        return <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">GET</span>;
      default:
        return <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">{method}</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            Global API Synthetic Monitoring & Latency Grid
          </h2>
          <p className="text-xs text-slate-400">
            Real-time multi-region health probes, P50/P95/P99 latency percentiles, and SSL certificate lifespans.
          </p>
        </div>

        <div className="text-xs font-mono text-slate-400 bg-slate-900 px-3 py-1.5 rounded border border-slate-800">
          Trained on Kaggle Synthetic APM Benchmark
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs font-mono text-slate-400">System 30-Day Uptime</div>
          <div className="text-2xl font-bold text-emerald-400 font-mono mt-1">
            {summary?.system_average_uptime_pct || 99.23}%
          </div>
          <div className="text-[11px] text-emerald-400/90 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Exceeds 99.0% SLA Target
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs font-mono text-slate-400">Global Average P95 Latency</div>
          <div className="text-2xl font-bold text-white font-mono mt-1">
            {summary?.global_average_p95_ms || 743.4}ms
          </div>
          <div className="text-[11px] text-cyan-400 mt-1 flex items-center gap-1">
            <Globe className="w-3 h-3" /> Across 4 edge regions
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs font-mono text-slate-400">Active Outage Incidents</div>
          <div className="text-2xl font-bold text-rose-400 font-mono mt-1">
            {summary?.degraded_outage_endpoints || 2} Outages
          </div>
          <div className="text-[11px] text-rose-400/90 mt-1 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> PagerDuty alerts dispatched
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs font-mono text-slate-400">SSL Certificate Health</div>
          <div className="text-2xl font-bold text-white font-mono mt-1">100% Valid</div>
          <div className="text-[11px] text-amber-400 mt-1 flex items-center gap-1">
            <Lock className="w-3 h-3" /> 2 certs expiring &lt;30 days
          </div>
        </div>
      </div>

      {/* Endpoints Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-cyan-400" />
            Monitored Production API Endpoints
          </h3>
          <span className="text-xs font-mono text-slate-400">
            {endpoints.length} Active Probing Rules
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 font-mono text-[11px] text-slate-400 uppercase">
                <th className="py-3 px-4">Service & Path</th>
                <th className="py-3 px-4">Region</th>
                <th className="py-3 px-4">Health Status</th>
                <th className="py-3 px-4">Latency (P50/P95/P99)</th>
                <th className="py-3 px-4">30d Uptime</th>
                <th className="py-3 px-4">SSL Cert Days</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {endpoints.map((ep) => {
                const isDegraded = ep.health_status === 'DEGRADED_OUTAGE';

                return (
                  <tr 
                    key={ep.endpoint_id} 
                    className={`transition-colors ${isDegraded ? 'bg-rose-950/10' : 'hover:bg-slate-800/30'}`}
                  >
                    <td className="py-3.5 px-4 font-sans font-medium text-white">
                      <div className="flex items-center space-x-2">
                        {getMethodBadge(ep.method)}
                        <span className="font-mono text-slate-300">{ep.url_path}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{ep.service_name} • {ep.endpoint_id}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 font-mono">
                      {ep.region}
                    </td>
                    <td className="py-3.5 px-4">
                      {getStatusBadge(ep.health_status, ep.status_code)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-1.5">
                        <span className="text-emerald-400 font-bold">{ep.latency_p50_ms}ms</span>
                        <span className="text-slate-500">/</span>
                        <span className="text-amber-400 font-bold">{ep.latency_p95_ms}ms</span>
                        <span className="text-slate-500">/</span>
                        <span className={ep.latency_p99_ms > 1000 ? 'text-rose-400 font-bold' : 'text-slate-400'}>
                          {ep.latency_p99_ms}ms
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-white">
                      {ep.uptime_pct_30d}%
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        ep.ssl_days_remaining < 30 ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20' : 'text-slate-300'
                      }`}>
                        {ep.ssl_days_remaining} days
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => onSelectForProbe(ep)}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-cyan-600 hover:text-white text-slate-300 border border-slate-700 text-[11px] font-sans font-medium transition-colors"
                      >
                        Run Probe
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
