import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CpuChipIcon } from '@heroicons/react/24/outline';
import { animalAPI } from '../../services/api';
import { LoadingSpinner, AnimalIcon, StatusBadge, EmptyState } from '../../components/common/index.jsx';
import toast from 'react-hot-toast';

export default function AIPrediction() {
  const navigate  = useNavigate();
  const [animals, setAnimals]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState(null);
  const [predicting, setPredicting] = useState(false);

  useEffect(() => {
    animalAPI.getAll()
      .then(res => setAnimals(res.data.animals))
      .catch(() => toast.error('Failed to load animals.'))
      .finally(() => setLoading(false));
  }, []);

  const handlePredict = () => {
    if (!selected) return toast.error('Please select an animal first.');
    navigate(`/ai/result/${selected}`);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div className="text-center">
        <div className="w-20 h-20 bg-purple-50 rounded-3xl flex items-center justify-center mx-auto mb-4">
          <CpuChipIcon className="w-10 h-10 text-purple-600" />
        </div>
        <h1 className="text-3xl font-display font-bold text-gray-800">AI Disease Prediction</h1>
        <p className="text-gray-500 mt-2 max-w-md mx-auto">
          Our AI analyzes the last 30 days of your animal's health data to detect potential diseases early.
        </p>
      </div>

      {/* How it works */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { step: '1', icon: '🐄', title: 'Select Animal',  desc: 'Choose which animal to analyze' },
          { step: '2', icon: '📊', title: 'AI Analyzes',    desc: '30-day data: production, food, disease, medicine' },
          { step: '3', icon: '🔮', title: 'Get Prediction', desc: 'Disease risk with confidence score & precautions' },
        ].map(({ step, icon, title, desc }) => (
          <div key={step} className="card text-center border-2 border-gray-50">
            <div className="w-8 h-8 bg-farm-600 text-white rounded-full flex items-center justify-center text-sm font-bold mx-auto mb-3">
              {step}
            </div>
            <div className="text-3xl mb-2">{icon}</div>
            <h3 className="font-semibold text-gray-800 text-sm">{title}</h3>
            <p className="text-xs text-gray-500 mt-1">{desc}</p>
          </div>
        ))}
      </div>

      {/* Animal Selection */}
      <div className="card">
        <h2 className="font-display font-bold text-gray-800 text-lg mb-4">Select an Animal</h2>

        {loading ? <LoadingSpinner /> : animals.length === 0 ? (
          <EmptyState
            icon="🐾"
            title="No animals found"
            message="Add animals from the dashboard first."
            action={
              <button onClick={() => navigate('/dashboard')} className="btn-primary text-sm">
                Go to Dashboard
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {animals.map(animal => (
              <button
                key={animal._id}
                onClick={() => setSelected(animal._id)}
                className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left
                  ${selected === animal._id
                    ? 'border-farm-500 bg-farm-50 shadow-sm'
                    : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                  }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl
                  ${selected === animal._id ? 'bg-farm-100' : 'bg-gray-100'}`}>
                  <AnimalIcon type={animal.type} size="sm" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-gray-800">{animal.name}</p>
                    <StatusBadge status={animal.status} />
                  </div>
                  <p className="text-xs text-gray-500 capitalize mt-0.5">{animal.type} • {animal.breed || 'Unknown'}</p>
                </div>
                {selected === animal._id && (
                  <div className="w-5 h-5 bg-farm-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Predict Button */}
      <button
        onClick={handlePredict}
        disabled={!selected || predicting}
        className="w-full py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold text-lg rounded-2xl
                   transition-all disabled:opacity-40 flex items-center justify-center gap-3 shadow-lg
                   disabled:cursor-not-allowed"
      >
        <CpuChipIcon className="w-6 h-6" />
        {predicting ? 'Analyzing...' : 'Predict Disease'}
      </button>

      {!selected && (
        <p className="text-center text-sm text-gray-400">← Select an animal above to enable prediction</p>
      )}
    </div>
  );
}
