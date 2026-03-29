import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { MdSchool, MdEmail, MdLock, MdVisibility, MdVisibilityOff } from 'react-icons/md';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Please fill all fields');
    setLoading(true);
    try {
      const { data } = await authAPI.login(form);
      login(data, data.token);
      toast.success(`Welcome back, ${data.name}!`);
      navigate(data.role === 'admin' ? '/admin/dashboard' : '/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex text-gray-900 font-sans">
      {/* Left - Premium Gradient Branding Panel */}
      <div className="hidden lg:flex flex-col justify-center items-center w-[45%] bg-gradient-to-br from-blue-700 via-blue-600 to-violet-800 p-12 text-white relative overflow-hidden">
        {/* Decorative background blur shapes */}
        <div className="absolute top-10 -left-10 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
        <div className="absolute top-0 -right-10 w-72 h-72 bg-violet-400 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-10 left-20 w-72 h-72 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>

        <div className="relative z-10 w-full max-w-sm flex flex-col items-center">
          <div className="w-24 h-24 bg-white/10 backdrop-blur-md rounded-3xl flex items-center justify-center mb-8 border border-white/20 shadow-2xl transform transition hover:scale-105">
            <MdSchool size={52} className="text-white drop-shadow-lg" />
          </div>
          <h1 className="text-5xl font-extrabold mb-5 text-center tracking-tight">CampusEvents</h1>
          <p className="text-blue-100/90 text-center text-lg leading-relaxed mb-12 font-medium">
            Your centralized platform for discovering, registering, and managing campus club events seamlessly.
          </p>
          
          <div className="grid grid-cols-2 gap-4 w-full">
            {[
              { label: 'Events Active', value: '50+' },
              { label: 'Students', value: '2k+' },
              { label: 'Campus Clubs', value: '30+' },
              { label: 'Completion Rate', value: '98%' },
            ].map((stat) => (
              <div key={stat.label} className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-5 text-center shadow-lg transition-transform hover:-translate-y-1">
                <p className="text-3xl font-black">{stat.value}</p>
                <p className="text-blue-200 text-xs mt-1.5 uppercase tracking-wider font-semibold">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right - Form Panel */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gray-50 relative">
        <div className="w-full max-w-md relative z-10">
          
          {/* Mobile Branding Header */}
          <div className="lg:hidden flex justify-center items-center gap-3 mb-10">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-violet-600 rounded-xl flex items-center justify-center shadow-md">
              <MdSchool size={28} className="text-white" />
            </div>
            <span className="font-extrabold text-3xl text-gray-900 tracking-tight">CampusEvents</span>
          </div>

          {/* Form Card */}
          <div className="bg-white p-10 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
            <div className="mb-8 text-center sm:text-left">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h2>
              <p className="text-gray-500 font-medium">Sign in to your account to continue</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-gray-700 ml-1">Email Address</label>
                <div className="relative group">
                  <MdEmail size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                  <input
                    type="email"
                    placeholder="you@college.edu"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-2xl py-3.5 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 focus:bg-white transition-all text-sm font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-sm font-bold text-gray-700">Password</label>
                </div>
                <div className="relative group">
                  <MdLock size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-2xl py-3.5 pl-12 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 focus:bg-white transition-all text-sm font-medium"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors bg-transparent border-none">
                    {showPass ? <MdVisibilityOff size={20} /> : <MdVisibility size={20} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 text-white font-bold text-base hover:from-blue-700 hover:to-violet-700 shadow-lg shadow-blue-600/20 flex items-center justify-center gap-3 transition-all hover:-translate-y-0.5 mt-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none">
                {loading ? <span className="animate-spin border-2 border-white/40 border-t-white rounded-full w-5 h-5" /> : null}
                {loading ? 'Signing in...' : 'Sign In Securely'}
              </button>
            </form>

            {/* Quick Demo Credentials */}
            <div className="mt-8 p-4 bg-blue-50/50 border border-blue-100 rounded-xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-blue-600/5 translate-y-full group-hover:translate-y-0 transition duration-300"></div>
              <p className="text-xs font-bold text-blue-800 mb-2 uppercase tracking-wide relative z-10 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span> Demo Access
              </p>
              <div className="space-y-1 text-sm font-medium text-blue-900/80 relative z-10">
                <div className="flex justify-between items-center bg-white/50 px-3 py-1.5 rounded-lg border border-white"><span className="text-gray-500 text-xs uppercase font-bold">Admin</span> <span>admin@campus.edu / admin123</span></div>
                <div className="flex justify-between items-center bg-white/50 px-3 py-1.5 rounded-lg border border-white"><span className="text-gray-500 text-xs uppercase font-bold">Student</span> <span>student@campus.edu / student123</span></div>
              </div>
            </div>

            <p className="text-center text-sm font-medium text-gray-500 mt-8 pt-6 border-t border-gray-100">
              Don't have an account?{' '}
              <Link to="/register" className="text-blue-600 font-bold hover:text-blue-800 transition-colors">Apply now</Link>
            </p>
          </div>
          
        </div>
      </div>
    </div>
  );
}
