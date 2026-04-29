import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { Vote } from 'lucide-react';
import { NotificationDropdown } from './NotificationDropdown';

export function DashboardLayout({ children, role = 'VOTER' }: { children: ReactNode; role?: 'VOTER' | 'ADMIN' }) {
  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      <Sidebar role={role} />
      
      <main className="flex-1 flex flex-col min-h-screen relative overflow-hidden bg-slate-50">
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10 shrink-0 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="block md:hidden w-8 h-8 bg-blue-500 rounded flex items-center justify-center text-white mr-2">
               <Vote size={18} strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">
                 {role === 'ADMIN' ? 'VoteCast Admin Platform' : 'National Student Representative Election 2024'}
              </h1>
              <p className="text-xs text-slate-500 uppercase tracking-wide font-bold mt-0.5">
                 {role === 'ADMIN' ? 'Systems Management' : 'Open Period: Oct 12 — Oct 20'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <NotificationDropdown />
            <div className="hidden sm:block text-right mr-2 ml-2">
               <p className="text-sm font-bold text-slate-700">User Profile</p>
               <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-tighter bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-0.5 border border-emerald-100">
                 {role === 'ADMIN' ? 'System Admin' : 'Voter'}
               </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm flex items-center justify-center font-bold text-slate-500">
                ME
            </div>
          </div>
        </header>

        <div className="flex-1 flex flex-col overflow-y-auto">
          <div className="flex-1 p-6 md:p-8">
             {children}
          </div>
          
          <footer className="h-12 bg-white border-t border-slate-200 px-8 flex items-center justify-between text-[10px] text-slate-400 font-mono flex-shrink-0 mt-8">
            <div className="flex gap-6 uppercase tracking-wider font-bold">
               <span className="hidden sm:inline">DB: {role === 'ADMIN' ? 'CONNECTED' : 'MYSQL_CLUSTER_01'}</span>
               <span className="hidden sm:inline">AUTH: JWT_HS256_ACTIVE</span>
               <span>NODE_ENV: PRODUCTION</span>
            </div>
            <div className="font-bold">BUILD V1.0.42-STABLE</div>
          </footer>
        </div>
      </main>
    </div>
  );
}
