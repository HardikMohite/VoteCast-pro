import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Award, Trophy, Users, CheckCircle2, TrendingUp, Info } from 'lucide-react';

interface CandidateResult {
  candidate_id: number;
  full_name: string;
  party_name: string;
  symbol_url: string;
  vote_count: number;
  percentage: string;
}

interface ElectionResult {
  election: {
    title: string;
    status: string;
    start_time: string;
    end_time: string;
  };
  total_votes: number;
  results: CandidateResult[];
  winner: CandidateResult | null;
}

interface ResultsPageProps {
  role: 'ADMIN' | 'VOTER';
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

export function ResultsPage({ role }: ResultsPageProps) {
  const [elections, setElections] = useState<{election_id: number, title: string}[]>([]);
  const [selectedElectionId, setSelectedElectionId] = useState<string>('');
  const [resultData, setResultData] = useState<ElectionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch elections primarily to populate the dropdown
  useEffect(() => {
    const fetchElections = async () => {
      try {
        const endpoint = '/api/results/elections';
        const res = await fetch(endpoint, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        if (res.ok) {
          const data = await res.json();
          setElections(data);
          if (data.length > 0) {
             setSelectedElectionId(data[0].election_id.toString());
          }
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchElections();
  }, [role]);

  // Fetch results when an election is selected
  useEffect(() => {
    if (!selectedElectionId) return;

    const fetchResults = async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`/api/results/elections/${selectedElectionId}`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            if (res.ok) {
                const data = await res.json();
                setResultData(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    fetchResults();

    // Auto-refresh every 10 seconds for live updates
    const intervalId = setInterval(fetchResults, 10000);
    return () => clearInterval(intervalId);
  }, [selectedElectionId]);

  if (!selectedElectionId || elections.length === 0) {
      return (
          <DashboardLayout role={role}>
              <div className="flex flex-col items-center justify-center py-20">
                  <Info className="w-16 h-16 text-slate-300 mb-4" />
                  <h2 className="text-xl font-bold text-slate-700">No Elections Found</h2>
                  <p className="text-slate-500 mt-2">There is no result data available at this time.</p>
              </div>
          </DashboardLayout>
      );
  }

  // Formatting data for chart
  const barChartData = resultData?.results.map(r => ({
      name: r.full_name,
      votes: Number(r.vote_count)
  })) || [];

  return (
    <DashboardLayout role={role}>
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-6">
            <div>
               <h2 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                  <TrendingUp className="text-blue-500" size={28} /> 
                  Live Results Dashboard
               </h2>
               <p className="text-sm font-medium text-slate-500 mt-2">Real-time election analytics and vote tabulation.</p>
            </div>
            <div className="w-full sm:w-80">
               <select 
                  className="w-full bg-white border-2 border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 font-bold focus:outline-none focus:ring-0 focus:border-blue-500 transition-colors shadow-sm"
                  value={selectedElectionId}
                  onChange={(e) => setSelectedElectionId(e.target.value)}
               >
                  {elections.map(election => (
                      <option key={election.election_id} value={election.election_id}>
                         {election.title}
                      </option>
                  ))}
               </select>
            </div>
        </div>

        {isLoading && !resultData ? (
           <div className="text-center py-20 text-slate-500 font-bold animate-pulse">Loading Results...</div>
        ) : resultData ? (
            <div className="flex flex-col gap-6">
                
                {/* Winner Banner */}
                {resultData.winner && resultData.election.status === 'COMPLETED' ? (
                   <div className="bg-gradient-to-r from-amber-400 to-amber-600 rounded-2xl p-8 text-white shadow-xl shadow-amber-500/20 relative overflow-hidden flex flex-col sm:flex-row items-center gap-8 border border-amber-300">
                       <Trophy className="absolute -right-10 -bottom-10 w-48 h-48 text-amber-300 opacity-20" />
                       <div className="w-24 h-24 rounded-2xl bg-white/20 backdrop-blur border-2 border-white/40 flex items-center justify-center shadow-inner shrink-0 relative z-10">
                          {resultData.winner.symbol_url ? (
                             <img src={resultData.winner.symbol_url} alt={resultData.winner.full_name} className="w-full h-full rounded-2xl object-cover" />
                          ) : (
                             <Award size={48} className="text-white drop-shadow-md" />
                          )}
                       </div>
                       <div className="text-center sm:text-left relative z-10">
                           <p className="text-amber-100 font-bold tracking-widest uppercase text-sm mb-1 flex items-center gap-2 justify-center sm:justify-start">
                               <CheckCircle2 size={16} /> Official Winner Declared
                           </p>
                           <h1 className="text-4xl sm:text-5xl font-black drop-shadow-md">{resultData.winner.full_name}</h1>
                           <p className="text-xl font-bold text-amber-50 mt-2 opacity-90">{resultData.winner.party_name || 'Independent'}</p>
                           <div className="mt-4 px-4 py-1.5 bg-white/20 rounded-full inline-block text-sm font-bold border border-white/20 backdrop-blur">
                              Won with {resultData.winner.vote_count} votes ({resultData.winner.percentage}%)
                           </div>
                       </div>
                   </div>
                ) : resultData.winner && resultData.election.status === 'ACTIVE' ? (
                   <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white shadow-xl shadow-blue-500/20 relative overflow-hidden flex items-center justify-between border border-blue-500/50">
                       <TrendingUp className="absolute -right-4 -bottom-4 w-32 h-32 text-white/10" />
                       <div className="relative z-10 flex items-center gap-4">
                           <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center border border-white/30">
                              <TrendingUp size={24} className="text-blue-100" />
                           </div>
                           <div>
                              <p className="text-blue-200 font-bold text-sm tracking-wide uppercase">Current Leader</p>
                              <p className="text-2xl font-black">{resultData.winner.full_name} <span className="text-lg font-medium opacity-80">({resultData.winner.percentage}%)</span></p>
                           </div>
                       </div>
                       <div className="relative z-10 text-right hidden sm:block">
                           <p className="text-blue-100 text-sm font-bold uppercase">Total Votes Tabulated</p>
                           <p className="text-3xl font-black">{resultData.total_votes.toLocaleString()}</p>
                       </div>
                   </div>
                ) : null}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Bar Chart */}
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle>Vote Distribution (Bar)</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={barChartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12, fontWeight: 'bold'}} />
                                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12, fontWeight: 'bold'}} />
                                        <Tooltip 
                                           cursor={{fill: '#F1F5F9'}} 
                                           contentStyle={{borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                                        />
                                        <Bar dataKey="votes" name="Total Votes" radius={[6, 6, 0, 0]}>
                                           {barChartData.map((entry, index) => (
                                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                           ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Pie Chart & Stats */}
                    <div className="flex flex-col gap-6 lg:col-span-1">
                        <Card className="flex-1">
                            <CardHeader>
                                <CardTitle>Vote Distribution (Pie)</CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col items-center justify-center">
                                <div className="h-64 w-full relative">
                                    {resultData.total_votes > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={barChartData}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={80}
                                                    paddingAngle={5}
                                                    dataKey="votes"
                                                    stroke="none"
                                                >
                                                    {barChartData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip 
                                                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="h-full flex items-center justify-center text-slate-400 font-bold text-sm text-center">
                                            No votes cast yet.
                                        </div>
                                    )}
                                    {resultData.total_votes > 0 && (
                                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                            <span className="text-3xl font-black text-slate-800">{resultData.total_votes}</span>
                                            <span className="text-[10px] uppercase font-bold text-slate-400">Total Votes</span>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Candidate Leaderboard */}
                <Card>
                    <CardHeader className="border-b border-slate-100 pb-4">
                        <CardTitle className="text-lg flex items-center justify-between">
                            <span>Candidate Standings</span>
                            <span className="text-sm font-bold bg-blue-50 text-blue-600 px-3 py-1 rounded-full border border-blue-100">
                                {resultData.election.status}
                            </span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold text-xs">
                                    <tr>
                                        <th className="px-6 py-4 w-16 text-center">Rank</th>
                                        <th className="px-6 py-4">Nominee Info</th>
                                        <th className="px-6 py-4 text-right">Votes</th>
                                        <th className="px-6 py-4 w-48 text-right">Share (%)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {resultData.results.map((candidate, idx) => (
                                        <tr key={candidate.candidate_id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4 text-center">
                                                <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-black text-sm ${idx === 0 ? 'bg-amber-100 text-amber-600 border border-amber-200' : idx === 1 ? 'bg-slate-200 text-slate-600 border border-slate-300' : idx === 2 ? 'bg-orange-100 text-orange-700 border border-orange-200' : 'bg-slate-50 text-slate-400 border border-slate-200'}`}>
                                                    {idx + 1}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-4">
                                                    {candidate.symbol_url ? (
                                                        <img src={candidate.symbol_url} alt={candidate.full_name} className="w-10 h-10 rounded-lg object-cover bg-white border border-slate-200 shrink-0" />
                                                    ) : (
                                                        <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center font-bold text-slate-400 border border-slate-200 shrink-0">
                                                            {candidate.full_name.substring(0, 2).toUpperCase()}
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="font-bold text-slate-800 text-base leading-tight mb-1">{candidate.full_name}</p>
                                                        <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-500 rounded border border-slate-200 uppercase tracking-wide">
                                                            {candidate.party_name || 'Independent'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right font-black text-slate-700 text-lg">
                                                {candidate.vote_count.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3 justify-end">
                                                    <span className="font-bold text-slate-600 w-12 text-right">{candidate.percentage}%</span>
                                                    <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden shrink-0">
                                                        <div 
                                                            className="h-full rounded-full" 
                                                            style={{ 
                                                                width: `${candidate.percentage}%`,
                                                                backgroundColor: COLORS[idx % COLORS.length]
                                                            }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {resultData.results.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-12 text-center text-slate-500 font-medium">
                                                No candidates found for this election.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        ) : null}
      </div>
    </DashboardLayout>
  );
}
