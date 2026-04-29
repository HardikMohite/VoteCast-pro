import { useState, FormEvent, ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Vote, Mail, Lock, User, Hash } from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nationalId: '',
    firstName: '',
    lastName: '',
    email: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthError(null);
    
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': 'strict'
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          nationalIdNumber: formData.nationalId,
          password: formData.password
        })
      });

      if (res.ok) {
        navigate('/login');
      } else {
        const errorData = await res.json();
        setAuthError(errorData.error || 'Registration failed');
      }
    } catch (e) {
      console.error(e);
      setAuthError('Network error connecting to server');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 selection:bg-blue-100 selection:text-blue-900 py-12">
      <div className="w-full max-w-xl">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center w-14 h-14 bg-emerald-600 rounded-2xl text-white shadow-lg shadow-emerald-200 mb-6">
            <Vote size={30} strokeWidth={2.5} />
          </Link>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Create Identity</h1>
          <p className="text-slate-500 font-medium mt-2">Register to participate in verified digital elections</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-100 p-6 flex items-start gap-4">
             <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 border border-blue-200">
                <Lock size={18} />
             </div>
             <div>
                <h3 className="text-sm font-bold text-slate-800">Identity Verification Required</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed font-medium">After registration, you will need to upload an official ID document (Passport, Driving License) to be verified by administrators before you can cast a vote.</p>
             </div>
          </div>

          <form onSubmit={handleSubmit} className="p-8 flex flex-col gap-5">
            
            <Input 
              label="National ID Number" 
              name="nationalId"
              type="text" 
              placeholder="e.g. NID-9001" 
              icon={<Hash size={20} />}
              value={formData.nationalId}
              onChange={handleChange}
              required
            />

            <div className="grid grid-cols-2 gap-5">
               <Input 
                 label="First Name" 
                 name="firstName"
                 type="text" 
                 placeholder="Legal First Name" 
                 icon={<User size={20} />}
                 value={formData.firstName}
                 onChange={handleChange}
                 required
               />
               <Input 
                 label="Last Name" 
                 name="lastName"
                 type="text" 
                 placeholder="Legal Last Name" 
                 icon={<User size={20} />}
                 value={formData.lastName}
                 onChange={handleChange}
                 required
               />
            </div>

            <Input 
              label="Email Address" 
              name="email"
              type="email" 
              placeholder="you@example.com" 
              icon={<Mail size={20} />}
              value={formData.email}
              onChange={handleChange}
              required
            />

            <Input 
              label="Secure Password" 
              name="password"
              type="password" 
              placeholder="••••••••" 
              icon={<Lock size={20} />}
              value={formData.password}
              onChange={handleChange}
              required
            />

            {authError && (
              <div className="text-sm font-bold text-red-600 bg-red-50 p-3 rounded-lg border border-red-100 mt-2">
                {authError}
              </div>
            )}

            <Button 
              type="submit" 
              variant="primary" 
              size="lg" 
              className="mt-6 font-bold" 
              fullWidth
              disabled={isLoading}
            >
              {isLoading ? 'Processing...' : 'Register Secure Profile'}
            </Button>
          </form>

          <div className="px-8 pb-8 text-center text-sm font-medium text-slate-500 border-t border-slate-50 mt-2">
            Already registered?{' '}
            <Link to="/login" className="text-blue-600 font-bold hover:underline">
              Sign in to your account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
