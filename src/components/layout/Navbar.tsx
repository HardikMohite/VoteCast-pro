import { Vote } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../ui/Button';

export function Navbar() {
  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 h-20 shrink-0">
      <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <Vote size={22} strokeWidth={2.5} />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-800">VoteCast Pro</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link to="/login" className="hidden sm:inline-block font-bold text-sm text-slate-600 hover:text-slate-900 transition-colors">
            Sign In
          </Link>
          <Link to="/register">
            <Button variant="primary" size="md">Get Started</Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
