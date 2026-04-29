import { useState, useEffect, FormEvent } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Plus, Edit2, Trash2, X, Save, User, MapPin, Search, Info } from 'lucide-react';

interface Candidate {
  candidate_id: number;
  election_id: number;
  full_name: string;
  party_name: string;
  age: number;
  gender: string;
  symbol_url: string;
  bio: string;
}

interface Election {
  election_id: number;
  title: string;
}

export function AdminCandidates() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [elections, setElections] = useState<Election[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);
  const [selectedElectionId, setSelectedElectionId] = useState<string>('');

  // Form state
  const [formData, setFormData] = useState({
    election_id: '',
    full_name: '',
    party_name: '',
    age: '',
    gender: 'PREFER_NOT_TO_SAY',
    symbol_url: '',
    bio: ''
  });

  const fetchElections = async () => {
    try {
      const res = await fetch('/api/admin/elections', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setElections(data);
        if (data.length > 0 && !selectedElectionId) {
            setSelectedElectionId(data[0].election_id.toString());
        }
      }
    } catch (e) {
      console.error("Failed to fetch elections", e);
    }
  };

  const fetchCandidates = async (electionId: string) => {
    try {
      const res = await fetch(`/api/admin/candidates?election_id=${electionId}`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCandidates(data);
      }
    } catch (e) {
      console.error("Failed to fetch candidates", e);
    }
  };

  useEffect(() => {
    if(localStorage.getItem('token')) {
        fetchElections();
    } else {
        // Mock data for preview
        setElections([
            { election_id: 1, title: 'National Student Representative Election 2024' }
        ]);
        setSelectedElectionId('1');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
      if (selectedElectionId) {
          if (localStorage.getItem('token')) {
              fetchCandidates(selectedElectionId);
          } else {
              setCandidates([
                  {
                      candidate_id: 1,
                      election_id: 1,
                      full_name: 'Arthur Miller',
                      party_name: 'Transparency & Reform Party',
                      age: 45,
                      gender: 'MALE',
                      symbol_url: 'https://api.dicebear.com/7.x/initials/svg?seed=AM&backgroundColor=0ea5e9,38bdf8',
                      bio: 'Committed to reforming the administration and increasing transparency.'
                  }
              ]);
          }
      }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedElectionId]);

  const handleOpenModal = (candidate?: Candidate) => {
    if (candidate) {
      setEditingCandidate(candidate);
      setFormData({
        election_id: candidate.election_id.toString(),
        full_name: candidate.full_name,
        party_name: candidate.party_name || '',
        age: candidate.age ? candidate.age.toString() : '',
        gender: candidate.gender || 'PREFER_NOT_TO_SAY',
        symbol_url: candidate.symbol_url || '',
        bio: candidate.bio || ''
      });
    } else {
      setEditingCandidate(null);
      setFormData({
        election_id: selectedElectionId,
        full_name: '',
        party_name: '',
        age: '',
        gender: 'PREFER_NOT_TO_SAY',
        symbol_url: '',
        bio: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCandidate(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    // Auto-generate symbol if empty (dicebear avatar)
    const finalSymbolUrl = formData.symbol_url || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(formData.full_name)}&backgroundColor=0ea5e9,38bdf8`;

    const payload = {
        election_id: parseInt(formData.election_id),
        full_name: formData.full_name,
        party_name: formData.party_name,
        age: formData.age ? parseInt(formData.age) : null,
        gender: formData.gender,
        symbol_url: finalSymbolUrl,
        bio: formData.bio
    };

    try {
        if (editingCandidate) {
            const res = await fetch(`/api/admin/candidates/${editingCandidate.candidate_id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                fetchCandidates(selectedElectionId);
            } else {
               throw new Error("Failed to update");
            }
        } else {
            const res = await fetch(`/api/admin/candidates`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                fetchCandidates(selectedElectionId);
            } else {
               throw new Error("Failed to create");
            }
        }
    } catch (err) {
        // Fallback for preview
        const newCandidate = {
            candidate_id: editingCandidate ? editingCandidate.candidate_id : Date.now(),
            ...payload
        } as Candidate;
    
        if (editingCandidate) {
            setCandidates(candidates.map(c => c.candidate_id === editingCandidate.candidate_id ? newCandidate : c));
        } else {
            setCandidates([newCandidate, ...candidates]);
        }
    }
    handleCloseModal();
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this candidate?')) {
       try {
           const res = await fetch(`/api/admin/candidates/${id}`, {
               method: 'DELETE',
               headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
           });
           if (res.ok) {
               fetchCandidates(selectedElectionId);
               return;
           }
       } catch (e) {
           console.error(e);
       }
       // fallback
       setCandidates(candidates.filter(c => c.candidate_id !== id));
    }
  };

  return (
    <DashboardLayout role="ADMIN">
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
               <h2 className="text-2xl font-black text-slate-800 tracking-tight">Candidates Directory</h2>
               <p className="text-sm font-medium text-slate-500 mt-1">Manage nominees, profiles, and election affiliations.</p>
            </div>
            <Button variant="primary" className="gap-2 shrink-0" onClick={() => handleOpenModal()}>
                <Plus size={18} />
                Add Candidate
            </Button>
        </div>

        <Card>
            <CardHeader className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                 <Search size={18} className="text-slate-400 shrink-0" />
                 <select 
                    className="w-full sm:w-80 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-0 focus:border-blue-500 font-bold"
                    value={selectedElectionId}
                    onChange={(e) => setSelectedElectionId(e.target.value)}
                 >
                    <option value="" disabled>Select an Election</option>
                    {elections.map(election => (
                        <option key={election.election_id} value={election.election_id}>
                           {election.title}
                        </option>
                    ))}
                 </select>
              </div>
            </CardHeader>
            <CardContent className="p-0 overflow-hidden">
               <div className="overflow-x-auto">
                 <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold text-xs">
                        <tr>
                            <th className="px-6 py-4">Nominee Profile</th>
                            <th className="px-6 py-4">Party & Info</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {candidates.map((candidate) => (
                            <tr key={candidate.candidate_id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-4">
                                        {candidate.symbol_url ? (
                                           <img src={candidate.symbol_url} alt={candidate.full_name} className="w-12 h-12 rounded-xl object-cover shadow-sm bg-white border border-slate-200" />
                                        ) : (
                                           <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                                              <User size={20} />
                                           </div>
                                        )}
                                        <div>
                                            <div className="font-bold text-slate-800 text-base">{candidate.full_name}</div>
                                            <div className="text-xs text-slate-500 font-medium">#{candidate.candidate_id}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="font-bold text-slate-700 bg-slate-100 text-xs px-2 py-1 rounded inline-block mb-1 border border-slate-200">
                                        {candidate.party_name || 'Independent'}
                                    </div>
                                    <div className="flex items-center gap-3 text-xs text-slate-500 font-medium mt-1">
                                        {candidate.age ? <span>{candidate.age} yrs</span> : null}
                                        {candidate.gender && candidate.gender !== 'PREFER_NOT_TO_SAY' ? (
                                            <span className="capitalize border-l border-slate-300 pl-3">{candidate.gender.toLowerCase()}</span>
                                        ) : null}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                    <div className="flex items-center justify-end gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button 
                                          variant="ghost" 
                                          size="sm" 
                                          className="h-8 w-8 !p-0 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                                          onClick={() => handleOpenModal(candidate)}
                                          title="Edit Candidate"
                                        >
                                            <Edit2 size={16} />
                                        </Button>
                                        <Button 
                                          variant="ghost" 
                                          size="sm" 
                                          className="h-8 w-8 !p-0 text-slate-400 hover:text-red-600 hover:bg-red-50"
                                          onClick={() => handleDelete(candidate.candidate_id)}
                                          title="Delete Candidate"
                                        >
                                            <Trash2 size={16} />
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {candidates.length === 0 && (
                            <tr>
                                <td colSpan={3} className="px-6 py-12 text-center text-slate-500 font-medium">
                                    <Info className="mx-auto w-8 h-8 text-slate-300 mb-2" />
                                    No candidates registered for this election.
                                </td>
                            </tr>
                        )}
                    </tbody>
                 </table>
               </div>
            </CardContent>
        </Card>
      </div>

      {/* Edit/Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50 shrink-0">
                    <h3 className="text-lg font-bold text-slate-800">
                        {editingCandidate ? 'Edit Candidate Profile' : 'Register New Candidate'}
                    </h3>
                    <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600 transition">
                        <X size={20} />
                    </button>
                </div>
                <div className="overflow-y-auto p-6 flex-1">
                    <form id="candidate-form" onSubmit={handleSubmit} className="flex flex-col gap-5">
                        
                        <div className="flex flex-col gap-1.5 w-full">
                            <label className="text-sm font-bold text-slate-700">Assign to Election</label>
                            <select 
                                className="w-full bg-white border-2 border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-0 focus:border-blue-500 transition-colors"
                                value={formData.election_id}
                                onChange={(e) => setFormData({...formData, election_id: e.target.value})}
                                required
                            >
                                <option value="" disabled>Select an Election</option>
                                {elections.map(election => (
                                    <option key={election.election_id} value={election.election_id}>
                                    {election.title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <Input 
                            label="Full Legal Name" 
                            value={formData.full_name} 
                            onChange={(e) => setFormData({...formData, full_name: e.target.value})} 
                            required 
                            placeholder="e.g. John Doe"
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <Input 
                                label="Party Affiliation" 
                                value={formData.party_name} 
                                onChange={(e) => setFormData({...formData, party_name: e.target.value})} 
                                placeholder="e.g. Independent"
                            />
                            <Input 
                                type="number" 
                                label="Age" 
                                value={formData.age} 
                                onChange={(e) => setFormData({...formData, age: e.target.value})} 
                                placeholder="Age in years"
                                min="18"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5 w-full">
                            <label className="text-sm font-bold text-slate-700">Gender Identity</label>
                            <select 
                                className="w-full bg-slate-50/50 border-2 border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-0 focus:border-blue-500 transition-colors"
                                value={formData.gender}
                                onChange={(e) => setFormData({...formData, gender: e.target.value})}
                            >
                                <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                                <option value="MALE">Male</option>
                                <option value="FEMALE">Female</option>
                                <option value="OTHER">Other</option>
                            </select>
                        </div>

                        <Input 
                            label="Photo/Symbol URL (Optional)" 
                            value={formData.symbol_url} 
                            onChange={(e) => setFormData({...formData, symbol_url: e.target.value})} 
                            placeholder="https://example.com/photo.jpg"
                        />

                        <div className="flex flex-col gap-1.5 w-full">
                            <label className="text-sm font-bold text-slate-700">Biography & Platform</label>
                            <textarea 
                                className="w-full bg-white border-2 border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0 focus:border-blue-500 transition-colors resize-none h-28"
                                value={formData.bio}
                                onChange={(e) => setFormData({...formData, bio: e.target.value})}
                                placeholder="Describe the candidate's agenda and background..."
                            ></textarea>
                        </div>
                    </form>
                </div>
                <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/50 shrink-0">
                    <Button type="button" variant="ghost" onClick={handleCloseModal}>Cancel</Button>
                    <Button type="submit" form="candidate-form" variant="primary" className="gap-2">
                        <Save size={18} />
                        {editingCandidate ? 'Save Profile' : 'Register Candidate'}
                    </Button>
                </div>
            </div>
        </div>
      )}
    </DashboardLayout>
  );
}
