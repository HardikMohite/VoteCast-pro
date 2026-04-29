import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Card, CardContent } from '../../components/ui/Card';
import { Vote, Info } from 'lucide-react';
import { Button } from '../../components/ui/Button';

interface Election {
  election_id: number;
  title: string;
  start_date: string;
  end_date: string;
  status: string;
}

export function VoterElections() {
  const [elections, setElections] = useState<Election[]>([]);

  useEffect(() => {
    fetchElections();
  }, []);

  const fetchElections = async () => {
    try {
      const res = await fetch('/api/voter/elections', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setElections(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <DashboardLayout role="VOTER">
      <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full">
        <div>
           <h2 className="text-2xl font-black text-slate-800 tracking-tight">Active Elections</h2>
           <p className="text-sm font-medium text-slate-500 mt-1">View the schedule of upcoming and ongoing elections.</p>
        </div>

        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full min-w-[800px] text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold">
                <tr>
                  <th className="px-6 py-4 rounded-tl-xl">Election ID</th>
                  <th className="px-6 py-4">Election Name</th>
                  <th className="px-6 py-4">Start Date</th>
                  <th className="px-6 py-4">End Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 rounded-tr-xl">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {elections.map(e => (
                  <tr key={e.election_id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-500">#{e.election_id}</td>
                    <td className="px-6 py-4 font-bold text-slate-800">{e.title}</td>
                    <td className="px-6 py-4 text-slate-600">{new Date(e.start_date).toLocaleString()}</td>
                    <td className="px-6 py-4 text-slate-600">{new Date(e.end_date).toLocaleString()}</td>
                    <td className="px-6 py-4">
                      {new Date(e.end_date) > new Date() && new Date(e.start_date) <= new Date() ? (
                         <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold uppercase tracking-wider">Active</span>
                      ) : new Date(e.start_date) > new Date() ? (
                         <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-lg text-xs font-bold uppercase tracking-wider">Upcoming</span>
                      ) : (
                         <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold uppercase tracking-wider">Completed</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <Button variant="outline" size="sm" as="a" href="/dashboard" className="gap-2">
                        <Vote size={14} /> Vote Now
                      </Button>
                    </td>
                  </tr>
                ))}
                {elections.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                      <Info size={48} className="mx-auto mb-4 text-slate-200" />
                      <p className="font-medium text-lg">No elections found</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
