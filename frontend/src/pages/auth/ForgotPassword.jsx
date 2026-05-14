import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EyeIcon, EyeSlashIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';

const STEPS = { EMAIL: 'email', OTP: 'otp', RESET: 'reset', DONE: 'done' };

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep]           = useState(STEPS.EMAIL);
  const [email, setEmail]         = useState('');
  const [otp, setOtp]             = useState('');
  const [devOtp, setDevOtp]       = useState(''); // keep for backward compat, but won't be shown in production
  const showDevOtp = false;
  const [passwords, setPasswords] = useState({ new: '', confirm: '' });
  const [showPass, setShowPass]   = useState(false);
  const [loading, setLoading]     = useState(false);

  const sendOtp = async (e) => {
    e.preventDefault();
    if (!email) return toast.error('Please enter your email.');
    setLoading(true);
    try {
      const { data } = await authAPI.forgotPassword({ email });
      toast.success('OTP sent! Check your email.');
      if (data.otp) { setDevOtp(data.otp); } // dev mode only
      setStep(STEPS.OTP);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP.');
    } finally { setLoading(false); }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) return toast.error('Enter 6-digit OTP.');
    setLoading(true);
    try {
      await authAPI.verifyOtp({ email, otp });
      toast.success('OTP verified!');
      setStep(STEPS.RESET);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP.');
    } finally { setLoading(false); }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    if (passwords.new.length < 6) return toast.error('Min 6 characters.');
    if (passwords.new !== passwords.confirm) return toast.error('Passwords do not match.');
    setLoading(true);
    try {
      await authAPI.resetPassword({ email, otp, newPassword: passwords.new, confirmPassword: passwords.confirm });
      toast.success('Password reset successfully!');
      setStep(STEPS.DONE);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-farm-gradient flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute inset-0 bg-hero-pattern opacity-10" />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur rounded-2xl mb-4">
            <span className="text-3xl">🔑</span>
          </div>
          <h1 className="text-3xl font-display font-bold text-white">Reset Password</h1>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8">
          {/* Progress indicator */}
          <div className="flex items-center justify-between mb-8">
            {['Email', 'OTP', 'Reset', 'Done'].map((label, i) => {
              const stepValues = [STEPS.EMAIL, STEPS.OTP, STEPS.RESET, STEPS.DONE];
              const currentIdx = stepValues.indexOf(step);
              const isActive   = i === currentIdx;
              const isDone     = i < currentIdx;
              return (
                <React.Fragment key={label}>
                  <div className="flex flex-col items-center gap-1">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
                      ${isDone ? 'bg-farm-600 text-white' : isActive ? 'bg-farm-100 text-farm-700 ring-2 ring-farm-500' : 'bg-gray-100 text-gray-400'}`}>
                      {isDone ? '✓' : i + 1}
                    </div>
                    <span className={`text-xs ${isActive ? 'text-farm-700 font-semibold' : 'text-gray-400'}`}>{label}</span>
                  </div>
                  {i < 3 && <div className={`flex-1 h-0.5 mx-1 mb-4 ${isDone ? 'bg-farm-500' : 'bg-gray-200'}`} />}
                </React.Fragment>
              );
            })}
          </div>

          {/* Step: Email */}
          {step === STEPS.EMAIL && (
            <form onSubmit={sendOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Registered Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Sending OTP...' : 'Send OTP'}
              </button>
            </form>
          )}

          {/* Step: OTP */}
          {step === STEPS.OTP && (
            <form onSubmit={verifyOtp} className="space-y-4">
              <p className="text-sm text-gray-600">We sent an OTP to <strong>{email}</strong></p>
              {showDevOtp && devOtp && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-xl text-sm text-yellow-800">
                  <strong>Dev Mode OTP:</strong> {devOtp}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Enter 6-digit OTP</label>
                <input
                  type="text"
                  value={otp}
                  onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter OTP"
                  className="input-field text-center text-2xl tracking-widest font-bold"
                  maxLength={6}
                />
              </div>
              <button type="submit" disabled={loading || otp.length < 6} className="btn-primary w-full">
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>
              <button type="button" onClick={() => setStep(STEPS.EMAIL)} className="w-full text-sm text-gray-500 hover:text-gray-700">
                ← Change email
              </button>
            </form>
          )}

          {/* Step: Reset */}
          {step === STEPS.RESET && (
            <form onSubmit={resetPassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={passwords.new}
                    onChange={e => setPasswords(p => ({ ...p, new: e.target.value }))}
                    placeholder="Enter new password"
                    className="input-field pr-12"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showPass ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm New Password</label>
                <input
                  type="password"
                  value={passwords.confirm}
                  onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))}
                  placeholder="Confirm new password"
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>
          )}

          {/* Step: Done */}
          {step === STEPS.DONE && (
            <div className="text-center py-4">
              <div className="text-6xl mb-4">✅</div>
              <h3 className="text-xl font-display font-bold text-gray-800 mb-2">Password Reset!</h3>
              <p className="text-gray-500 text-sm mb-6">Your password has been changed successfully.</p>
              <button onClick={() => navigate('/login')} className="btn-primary w-full">
                Go to Login
              </button>
            </div>
          )}

          <div className="mt-5 text-center">
            <Link to="/login" className="text-sm text-farm-600 hover:text-farm-700 flex items-center justify-center gap-1">
              <ArrowLeftIcon className="w-4 h-4" /> Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
