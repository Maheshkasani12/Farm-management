import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, ArcElement
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { animalAPI, recordAPI } from '../../services/api';
import { LoadingSpinner, AnimalIcon } from '../../components/common/index.jsx';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement);

const CHART_OPTIONS = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { position: 'top' } },
  scales: { y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } } }
};

export default function DataDisplay() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [animal, setAnimal]     = useState(null);
  const [records, setRecords]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [activeTab, setActiveTab] = useState('production');

  const load = async () => {
    setLoading(true);
    try {
      const [animalRes, recordRes] = await Promise.all([
        animalAPI.getOne(id),
        recordAPI.getAll(id, {
          startDate: dateRange.start || undefined,
          endDate:   dateRange.end   || undefined
        })
      ]);
      setAnimal(animalRes.data.animal);
      setRecords(recordRes.data);
    } catch { toast.error('Failed to load data.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id, dateRange]);

  if (loading) return <LoadingSpinner message="Loading charts..." />;
  if (!animal || !records) return null;

  // ── Build Chart Data ────────────────────────────────────────────────────────
  const productionChartData = () => {
    const sorted = [...(records.production || [])].sort((a,b) => new Date(a.date) - new Date(b.date));
    return {
      labels: sorted.map(r => new Date(r.date).toLocaleDateString('en-IN', { day:'numeric', month:'short' })),
      datasets: [{
        label: animal.type === 'chicken' ? 'Eggs (count)' : 'Milk (liters)',
        data: sorted.map(r => r.quantity),
        borderColor: '#16a34a',
        backgroundColor: 'rgba(22,163,74,0.1)',
        fill: true, tension: 0.4, pointRadius: 4,
      }]
    };
  };

  const foodChartData = () => {
    const sorted = [...(records.foodLogs || [])].sort((a,b) => new Date(a.date) - new Date(b.date));
    return {
      labels: sorted.map(r => new Date(r.date).toLocaleDateString('en-IN', { day:'numeric', month:'short' })),
      datasets: [
        {
          label: 'Food (kg)',
          data: sorted.map(r => r.foodQuantity),
          backgroundColor: 'rgba(234,179,8,0.8)',
        },
        {
          label: 'Water (L)',
          data: sorted.map(r => r.waterQuantity),
          backgroundColor: 'rgba(59,130,246,0.8)',
        }
      ]
    };
  };

  const TABS = [
    { key: 'production', label: '🥛 Production', count: records.production?.length },
    { key: 'disease',    label: '🤒 Diseases',   count: records.diseases?.length },
    { key: 'medicine',   label: '💊 Medicines',  count: records.medicines?.length },
    { key: 'food',       label: '🌾 Food & Water', count: records.foodLogs?.length },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(`/animals/${id}`)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
          <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex items-center gap-3">
          <AnimalIcon type={animal.type} size="sm" />
          <div>
            <h1 className="text-xl font-display font-bold text-gray-800">{animal.name} — Data Logs</h1>
            <p className="text-sm text-gray-500 capitalize">{animal.type} • {animal.breed}</p>
          </div>
        </div>
      </div>

      {/* Date Filter */}
      <div className="card">
        <div className="flex flex-wrap items-center gap-4">
          <p className="text-sm font-medium text-gray-700">Filter by date:</p>
          <div className="flex items-center gap-2">
            <input type="date" className="input-field text-sm py-2 w-auto"
              value={dateRange.start}
              onChange={e => setDateRange(p => ({...p, start: e.target.value}))} />
            <span className="text-gray-400 text-sm">to</span>
            <input type="date" className="input-field text-sm py-2 w-auto"
              value={dateRange.end}
              onChange={e => setDateRange(p => ({...p, end: e.target.value}))} />
          </div>
          {(dateRange.start || dateRange.end) && (
            <button onClick={() => setDateRange({ start:'', end:'' })}
              className="text-sm text-red-500 hover:text-red-700 font-medium">
              Clear filter
            </button>
          )}
        </div>
      </div>

      {/* Charts */}
      {records.production?.length > 0 && (
        <div className="card">
          <h3 className="font-display font-bold text-gray-800 mb-4">
            📈 {animal.type === 'chicken' ? 'Egg' : 'Milk'} Production Trend
          </h3>
          <div className="h-64">
            <Line data={productionChartData()} options={CHART_OPTIONS} />
          </div>
        </div>
      )}

      {records.foodLogs?.length > 0 && (
        <div className="card">
          <h3 className="font-display font-bold text-gray-800 mb-4">🌾 Food & Water Intake</h3>
          <div className="h-64">
            <Bar data={foodChartData()} options={CHART_OPTIONS} />
          </div>
        </div>
      )}

      {/* Records Table Tabs */}
      <div className="card">
        <div className="flex gap-2 flex-wrap mb-4">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5
                ${activeTab === t.key ? 'bg-farm-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {t.label}
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab===t.key?'bg-white/20':'bg-white'}`}>
                {t.count || 0}
              </span>
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          {activeTab === 'production' && (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {['Date','Product','Quantity','Unit','Quality'].map(h=>(
                    <th key={h} className="text-left pb-3 text-xs text-gray-400 font-semibold uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(records.production || []).map(r => (
                  <tr key={r._id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 text-gray-600">{new Date(r.date).toLocaleDateString('en-IN')}</td>
                    <td className="py-3 capitalize">{r.productType}</td>
                    <td className="py-3 font-semibold">{r.quantity}</td>
                    <td className="py-3 text-gray-600">{r.unit}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium
                        ${r.quality==='excellent'?'bg-green-100 text-green-700':r.quality==='good'?'bg-blue-100 text-blue-700':r.quality==='average'?'bg-yellow-100 text-yellow-700':'bg-red-100 text-red-700'}`}>
                        {r.quality}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'disease' && (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {['Date','Disease','Severity','Status'].map(h=>(
                    <th key={h} className="text-left pb-3 text-xs text-gray-400 font-semibold uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(records.diseases || []).map(r => (
                  <tr key={r._id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 text-gray-600">{new Date(r.date).toLocaleDateString('en-IN')}</td>
                    <td className="py-3 font-semibold">{r.diseaseName}</td>
                    <td className="py-3 capitalize">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium
                        ${r.severity==='severe'?'bg-red-100 text-red-700':r.severity==='moderate'?'bg-yellow-100 text-yellow-700':'bg-green-100 text-green-700'}`}>
                        {r.severity}
                      </span>
                    </td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${r.resolved?'bg-green-100 text-green-700':'bg-orange-100 text-orange-700'}`}>
                        {r.resolved ? 'Resolved' : 'Active'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'medicine' && (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {['Date','Medicine','Dosage','Frequency','Duration'].map(h=>(
                    <th key={h} className="text-left pb-3 text-xs text-gray-400 font-semibold uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(records.medicines || []).map(r => (
                  <tr key={r._id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 text-gray-600">{new Date(r.date).toLocaleDateString('en-IN')}</td>
                    <td className="py-3 font-semibold">{r.medicineName}</td>
                    <td className="py-3 text-gray-600">{r.dosage}</td>
                    <td className="py-3 capitalize text-gray-600">{r.frequency?.replace('_',' ')}</td>
                    <td className="py-3 text-gray-600">{r.duration || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'food' && (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {['Date','Food','Qty','Water','Appetite'].map(h=>(
                    <th key={h} className="text-left pb-3 text-xs text-gray-400 font-semibold uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(records.foodLogs || []).map(r => (
                  <tr key={r._id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 text-gray-600">{new Date(r.date).toLocaleDateString('en-IN')}</td>
                    <td className="py-3 font-semibold">{r.foodType}</td>
                    <td className="py-3 text-gray-600">{r.foodQuantity} kg</td>
                    <td className="py-3 text-gray-600">{r.waterQuantity} L</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium
                        ${r.appetite==='excellent'||r.appetite==='good'?'bg-green-100 text-green-700':r.appetite==='poor'?'bg-yellow-100 text-yellow-700':'bg-red-100 text-red-700'}`}>
                        {r.appetite}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {(records[activeTab==='production'?'production':activeTab==='disease'?'diseases':activeTab==='medicine'?'medicines':'foodLogs'] || []).length === 0 && (
            <div className="text-center py-10 text-gray-400">
              <p className="text-3xl mb-2">📋</p>
              <p className="text-sm">No records in this period.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
