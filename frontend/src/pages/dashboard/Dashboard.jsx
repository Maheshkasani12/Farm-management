import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PlusIcon, CpuChipIcon, ChartBarIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';
import { animalAPI } from '../../services/api';
import { LoadingSpinner, StatCard, Modal } from '../../components/common/index.jsx';
import toast from 'react-hot-toast';

const ANIMAL_CATEGORIES = [
  { type: 'cow',     emoji: '🐄', label: 'Cows',     color: 'bg-amber-50 border-amber-200',    btn: 'bg-amber-500' },
  { type: 'buffalo', emoji: '🐃', label: 'Buffaloes', color: 'bg-slate-50 border-slate-200',    btn: 'bg-slate-500' },
  { type: 'goat',    emoji: '🐐', label: 'Goats',     color: 'bg-green-50 border-green-200',    btn: 'bg-green-500' },
  { type: 'chicken', emoji: '🐔', label: 'Chickens',  color: 'bg-yellow-50 border-yellow-200',  btn: 'bg-yellow-500' },
];

const ADD_FORM_INIT = { name: '', type: 'cow', breed: '', age: '', gender: 'female', weight: '', color: '', tagNumber: '', notes: '' };

export default function Dashboard() {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState(ADD_FORM_INIT);
  const [saving, setSaving]   = useState(false);

  const fetchData = async () => {
    try {
      const res = await animalAPI.getAll();
      setData(res.data);
    } catch { toast.error('Failed to load animals.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAddChange = e => setAddForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!addForm.name || !addForm.type) return toast.error('Name and type are required.');
    setSaving(true);
    try {
      await animalAPI.create(addForm);
      toast.success(`${addForm.name} added! 🐄`);
      setShowAdd(false);
      setAddForm(ADD_FORM_INIT);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add animal.');
    } finally { setSaving(false); }
  };

  if (loading) return <LoadingSpinner message="Loading your farm..." />;

  const summary = data?.summary || {};

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-farm-gradient rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-pattern opacity-10" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold">
              Good morning, {user?.firstName}! 🌅
            </h1>
            <p className="text-green-200 mt-1">
              You have <strong className="text-white">{summary.total || 0} animals</strong> on your farm today.
            </p>
          </div>
          <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur px-5 py-3 rounded-xl font-semibold text-white transition-all">
            <PlusIcon className="w-5 h-5" /> Add Animal
          </button>
        </div>

        {/* Quick stats row */}
        <div className="relative z-10 grid grid-cols-4 gap-3 mt-6">
          {ANIMAL_CATEGORIES.map(({ type, emoji, label }) => (
            <div key={type} className="bg-white/10 backdrop-blur rounded-2xl p-3 text-center cursor-pointer hover:bg-white/20 transition-all"
                 onClick={() => navigate('/animals', { state: { filter: type } })}>
              <div className="text-2xl mb-1">{emoji}</div>
              <div className="text-2xl font-bold">{summary[type] || 0}</div>
              <div className="text-xs text-green-200">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="🐾" label="Total Animals"    value={summary.total || 0}   color="green"  />
        <StatCard icon="🤖" label="AI Predictions"   value="Ready"                color="blue"   />
        <StatCard icon="💊" label="Health Alerts"    value="Check AI"             color="yellow" />
        <StatCard icon="📊" label="Data Logs"        value="View All"             color="purple" />
      </div>

      {/* Animal Category Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-display font-bold text-gray-800">Your Animals</h2>
          <Link to="/animals" className="text-farm-600 text-sm font-medium hover:text-farm-700">View all →</Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ANIMAL_CATEGORIES.map(({ type, emoji, label, color, btn }) => (
            <div key={type} className={`card border-2 ${color} hover:shadow-md transition-all cursor-pointer group`}
                 onClick={() => navigate('/animals', { state: { filter: type } })}>
              <div className="text-5xl mb-3 group-hover:scale-110 transition-transform">{emoji}</div>
              <h3 className="text-lg font-display font-bold text-gray-800">{label}</h3>
              <p className="text-3xl font-bold text-gray-900 my-2">{summary[type] || 0}</p>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={e => { e.stopPropagation(); navigate('/animals', { state: { filter: type } }); }}
                  className="flex-1 text-xs py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium transition-colors"
                >
                  View
                </button>
                <button
                  onClick={e => { e.stopPropagation(); setAddForm(p => ({...p, type})); setShowAdd(true); }}
                  className={`flex-1 text-xs py-2 rounded-lg ${btn} hover:opacity-90 text-white font-medium transition-opacity`}
                >
                  + Add
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="/ai/predict" className="card hover:shadow-md transition-all group border-2 border-transparent hover:border-blue-200">
          <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <CpuChipIcon className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="font-display font-bold text-gray-800">AI Prediction</h3>
          <p className="text-sm text-gray-500 mt-1">Analyze animal health with AI and detect diseases early.</p>
        </Link>

        <Link to="/animals" className="card hover:shadow-md transition-all group border-2 border-transparent hover:border-green-200">
          <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <ChartBarIcon className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="font-display font-bold text-gray-800">Data Logs</h3>
          <p className="text-sm text-gray-500 mt-1">Track production, food, diseases and medicines for each animal.</p>
        </Link>

        <Link to="/prevention" className="card hover:shadow-md transition-all group border-2 border-transparent hover:border-yellow-200">
          <div className="w-12 h-12 bg-yellow-50 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <ShieldCheckIcon className="w-6 h-6 text-yellow-600" />
          </div>
          <h3 className="font-display font-bold text-gray-800">Prevention Tips</h3>
          <p className="text-sm text-gray-500 mt-1">General care guidelines to keep your animals healthy.</p>
        </Link>
      </div>

      {/* Add Animal Modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add New Animal" size="lg">
        <form onSubmit={handleAddSubmit}>
          <div className="grid grid-cols-2 gap-4">
            {[
              { name: 'name',      label: 'Name / Tag',    placeholder: 'e.g. Ganga or TAG-001' },
              { name: 'breed',     label: 'Breed',         placeholder: 'e.g. Gir, Murrah' },
              { name: 'tagNumber', label: 'Tag Number',    placeholder: 'e.g. TAG-001' },
              { name: 'color',     label: 'Color',         placeholder: 'e.g. Black & White' },
            ].map(f => (
              <div key={f.name}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
                <input name={f.name} value={addForm[f.name]} onChange={handleAddChange}
                  placeholder={f.placeholder} className="input-field" />
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Animal Type</label>
              <select name="type" value={addForm.type} onChange={handleAddChange} className="input-field">
                {ANIMAL_CATEGORIES.map(c => <option key={c.type} value={c.type}>{c.label}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
              <select name="gender" value={addForm.gender} onChange={handleAddChange} className="input-field">
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Age (months)</label>
              <input type="number" name="age" value={addForm.age} onChange={handleAddChange}
                placeholder="e.g. 24" className="input-field" min="0" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
              <input type="number" name="weight" value={addForm.weight} onChange={handleAddChange}
                placeholder="e.g. 350" className="input-field" min="0" />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea name="notes" value={addForm.notes} onChange={handleAddChange}
                placeholder="Any additional notes..." className="input-field" rows={2} />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? 'Adding...' : 'Add Animal'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
