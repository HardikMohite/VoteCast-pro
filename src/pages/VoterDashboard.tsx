import { useState, useEffect } from 'react';
import { CheckCircle2, ChevronRight, Search, Activity, Clock, Info } from 'lucide-react';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

interface Election {
  election_id: number;
  title: string;
  end_time: string;
  has_voted: number;
}

interface Candidate {
  candidate_id: number;
  full_name: string;
  party_name: string;
  symbol_url: string;
}

export function VoterDashboard() {
  const [elections, setElections] = useState<Election[]>([]);
  const [selectedElection, setSelectedElection] = useState<Election | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidateId, setSelectedCandidateId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
  const [isVerified, setIsVerified] = useState<boolean>(true);
  const [candidateSearchTerm, setCandidateSearchTerm] = useState('');

  useEffect(() => {
    fetchVerificationStatus();
    fetchElections();
  }, []);

  const fetchVerificationStatus = async () => {
    try {
      const res = await fetch('/api/verifications/me', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setIsVerified(data.is_verified);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (selectedElection && selectedElection.has_voted === 0) {
      fetchCandidates(selectedElection.election_id);
      setSelectedCandidateId(null);
      setCandidateSearchTerm('');
    }
  }, [selectedElection]);

  const fetchElections = async () => {
    try {
      const res = await fetch('/api/voter/elections', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setElections(data);
        if (data.length > 0) {
          setSelectedElection(data[0]);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchCandidates = async (electionId: number) => {
    try {
      const res = await fetch(`/api/voter/elections/${electionId}/candidates`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setCandidates(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const submitVote = async () => {
    if (!selectedElection || !selectedCandidateId) return;

    setIsSubmitting(true);
    setMessage(null);

    try {
      const res = await fetch('/api/voter/vote', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'x-csrf-token': 'strict'
        },
        body: JSON.stringify({
          election_id: selectedElection.election_id,
          candidate_id: selectedCandidateId
        })
      });

      const data = await res.json();
      if (res.ok) {
        setMessage({ type: 'success', text: 'Your vote has been securely recorded.' });
        fetchElections(); // Refresh elections list to update has_voted status
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to submit vote' });
      }
    } catch (e) {
      setMessage({ type: 'error', text: 'An unexpected error occurred' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayedCandidates = candidates.filter(c => 
    c.full_name.toLowerCase().includes(candidateSearchTerm.toLowerCase()) || 
    (c.party_name && c.party_name.toLowerCase().includes(candidateSearchTerm.toLowerCase()))
  );

  return (
    <DashboardLayout role="VOTER">
      <div className="grid grid-cols-12 gap-6 max-w-5xl mx-auto">
        
        {/* Voting Ballot Column */}
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
          {message?.type === 'success' && (
            <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex items-center justify-between text-emerald-800">
               <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                       <CheckCircle2 size={18} className="text-emerald-600" />
                   </div>
                   <div>
                       <p className="font-bold text-sm">Vote Registered</p>
                       <p className="text-xs text-emerald-600">{message.text}</p>
                   </div>
               </div>
            </div>
          )}

          {message?.type === 'error' && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-center gap-3 text-red-800">
                <Info size={18} className="text-red-500 shrink-0" />
                <p className="text-sm font-bold">{message.text}</p>
            </div>
          )}

          <Card className="flex-1 flex flex-col">
            <CardHeader className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
              <CardTitle>Cast Your Vote</CardTitle>
              {elections.length > 0 && (
                <select 
                   className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-0 focus:border-blue-500 font-bold max-w-xs"
                   value={selectedElection?.election_id || ''}
                   onChange={(e) => {
                     const el = elections.find(x => x.election_id.toString() === e.target.value);
                     if (el) setSelectedElection(el);
                   }}
                >
                  {elections.map(e => (
                    <option key={e.election_id} value={e.election_id}>{e.title}</option>
                  ))}
                </select>
              )}
            </CardHeader>
            <CardContent className="space-y-4 flex-1 pt-6">
              
              {!isVerified ? (
                 <div className="text-center py-12 bg-red-50 rounded-xl border border-red-100">
                     <Info className="w-12 h-12 text-red-400 mx-auto mb-3" />
                     <h3 className="text-lg font-bold text-slate-700">Identity Verification Required</h3>
                     <p className="text-sm text-slate-500 max-w-md mx-auto mt-2">
                       You cannot cast a vote until your identity has been verified. Please head over to the ID Verification page to submit your documents.
                     </p>
                 </div>
              ) : elections.length === 0 ? (
                 <div className="text-center py-12">
                     <Info className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                     <h3 className="text-lg font-bold text-slate-700">No Active Elections</h3>
                     <p className="text-sm text-slate-500">There are no active elections at this time.</p>
                 </div>
              ) : selectedElection?.has_voted ? (
                 <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-100">
                     <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                     <h3 className="text-lg font-bold text-slate-700">You have already voted</h3>
                     <p className="text-sm text-slate-500 max-w-md mx-auto mt-2">
                       Your vote for the {selectedElection.title} has been securely recorded. You cannot vote again in this election.
                     </p>
                 </div>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
                     <span className="text-xs font-bold px-3 py-1 bg-blue-50 text-blue-600 rounded-full border border-blue-100">
                        Select One Candidate
                     </span>
                     <div className="w-full sm:w-64">
                         <Input 
                            placeholder="Search candidates..." 
                            icon={<Search size={16} />}
                            value={candidateSearchTerm}
                            onChange={(e) => setCandidateSearchTerm(e.target.value)}
                         />
                     </div>
                  </div>

                  {displayedCandidates.map(candidate => (
                    <div 
                      key={candidate.candidate_id}
                      onClick={() => setSelectedCandidateId(candidate.candidate_id)}
                      className={`p-4 border-2 rounded-xl flex items-center justify-between cursor-pointer transition-all ${selectedCandidateId === candidate.candidate_id ? 'border-blue-500 bg-blue-50/50 shadow-sm' : 'border-slate-100 bg-white hover:border-slate-300'}`}
                    >
                      <div className="flex items-center gap-4">
                        {candidate.symbol_url ? (
                          <img src={candidate.symbol_url} alt={candidate.full_name} className="w-12 h-12 rounded-xl object-cover bg-white border border-slate-200" />
                        ) : (
                          <div className="w-12 h-12 bg-slate-200 rounded-xl flex items-center justify-center font-bold text-slate-500">
                            {candidate.full_name.substring(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className={`font-bold text-lg ${selectedCandidateId === candidate.candidate_id ? 'text-slate-800' : 'text-slate-700'}`}>{candidate.full_name}</p>
                          <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">{candidate.party_name || 'Independent'}</p>
                        </div>
                      </div>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${selectedCandidateId === candidate.candidate_id ? 'border-4 border-blue-500 bg-white shadow-inner' : 'border-2 border-slate-300 bg-white'}`}>
                        {selectedCandidateId === candidate.candidate_id && <div className="w-2.5 h-2.5 rounded-full bg-blue-500"></div>}
                      </div>
                    </div>
                  ))}

                  {displayedCandidates.length === 0 && (
                     <p className="text-center text-sm text-slate-500 py-6">No candidates found for your search.</p>
                  )}

                  <Button 
                    variant="primary" 
                    size="lg" 
                    fullWidth 
                    className="mt-8 gap-2 text-base"
                    disabled={!selectedCandidateId || isSubmitting}
                    onClick={submitVote}
                  >
                    {isSubmitting ? 'Submitting Vote...' : 'Confirm & Submit Vote'}
                    <ChevronRight size={20} />
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Statistics & Info Column */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          
          {/* Instructions */}
          <div className="bg-blue-600 p-6 rounded-2xl shadow-blue-200 shadow-xl text-white relative overflow-hidden">
            <CheckCircle2 className="absolute -right-4 -bottom-4 w-24 h-24 text-blue-500 opacity-20" />
            <h3 className="text-sm font-bold mb-2 relative z-10">Secure Enterprise Voting</h3>
            <p className="text-xs opacity-90 leading-relaxed mb-4 font-medium relative z-10">
              Your vote is securely recorded into our multi-node database platform. Our systems implement IP tracking, strict row-level duplicate enforcement, and authenticated sessions.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
