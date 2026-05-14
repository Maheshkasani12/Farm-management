import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const INITIAL = {
  firstName: '', lastName: '', email: '', contact: '',
  address: '', password: '', confirmPassword: ''
};

/* ─── Reusable field (must be defined OUTSIDE the page to keep stable ref) ─── */
const Field = ({ label, name, type = 'text', placeholder, half, form, errors, handleChange }) => (
  <div className={half ? '' : 'col-span-2'}>
    <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
    <input
      type={type}
      name={name}
      value={form[name]}
      onChange={handleChange}
      onKeyDown={(e) => {
        // Prevent weird cursor/selection behavior caused by form re-rendering
        // after every key press (especially on mobile/IME).
        if (e.key === 'Enter') e.preventDefault();
      }}
      placeholder={placeholder}
      autoComplete="off"
      className={`input-field ${errors[name] ? 'border-red-400 ring-1 ring-red-300' : ''}`}
    />
    {errors[name] && <p className="text-xs text-red-500 mt-1">{errors[name]}</p>}
  </div>
);

export default function SignupPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]           = useState(INITIAL);
  const [showPass, setShowPass]   = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading]     = useState(false);
  const [errors, setErrors]       = useState({});

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.firstName.trim()) errs.firstName = 'Required';
    if (!form.lastName.trim())  errs.lastName  = 'Required';
    if (!form.email.match(/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/)) errs.email = 'Invalid email';
    if (!form.contact.match(/^[0-9]{10}$/)) errs.contact = '10-digit number required';
    if (!form.address.trim()) errs.address = 'Required';
    if (form.password.length < 6) errs.password = 'Min 6 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Welcome to FarmAI 🌿');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-farm-gradient flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute inset-0 bg-hero-pattern opacity-10" />

      <div className="w-full max-w-2xl relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur rounded-2xl mb-4">
            <span className="text-3xl">🌿</span>
          </div>
          <h1 className="text-3xl font-display font-bold text-white">Create Your Farm Account</h1>
          <p className="text-green-200 mt-1">Join FarmAI and manage your livestock smartly</p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4">
              <Field label="First Name"    name="firstName"    placeholder="First Name"       half form={form} errors={errors} handleChange={handleChange} />
              <Field label="Last Name"     name="lastName"     placeholder="Last Name"        half form={form} errors={errors} handleChange={handleChange} />
              <Field label="Email Address" name="email"        placeholder="Enter Email" type="email" form={form} errors={errors} handleChange={handleChange} />
              <Field label="Contact Number" name="contact" placeholder="Enter Contact"   half form={form} errors={errors} handleChange={handleChange} />
              <Field label="Address"       name="address"      placeholder="Enter Address" form={form} errors={errors} handleChange={handleChange} />

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter password"
                    className={`input-field pr-12 ${errors.password ? 'border-red-400' : ''}`}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showPass ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm password"
                    className={`input-field pr-12 ${errors.confirmPassword ? 'border-red-400' : ''}`}
                  />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showConfirm ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-xs text-red-500 mt-1">{errors.confirmPassword}</p>}
              </div>

            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-6">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account...
                </span>
              ) : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-farm-600 font-semibold hover:text-farm-700">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}