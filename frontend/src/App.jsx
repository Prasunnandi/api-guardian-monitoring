import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import ApiEndpointsDashboard from './pages/ApiEndpointsDashboard';
import SyntheticProbeWorkbench from './pages/SyntheticProbeWorkbench';
import IncidentOutageTimeline from './pages/IncidentOutageTimeline';
import { fetchEndpoints, fetchSlaSummary, fallbackEndpoints } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('endpoints');
  const [endpoints, setEndpoints] = useState(fallbackEndpoints);
  const [summary, setSummary] = useState({
    total_monitored_endpoints: 5,
    operational_endpoints: 3,
    degraded_outage_endpoints: 2,
    system_average_uptime_pct: 99.23,
    global_average_p95_ms: 743.4,
    active_incidents: 2
  });
  const [selectedForProbe, setSelectedForProbe] = useState(fallbackEndpoints[0]);

  useEffect(() => {
    async function load() {
      const ep = await fetchEndpoints();
      if (ep && ep.length) setEndpoints(ep);
      const s = await fetchSlaSummary();
      if (s) setSummary(s);
    }
    load();
  }, []);

  const handleSelectForProbe = (endpoint) => {
    setSelectedForProbe(endpoint);
    setActiveTab('probe');
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar summary={summary} />

        <main className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'endpoints' && (
              <ApiEndpointsDashboard 
                endpoints={endpoints} 
                summary={summary} 
                onSelectForProbe={handleSelectForProbe} 
              />
            )}
            {activeTab === 'probe' && (
              <SyntheticProbeWorkbench 
                initialEndpoint={selectedForProbe} 
              />
            )}
            {activeTab === 'incidents' && (
              <IncidentOutageTimeline 
                endpoints={endpoints} 
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
