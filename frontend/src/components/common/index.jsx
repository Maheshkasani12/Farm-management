import React from 'react';

// ─── Loading Spinner ──────────────────────────────────────────────────────────
export function LoadingSpinner({ fullScreen = false, size = 'md', message = '' }) {
  const sizes = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };
  const spinner = (
    <div className="flex flex-col items-center gap-3">
      <div className={`${sizes[size]} border-4 border-farm-200 border-t-farm-600 rounded-full animate-spin`} />
      {message && <p className="text-sm text-gray-500">{message}</p>}
    </div>
  );
  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-50">
        {spinner}
      </div>
    );
  }
  return <div className="flex justify-center py-8">{spinner}</div>;
}

export default LoadingSpinner;

// ─── Empty State ──────────────────────────────────────────────────────────────
export function EmptyState({ icon = '📭', title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-700 mb-2">{title}</h3>
      <p className="text-sm text-gray-500 max-w-xs mb-6">{message}</p>
      {action}
    </div>
  );
}

// ─── Status Badge ─────────────────────────────────────────────────────────────
export function StatusBadge({ status }) {
  const map = {
    healthy:        { cls: 'badge-healthy',   label: 'Healthy' },
    sick:           { cls: 'badge-sick',      label: 'Sick' },
    under_treatment:{ cls: 'badge-treatment', label: 'In Treatment' },
    deceased:       { cls: 'bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-semibold', label: 'Deceased' },
    high_risk:      { cls: 'badge-sick',      label: 'High Risk' },
    medium_risk:    { cls: 'badge-treatment', label: 'Medium Risk' },
    low_risk:       { cls: 'badge-healthy',   label: 'Low Risk' },
  };
  const { cls, label } = map[status] || { cls: 'badge-healthy', label: status };
  return <span className={cls}>{label}</span>;
}

// ─── Indicator Badge ──────────────────────────────────────────────────────────
export function IndicatorBadge({ status }) {
  const map = {
    normal:   'badge-normal',
    warning:  'badge-warning',
    critical: 'badge-critical',
  };
  return <span className={map[status] || 'badge-normal'}>{status}</span>;
}

// ─── Animal Icon ──────────────────────────────────────────────────────────────
export function AnimalIcon({ type, size = 'md' }) {
  const icons = { cow: '🐄', buffalo: '🐃', goat: '🐐', chicken: '🐔' };
  const sizes = { sm: 'text-2xl', md: 'text-4xl', lg: 'text-6xl' };
  return <span className={sizes[size]}>{icons[type] || '🐾'}</span>;
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
export function StatCard({ icon, label, value, trend, color = 'green' }) {
  const colors = {
    green:  'bg-green-50 text-green-700',
    blue:   'bg-blue-50 text-blue-700',
    yellow: 'bg-yellow-50 text-yellow-700',
    red:    'bg-red-50 text-red-700',
    purple: 'bg-purple-50 text-purple-700',
  };
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
        {trend && <p className={`text-xs mt-0.5 ${trend > 0 ? 'text-green-600' : 'text-red-500'}`}>
          {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% vs last month
        </p>}
      </div>
    </div>
  );
}

// ─── Page Header ─────────────────────────────────────────────────────────────
export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-8">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="text-gray-500 mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  if (!isOpen) return null;
  const sizes = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative bg-white rounded-2xl shadow-2xl w-full ${sizes[size]} max-h-[90vh] overflow-y-auto z-10`}>
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-lg font-display font-bold text-gray-800">{title}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-gray-600">
            ✕
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// ─── Confidence Meter ─────────────────────────────────────────────────────────
export function ConfidenceMeter({ value }) {
  const pct = parseInt(value);
  const color = pct >= 75 ? 'bg-red-500' : pct >= 50 ? 'bg-yellow-500' : 'bg-green-500';
  return (
    <div className="w-full">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">Confidence</span>
        <span className="font-bold">{value}</span>
      </div>
      <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
