import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Stethoscope, User } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Input';

export function AuthPage({ notify }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';

  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState('PATIENT');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [allergies, setAllergies] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const { user, setSession } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    setMode(searchParams.get('mode') === 'register' ? 'register' : 'login');
    setErrors({});
  }, [searchParams]);

  function switchMode(nextMode) {
    setMode(nextMode);
    setErrors({});
    setSearchParams({ mode: nextMode });
  }

  function validateForm() {
    const nextErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (mode === 'register') {
      if (name.trim().length < 2) {
        nextErrors.name = 'Full name must be at least 2 characters.';
      }
      if (role === 'DOCTOR' && specialization.trim().length < 2) {
        nextErrors.specialization = 'Specialization is required for doctors.';
      }
      if (role === 'PATIENT' && dateOfBirth) {
        const parsed = new Date(dateOfBirth);
        if (Number.isNaN(parsed.getTime()) || parsed > new Date()) {
          nextErrors.dateOfBirth = 'Date of birth must be in the past.';
        }
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const res = await api.login({ email: email.trim(), password });
        setSession(res.token, res.user);
        notify(`Welcome back, ${res.user.name}!`);
      } else {
        const payload = {
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          ...(role === 'DOCTOR'
            ? { specialization: specialization.trim() }
            : {
                dateOfBirth: dateOfBirth || undefined,
                bloodGroup: bloodGroup || undefined,
                allergies: allergies.trim() || undefined,
              }),
        };
        const res = await api.register(payload);
        setSession(res.token, res.user);
        notify('Account created! Onboarding email sent.');
      }
      navigate('/dashboard');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <Card elevated className="p-6 sm:p-8 bg-white">
        <div className="flex gap-2 p-1.5 bg-[#FFF6E8] border-[1.5px] border-[#1A1A1A] rounded-2xl mb-6">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`flex-1 py-2 text-sm font-extrabold rounded-xl cursor-pointer transition-colors ${
              mode === 'login' ? 'bg-[#1A1A1A] text-white' : 'text-[#1A1A1A] hover:bg-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`flex-1 py-2 text-sm font-extrabold rounded-xl cursor-pointer transition-colors ${
              mode === 'register' ? 'bg-[#1A1A1A] text-white' : 'text-[#1A1A1A] hover:bg-white'
            }`}
          >
            Register
          </button>
        </div>

        <h1 className="font-display text-2xl font-extrabold text-[#1A1A1A]">
          {mode === 'login' ? 'Sign in to CarePin' : 'Create your CarePin account'}
        </h1>
        <p className="text-sm text-[#4A4A4A] mt-1 mb-6">
          {mode === 'login'
            ? 'Access your appointments, health profile, and consultation notes.'
            : 'Join as a Patient or Doctor. We send an onboarding email via Resend.'}
        </p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <span className="block text-sm font-bold text-[#1A1A1A] mb-1.5">I am a</span>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setRole('PATIENT');
                      setErrors({});
                    }}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-[1.5px] border-[#1A1A1A] font-bold text-sm cursor-pointer transition-all ${
                      role === 'PATIENT'
                        ? 'bg-[#FFC531] shadow-[3px_3px_0_#1A1A1A]'
                        : 'bg-[#FFFBF2] hover:bg-[#FFF6E8]'
                    }`}
                  >
                    <User className="w-4 h-4" /> Patient
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRole('DOCTOR');
                      setErrors({});
                    }}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-[1.5px] border-[#1A1A1A] font-bold text-sm cursor-pointer transition-all ${
                      role === 'DOCTOR'
                        ? 'bg-[#CCFBF1] shadow-[3px_3px_0_#1A1A1A]'
                        : 'bg-[#FFFBF2] hover:bg-[#FFF6E8]'
                    }`}
                  >
                    <Stethoscope className="w-4 h-4" /> Doctor
                  </button>
                </div>
              </div>

              <Input
                label="Full Name"
                type="text"
                placeholder={role === 'DOCTOR' ? 'Dr. Ananya Rao' : 'Rohan Verma'}
                value={name}
                error={errors.name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors((prev) => ({ ...prev, name: undefined }));
                }}
              />
            </>
          )}

          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            value={email}
            error={errors.email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((prev) => ({ ...prev, email: undefined }));
            }}
          />

          <Input
            label="Password"
            type="password"
            placeholder="Minimum 6 characters"
            value={password}
            error={errors.password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrors((prev) => ({ ...prev, password: undefined }));
            }}
          />

          {mode === 'register' && role === 'DOCTOR' && (
            <Input
              label="Specialization"
              type="text"
              placeholder="e.g. Cardiology, Dermatology, Pediatrics"
              value={specialization}
              error={errors.specialization}
              onChange={(e) => {
                setSpecialization(e.target.value);
                setErrors((prev) => ({ ...prev, specialization: undefined }));
              }}
            />
          )}

          {mode === 'register' && role === 'PATIENT' && (
            <div className="p-4 bg-[#FFF6E8] border-[1.5px] border-[#1A1A1A] rounded-2xl space-y-3">
              <p className="text-xs font-extrabold text-[#4A4A4A] uppercase">
                Optional Health Profile
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Date of Birth"
                  type="date"
                  max={new Date().toISOString().slice(0, 10)}
                  value={dateOfBirth}
                  error={errors.dateOfBirth}
                  onChange={(e) => {
                    setDateOfBirth(e.target.value);
                    setErrors((prev) => ({ ...prev, dateOfBirth: undefined }));
                  }}
                />
                <Select
                  label="Blood Group"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                >
                  <option value="">Select</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </Select>
              </div>
              <Input
                label="Known Allergies"
                type="text"
                placeholder="e.g. Penicillin, Peanuts"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
              />
            </div>
          )}

          <Button type="submit" className="w-full" size="lg" disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In'
              : `Create ${role === 'DOCTOR' ? 'Doctor' : 'Patient'} Account`}
          </Button>
        </form>
      </Card>
    </div>
  );
}
