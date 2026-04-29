import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Card, CardContent } from '../../components/ui/Card';
import { FileText, Search, Download } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { exportToCSV } from '../../lib/csvExport';

interface VoteRecord {
  vote_id: number;
  created_at: string;
  ip_address: string;
  election_title: string;
  candidate_name: string;
}

export function AdminVotes() {
  const [votes, setVotes] = useState<VoteRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchVotes();
  }, []);

  const fetchVotes = async () => {
    try {
      const res = await fetch('/api/admin/votes', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setVotes(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filteredVotes = votes.filter(v => 
    v.election_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.candidate_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.ip_address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredVotes.length / itemsPerPage);
  const displayedVotes = filteredVotes.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleExport = () => {
    exportToCSV(filteredVotes, 'votes_export');
  };

  return (
    <DashboardLayout role="ADMIN">
      <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
             <h2 className="text-2xl font-black text-slate-800 tracking-tight">Manage Votes</h2>
             <p className="text-sm font-medium text-slate-500 mt-1">Audit trail of all recorded votes (Anonymized).</p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
             <div className="w-full sm:w-64">
                <Input 
                  icon={<Search size={18} />} 
                  placeholder="Search by election, candidate, IP..." 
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
                  <th className="px-6 py-4 rounded-tl-xl">Vote ID</th>
                  <th className="px-6 py-4">Election</th>
                  <th className="px-6 py-4">Candidate Voted For</th>
                  <th className="px-6 py-4">IP Address</th>
                  <th className="px-6 py-4 rounded-tr-xl">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayedVotes.map(v => (
                  <tr key={v.vote_id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-500">#{v.vote_id}</td>
                    <td className="px-6 py-4 font-bold text-slate-800">{v.election_title}</td>
                    <td className="px-6 py-4 text-blue-600 font-semibold">{v.candidate_name}</td>
                    <td className="px-6 py-4 font-mono text-slate-500">{v.ip_address}</td>
                    <td className="px-6 py-4 text-slate-500">{new Date(v.created_at).toLocaleString()}</td>
                  </tr>
                ))}
                {filteredVotes.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                      <FileText size={48} className="mx-auto mb-4 text-slate-200" />
                      <p className="font-medium text-lg">No votes recorded yet.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/50 text-sm font-medium text-slate-600 rounded-b-xl">
                 <p>Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredVotes.length)} of {filteredVotes.length}</p>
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
