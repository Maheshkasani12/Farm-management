import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, PrinterIcon } from '@heroicons/react/24/outline';
import { AnimalIcon } from '../../components/common/index.jsx';

export default function PrecautionsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { prediction, animal } = location.state || {};

  if (!prediction) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 mb-4">No prediction data found.</p>
        <button onClick={() => navigate('/ai/predict')} className="btn-primary">Go to AI Prediction</button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-xl">
            <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-xl font-display font-bold text-gray-800">Precautions & Treatment</h1>
            <p className="text-sm text-gray-500">For {animal?.name}</p>
          </div>
        </div>
        <button onClick={() => window.print()} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 p-2 hover:bg-gray-100 rounded-xl">
          <PrinterIcon className="w-4 h-4" /> Print
        </button>
      </div>

      {/* Diagnosis Summary */}
      <div className="card bg-red-50 border-2 border-red-200">
        <div className="flex items-center gap-4">
          <AnimalIcon type={animal?.type} size="md" />
          <div>
            <p className="text-xs text-red-500 font-semibold uppercase">Predicted Condition</p>
            <h2 className="text-xl font-display font-bold text-red-700">{prediction.disease}</h2>
            <p className="text-sm text-red-600 mt-0.5">Confidence: <strong>{prediction.confidence}</strong></p>
          </div>
        </div>
        <p className="text-sm text-red-700 mt-3 pt-3 border-t border-red-200">{prediction.description}</p>
      </div>

      {/* ⚠️ Precautions */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-yellow-100 rounded-xl flex items-center justify-center">
            <span className="text-lg">⚠️</span>
          </div>
          <h3 className="font-display font-bold text-gray-800">Immediate Precautions</h3>
        </div>
        <ol className="space-y-3">
          {prediction.precautions?.map((p, i) => (
            <li key={i} className="flex items-start gap-3">
              <div className="w-6 h-6 bg-yellow-500 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                {i + 1}
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">{p}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* 💊 Medicines */}
      {prediction.medicines?.length > 0 && (
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center">
              <span className="text-lg">💊</span>
            </div>
            <h3 className="font-display font-bold text-gray-800">Recommended Medicines</h3>
          </div>

          <div className="space-y-3">
            {prediction.medicines.map((med, i) => (
              <div key={i} className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-blue-900">{med.name}</p>
                    <div className="flex flex-wrap gap-4 mt-2">
                      <div>
                        <p className="text-xs text-blue-500 font-medium">DOSAGE</p>
                        <p className="text-sm text-blue-800">{med.dosage}</p>
                      </div>
                      <div>
                        <p className="text-xs text-blue-500 font-medium">FREQUENCY</p>
                        <p className="text-sm text-blue-800 capitalize">{med.frequency?.replace('_', ' ')}</p>
                      </div>
                      <div>
                        <p className="text-xs text-blue-500 font-medium">DURATION</p>
                        <p className="text-sm text-blue-800">{med.duration}</p>
                      </div>
                    </div>
                  </div>
                  <span className="w-8 h-8 bg-blue-200 text-blue-800 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {i + 1}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 bg-orange-50 rounded-xl border border-orange-100">
            <p className="text-xs text-orange-700">
              <strong>⚠️ Important:</strong> Always consult a veterinarian before administering any medicine. These are AI-generated suggestions based on symptom patterns.
            </p>
          </div>
        </div>
      )}

      {/* General Care */}
      <div className="card bg-green-50 border border-green-100">
        <h3 className="font-display font-bold text-green-800 mb-3">🌿 General Care Tips</h3>
        <ul className="space-y-2">
          {prediction.recommendations?.map((r, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-green-700">
              <span className="text-green-500 mt-0.5">→</span> {r}
            </li>
          ))}
        </ul>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button onClick={() => navigate(`/animals/${animal?._id || ''}`)} className="btn-secondary flex-1">
          View Animal
        </button>
        <button onClick={() => navigate('/ai/predict')} className="btn-primary flex-1">
          New Prediction
        </button>
      </div>
    </div>
  );
}
