import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { User as UserIcon, Shield1, Mail, Hash, Calendar } from 'lucide-react';

interface UserProfile {
  first_name: string;
  last_name: string;
  email: string;
  national_id_number: string;
  is_verified: boolean;
  created_at: string;
}

export function VoterProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/voter/profile', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setProfile(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (!profile) return null;

  return (
    <DashboardLayout role="VOTER">
      <div className="max-w-4xl mx-auto w-full flex flex-col gap-6">
        <div>
           <h2 className="text-2xl font-black text-slate-800 tracking-tight">My Profile</h2>
           <p className="text-sm font-medium text-slate-500 mt-1">Manage your identity and account details.</p>
        </div>

        <Card>
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-t-xl text-white">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm border-2 border-white/40">
                 <UserIcon size={32} />
              </div>
              <div>
                <CardTitle className="text-2xl text-white">{profile.first_name} {profile.last_name}</CardTitle>
                <div className="flex items-center gap-2 mt-2">
                   {profile.is_verified ? (
                      <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-100 border border-emerald-400/30 rounded-lg text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
                         Fully Verified
                      </span>
                   ) : (
                      <span className="px-2.5 py-1 bg-amber-500/20 text-amber-100 border border-amber-400/30 rounded-lg text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
                         Unverified
                      </span>
                   )}
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
               
               <div className="flex flex-col gap-1 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-500 mb-1">
                     <Mail size={16} />
                     <span className="text-xs uppercase font-bold tracking-wider">Email Address</span>
                  </div>
                  <p className="font-semibold text-slate-800">{profile.email}</p>
               </div>

               <div className="flex flex-col gap-1 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-500 mb-1">
                     <Hash size={16} />
                     <span className="text-xs uppercase font-bold tracking-wider">National ID Number</span>
                  </div>
                  <p className="font-mono text-slate-800 font-semibold">{profile.national_id_number.slice(0, -4).replace(/./g, '*')} {profile.national_id_number.slice(-4)}</p>
               </div>

               <div className="flex flex-col gap-1 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-500 mb-1">
                     <Calendar size={16} />
                     <span className="text-xs uppercase font-bold tracking-wider">Registered Since</span>
                  </div>
                  <p className="font-semibold text-slate-800">{new Date(profile.created_at).toLocaleDateString()}</p>
               </div>

             </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
