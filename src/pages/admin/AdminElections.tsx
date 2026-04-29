import { useState, useEffect, FormEvent } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Plus, Edit2, Trash2, Power, PowerOff, X, Save, Calendar, Clock, Info } from 'lucide-react';

interface Election {
  election_id: number;
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  election_type: string;
  status: 'UPCOMING' | 'ACTIVE' | 'COMPLETED';
}

export function AdminElections() {
  const [elections, setElections] = useState<Election[]>([
    // Fallback static data for preview
    {
      election_id: 1,
      title: "National Student Representative Election 2024",
      description: "Annual election to select the national student board.",
      start_time: "2024-10-12T00:00:00.000Z",
      end_time: "2024-10-20T23:59:59.000Z",
      election_type: "GENERAL",
      status: "ACTIVE"
    },
    {
      election_id: 2,
      title: "Technology Committee Head",
      description: "Election for the head of the IT department committee.",
      start_time: "2024-12-01T00:00:00.000Z",
      end_time: "2024-12-05T23:59:59.000Z",
      election_type: "INTERNAL",
      status: "UPCOMING"
    }
  ]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingElection, setEditingElection] = useState<Election | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    start_time: '',
    end_time: '',
    election_type: 'GENERAL'
  });

  const fetchElections = async () => {
    try {
      const res = await fetch('/api/admin/elections', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setElections(data);
      }
    } catch (e) {
      console.error("Failed to fetch elections", e);
    }
  };

  useEffect(() => {
    // Only attempt fetch if token exists, to prevent preview errors
    if(localStorage.getItem('token')) {
        fetchElections();
    }
  }, []);

  const handleOpenModal = (election?: Election) => {
    if (election) {
      setEditingElection(election);
      setFormData({
        title: election.title,
        description: election.description || '',
        start_time: new Date(election.start_time).toISOString().slice(0, 16), // datetime-local format
        end_time: new Date(election.end_time).toISOString().slice(0, 16),
        election_type: election.election_type || 'GENERAL'
      });
    } else {
      setEditingElection(null);
      setFormData({
        title: '',
        description: '',
        start_time: '',
        end_time: '',
        election_type: 'GENERAL'
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingElection(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    const payload = {
        title: formData.title,
        description: formData.description,
        start_time: new Date(formData.start_time).toISOString(),
        end_time: new Date(formData.end_time).toISOString(),
        election_type: formData.election_type,
    };

    try {
        if (editingElection) {
            const res = await fetch(`/api/admin/elections/${editingElection.election_id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                fetchElections();
            } else {
               throw new Error("Failed to update");
            }
        } else {
            const res = await fetch(`/api/admin/elections`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                fetchElections();
            } else {
               throw new Error("Failed to create");
            }
        }
    } catch (err) {
        // Fallback for preview
        const newElection = {
            election_id: editingElection ? editingElection.election_id : Date.now(),
            ...payload,
            status: editingElection ? editingElection.status : 'UPCOMING'
        } as Election;
    
        if (editingElection) {
            setElections(elections.map(el => el.election_id === editingElection.election_id ? newElection : el));
        } else {
            setElections([newElection, ...elections]);
        }
    }
    handleCloseModal();
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this election?')) {
       try {
           const res = await fetch(`/api/admin/elections/${id}`, {
               method: 'DELETE',
               headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
           });
           if (res.ok) {
               fetchElections();
               return;
           }
       } catch (e) {
           console.error(e);
       }
       // fallback
       setElections(elections.filter(e => e.election_id !== id));
    }
  };

  const toggleStatus = async (election: Election) => {
    const newStatus = election.status === 'ACTIVE' ? 'COMPLETED' : 'ACTIVE';
    try {
        const res = await fetch(`/api/admin/elections/${election.election_id}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
            body: JSON.stringify({ status: newStatus })
        });
        if (res.ok) {
            fetchElections();
            return;
        }
    } catch (e) {
        console.error(e);
    }
    // fallback
    setElections(elections.map(e => e.election_id === election.election_id ? { ...e, status: newStatus } : e));
  };

  const getStatusColor = (status: string) => {
    switch(status) {
        case 'ACTIVE': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
        case 'COMPLETED': return 'bg-slate-100 text-slate-700 border-slate-200';
        case 'UPCOMING': return 'bg-blue-100 text-blue-700 border-blue-200';
        default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <DashboardLayout role="ADMIN">
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
               <h2 className="text-2xl font-black text-slate-800 tracking-tight">Elections Manager</h2>
               <p className="text-sm font-medium text-slate-500 mt-1">Create and manage your organization's voting events.</p>
            </div>
            <Button variant="primary" className="gap-2 shrink-0" onClick={() => handleOpenModal()}>
                <Plus size={18} />
                New Election
            </Button>
        </div>

        <Card>
            <CardContent className="p-0 overflow-hidden">
               <div className="overflow-x-auto">
                 <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold text-xs">
                        <tr>
                            <th className="px-6 py-4">Election Details</th>
                            <th className="px-6 py-4">Timeline</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {elections.map((election) => (
                            <tr key={election.election_id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="font-bold text-slate-800 text-base mb-1">{election.title}</div>
                                    <div className="text-xs text-slate-500 font-medium line-clamp-1">{election.description}</div>
                                    <div className="inline-flex mt-2 items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide bg-indigo-50 text-indigo-600 border border-indigo-100">
                                        Type: {election.election_type}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center gap-2 text-slate-600 mb-1 font-medium">
                                        <Calendar size={14} className="text-slate-400" />
                                        {new Date(election.start_time).toLocaleDateString()}
                                    </div>
                                    <div className="flex items-center gap-2 text-slate-500 text-xs font-medium">
                                        <Clock size={14} className="text-slate-400" />
                                        {new Date(election.start_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {new Date(election.end_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(election.status)}`}>
                                        {election.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                    <div className="flex items-center justify-end gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                        {election.status !== 'COMPLETED' && (
                                           <Button 
                                             variant="ghost" 
                                             size="sm" 
                                             className="h-8 w-8 !p-0 text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                                             onClick={() => toggleStatus(election)}
                                             title={election.status === 'ACTIVE' ? "Close Election" : "Activate Election"}
                                           >
                                               {election.status === 'ACTIVE' ? <PowerOff size={16} /> : <Power size={16} />}
                                           </Button>
                                        )}
                                        <Button 
                                          variant="ghost" 
                                          size="sm" 
                                          className="h-8 w-8 !p-0 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                                          onClick={() => handleOpenModal(election)}
                                          title="Edit Election"
                                        >
                                            <Edit2 size={16} />
                                        </Button>
                                        <Button 
                                          variant="ghost" 
                                          size="sm" 
                                          className="h-8 w-8 !p-0 text-slate-400 hover:text-red-600 hover:bg-red-50"
                                          onClick={() => handleDelete(election.election_id)}
                                          title="Delete Election"
                                        >
                                            <Trash2 size={16} />
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {elections.length === 0 && (
                            <tr>
                                <td colSpan={4} className="px-6 py-12 text-center text-slate-500 font-medium">
                                    <Info className="mx-auto w-8 h-8 text-slate-300 mb-2" />
                                    No elections found. Create one to get started.
                                </td>
                            </tr>
                        )}
                    </tbody>
                 </table>
               </div>
            </CardContent>
        </Card>
      </div>

      {/* Draft/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="text-lg font-bold text-slate-800">
                        {editingElection ? 'Edit Election' : 'Create New Election'}
                    </h3>
                    <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600 transition">
                        <X size={20} />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
                    <Input 
                        label="Election Title" 
                        value={formData.title} 
                        onChange={(e) => setFormData({...formData, title: e.target.value})} 
                        required 
                        placeholder="e.g. Student Council 2024"
                    />

                    <div className="flex flex-col gap-1.5 w-full">
                        <label className="text-sm font-bold text-slate-700">Description</label>
                        <textarea 
                            className="w-full bg-white border-2 border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0 focus:border-blue-500 transition-colors resize-none h-24"
                            value={formData.description}
                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                            placeholder="Optional context about the election..."
                        ></textarea>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input 
                            type="datetime-local" 
                            label="Start Date" 
                            value={formData.start_time} 
                            onChange={(e) => setFormData({...formData, start_time: e.target.value})} 
                            required 
                        />
                        <Input 
                            type="datetime-local" 
                            label="End Date" 
                            value={formData.end_time} 
                            onChange={(e) => setFormData({...formData, end_time: e.target.value})} 
                            required 
                        />
                    </div>

                    <div className="flex flex-col gap-1.5 w-full">
                        <label className="text-sm font-bold text-slate-700">Election Type</label>
                        <select 
                            className="w-full bg-white border-2 border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-0 focus:border-blue-500 transition-colors"
                            value={formData.election_type}
                            onChange={(e) => setFormData({...formData, election_type: e.target.value})}
                        >
                            <option value="GENERAL">General Election</option>
                            <option value="INTERNAL">Internal Committee</option>
                            <option value="REFERENDUM">Referendum</option>
                        </select>
                    </div>

                    <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-100">
                        <Button type="button" variant="ghost" onClick={handleCloseModal}>Cancel</Button>
                        <Button type="submit" variant="primary" className="gap-2">
                            <Save size={18} />
                            {editingElection ? 'Save Changes' : 'Create Election'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </DashboardLayout>
  );
}
