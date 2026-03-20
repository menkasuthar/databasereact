import React, { useState } from 'react';
import { registerUser } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus } from 'lucide-react';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await registerUser(form);
      alert("Registration Successful! Now Login.");
      navigate('/login');
    } catch (err) {
      alert(err.response?.data?.error || "Registration Failed!");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-6">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-slate-200/50 w-full max-w-md border border-slate-100">
        <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-6">
          <UserPlus size={32} />
        </div>
        <h2 className="text-3xl font-black text-slate-900 mb-2">Join Us</h2>
        <p className="text-slate-500 mb-8 font-medium">Create your account to get started.</p>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <input type="text" placeholder="Full Name" className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium" 
            onChange={(e) => setForm({...form, name: e.target.value})} required />
          
          <input type="email" placeholder="Email Address" className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium" 
            onChange={(e) => setForm({...form, email: e.target.value})} required />
          
          <input type="password" placeholder="Password" className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium" 
            onChange={(e) => setForm({...form, password: e.target.value})} required />
          
          <button className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all active:scale-95">
            Register
          </button>
        </form>
        <p className="text-center mt-6 text-slate-500 font-medium text-sm">
          Already have an account? <Link to="/login" className="text-indigo-600 font-bold hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;