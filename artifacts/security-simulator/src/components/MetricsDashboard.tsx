import { SimulationState } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip as RechartsTooltip, CartesianGrid } from "recharts";
import { motion } from "framer-motion";

export function MetricsDashboard({ state }: { state?: SimulationState }) {
  const metrics = state?.metrics;
  const roundResults = state?.roundResults || [];

  const StatBox = ({ title, value, unit, highlight = false, colorClass = "text-white" }: any) => (
    <div className={`p-3 border border-cyber-border bg-cyber-bg flex flex-col ${highlight ? 'shadow-[0_0_10px_rgba(0,255,102,0.1)] border-cyber-green/30' : ''}`}>
      <div className="text-[10px] text-cyber-text-muted uppercase mb-1 font-sans font-semibold tracking-wider">{title}</div>
      <div className="flex items-baseline space-x-1">
        <motion.div 
          key={value}
          initial={{ scale: 1.2, color: '#fff' }}
          animate={{ scale: 1, color: '' }}
          className={`text-xl font-mono font-bold ${colorClass}`}
        >
          {typeof value === 'number' ? value.toFixed(value % 1 === 0 ? 0 : 1) : value}
        </motion.div>
        {unit && <span className="text-xs text-cyber-text-muted font-mono">{unit}</span>}
      </div>
    </div>
  );

  // Prepare data for chart: cumulative score over rounds
  const chartData = roundResults.map(r => ({
    round: `R${r.round}`,
    Red: r.redTeamScore,
    Blue: r.blueTeamScore
  }));

  return (
    <Card className="h-[400px] flex flex-col">
      <CardHeader className="py-3">
        <CardTitle className="text-sm">Live Telemetry</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-4 flex flex-col space-y-4 overflow-hidden">
        
        {/* Top Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <StatBox 
            title="Detection Rate" 
            value={metrics?.detectionRate || 0} 
            unit="%" 
            colorClass="text-cyber-blue" 
          />
          <StatBox 
            title="Mitigation Rate" 
            value={metrics?.mitigationRate || 0} 
            unit="%" 
            colorClass="text-cyber-green" 
            highlight={true}
          />
          <StatBox 
            title="Breach Rate" 
            value={metrics?.breachRate || 0} 
            unit="%" 
            colorClass="text-cyber-red" 
          />
          <StatBox 
            title="Avg Latency" 
            value={metrics?.avgDetectionLatencyMs || 0} 
            unit="ms" 
          />
        </div>

        {/* Score Comparison */}
        <div className="grid grid-cols-2 gap-2 mt-2">
          <div className="p-3 border-l-4 border-cyber-red bg-cyber-bg">
            <div className="text-[10px] text-cyber-text-muted uppercase">Red Team Score</div>
            <div className="text-2xl font-mono text-cyber-red font-bold">{metrics?.redTeamScore || 0}</div>
          </div>
          <div className="p-3 border-l-4 border-cyber-blue bg-cyber-bg">
            <div className="text-[10px] text-cyber-text-muted uppercase">Blue Team Score</div>
            <div className="text-2xl font-mono text-cyber-blue font-bold">{metrics?.blueTeamScore || 0}</div>
          </div>
        </div>

        {/* Chart */}
        <div className="flex-1 mt-4 border border-cyber-border p-2 bg-cyber-bg/50 relative">
          <div className="absolute top-2 left-2 text-[10px] text-cyber-text-muted font-mono uppercase z-10">Score Trajectory</div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a2235" vertical={false} />
                <XAxis dataKey="round" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#0a0c14', borderColor: '#1a2235', fontSize: '12px', fontFamily: 'monospace' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Line type="stepAfter" dataKey="Red" stroke="#ff003c" strokeWidth={2} dot={{ r: 3, fill: '#ff003c' }} isAnimationActive={false} />
                <Line type="stepAfter" dataKey="Blue" stroke="#00f0ff" strokeWidth={2} dot={{ r: 3, fill: '#00f0ff' }} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-cyber-text-muted text-xs font-mono">
              Awaiting data...
            </div>
          )}
        </div>

      </CardContent>
    </Card>
  );
}
