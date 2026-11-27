/**
 * Median Absolute Deviation (MAD) Latency Spike Anomaly Detector
 * Implements robust outlier detection on streaming P90/P99 latency telemetries
 * using the Boris Iglewicz and David Hoaglin Modified Z-Score methodology.
 */

export const ANOMALY_SEVERITY = {
  NORMAL: 'NORMAL',
  ELEVATED: 'ELEVATED',
  WARNING_SPIKE: 'WARNING_SPIKE',
  CRITICAL_SPIKE: 'CRITICAL_SPIKE'
};

/**
 * Calculate median of a numerical array
 */
export function calculateMedian(numbers) {
  if (!numbers || numbers.length === 0) return 0;
  const sorted = [...numbers].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2.0;
}

/**
 * Calculate percentile of a numerical array
 */
export function calculatePercentile(numbers, p) {
  if (!numbers || numbers.length === 0) return 0;
  const sorted = [...numbers].sort((a, b) => a - b);
  const index = (p / 100) * (sorted.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  const weight = index - lower;
  return sorted[lower] * (1 - weight) + sorted[upper] * weight;
}

/**
 * Compute Median Absolute Deviation (MAD)
 * MAD = median(|X_i - median(X)|)
 */
export function calculateMad(numbers, median = null) {
  if (!numbers || numbers.length < 2) return 0;
  const med = median !== null ? median : calculateMedian(numbers);
  const absoluteDeviations = numbers.map((x) => Math.abs(x - med));
  return calculateMedian(absoluteDeviations);
}

export class LatencyAnomalyDetector {
  /**
   * @param {Object} [options]
   * @param {number} [options.windowSize=50] - Number of baseline historical samples
   * @param {number} [options.warningThreshold=3.5] - Modified Z-Score threshold for warning
   * @param {number} [options.criticalThreshold=6.0] - Modified Z-Score threshold for critical
   * @param {number} [options.minAbsLatencyThresholdMs=150] - Minimum absolute latency before flagging
   */
  constructor(options = {}) {
    this.windowSize = options.windowSize || 50;
    this.warningThreshold = options.warningThreshold || 3.5;
    this.criticalThreshold = options.criticalThreshold || 6.0;
    this.minAbsLatencyThresholdMs = options.minAbsLatencyThresholdMs || 150;

    // endpointId -> Array of latency measurements (ms)
    this.history = new Map();
  }

  /**
   * Record a new latency measurement and test for anomaly
   * @param {string} endpoint - API route or endpoint ID (e.g. "GET /api/v1/orders")
   * @param {number} latencyMs - Observed latency in milliseconds
   * @param {Object} [metadata] - Optional context { region, statusCode, timestamp }
   * @returns {Object} Evaluation report detailing whether latency is an outlier
   */
  evaluateLatency(endpoint, latencyMs, metadata = {}) {
    if (!endpoint || typeof endpoint !== 'string') {
      throw new Error('Endpoint identifier must be a non-empty string');
    }
    const val = Number(latencyMs);
    if (isNaN(val) || val < 0) {
      throw new Error(`Invalid latency value: "${latencyMs}"`);
    }

    if (!this.history.has(endpoint)) {
      this.history.set(endpoint, []);
    }
    const samples = this.history.get(endpoint);

    // If insufficient baseline history, record and return normal
    if (samples.length < 10) {
      samples.push(val);
      return {
        endpoint,
        latencyMs: val,
        isAnomaly: false,
        severity: ANOMALY_SEVERITY.NORMAL,
        baselineCount: samples.length,
        modifiedZScore: 0,
        message: 'Establishing baseline sample window'
      };
    }

    const baselineMedian = calculateMedian(samples);
    const baselineMad = calculateMad(samples, baselineMedian);

    // Modified Z-Score formula: M_i = 0.6745 * (x - median) / MAD
    // If MAD is 0 (all latencies were identical), use small epsilon
    const effectiveMad = baselineMad > 0 ? baselineMad : 1.0;
    const modifiedZScore = Number(((0.6745 * (val - baselineMedian)) / effectiveMad).toFixed(3));

    // Calculate percentiles of baseline
    const p50 = Number(baselineMedian.toFixed(1));
    const p95 = Number(calculatePercentile(samples, 95).toFixed(1));
    const p99 = Number(calculatePercentile(samples, 99).toFixed(1));

    // Evaluate anomaly criteria: must exceed modified Z-score AND minimum floor
    const isOverWarning = modifiedZScore >= this.warningThreshold && val >= this.minAbsLatencyThresholdMs;
    const isOverCritical = modifiedZScore >= this.criticalThreshold && val >= this.minAbsLatencyThresholdMs;

    let severity = ANOMALY_SEVERITY.NORMAL;
    let isAnomaly = false;

    if (isOverCritical) {
      severity = ANOMALY_SEVERITY.CRITICAL_SPIKE;
      isAnomaly = true;
    } else if (isOverWarning) {
      severity = ANOMALY_SEVERITY.WARNING_SPIKE;
      isAnomaly = true;
    } else if (val > p95 && val >= this.minAbsLatencyThresholdMs) {
      severity = ANOMALY_SEVERITY.ELEVATED;
    }

    // Keep sliding window size
    samples.push(val);
    if (samples.length > this.windowSize) {
      samples.shift();
    }

    return {
      endpoint,
      latencyMs: val,
      isAnomaly,
      severity,
      modifiedZScore,
      deviationFromMedianMs: Number((val - baselineMedian).toFixed(1)),
      spikeMultiplier: Number((val / (baselineMedian || 1)).toFixed(2)),
      baseline: {
        samplesCount: samples.length,
        medianMs: p50,
        madMs: Number(baselineMad.toFixed(2)),
        p95Ms: p95,
        p99Ms: p99
      },
      metadata,
      recommendedAction:
        severity === ANOMALY_SEVERITY.CRITICAL_SPIKE
          ? `CRITICAL: Latency spike ${val}ms (${modifiedZScore} MAD) exceeds baseline ${p50}ms. Trigger auto-scaling or circuit-breaker.`
          : severity === ANOMALY_SEVERITY.WARNING_SPIKE
          ? `WARNING: Unusual latency elevation ${val}ms (${modifiedZScore} MAD). Monitor downstream microservice dependencies.`
          : 'Normal latency behavior within baseline bounds.'
    };
  }

  /**
   * Reset baseline history for an endpoint
   */
  resetHistory(endpoint) {
    if (endpoint) {
      this.history.delete(endpoint);
    } else {
      this.history.clear();
    }
  }
}

// Dual ESM & CommonJS compatibility
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    ANOMALY_SEVERITY,
    calculateMedian,
    calculatePercentile,
    calculateMad,
    LatencyAnomalyDetector
  };
}

export default LatencyAnomalyDetector;
