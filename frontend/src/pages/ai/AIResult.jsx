import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import { aiAPI } from '../../services/api';
import { LoadingSpinner, AnimalIcon, ConfidenceMeter, IndicatorBadge } from '../../components/common/index.jsx';
import toast from 'react-hot-toast';

export default function AIResult() {
  const { animalId } = useParams();
  const navigate     = useNavigate();
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    aiAPI.predict(animalId)
      .then(res => setResult(res.data))
      .catch(() => { toast.error('Prediction failed.'); navigate('/ai/predict'); })
      .finally(() => setLoading(false));
  }, [animalId]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-96 gap-4">
      <div className="w-16 h-16 bg-purple-50 rounded-3xl flex items-center justify-center">
        <span className="text-3xl animate-bounce">🤖</span>
      </div>
      <div className="text-center">
        <p className="font-semibold text-gray-700">AI is analyzing health data...</p>
        <p className="text-sm text-gray-500 mt-1">Checking last 30 days of records</p>
      </div>
      <LoadingSpinner size="sm" />
    </div>
  );

  if (!result) return null;

  const { animal, prediction } = result;
  const isHealthy = prediction.status === 'healthy';
  const riskColors = {
    healthy:     { bg: 'bg-green-50',  border: 'border-green-200', icon: '✅', text: 'text-green-700' },
    low_risk:    { bg: 'bg-blue-50',   border: 'border-blue-200',  icon: '🔵', text: 'text-blue-700' },
    medium_risk: { bg: 'bg-yellow-50', border: 'border-yellow-200',icon: '⚠️', text: 'text-yellow-700' },
    high_risk:   { bg: 'bg-red-50',    border: 'border-red-200',   icon: '🚨', text: 'text-red-700' },
  };
  const colors = riskColors[prediction.status] || riskColors.healthy;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/ai/predict')} className="p-2 hover:bg-gray-100 rounded-xl">
          <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-xl font-display font-bold text-gray-800">AI Prediction Result</h1>
          <p className="text-sm text-gray-500">Based on last 30 days of data</p>
        </div>
      </div>

      {/* Animal Info */}
      <div className="card flex items-center gap-4">
        <AnimalIcon type={animal.type} size="md" />
        <div>
          <p className="font-display font-bold text-lg text-gray-800">{animal.name}</p>
          <p className="text-sm text-gray-500 capitalize">{animal.type} • {animal.breed}</p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-xs text-gray-400">Health Score</p>
          <p className={`text-2xl font-bold ${prediction.healthScore >= 70 ? 'text-green-600' : prediction.healthScore >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
            {prediction.healthScore}%
          </p>
        </div>
      </div>

      {/* Main Prediction */}
      <div className={`card border-2 ${colors.border} ${colors.bg}`}>
        <div className="flex items-start gap-4">
          <div className="text-4xl">{colors.icon}</div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              {isHealthy ? 'Health Status' : 'Predicted Condition'}
            </p>
            <h2 className={`text-2xl font-display font-bold mt-1 ${colors.text}`}>
              {prediction.disease}
            </h2>
            <p className="text-sm text-gray-600 mt-2">{prediction.description}</p>
          </div>
        </div>

        <div className="mt-4">
          <ConfidenceMeter value={prediction.confidence} />
        </div>
      </div>

      {/* Indicators */}
      <div className="card">
        <h3 className="font-display font-bold text-gray-800 mb-3">Health Indicators</h3>
        <div className="grid grid-cols-2 gap-3">
          {(prediction.indicators || []).map(ind => (
            <div key={ind.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
              <div>
                <p className="text-xs text-gray-500">{ind.name}</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5">{ind.value}</p>
              </div>
              <IndicatorBadge status={ind.status} />
            </div>
          ))}
        </div>
      </div>

      {/* Symptoms */}
      {prediction.symptoms?.length > 0 && (
        <div className="card">
          <h3 className="font-display font-bold text-gray-800 mb-3">
            {isHealthy ? '✅ No Symptoms Detected' : '🤒 Associated Symptoms'}
          </h3>
          <div className="flex flex-wrap gap-2">
            {prediction.symptoms.map((s, i) => (
              <span key={i} className={`px-3 py-1.5 rounded-full text-sm font-medium
                ${isHealthy ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'}`}>
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Alternate Diseases */}
      {prediction.alternativeDiseases?.length > 0 && (
        <div className="card">
          <h3 className="font-display font-bold text-gray-800 mb-3">Other Possible Conditions</h3>
          <div className="space-y-2">
            {prediction.alternativeDiseases.map((d, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-yellow-50 rounded-xl">
                <span className="text-sm font-medium text-gray-700">{d.name}</span>
                <span className="text-sm font-bold text-yellow-700">{d.confidence}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Data Analyzed */}
      <div className="card bg-gray-50 border-0">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Data Analyzed (Last 30 Days)</p>
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: 'Production', value: prediction.dataAnalyzed?.productionRecords },
            { label: 'Diseases',   value: prediction.dataAnalyzed?.diseaseRecords },
            { label: 'Medicines',  value: prediction.dataAnalyzed?.medicineRecords },
            { label: 'Food Logs',  value: prediction.dataAnalyzed?.foodLogs },
          ].map(d => (
            <div key={d.label} className="text-center">
              <p className="text-xl font-bold text-gray-800">{d.value ?? 0}</p>
              <p className="text-xs text-gray-500 mt-0.5">{d.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button onClick={() => navigate('/ai/predict')} className="btn-secondary flex-1">
          ← New Prediction
        </button>
        {!isHealthy && (
          <button
            onClick={() => navigate('/ai/precautions', { state: { prediction, animal } })}
            className="flex-1 py-3 bg-farm-600 hover:bg-farm-700 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <ShieldCheckIcon className="w-5 h-5" />
            Take Precautions
          </button>
        )}
      </div>
    </div>
  );
}
