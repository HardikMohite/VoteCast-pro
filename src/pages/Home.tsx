import { Activity, ShieldCheck, Users, CheckCircle2 } from 'lucide-react';
import { ReactNode } from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Button } from '../components/ui/Button';
import { Link } from 'react-router-dom';

export function Home() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      <Navbar />
      
      <main className="flex-1 flex flex-col">
        <div className="p-6 md:p-8 max-w-5xl mx-auto flex flex-col gap-6 w-full mt-10">
          
          {/* Hero Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-10 md:p-16 flex flex-col items-center justify-center text-center relative overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500"></div>
            
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-bold uppercase tracking-wider mb-8">
               <Activity size={14} /> Systems Operational
            </div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6 text-slate-800 leading-tight">
              Secure, Transparent <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Digital Elections</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-500 mb-10 leading-relaxed max-w-2xl mx-auto font-medium">
              VoteCast Pro is the modern infrastructure for bringing trust and
              accessibility to your organizational voting. End-to-end verifiable
              and incredibly easy to use.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
               <Link to="/register" className="w-full sm:w-auto">
                 <Button variant="primary" size="lg" className="w-full sm:w-auto gap-3 text-base">
                    Create Voter Identity
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                 </Button>
               </Link>
               <Link to="/login" className="w-full sm:w-auto">
                 <Button variant="outline" size="lg" className="w-full sm:w-auto text-base">
                    Read Documentation
                 </Button>
               </Link>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-6 mt-4">
             <FeatureCard 
               icon={<ShieldCheck size={28} />}
               color="blue"
               title="Enterprise Security"
               description="Built with robust architectural patterns, utilizing secure JWT tokens and prepared SQL statements to prevent tampering."
             />
             <FeatureCard 
               icon={<Users size={28} />}
               color="emerald"
               title="Identity Verification"
               description="Easily onboard users, manage distinct voter rolls with KYC processes, and prevent double voting natively."
             />
             <FeatureCard 
               icon={<CheckCircle2 size={28} />}
               color="amber"
               title="Real-time Tally"
               description="Watch the results roll in safely. Dashboard analytics surface insights instantly without manual counting."
             />
          </div>
        </div>
      </main>
      
      <footer className="py-12 mt-10 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 text-center text-slate-400 text-sm font-bold">
           &copy; {new Date().getFullYear()} VoteCast Pro. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description, color }: { icon: ReactNode, title: string, description: string, color: 'blue' | 'emerald' | 'amber' }) {
  const colorStyles = {
    blue: 'bg-blue-50 border-blue-100 text-blue-600',
    emerald: 'bg-emerald-50 border-emerald-100 text-emerald-600',
    amber: 'bg-amber-50 border-amber-100 text-amber-600',
  };

  return (
    <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col transition-all hover:shadow-md hover:border-slate-300">
      <div className={`w-14 h-14 rounded-xl border flex items-center justify-center mb-6 shadow-sm ${colorStyles[color]}`}>
          {icon}
      </div>
      <h3 className="text-xl font-bold text-slate-800 mb-3">{title}</h3>
      <p className="text-slate-500 leading-relaxed font-medium">
         {description}
      </p>
    </div>
  );
}
