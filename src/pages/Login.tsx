import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Vote, Mail, Lock, LogIn } from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export function Login() {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [authError, setAuthError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthError(null);
    
    try {
      const endpoint = isAdmin ? '/api/auth/admin/login' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': 'strict'
        },
        body: JSON.stringify({ email, password })
      });

      if (res.ok) {
        const data = await res.json();
        // Server handles cookies now, we just proceed
        if (isAdmin) {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      } else {
         const errorData = await res.json();
         setAuthError(errorData.error || 'Authentication failed');
      }
    } catch (e) {
       console.error("Login Error", e);
       setAuthError('Network error connecting to server');
    } finally {
       setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 selection:bg-blue-100 selection:text-blue-900">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-200 mb-6">
            <Vote size={30} strokeWidth={2.5} />
          </Link>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Welcome Back</h1>
          <p className="text-slate-500 font-medium mt-2">Sign in to your {isAdmin ? 'admin' : 'voter'} account securely</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="flex border-b border-slate-100">
            <button 
              type="button"
              className={`flex-1 py-4 text-sm font-bold transition-colors ${!isAdmin ? 'bg-slate-50 text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}
              onClick={() => setIsAdmin(false)}
            >
              Voter Login
            </button>
            <button 
              type="button"
              className={`flex-1 py-4 text-sm font-bold transition-colors ${isAdmin ? 'bg-slate-50 text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}
              onClick={() => setIsAdmin(true)}
            >
              Admin Login
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-8 flex flex-col gap-5">
            <Input 
              label="Email Address" 
              type="email" 
              placeholder="you@example.com" 
              icon={<Mail size={20} />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold text-slate-700">Password</label>
                <a href="#" className="text-xs font-bold text-blue-600 hover:text-blue-700">Forgot?</a>
              </div>
              <Input 
                type="password" 
                placeholder="••••••••" 
                icon={<Lock size={20} />}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {authError && (
              <div className="text-sm font-bold text-red-600 bg-red-50 p-3 rounded-lg border border-red-100">
                {authError}
              </div>
            )}

            <Button 
              type="submit" 
              variant="primary" 
              size="lg" 
              className="mt-4" 
              fullWidth
              disabled={isLoading}
            >
              {isLoading ? 'Authenticating...' : (
                <span className="flex items-center gap-2">
                  <LogIn size={20} />
                  Secure Sign In
                </span>
              )}
            </Button>
          </form>

          {!isAdmin && (
            <div className="px-8 pb-8 pt-2 text-center text-sm font-medium text-slate-500 border-t border-slate-50 mt-2">
              Don't have an identity profile?{' '}
              <Link to="/register" className="text-blue-600 font-bold hover:underline">
                Register now
              </Link>
            </div>
          )}
        </div>

        <div className="text-center mt-8 text-xs font-bold text-slate-400 flex items-center justify-center gap-2">
           <Lock size={14} />
           AES-256 Encrypted Connection
        </div>
      </div>
    </div>
  );
}
