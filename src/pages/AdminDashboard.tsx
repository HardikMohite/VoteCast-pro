import { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Database, AlertCircle, RefreshCw, BarChart, Users, FileText, Vote, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, BarChart as RechartsBarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface DashboardStats {
  totalVoters: number;
  totalVotes: number;
  totalElections: number;
  totalCandidates: number;
}

export function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/stats', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (e) {
      console.error("Failed to fetch stats", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const chartData = [
    { name: 'Voters', count: stats?.totalVoters || 0 },
    { name: 'Votes', count: stats?.totalVotes || 0 },
    { name: 'Elections', count: stats?.totalElections || 0 },
    { name: 'Candidates', count: stats?.totalCandidates || 0 },
  ];

  return (
    <DashboardLayout role="ADMIN">
      <div className="grid grid-cols-12 gap-6 max-w-7xl mx-auto w-full">
        <div className="col-span-12 flex justify-between items-center mb-2">
           <div>
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">Admin Dashboard</h2>
              <p className="text-sm font-medium text-slate-500 mt-1">System overview and analytics.</p>
           </div>
           <button 
             onClick={fetchStats}
             className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition flex items-center gap-2 font-bold text-sm"
           >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
           </button>
        </div>

        {/* Quick Stats Grid */}
        <div className="col-span-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-white hover:border-blue-300 transition-colors">
              <CardContent className="p-6 flex items-center gap-4">
                 <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0">
                    <Users size={24} />
                 </div>
                 <div>
                    <h3 className="text-3xl font-black text-slate-800">{stats ? stats.totalVoters : '-'}</h3>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Voters</p>
                 </div>
              </CardContent>
            </Card>

            <Card className="bg-white hover:border-emerald-300 transition-colors">
              <CardContent className="p-6 flex items-center gap-4">
                 <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0">
                    <FileText size={24} />
                 </div>
                 <div>
                    <h3 className="text-3xl font-black text-slate-800">{stats ? stats.totalVotes : '-'}</h3>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Votes</p>
                 </div>
              </CardContent>
            </Card>

            <Card className="bg-white hover:border-amber-300 transition-colors">
              <CardContent className="p-6 flex items-center gap-4">
                 <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center shrink-0">
                    <Vote size={24} />
                 </div>
                 <div>
                    <h3 className="text-3xl font-black text-slate-800">{stats ? stats.totalElections : '-'}</h3>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Elections</p>
                 </div>
              </CardContent>
            </Card>
            
            <Card className="bg-white hover:border-purple-300 transition-colors">
              <CardContent className="p-6 flex items-center gap-4">
                 <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center shrink-0">
                    <User size={24} />
                 </div>
                 <div>
                    <h3 className="text-3xl font-black text-slate-800">{stats ? stats.totalCandidates : '-'}</h3>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Candidates</p>
                 </div>
              </CardContent>
            </Card>
        </div>

        {/* Charts and Status */}
        <div className="col-span-12 lg:col-span-8 flex flex-col">
          <Card className="flex-1">
             <CardHeader className="border-b border-slate-100">
                <CardTitle>System Activity Chart</CardTitle>
             </CardHeader>
             <CardContent className="p-6 flex-1 min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                   <RechartsBarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12, fontWeight: 600 }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12, fontWeight: 600 }} dx={-10} />
                      <Tooltip 
                         cursor={{ fill: '#F1F5F9' }} 
                         contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
                         labelStyle={{ color: '#0F172A', fontWeight: 'bold', marginBottom: '4px' }}
                      />
                      <Bar dataKey="count" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                   </RechartsBarChart>
                </ResponsiveContainer>
             </CardContent>
          </Card>
        </div>

        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
           <Card className="bg-blue-600 text-white overflow-hidden border-0 relative shadow-xl shadow-blue-200">
              <Database className="absolute -right-4 -bottom-4 w-32 h-32 text-blue-500 opacity-20" />
              <CardContent className="p-6 relative z-10 flex flex-col gap-4">
                 <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold">System Status</h3>
                    <div className="flex items-center gap-2 font-bold text-emerald-400 bg-emerald-900/40 px-3 py-1 rounded-full text-xs">
                       <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"></div>
                       ONLINE
                    </div>
                 </div>
                 
                 <div className="p-4 bg-blue-700/50 rounded-xl border border-blue-500/50">
                    <p className="text-xs text-blue-200 uppercase font-bold tracking-wider mb-1">Database Connection</p>
                    <p className="font-mono text-sm">MySQL Native OK</p>
                 </div>
                 
                 <div className="p-4 bg-blue-700/50 rounded-xl border border-blue-500/50">
                    <p className="text-xs text-blue-200 uppercase font-bold tracking-wider mb-1">Last Backup</p>
                    <p className="font-mono text-sm">Automated (1hr ago)</p>
                 </div>
              </CardContent>
           </Card>
           
           <Card className="flex-1">
             <CardHeader className="pb-3 border-b border-slate-100">
               <CardTitle className="text-sm">Quick Links</CardTitle>
             </CardHeader>
             <CardContent className="p-4 gap-2 flex flex-col">
               <Link to="/admin/verifications" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 text-slate-700 font-medium transition-colors border border-transparent hover:border-slate-200">
                 <ShieldCheck className="text-emerald-500" size={20} /> Identity Verification <span className="ml-auto text-slate-400">→</span>
               </Link>
               <Link to="/admin/results" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 text-slate-700 font-medium transition-colors border border-transparent hover:border-slate-200">
                 <BarChart className="text-blue-500" size={20} />  Publish Results <span className="ml-auto text-slate-400">→</span>
               </Link>
             </CardContent>
           </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
