import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Card, CardContent } from '../../components/ui/Card';
import { Users, Search, Download } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { exportToCSV } from '../../lib/csvExport';

interface Voter {
  voter_id: number;
  first_name: string;
  last_name: string;
  email: string;
  national_id_number: string;
  is_verified: number;
  created_at: string;
}

export function AdminVoters() {
  const [voters, setVoters] = useState<Voter[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchVoters();
  }, []);

  const fetchVoters = async () => {
    try {
      const res = await fetch('/api/admin/voters', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setVoters(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filteredVoters = voters.filter(v => 
    v.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.national_id_number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredVoters.length / itemsPerPage);
  const displayedVoters = filteredVoters.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleExport = () => {
    exportToCSV(filteredVoters, 'voters_export');
  };

  return (
    <DashboardLayout role="ADMIN">
      <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
             <h2 className="text-2xl font-black text-slate-800 tracking-tight">Manage Voters</h2>
             <p className="text-sm font-medium text-slate-500 mt-1">View and manage all registered voters.</p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
             <div className="w-full sm:w-64">
                <Input 
                  icon={<Search size={18} />} 
                  placeholder="Search voters..." 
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
            <table className="w-full min-w-[800px] text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold">
                <tr>
                  <th className="px-6 py-4 rounded-tl-xl">Voter ID</th>
                  <th className="px-6 py-4">Full Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">National ID</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 rounded-tr-xl">Registered Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayedVoters.map(v => (
                  <tr key={v.voter_id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-500">#{v.voter_id}</td>
                    <td className="px-6 py-4 font-bold text-slate-800">{v.first_name} {v.last_name}</td>
                    <td className="px-6 py-4 text-slate-600">{v.email}</td>
                    <td className="px-6 py-4 font-mono text-slate-500">{v.national_id_number}</td>
                    <td className="px-6 py-4">
                      {v.is_verified ? (
                         <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold uppercase tracking-wider">Verified</span>
                      ) : (
                         <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-lg text-xs font-bold uppercase tracking-wider">Unverified</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-500">{new Date(v.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
                {filteredVoters.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                      <Users size={48} className="mx-auto mb-4 text-slate-200" />
                      <p className="font-medium text-lg">No voters found</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/50 text-sm font-medium text-slate-600 rounded-b-xl">
                 <p>Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredVoters.length)} of {filteredVoters.length}</p>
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
