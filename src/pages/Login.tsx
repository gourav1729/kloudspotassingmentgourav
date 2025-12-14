import { useState, FormEvent, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Eye, EyeOff } from 'lucide-react';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('test@test.com');
  const [password, setPassword] = useState('1234567890');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: '#0c4a6e' }}></div>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err: any) {
      console.error('Login error details:', err);
      const errorMessage = 
        err.response?.data?.message || 
        err.response?.data?.error ||
        err.response?.data?.errorMessage ||
        err.message || 
        'Invalid email or password. Please try again.';
      
      setError(errorMessage);
      
      if (err.response) {
        console.error('API Error Response:', err.response.data);
        console.error('Status:', err.response.status);
      } else if (err.request) {
        console.error('Network Error - No response received:', err.request);
        setError('Network error. Please check your connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Welcome Message */}
      <div className="hidden lg:flex lg:w-1/2 relative" style={{ background: 'linear-gradient(to bottom right, #0c4a6e, #2d7d7d)' }}>
        {/* Blurred Office Background */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20 blur-sm"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='100' height='100' fill='%23f0f0f0'/%3E%3Crect x='20' y='20' width='20' height='20' fill='%23ddd'/%3E%3Crect x='60' y='20' width='20' height='20' fill='%23ddd'/%3E%3Crect x='20' y='60' width='20' height='20' fill='%23ddd'/%3E%3Crect x='60' y='60' width='20' height='20' fill='%23ddd'/%3E%3C/svg%3E")`,
            backgroundSize: '200px 200px'
          }}
        />
        <div className="relative z-10 flex items-center justify-center w-full p-12">
          <h1 className="text-5xl font-bold text-white leading-tight">
            Welcome to the<br />Crowd Management System
          </h1>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md">
          {/* Login Card */}
          <div className="bg-white rounded-lg shadow-xl overflow-hidden">
            {/* Header with kloudspot logo */}
            <div className="px-8 py-6 relative" style={{ backgroundColor: '#0c4a6e' }}>
              <div 
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0 L30 30 M30 0 L0 30' stroke='%23ffffff' stroke-width='1'/%3E%3Ccircle cx='15' cy='15' r='2' fill='%23ffffff'/%3E%3C/svg%3E")`,
                }}
              />
              <div className="relative z-10">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-white rounded flex items-center justify-center">
                    <span className="font-bold text-lg" style={{ color: '#0c4a6e' }}>k</span>
                  </div>
                  <span className="text-white text-xl font-semibold">kloudspot</span>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Email Input */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Log In *
                  </label>
                  <input
                    id="email"
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none transition"
                    style={{ 
                      borderColor: '#d1d5db',
                    } as React.CSSProperties}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#0c4a6e';
                      e.target.style.boxShadow = '0 0 0 2px rgba(12, 74, 110, 0.2)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#d1d5db';
                      e.target.style.boxShadow = 'none';
                    }}
                    placeholder="Enter your login"
                    disabled={loading}
                  />
                </div>

                {/* Password Input */}
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none transition pr-12"
                      style={{ 
                        borderColor: '#d1d5db',
                      } as React.CSSProperties}
                      onFocus={(e) => {
                        e.target.style.borderColor = '#0c4a6e';
                        e.target.style.boxShadow = '0 0 0 2px rgba(12, 74, 110, 0.2)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = '#d1d5db';
                        e.target.style.boxShadow = 'none';
                      }}
                      placeholder="Enter your password"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition"
                      disabled={loading}
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full text-white font-semibold py-3 px-4 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ backgroundColor: '#0c4a6e' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2d7d7d'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0c4a6e'}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Signing in...
                    </>
                  ) : (
                    'Login'
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
