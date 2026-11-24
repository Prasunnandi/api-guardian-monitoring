/**
 * Multi-Region Synthetic API Health Probes Engine
 * Simulates and executes scheduled distributed synthetic probes across global regions.
 */

export class SyntheticProbeEngine {
  /**
   * @param {Object} options
   * @param {Array<string>} [options.regions] - Target synthetic probe locations
   * @param {number} [options.intervalSeconds=30] - Schedule interval in seconds
   * @param {number} [options.timeoutMs=5000] - Probe timeout in milliseconds
   * @param {number} [options.quorumThreshold=0.5] - Fraction of failing regions to declare global outage
   */
  constructor(options = {}) {
    this.regions = options.regions || [
      'us-east-1 (N. Virginia)',
      'us-west-2 (Oregon)',
      'eu-west-1 (Ireland)',
      'ap-southeast-1 (Singapore)',
      'sa-east-1 (São Paulo)'
    ];
    this.intervalSeconds = options.intervalSeconds || 30;
    this.timeoutMs = options.timeoutMs || 5000;
    this.quorumThreshold = options.quorumThreshold || 0.5;
    this.history = new Map();
  }

  /**
   * Execute synthetic health check across all configured regions
   * @param {Object} target - Target endpoint configuration
   * @param {string} target.id - Probe monitor identifier
   * @param {string} target.name - Human-readable service name
   * @param {string} target.url - Target URL to probe
   * @param {string} [target.method='GET'] - HTTP method
   * @param {number} [target.expectedStatus=200] - Expected HTTP status code
   * @param {number} [target.maxLatencyMs=800] - SLA latency threshold
   * @param {Object} [simulatedRegionalResults] - Optional mock responses for testing/simulation
   * @returns {Object} Comprehensive multi-region health evaluation report
   */
  evaluateHealth(target, simulatedRegionalResults = null) {
    const timestamp = new Date().toISOString();
    const probeResults = [];

    for (const region of this.regions) {
      const result = (simulatedRegionalResults && simulatedRegionalResults[region])
        ? simulatedRegionalResults[region]
        : this._simulateRegionalProbe(target, region);

      probeResults.push({
        region,
        timestamp,
        statusCode: result.statusCode,
        latencyMs: result.latencyMs,
        dnsLookupMs: result.dnsLookupMs || Math.round(result.latencyMs * 0.15),
        tcpConnectMs: result.tcpConnectMs || Math.round(result.latencyMs * 0.25),
        tlsHandshakeMs: result.tlsHandshakeMs || Math.round(result.latencyMs * 0.3),
        ttfbMs: result.ttfbMs || Math.round(result.latencyMs * 0.3),
        sslCertValid: result.sslCertValid !== undefined ? result.sslCertValid : true,
        daysUntilCertExpiry: result.daysUntilCertExpiry || 84,
        isSuccess: result.statusCode === (target.expectedStatus || 200) && result.latencyMs <= (target.maxLatencyMs || 2000),
        errorMessage: result.errorMessage || null
      });
    }

    const successfulProbes = probeResults.filter(p => p.isSuccess);
    const failureRatio = (probeResults.length - successfulProbes.length) / probeResults.length;
    const latencies = probeResults.map(p => p.latencyMs);

    // Calculate percentiles
    latencies.sort((a, b) => a - b);
    const p50 = latencies[Math.floor(latencies.length * 0.5)];
    const p95 = latencies[Math.floor(latencies.length * 0.95)] || latencies[latencies.length - 1];
    const avgLatency = Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length);

    let healthStatus = 'HEALTHY';
    let incidentSeverity = 'NONE';
    let diagnosis = 'All regional probes passed within SLA tolerances';

    if (failureRatio >= this.quorumThreshold) {
      healthStatus = 'UNHEALTHY';
      incidentSeverity = 'CRITICAL';
      diagnosis = `Global service outage detected: ${probeResults.length - successfulProbes.length}/${probeResults.length} regions failing`;
    } else if (failureRatio > 0) {
      healthStatus = 'DEGRADED';
      incidentSeverity = 'WARNING';
      const failingRegions = probeResults.filter(p => !p.isSuccess).map(p => p.region).join(', ');
      diagnosis = `Regional connectivity degradation detected in: ${failingRegions}`;
    } else if (p95 > (target.maxLatencyMs || 800)) {
      healthStatus = 'DEGRADED';
      incidentSeverity = 'WARNING';
      diagnosis = `High tail latency SLA violation (p95: ${p95}ms > threshold ${target.maxLatencyMs || 800}ms)`;
    }

    const evaluation = {
      targetId: target.id,
      serviceName: target.name,
      targetUrl: target.url,
      timestamp,
      scheduleIntervalSeconds: this.intervalSeconds,
      overallStatus: healthStatus,
      severity: incidentSeverity,
      diagnosis,
      metrics: {
        totalRegionsProbed: probeResults.length,
        successfulRegions: successfulProbes.length,
        failedRegions: probeResults.length - successfulProbes.length,
        availabilityPct: Number(((successfulProbes.length / probeResults.length) * 100).toFixed(2)),
        averageLatencyMs: avgLatency,
        p50LatencyMs: p50,
        p95LatencyMs: p95
      },
      regionalProbes: probeResults
    };

    // Keep ring buffer history
    if (!this.history.has(target.id)) {
      this.history.set(target.id, []);
    }
    const targetHistory = this.history.get(target.id);
    targetHistory.push(evaluation);
    if (targetHistory.length > 50) targetHistory.shift();

    return evaluation;
  }

  /**
   * Internal probe simulation generator
   * @private
   */
  _simulateRegionalProbe(target, region) {
    const isAsiaOrSA = region.includes('Singapore') || region.includes('São Paulo');
    const baseLatency = isAsiaOrSA ? 140 : 45;
    const jitter = Math.floor(Math.random() * 25);
    const latency = baseLatency + jitter;

    return {
      statusCode: 200,
      latencyMs: latency,
      sslCertValid: true,
      daysUntilCertExpiry: 90
    };
  }
}

export default SyntheticProbeEngine;
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SyntheticProbeEngine;
  module.exports.SyntheticProbeEngine = SyntheticProbeEngine;
}
