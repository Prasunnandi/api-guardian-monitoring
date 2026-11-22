import React from 'react';
import { 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  Send, 
  Activity, 
  ShieldAlert, 
  Zap, 
  Radio
} from 'lucide-react';

export default function IncidentOutageTimeline({ endpoints }) {
  const incidents = endpoints.filter(e => e.health_status === 'DEGRADED_OUTAGE');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-rose-400" />
          Incident Outage Timeline & Alert Webhooks
        </h2>
        <p className="text-xs text-slate-400">
          Real-time incident response audit trail, root-cause diagnostics, and automated PagerDuty / Slack dispatches.
        </p>
      </div>

      <div className="space-y-4">
        {incidents.map((inc) => (
          <div 
            key={inc.endpoint_id}
            className="bg-slate-900 border border-rose-500/30 rounded-xl p-5 shadow-sm space-y-3 bg-gradient-to-b from-slate-900 to-rose-950/10"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-3">
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">
                  {inc.endpoint_id}
                </span>
                <h3 className="text-base font-bold text-white">{inc.service_name}</h3>
                <span className="text-xs font-mono text-slate-400">({inc.region})</span>
              </div>

              <div className="flex items-center space-x-3 text-xs font-mono">
                <span className="text-rose-400 font-bold">HTTP {inc.status_code} Failure</span>
                <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/20">
                  P99: {inc.latency_p99_ms}ms
                </span>
              </div>
            </div>

            <div className="text-xs text-slate-300 leading-relaxed font-sans">
              <strong className="text-white">Root Cause Diagnostic: </strong>
              {inc.last_incident_detail}
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" /> Webhook dispatched to PagerDuty & #devops-alerts
              </span>
              <span>Uptime: {inc.uptime_pct_30d}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
