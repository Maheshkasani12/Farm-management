import React, { useState } from 'react';

const TIPS = {
  cow: {
    emoji: '🐄', label: 'Cow',
    general: ['Vaccinate for FMD, BQ, HS annually', 'Deworm every 3 months', 'Provide clean water 50-80 L/day', 'Regular hoof trimming every 4-6 months', 'Annual body condition scoring'],
    feeding: ['Balanced ration: 40-60% roughage + concentrate', 'Provide mineral mixture 50g/day', 'Avoid sudden diet changes', 'Silage or green fodder preferred', 'Feed 3 times/day for better digestion'],
    hygiene: ['Clean the shed daily', 'Disinfect weekly with lime water', 'Keep bedding dry', 'Separate sick animals immediately', 'Clip udder hair for milking hygiene'],
    signs: ['Loss of appetite for 24+ hours', 'Swollen udder or abnormal milk', 'Limping or foot problems', 'Discharge from eyes/nose', 'Unexplained weight loss'],
  },
  buffalo: {
    emoji: '🐃', label: 'Buffalo',
    general: ['Vaccinate for FMD and HS annually', 'Deworm every 3 months', 'Provide wallowing facility in summer', 'Regular tick/parasite inspection', 'Ear tag for identification'],
    feeding: ['Similar nutritional needs as cow', 'Can digest low-quality roughage', 'Ensure mineral & vitamin supplements', 'Green fodder improves milk fat', 'Provide 60-80 L water/day'],
    hygiene: ['Clean pen daily', 'Spray for ectoparasites monthly', 'Dry off properly between lactations', 'Monitor teat condition after milking', 'Keep water trough clean'],
    signs: ['Decreased milk production', 'Labored breathing in heat', 'Tick infestation signs', 'Dull coat or hair loss', 'Swollen joints or limping'],
  },
  goat: {
    emoji: '🐐', label: 'Goat',
    general: ['Vaccinate for PPR and enterotoxemia', 'Deworm every 2 months', 'Check for external parasites weekly', 'Separate bucks during non-breeding season', 'Hoof trimming every 3 months'],
    feeding: ['Goats are browsers, prefer variety', '3-4% of body weight in dry matter', 'Provide fresh browse, hay, and grains', 'Mineral blocks always available', 'Avoid moldy or wet feed'],
    hygiene: ['Provide adequate space (1.5m² per goat)', 'Ventilate the shed well', 'Clean and disinfect weekly', 'Isolate new animals for 2 weeks', 'Check udder health daily in milking does'],
    signs: ['Bloated abdomen', 'Soft or liquid droppings', 'Sneezing and nasal discharge', 'Abortion or reproductive failure', 'Crying or unusual vocalizations'],
  },
  chicken: {
    emoji: '🐔', label: 'Chicken',
    general: ['Vaccinate for Newcastle, Marek\'s, IBD', 'Deworm quarterly', 'Replace litter every 2-3 months', 'Cull sick/weak birds promptly', 'Maintain biosecurity strictly'],
    feeding: ['Layer: 100-120g feed/day, 16% protein', 'Broiler: 150-180g/day, 22% protein', 'Provide calcium for shell quality', 'Fresh water available 24/7', '16+ hours light for layers'],
    hygiene: ['Clean drinkers and feeders daily', 'All-in all-out system recommended', 'Footbath at entry point', 'Spray for mites/lice monthly', 'Proper ventilation, avoid ammonia buildup'],
    signs: ['Sudden drop in egg production', 'Respiratory sounds or gasping', 'Watery or bloody droppings', 'Twisted neck or nervous signs', 'Pale comb and wattles'],
  }
};

const SECTIONS = [
  { key: 'general', label: '📋 General Care',    color: 'green'  },
  { key: 'feeding', label: '🌾 Feeding Tips',     color: 'yellow' },
  { key: 'hygiene', label: '🧹 Hygiene & Sanitation', color: 'blue' },
  { key: 'signs',   label: '🚨 Warning Signs',   color: 'red'    },
];

export default function PreventionPage() {
  const [selected, setSelected] = useState('cow');
  const data = TIPS[selected];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-800">Prevention & General Care</h1>
        <p className="text-gray-500 mt-1">Best practices to keep your animals healthy</p>
      </div>

      {/* Animal Type Selector */}
      <div className="flex gap-3 flex-wrap">
        {Object.values(TIPS).map(({ emoji, label }, i) => {
          const key = Object.keys(TIPS)[i];
          return (
            <button
              key={key}
              onClick={() => setSelected(key)}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-semibold transition-all
                ${selected === key
                  ? 'bg-farm-600 text-white shadow-md'
                  : 'bg-white border-2 border-gray-100 text-gray-700 hover:border-farm-300'
                }`}
            >
              <span className="text-xl">{emoji}</span>
              {label}
            </button>
          );
        })}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {SECTIONS.map(({ key, label, color }) => {
          const colorMap = {
            green:  'bg-green-50 border-green-200 text-green-800',
            yellow: 'bg-yellow-50 border-yellow-200 text-yellow-800',
            blue:   'bg-blue-50 border-blue-200 text-blue-800',
            red:    'bg-red-50 border-red-200 text-red-800',
          };
          const iconColor = {
            green: 'bg-green-200 text-green-800',
            yellow: 'bg-yellow-200 text-yellow-800',
            blue: 'bg-blue-200 text-blue-800',
            red: 'bg-red-200 text-red-800',
          };
          return (
            <div key={key} className={`card border-2 ${colorMap[color]}`}>
              <h3 className="font-display font-bold text-lg mb-4">{label}</h3>
              <ol className="space-y-3">
                {data[key].map((tip, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 ${iconColor[color]}`}>
                      {i + 1}
                    </span>
                    <p className="text-sm leading-relaxed">{tip}</p>
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </div>

      {/* Emergency Card */}
      <div className="card bg-red-50 border-2 border-red-200">
        <div className="flex items-start gap-4">
          <div className="text-3xl">🚑</div>
          <div>
            <h3 className="font-display font-bold text-red-800 text-lg">Emergency Contacts</h3>
            <p className="text-red-700 text-sm mt-1 mb-3">When in doubt, always consult a registered veterinarian immediately.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { name: 'National Veterinary Helpline', contact: '1800-180-1551' },
                { name: 'Local Animal Hospital', contact: 'Search on Google' },
                { name: 'Animal Welfare Board', contact: 'District Office' },
                { name: 'Emergency Vet Care', contact: 'Nearest clinic' },
              ].map(c => (
                <div key={c.name} className="bg-white/60 rounded-xl p-3">
                  <p className="text-xs text-red-500 font-semibold">{c.name}</p>
                  <p className="text-sm font-bold text-red-800">{c.contact}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
