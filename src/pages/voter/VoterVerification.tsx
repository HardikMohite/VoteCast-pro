import { useState, useEffect, ReactNode, FormEvent } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { CheckCircle2, AlertCircle, Clock, UploadCloud, ShieldCheck } from 'lucide-react';

interface VerificationStatus {
  is_verified: boolean;
  latest_verification: {
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    document_type: string;
    created_at: string;
  } | null;
}

export function VoterVerification() {
  const [status, setStatus] = useState<VerificationStatus>({ is_verified: false, latest_verification: null });
  const [documentType, setDocumentType] = useState('ID_CARD');
  const [documentUrl, setDocumentUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/verifications/me', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setStatus(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage('');

    try {
      const res = await fetch('/api/verifications/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ document_type: documentType, document_url: documentUrl })
      });

      if (res.ok) {
        setMessage('Document submitted successfully. Awaiting admin approval.');
        setDocumentUrl('');
        fetchStatus();
      } else {
        const data = await res.json();
        setMessage(`Error: ${data.error || 'Failed to submit.'}`);
      }
    } catch (e) {
      setMessage('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout role="VOTER">
      <div className="max-w-3xl mx-auto w-full flex flex-col gap-6">
        <div>
           <h2 className="text-2xl font-black text-slate-800 tracking-tight">Identity Verification</h2>
           <p className="text-sm font-medium text-slate-500 mt-1">Upload official ID to become an eligible voter.</p>
        </div>

        {status.is_verified ? (
          <Card className="border-emerald-200 bg-emerald-50 shadow-sm">
            <CardContent className="p-8 flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
                <ShieldCheck size={32} />
              </div>
              <h3 className="text-xl font-bold text-emerald-800">Identity Verified</h3>
              <p className="text-emerald-600 font-medium mt-2">
                Your account is fully verified. You are eligible to participate in all active elections.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {status.latest_verification && status.latest_verification.status === 'PENDING' && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-center gap-3 text-blue-700">
                <Clock className="shrink-0" />
                <p className="text-sm font-medium">
                  Your identity verification is currently <strong>PENDING</strong>. An admin will review it shortly.
                </p>
              </div>
            )}
            
            {status.latest_verification && status.latest_verification.status === 'REJECTED' && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700">
                <AlertCircle className="shrink-0" />
                <p className="text-sm font-medium">
                  Your previous verification was <strong>REJECTED</strong>. Please upload a clearer document.
                </p>
              </div>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Submit Verification Document</CardTitle>
                <p className="text-sm text-slate-500 font-medium mt-1">
                   Only verified voters can cast ballots.
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div className="flex flex-col gap-1.5 w-full">
                      <label className="text-sm font-bold text-slate-700">Document Type</label>
                      <select 
                          className="w-full bg-slate-50/50 border-2 border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-0 focus:border-blue-500 transition-colors"
                          value={documentType}
                          onChange={(e) => setDocumentType(e.target.value)}
                      >
                          <option value="ID_CARD">National ID Card</option>
                          <option value="PASSPORT">Passport</option>
                          <option value="DRIVING_LICENSE">Driving License</option>
                      </select>
                  </div>

                  <Input 
                      label="Document URL (For testing, provide an image URL)" 
                      value={documentUrl} 
                      onChange={(e) => setDocumentUrl(e.target.value)} 
                      required 
                      placeholder="https://example.com/my-id.jpg"
                      icon={<UploadCloud size={20} />}
                  />

                  {message && (
                    <div className="text-sm font-medium text-slate-700 bg-slate-100 p-3 rounded-lg">
                      {message}
                    </div>
                  )}

                  <Button 
                    type="submit" 
                    variant="primary" 
                    size="lg" 
                    disabled={isSubmitting || (status.latest_verification?.status === 'PENDING')}
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Evidence'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
