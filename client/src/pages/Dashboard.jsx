import React, { useState, useEffect } from 'react';
import { LayoutDashboard, LogOut, CheckCircle2, X, Briefcase, Trash2, Search, Edit3, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { addProject, getProjects, deleteProject, updateProject } from '../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [newProj, setNewProj] = useState({ title: '', status: 'In Progress' });
  const user = JSON.parse(localStorage.getItem('user')) || { name: 'User' };

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const { data } = await getProjects();
      setProjects(data);
    } catch (err) { if (err.response?.status === 401) navigate('/login'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await updateProject(currentId, newProj);
      } else {
        await addProject(newProj);
      }
      closeModal();
      fetchData();
    } catch (err) { 
      alert("Error: " + (err.response?.data?.error || "Connection Failed")); 
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this project?")) {
      try {
        await deleteProject(id);
        fetchData();
      } catch (err) { 
        alert("Delete failed: " + (err.response?.data?.error || "Check Connection")); 
      }
    }
  };

  const openEdit = (p) => {
    setIsEditing(true);
    setCurrentId(p.id);
    setNewProj({ title: p.title, status: p.status });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setIsEditing(false);
    setNewProj({ title: '', status: 'In Progress' });
  };

  const filteredProjects = projects.filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#f8fafc] flex font-sans text-slate-900">
      <aside className="w-72 bg-white border-r border-slate-200 p-8 flex flex-col h-screen sticky top-0">
        <div className="flex items-center gap-3 mb-12 text-indigo-600">
           <div className="bg-indigo-600 p-2 rounded-xl text-white"><Briefcase size={24} /></div>
           <h1 className="text-2xl font-black uppercase italic tracking-tighter">MenkaDev</h1>
        </div>
        <div className="bg-indigo-50 text-indigo-600 p-4 rounded-2xl font-bold flex items-center gap-3 border border-indigo-100">
          <LayoutDashboard size={20} /> Dashboard
        </div>
        <button onClick={() => { localStorage.clear(); navigate('/login'); }} className="mt-auto flex items-center gap-3 text-slate-400 hover:text-rose-600 font-bold p-4 transition-colors"><LogOut size={20} /> Logout</button>
      </aside>

      <main className="flex-1 p-12">
        <header className="flex justify-between items-start mb-12">
          <div><h2 className="text-4xl font-black text-slate-800 mb-2">Hi, {user.name}!</h2><p className="text-slate-500 font-medium">Your development workspace.</p></div>
          <button onClick={() => setShowModal(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-10 py-5 rounded-[20px] font-bold shadow-2xl shadow-indigo-100">+ Create Project</button>
        </header>

        <div className="flex gap-8 mb-12 items-end">
           <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-6 min-w-[240px]">
              <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center"><CheckCircle2 size={28} /></div>
              <div><p className="text-slate-400 text-xs font-black uppercase tracking-widest">Active</p><h3 className="text-3xl font-black">{projects.length}</h3></div>
           </div>
           <div className="flex-1 relative">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={22} />
              <input type="text" placeholder="Find a project..." className="w-full pl-16 pr-8 py-5 bg-white border border-slate-100 rounded-[24px] shadow-sm outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium text-lg" onChange={(e) => setSearchTerm(e.target.value)} />
           </div>
        </div>

        <section className="bg-white rounded-[40px] shadow-sm p-10 border border-slate-100">
          <h3 className="text-2xl font-black mb-10 text-slate-800">Recent Projects</h3>
          <div className="grid gap-5">
            {filteredProjects.map((p) => (
              <div key={p.id} className="flex justify-between items-center p-6 bg-slate-50 rounded-[28px] border border-transparent hover:border-indigo-100 hover:bg-white hover:shadow-xl transition-all group">
                <div className="flex items-center gap-6">
                  <div className={`p-4 rounded-2xl ${p.status === 'Completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-100 text-indigo-600'}`}><Clock size={24} /></div>
                  <div>
                    <h4 className="font-black text-slate-800 text-xl mb-1">{p.title}</h4>
                    <span className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest ${p.status === 'Completed' ? 'bg-emerald-500 text-white' : 'bg-indigo-500 text-white'}`}>{p.status}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <button onClick={() => openEdit(p)} className="p-4 rounded-2xl bg-white text-slate-400 hover:text-indigo-600 shadow-sm border border-slate-100 transition-all"><Edit3 size={20} /></button>
                  <button onClick={() => handleDelete(p.id)} className="p-4 rounded-2xl bg-white text-slate-400 hover:text-rose-500 shadow-sm border border-slate-100 transition-all"><Trash2 size={20} /></button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-50 p-6">
          <div className="bg-white p-12 rounded-[40px] w-full max-w-lg relative shadow-2xl">
            <button onClick={closeModal} className="absolute top-8 right-8 text-slate-300 hover:text-slate-600"><X size={32} /></button>
            <h3 className="text-3xl font-black text-slate-900 mb-2">{isEditing ? "Edit Project" : "New Project"}</h3>
            <form onSubmit={handleSubmit} className="space-y-6 mt-8">
              <input type="text" placeholder="Project Name" className="w-full p-6 bg-slate-50 rounded-[24px] outline-none focus:ring-4 focus:ring-indigo-500/10 font-bold text-lg border border-transparent" value={newProj.title} onChange={(e) => setNewProj({...newProj, title: e.target.value})} required />
              <select className="w-full p-6 bg-slate-50 rounded-[24px] outline-none focus:ring-4 focus:ring-indigo-500/10 font-bold text-lg border border-transparent appearance-none" value={newProj.status} onChange={(e) => setNewProj({...newProj, status: e.target.value})}>
                <option value="In Progress"> In Progress</option>
                <option value="Completed"> Completed</option>
                <option value="Review"> Review</option>
              </select>
              <button className="w-full py-6 bg-indigo-600 text-white rounded-[24px] font-black text-xl shadow-2xl hover:bg-indigo-700 active:scale-95 transition-all">
                {isEditing ? "Update Project" : "Create Project"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
