import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Lock, Mail } from 'lucide-react';

const BACKEND_URL = import.meta.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${API}/admin/login`, formData);
      localStorage.setItem('admin_token', response.data.access_token);
      localStorage.setItem('admin_email', response.data.admin.email);
      toast.success('Login successful!');
      navigate('/admin/dashboard');
    } catch (error) {
      console.error('Login error:', error);
      toast.error(error.response?.data?.detail || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F9F9F7] py-12 px-6">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <img 
            src="https://customer-assets.emergentagent.com/job_43274871-7289-485b-897a-481ec8cdbdc0/artifacts/tg5inmx9_MMAS%20LOGO%20WHITE.png"
            alt="MMAS International"
            className="h-16 mx-auto mb-6 bg-[#0A0A0A] p-3"
          />
          <h1 
            className="text-3xl font-bold uppercase tracking-widest mb-2"
            style={{fontFamily: 'Tenor Sans'}}
            data-testid="admin-login-title"
          >
            Admin Portal
          </h1>
          <p className="text-gray-600" data-testid="admin-login-subtitle">Sign in to manage your store</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white border border-[#E5E5E5] p-8 space-y-6">
          <div>
            <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="email-label">Email</label>
            <div className="relative">
              <Mail size={20} className="absolute left-0 top-3 text-gray-400" />
              <input 
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none pl-8 py-3 outline-none transition-colors"
                required
                data-testid="email-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold mb-2 uppercase tracking-widest" data-testid="password-label">Password</label>
            <div className="relative">
              <Lock size={20} className="absolute left-0 top-3 text-gray-400" />
              <input 
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full bg-transparent border-b border-[#E5E5E5] focus:border-[#D4AF37] rounded-none pl-8 py-3 outline-none transition-colors"
                required
                data-testid="password-input"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="login-button"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => navigate('/')}
            className="text-sm text-gray-600 hover:text-[#D4AF37] transition-colors uppercase tracking-widest font-bold"
            data-testid="back-to-home-button"
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;