import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline';
import { animalAPI } from '../../services/api';
import { LoadingSpinner, EmptyState, StatusBadge, AnimalIcon } from '../../components/common/index.jsx';
import toast from 'react-hot-toast';

const TYPES = ['all', 'cow', 'buffalo', 'goat', 'chicken'];

export default function AnimalsPage() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const [animals, setAnimals]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [filter, setFilter]     = useState(location.state?.filter || 'all');

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await animalAPI.getAll(filter !== 'all' ? { type: filter } : {});
        setAnimals(res.data.animals);
      } catch { toast.error('Failed to load animals.'); }
      finally { setLoading(false); }
    };
    fetch();
  }, [filter]);

  const filtered = animals.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.breed?.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove ${name}?`)) return;
    try {
      await animalAPI.delete(id);
      toast.success(`${name} removed.`);
      setAnimals(prev => prev.filter(a => a._id !== id));
    } catch { toast.error('Failed to remove animal.'); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-800">My Animals</h1>
          <p className="text-gray-500 text-sm mt-0.5">{animals.length} animals registered</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or breed..."
            className="input-field pl-10"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {TYPES.map(t => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all
                ${filter === t
                  ? 'bg-farm-600 text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-farm-400 hover:text-farm-700'
                }`}
            >
              {t === 'all' ? 'All' : {cow:'🐄', buffalo:'🐃', goat:'🐐', chicken:'🐔'}[t]} {t !== 'all' && t}
            </button>
          ))}
        </div>
      </div>

      {/* Animals Grid */}
      {loading ? <LoadingSpinner message="Loading animals..." /> :
       filtered.length === 0 ? (
        <EmptyState
          icon="🐾"
          title="No animals found"
          message={search ? "Try different search terms." : "Add your first animal from the dashboard."}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(animal => (
            <div key={animal._id} className="card hover:shadow-lg transition-all duration-200 group cursor-pointer"
                 onClick={() => navigate(`/animals/${animal._id}`)}>
              {/* Animal header */}
              <div className="flex items-start justify-between mb-3">
                <AnimalIcon type={animal.type} size="md" />
                <StatusBadge status={animal.status} />
              </div>

              <h3 className="font-display font-bold text-gray-800 text-lg">{animal.name}</h3>
              <p className="text-sm text-gray-500 capitalize">{animal.type} • {animal.breed || 'Unknown breed'}</p>

              <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-gray-50">
                <div className="text-center">
                  <p className="text-xs text-gray-400">Age</p>
                  <p className="text-sm font-semibold text-gray-700">{animal.age ? `${animal.age}mo` : '—'}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-400">Weight</p>
                  <p className="text-sm font-semibold text-gray-700">{animal.weight ? `${animal.weight}kg` : '—'}</p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={e => { e.stopPropagation(); navigate(`/animals/${animal._id}/data`); }}
                  className="flex-1 text-xs py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 font-medium"
                >
                  📊 Data
                </button>
                <button
                  onClick={e => { e.stopPropagation(); navigate(`/ai/result/${animal._id}`); }}
                  className="flex-1 text-xs py-2 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 font-medium"
                >
                  🤖 AI
                </button>
                <button
                  onClick={e => { e.stopPropagation(); handleDelete(animal._id, animal.name); }}
                  className="text-xs px-2 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                >
                  🗑
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
