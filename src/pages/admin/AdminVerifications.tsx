import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ShieldAlert, Check, X, Info } from 'lucide-react';

interface Verification {
  verification_id: number;
  voter_id: number;
  first_name: string;
  last_name: string;
  national_id_number: string;
  email: string;
  document_type: string;
  document_url: string;
  created_at: string;
}

export function AdminVerifications() {
  const [verifications, setVerifications] = useState<Verification[]>([]);

  const fetchVerifications = async () => {
    try {
      const res = await fetch('/api/verifications/pending', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setVerifications(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchVerifications();
  }, []);

  const handleAction = async (id: number, status: 'APPROVED' | 'REJECTED') => {
    try {
      const res = await fetch(`/api/verifications/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchVerifications();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <DashboardLayout role="ADMIN">
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-6">
        <div>
           <h2 className="text-2xl font-black text-slate-800 tracking-tight">Identity Verifications</h2>
           <p className="text-sm font-medium text-slate-500 mt-1">Review and approve pending voter identity documents.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {verifications.map((v) => (
            <Card key={v.verification_id} className="overflow-hidden flex flex-col">
              <div className="h-48 bg-slate-100 border-b border-slate-200 relative">
                <img 
                  src={v.document_url} 
                  alt="ID Document" 
                  className="w-full h-full object-cover blur-sm hover:blur-none transition-all cursor-crosshair"
                  onError={(e) => (e.currentTarget.src = 'https://images.unsplash.com/photo-1626284683077-d0e51be5ce31?auto=format&fit=crop&q=80&w=400')}
                />
                <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded">
                   {v.document_type}
                </div>
              </div>
              <CardContent className="p-5 flex-1 flex flex-col">
                <h3 className="font-bold text-slate-800 text-lg">{v.first_name} {v.last_name}</h3>
                <p className="text-sm text-slate-500 mb-1">{v.email}</p>
                <div className="bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg mt-3 mb-4 flex items-center justify-between text-sm">
                  <span className="text-slate-500 font-medium">National ID:</span>
                  <span className="font-mono text-slate-800 font-bold">{v.national_id_number}</span>
                </div>
                
                <div className="mt-auto flex gap-2">
                  <Button 
                    variant="ghost" 
                    className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700"
                    onClick={() => handleAction(v.verification_id, 'REJECTED')}
                  >
                    <X size={18} className="mr-2" /> Reject
                  </Button>
                  <Button 
                    variant="primary" 
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200"
                    onClick={() => handleAction(v.verification_id, 'APPROVED')}
                  >
                    <Check size={18} className="mr-2" /> Approve
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {verifications.length === 0 && (
            <div className="col-span-full py-12 flex flex-col items-center justify-center text-slate-400 bg-white rounded-2xl border border-slate-200 shadow-sm">
               <ShieldAlert size={48} strokeWidth={1} className="text-slate-200 mb-4" />
               <p className="text-lg font-bold text-slate-600">No Pending Verifications</p>
               <p className="text-sm font-medium text-slate-400 mt-1">All voters are verified or queues are empty.</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
