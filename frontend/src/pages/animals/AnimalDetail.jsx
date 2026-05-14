import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PlusIcon, ChartBarIcon, CpuChipIcon, PencilIcon } from '@heroicons/react/24/outline';
import { animalAPI, recordAPI } from '../../services/api';
import { LoadingSpinner, StatusBadge, AnimalIcon, Modal } from '../../components/common/index.jsx';
import toast from 'react-hot-toast';

const TABS = ['Production', 'Disease', 'Medicine', 'Food & Water'];

export default function AnimalDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [animal, setAnimal]     = useState(null);
  const [records, setRecords]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [tab, setTab]           = useState(0);
  const [showEdit, setShowEdit] = useState(false);
  const [showAdd, setShowAdd]   = useState(false);
  const [editForm, setEditForm] = useState({});
  const [addData, setAddData]   = useState({});
  const [saving, setSaving]     = useState(false);

  const getDefaultAddData = (tabIndex) => {
    const today = new Date().toISOString().split('T')[0];
    switch (tabIndex) {
      case 0:
        return { productType: 'milk', unit: 'liters', quality: 'good', date: today };
      case 1:
        return { severity: 'mild', date: today };
      case 2:
        return { frequency: 'once', date: today };
      case 3:
        return { appetite: 'good', foodUnit: 'kg', waterUnit: 'liters', date: today };
      default:
        return { date: today };
    }
  };

  const load = async () => {
    try {
      const [animalRes, recordRes] = await Promise.all([
        animalAPI.getOne(id),
        recordAPI.getAll(id)
      ]);
      setAnimal(animalRes.data.animal);
      setRecords(recordRes.data);
      setEditForm(animalRes.data.animal);
    } catch { toast.error('Failed to load animal data.'); navigate('/animals'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await animalAPI.update(id, editForm);
      toast.success('Animal updated!');
      setShowEdit(false);
      load();
    } catch { toast.error('Update failed.'); }
    finally { setSaving(false); }
  };

  const handleAddRecord = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const addFns = [
        (d) => recordAPI.addProduction(id, d),
        (d) => recordAPI.addDisease(id, d),
        (d) => recordAPI.addMedicine(id, d),
        (d) => recordAPI.addFoodLog(id, d),
      ];
      await addFns[tab](addData);
      toast.success('Record added!');
      setShowAdd(false);
      setAddData({});
      load();
    } catch { toast.error('Failed to add record.'); }
    finally { setSaving(false); }
  };

  const ADD_FORMS = [
    // Production
    <div key="prod" className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label-text">Product Type</label>
          <select className="input-field" onChange={e => setAddData(p=>({...p,productType:e.target.value}))}>
            <option value="milk">Milk</option><option value="eggs">Eggs</option>
          </select>
        </div>
        <div>
          <label className="label-text">Quantity</label>
          <input type="number" min="0" className="input-field" placeholder="Amount"
            onChange={e => setAddData(p=>({...p,quantity:+e.target.value}))} />
        </div>
        <div>
          <label className="label-text">Unit</label>
          <select className="input-field" onChange={e => setAddData(p=>({...p,unit:e.target.value}))}>
            <option value="liters">Liters</option><option value="count">Count</option>
          </select>
        </div>
        <div>
          <label className="label-text">Quality</label>
          <select className="input-field" onChange={e => setAddData(p=>({...p,quality:e.target.value}))}>
            {['excellent','good','average','poor'].map(q=><option key={q}>{q}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className="label-text">Date</label>
          <input type="date" className="input-field" defaultValue={new Date().toISOString().split('T')[0]}
            onChange={e => setAddData(p=>({...p,date:e.target.value}))} />
        </div>
      </div>
    </div>,
    // Disease
    <div key="dis" className="space-y-3">
      <div>
        <label className="label-text">Disease Name</label>
        <input className="input-field" placeholder="Enter Disease" onChange={e => setAddData(p=>({...p,diseaseName:e.target.value}))} />
      </div>
      <div>
        <label className="label-text">Severity</label>
        <select className="input-field" onChange={e => setAddData(p=>({...p,severity:e.target.value}))}>
          {['mild','moderate','severe'].map(s=><option key={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label className="label-text">Date</label>
        <input type="date" className="input-field" defaultValue={new Date().toISOString().split('T')[0]}
          onChange={e => setAddData(p=>({...p,date:e.target.value}))} />
      </div>
      <div>
        <label className="label-text">Notes</label>
        <textarea className="input-field" rows={2} onChange={e => setAddData(p=>({...p,notes:e.target.value}))} />
      </div>
    </div>,
    // Medicine
    <div key="med" className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label-text">Medicine Name</label>
          <input className="input-field" placeholder="Enter Medicine" onChange={e => setAddData(p=>({...p,medicineName:e.target.value}))} />
        </div>
        <div>
          <label className="label-text">Dosage</label>
          <input className="input-field" placeholder="10mg/kg" onChange={e => setAddData(p=>({...p,dosage:e.target.value}))} />
        </div>
        <div>
          <label className="label-text">Frequency</label>
          <select className="input-field" onChange={e => setAddData(p=>({...p,frequency:e.target.value}))}>
            {['once','twice_daily','thrice_daily','weekly','monthly','as_needed'].map(f=><option key={f}>{f}</option>)}
          </select>
        </div>
        <div>
          <label className="label-text">Duration</label>
          <input className="input-field" placeholder="Enter Days" onChange={e => setAddData(p=>({...p,duration:e.target.value}))} />
        </div>
        <div className="col-span-2">
          <label className="label-text">Date</label>
          <input type="date" className="input-field" defaultValue={new Date().toISOString().split('T')[0]}
            onChange={e => setAddData(p=>({...p,date:e.target.value}))} />
        </div>
      </div>
    </div>,
    // Food
    <div key="food" className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label-text">Food Type</label>
          <input className="input-field" placeholder="Enter Food" onChange={e => setAddData(p=>({...p,foodType:e.target.value}))} />
        </div>
        <div>
          <label className="label-text">Food Qty (kg)</label>
          <input type="number" min="0" className="input-field" onChange={e => setAddData(p=>({...p,foodQuantity:+e.target.value}))} />
        </div>
        <div>
          <label className="label-text">Water Qty (L)</label>
          <input type="number" min="0" className="input-field" onChange={e => setAddData(p=>({...p,waterQuantity:+e.target.value}))} />
        </div>
        <div>
          <label className="label-text">Appetite</label>
          <select className="input-field" onChange={e => setAddData(p=>({...p,appetite:e.target.value}))}>
            {['excellent','good','poor','refused'].map(a=><option key={a}>{a}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className="label-text">Date</label>
          <input type="date" className="input-field" defaultValue={new Date().toISOString().split('T')[0]}
            onChange={e => setAddData(p=>({...p,date:e.target.value}))} />
        </div>
      </div>
    </div>
  ];

  if (loading) return <LoadingSpinner message="Loading animal details..." />;
  if (!animal) return null;

  const tabData = [records?.production, records?.diseases, records?.medicines, records?.foodLogs];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Animal Header Card */}
      <div className="card">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <div className="w-20 h-20 bg-farm-50 rounded-2xl flex items-center justify-center text-5xl flex-shrink-0">
            <AnimalIcon type={animal.type} size="lg" />
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="text-2xl font-display font-bold text-gray-800">{animal.name}</h1>
              <StatusBadge status={animal.status} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 text-sm">
              {[
                { label: 'Type',   value: animal.type },
                { label: 'Breed',  value: animal.breed || '—' },
                { label: 'Age',    value: animal.age ? `${animal.age} months` : '—' },
                { label: 'Weight', value: animal.weight ? `${animal.weight} kg` : '—' },
              ].map(item => (
                <div key={item.label} className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-400 capitalize">{item.label}</p>
                  <p className="font-semibold text-gray-800 capitalize mt-0.5">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2 flex-shrink-0">
            <button onClick={() => setShowEdit(true)} className="btn-secondary text-sm flex items-center gap-2">
              <PencilIcon className="w-4 h-4" /> Edit
            </button>
            <button onClick={() => navigate(`/animals/${id}/data`)} className="btn-secondary text-sm flex items-center gap-2">
              <ChartBarIcon className="w-4 h-4" /> Charts
            </button>
            <button onClick={() => navigate(`/ai/result/${id}`)} className="btn-primary text-sm flex items-center gap-2">
              <CpuChipIcon className="w-4 h-4" /> AI Predict
            </button>
          </div>
        </div>
      </div>

      {/* Records Tabs */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-1 bg-gray-100 rounded-xl p-1 flex-wrap">
            {TABS.map((t, i) => (
              <button
                key={t}
                onClick={() => setTab(i)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
                  ${tab === i ? 'bg-white text-farm-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                {t}
              </button>
            ))}
          </div>
          <button onClick={() => { setAddData(getDefaultAddData(tab)); setShowAdd(true); }}
            className="btn-primary text-sm flex items-center gap-1">
            <PlusIcon className="w-4 h-4" /> Add
          </button>
        </div>

        {/* Records List */}
        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {(!tabData[tab] || tabData[tab].length === 0) ? (
            <div className="text-center py-8 text-gray-400">
              <p className="text-3xl mb-2">📋</p>
              <p className="text-sm">No {TABS[tab].toLowerCase()} records yet.</p>
            </div>
          ) : tabData[tab].map(record => (
            <div key={record._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
              <div className="flex items-center gap-3">
                <span className="text-lg">
                  {tab===0?'🥛':tab===1?'🤒':tab===2?'💊':'🌾'}
                </span>
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {tab===0 ? `${record.quantity} ${record.unit} (${record.quality})`
                    : tab===1 ? record.diseaseName
                    : tab===2 ? `${record.medicineName} - ${record.dosage}`
                    : `${record.foodType} | Water: ${record.waterQuantity}L`}
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(record.date).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
                  </p>
                </div>
              </div>
              {tab===1 && (
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium
                  ${record.severity==='severe'?'bg-red-100 text-red-700':record.severity==='moderate'?'bg-yellow-100 text-yellow-700':'bg-green-100 text-green-700'}`}>
                  {record.severity}
                </span>
              )}
              {tab===0 && (
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium
                  ${record.quality==='poor'?'bg-red-100 text-red-700':record.quality==='average'?'bg-yellow-100 text-yellow-700':'bg-green-100 text-green-700'}`}>
                  {record.quality}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Edit Modal */}
      <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title={`Edit ${animal.name}`} size="md">
        <form onSubmit={handleUpdate} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {[['name','Name'],['breed','Breed'],['color','Color'],['tagNumber','Tag #']].map(([name,label]) => (
              <div key={name}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                <input className="input-field" value={editForm[name]||''} onChange={e=>setEditForm(p=>({...p,[name]:e.target.value}))} />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Age (months)</label>
              <input type="number" className="input-field" value={editForm.age||''} onChange={e=>setEditForm(p=>({...p,age:e.target.value}))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
              <input type="number" className="input-field" value={editForm.weight||''} onChange={e=>setEditForm(p=>({...p,weight:e.target.value}))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select className="input-field" value={editForm.status||'healthy'} onChange={e=>setEditForm(p=>({...p,status:e.target.value}))}>
                {['healthy','sick','under_treatment','deceased'].map(s=><option key={s} value={s}>{s.replace('_',' ')}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button type="button" onClick={() => setShowEdit(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving?'Saving...':'Update'}</button>
          </div>
        </form>
      </Modal>

      {/* Add Record Modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title={`Add ${TABS[tab]} Record`} size="md">
        <form onSubmit={handleAddRecord}>
          {ADD_FORMS[tab]}
          <div className="flex gap-3 mt-5">
            <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving?'Adding...':'Add Record'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
