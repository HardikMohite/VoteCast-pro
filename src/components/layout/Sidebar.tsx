import { ReactNode } from 'react';
import { Vote, Activity, FileText, User, LogOut, Users, BarChart, ShieldCheck, Layers } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';

interface SidebarProps {
  role: 'VOTER' | 'ADMIN';
}

export function Sidebar({ role }: SidebarProps) {
  const navigate = useNavigate();

  const handleLogout = () => {
    // We'll implement actual logout logic later
    navigate('/');
  };

  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col shrink-0 h-screen sticky top-0 hidden md:flex">
      <div className="p-8 flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center">
          <Vote size={20} className="text-white" strokeWidth={2.5} />
        </div>
        <span className="text-xl font-bold tracking-tight">VoteCast Pro</span>
      </div>
      
      <nav className="flex-1 px-4 space-y-2">
        {role === 'ADMIN' ? (
          <>
            <NavItem to="/admin" icon={<Activity size={20} />} label="Dashboard" />
            <NavItem to="/admin/voters" icon={<Users size={20} />} label="Manage Voters" />
            <NavItem to="/admin/elections" icon={<Vote size={20} />} label="Manage Elections" />
            <NavItem to="/admin/candidates" icon={<User size={20} />} label="Manage Candidates" />
            <NavItem to="/admin/votes" icon={<FileText size={20} />} label="Manage Votes" />
            <NavItem to="/admin/results" icon={<BarChart size={20} />} label="Manage Results" />
            <NavItem to="/admin/verifications" icon={<ShieldCheck size={20} />} label="Verifications" />
            <NavItem to="/admin/logs" icon={<Activity size={20} />} label="Auth Logs" />
          </>
        ) : (
          <>
            <NavItem to="/dashboard" icon={<Activity size={20} />} label="My Dashboard" />
            <NavItem to="/elections" icon={<Layers size={20} />} label="Active Elections" />
            <NavItem to="/verification" icon={<ShieldCheck size={20} />} label="ID Verification" />
            <NavItem to="/results" icon={<BarChart size={20} />} label="Election Results" />
            <NavItem to="/profile" icon={<User size={20} />} label="My Profile" />
          </>
        )}
      </nav>

      <div className="p-6">
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 mb-4">
          <p className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-2">Security Status</p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
            <span className="text-sm font-bold text-slate-200">JWT Session Active</span>
          </div>
        </div>
        
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
        >
          <LogOut size={20} className="opacity-80" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

function NavItem({ to, icon, label }: { to: string; icon: ReactNode; label: string }) {
  return (
    <NavLink 
      to={to}
      end={to === '/admin' || to === '/dashboard'}
      className={({ isActive }) => 
        `px-4 py-3 rounded-lg flex items-center gap-3 text-sm font-bold transition-colors cursor-pointer ${
          isActive ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20' : 'text-slate-400 hover:text-white hover:bg-slate-800'
        }`
      }
    >
      <span className="opacity-80">{icon}</span>
      {label}
    </NavLink>
  );
}
