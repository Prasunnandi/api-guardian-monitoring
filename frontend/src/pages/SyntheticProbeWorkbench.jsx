import React, { useState } from 'react';
import { 
  Terminal, 
  Sparkles, 
  Globe, 
  Lock, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  Radio, 
  Layers 
} from 'lucide-react';
import { runSyntheticProbe } from '../services/api';

export default function SyntheticProbeWorkbench({ initialEndpoint }) {
  const [probeConfig, setProbeConfig] = useState({
    url_path: initialEndpoint?.url_path || '/api/v1/payments/charge',
    method: initialEndpoint?.method || 'POST',
    region: initialEndpoint?.region || 'us-west-2'
  });

  const [probeResult, setProbeResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleRunProbe = async () => {
    setLoading(true);
    const res = await runSyntheticProbe(probeConfig);
    setProbeResult(res);
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Terminal className="w-5 h-5 text-cyan-400" />
            Synthetic Probe & Diagnostic Waterfall Workbench
          </h2>
          <p className="text-xs text-slate-400">
            Execute real-time edge probes to audit DNS resolution, TCP handshake, TLS 1.3, and TTFB.
          </p>
        </div>

        <button
          onClick={handleRunProbe}
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all flex items-center space-x-2 shadow-lg shadow-cyan-950/50"
        >
          <Sparkles className="w-4 h-4" />
          <span>{loading ? 'Pinging Global Edge...' : 'Execute Synthetic HTTP Probe'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Config Panel (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              Probe Configuration Parameters
            </h3>
            <span className="text-xs text-slate-400 font-mono">Edge Prober</span>
          </div>

          <div>
            <label className="text-xs text-slate-300 font-medium block mb-1">Target Endpoint Path</label>
            <input
              type="text"
              value={probeConfig.url_path}
              onChange={(e) => setProbeConfig({ ...probeConfig, url_path: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">HTTP Method</label>
              <select
                value={probeConfig.method}
                onChange={(e) => setProbeConfig({ ...probeConfig, method: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white font-mono"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">Edge Probing Region</label>
              <select
                value={probeConfig.region}
                onChange={(e) => setProbeConfig({ ...probeConfig, region: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white font-mono"
              >
                <option value="us-east-1">us-east-1 (N. Virginia)</option>
                <option value="us-west-2">us-west-2 (Oregon)</option>
                <option value="eu-west-1">eu-west-1 (Ireland)</option>
                <option value="ap-southeast-1">ap-southeast-1 (Singapore)</option>
              </select>
            </div>
          </div>

          <div className="pt-2">
            <span className="text-xs text-slate-400 font-mono block mb-2">Preset Quick Targets:</span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setProbeConfig({ url_path: '/api/v2/oauth/token', method: 'POST', region: 'us-east-1' })}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-mono transition-colors"
              >
                Auth Token (us-east)
              </button>
              <button
                type="button"
                onClick={() => setProbeConfig({ url_path: '/api/v3/products/search', method: 'GET', region: 'eu-west-1' })}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-mono transition-colors"
              >
                Catalog (eu-west)
              </button>
              <button
                type="button"
                onClick={() => setProbeConfig({ url_path: '/api/v1/telemetry/events', method: 'POST', region: 'ap-southeast-1' })}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-mono transition-colors"
              >
                Telemetry (ap-southeast)
              </button>
            </div>
          </div>
        </div>

        {/* Diagnostic Waterfall Results (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {probeResult ? (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">Diagnostic Network Waterfall</h3>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  HTTP {probeResult.status_code} {probeResult.status_message}
                </span>
              </div>

              {/* Total Latency Big Display */}
              <div className="flex items-center justify-between p-4 bg-slate-950 rounded-lg border border-slate-800 font-mono">
                <div>
                  <span className="text-slate-400 text-xs uppercase block">Total Edge Round-Trip Latency</span>
                  <span className="text-3xl font-black text-cyan-400">
                    {probeResult.breakdown.total_latency_ms} ms
                  </span>
                </div>
                <div className="text-right text-xs">
                  <span className="text-slate-500 block">Probed Region</span>
                  <span className="text-white font-bold">{probeResult.probe_region}</span>
                </div>
              </div>

              {/* Waterfall Steps */}
              <div className="space-y-3 font-mono text-xs">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-400">1. DNS Lookup Resolution</span>
                    <span className="text-white font-bold">{probeResult.breakdown.dns_lookup_ms} ms</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: '15%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-400">2. TCP SYN/ACK Connect</span>
                    <span className="text-white font-bold">{probeResult.breakdown.tcp_connect_ms} ms</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="h-full bg-teal-500 rounded-full" style={{ width: '25%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-400">3. TLS 1.3 Handshake & Cipher Check</span>
                    <span className="text-white font-bold">{probeResult.breakdown.tls_handshake_ms} ms</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-500 rounded-full" style={{ width: '40%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-400">4. Server Execution & TTFB</span>
                    <span className="text-white font-bold">{probeResult.breakdown.ttfb_ms} ms</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full" style={{ width: '65%' }}></div>
                  </div>
                </div>
              </div>

              {/* SSL Certificate Card */}
              <div className="p-4 bg-slate-950/60 rounded-lg border border-slate-800/80 text-xs font-mono space-y-2">
                <div className="flex items-center justify-between text-slate-300 font-bold border-b border-slate-800/60 pb-1.5">
                  <span className="flex items-center gap-1.5 text-cyan-400">
                    <Lock className="w-3.5 h-3.5" /> SSL Certificate Telemetry
                  </span>
                  <span className="text-emerald-400">{probeResult.ssl_certificate.tls_version}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400">
                  <div>Issuer: <span className="text-slate-200">{probeResult.ssl_certificate.issuer}</span></div>
                  <div>Valid Until: <span className="text-slate-200">{probeResult.ssl_certificate.valid_until}</span></div>
                  <div>Days Remaining: <span className="text-emerald-400 font-bold">{probeResult.ssl_certificate.days_remaining} days</span></div>
                  <div>Cipher: <span className="text-slate-200">AES_256_GCM_SHA384</span></div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-400">
              <Terminal className="w-10 h-10 text-slate-600 mx-auto mb-3 animate-pulse" />
              <p className="text-sm">Click "Execute Synthetic HTTP Probe" to inspect live edge diagnostics.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
