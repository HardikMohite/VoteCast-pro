import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Card, CardContent } from '../../components/ui/Card';
import { Shield, Search, Download } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { exportToCSV } from '../../lib/csvExport';

interface AuthLog {
  log_id: number;
  user_type: string;
  user_id: number;
  action: string;
  ip_address: string;
  user_agent: string;
  is_success: number;
  created_at: string;
}

export function AdminLogs() {
  const [logs, setLogs] = useState<AuthLog[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/admin/logs', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setLogs(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filteredLogs = logs.filter(l => 
    l.user_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.ip_address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const displayedLogs = filteredLogs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleExport = () => {
    exportToCSV(filteredLogs, 'auth_logs_export');
  };

  return (
    <DashboardLayout role="ADMIN">
      <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
             <h2 className="text-2xl font-black text-slate-800 tracking-tight">Authentication Logs</h2>
             <p className="text-sm font-medium text-slate-500 mt-1">Audit trail for login and logout events.</p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
             <div className="w-full sm:w-64">
                <Input 
                  icon={<Search size={18} />} 
                  placeholder="Search logs..." 
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                />
             </div>
             <Button variant="outline" className="shrink-0 gap-2 font-bold" onClick={handleExport}>
               <Download size={18} /> <span className="hidden sm:inline">Export</span>
             </Button>
          </div>
        </div>

        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold">
                <tr>
                  <th className="px-6 py-4 rounded-tl-xl">Event ID</th>
                  <th className="px-6 py-4">User Type</th>
                  <th className="px-6 py-4">Action</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">IP Address</th>
                  <th className="px-6 py-4 rounded-tr-xl">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayedLogs.map(l => (
                  <tr key={l.log_id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-500">#{l.log_id}</td>
                    <td className="px-6 py-4 font-bold text-slate-700">{l.user_type} (ID: {l.user_id})</td>
                    <td className="px-6 py-4 font-semibold text-slate-700">{l.action}</td>
                    <td className="px-6 py-4">
                      {l.is_success ? (
                         <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold uppercase">Success</span>
                      ) : (
                         <span className="px-2 py-1 bg-red-100 text-red-700 rounded-lg text-xs font-bold uppercase">Failed</span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-500">{l.ip_address}</td>
                    <td className="px-6 py-4 text-slate-500">{new Date(l.created_at).toLocaleString()}</td>
                  </tr>
                ))}
                {filteredLogs.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                      <Shield size={48} className="mx-auto mb-4 text-slate-200" />
                      <p className="font-medium text-lg">No audit logs found.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/50 text-sm font-medium text-slate-600 rounded-b-xl">
                 <p>Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredLogs.length)} of {filteredLogs.length}</p>
                 <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1}>Previous</Button>
                    <span className="px-4 py-2 font-bold text-slate-800">{currentPage} / {totalPages}</span>
                    <Button variant="outline" onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages}>Next</Button>
                 </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
