import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  FileText,
  Lock,
  Search,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { api } from '../api/client';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';

export function LandingPage() {
  const { user } = useAuth();
  const [specialization, setSpecialization] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [searching, setSearching] = useState(false);

  async function fetchDoctors(query = '') {
    setSearching(true);
    try {
      const res = await api.searchDoctors(query);
      setDoctors(res.doctors || []);
    } catch {
      setDoctors([]);
    } finally {
      setSearching(false);
    }
  }

  useEffect(() => {
    fetchDoctors('');
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    fetchDoctors(specialization);
  }

  return (
    <div className="pb-20">
      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF6E8] border-2 border-[#1A1A1A] shadow-[2px_2px_0_#1A1A1A] text-xs font-extrabold tracking-wide">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0D9488]" />
              CLINIC MANAGEMENT • CONSENT-FIRST CARE
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.08] tracking-tight text-[#1A1A1A]">
              Turn clinic visits into{' '}
              <span className="inline-block bg-[#FFC531] px-2.5 py-0.5 rounded-xl border-2 border-[#1A1A1A] -rotate-1">
                clear, trusted
              </span>{' '}
              care workflows.
            </h1>

            <p className="text-lg text-[#4A4A4A] max-w-xl leading-relaxed font-medium">
              Patients manage their health profile, upload medical reports, and request doctor
              appointments. Doctors review requests, unlock patient records only after acceptance,
              and complete consultations with clinical notes.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link to={user ? '/dashboard' : '/auth?mode=register'}>
                <Button size="lg" variant="primary">
                  {user ? 'Open Dashboard' : 'Create Free Account'}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <a href="#doctors">
                <Button size="lg" variant="secondary">
                  Browse Specialists
                </Button>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 text-sm font-bold text-[#4A4A4A]">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0D9488]" />
                Appointment-gated privacy
              </span>
              <span className="inline-flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#0D9488]" />
                PDF/JPG/PNG reports up to 5 MB
              </span>
            </div>
          </div>

          {/* Interactive Satik-inspired Preview Card */}
          <div className="lg:col-span-5">
            <Card elevated className="p-6 bg-[#FFF6E8]">
              <div className="flex items-center justify-between pb-4 mb-4 border-b-2 border-[#1A1A1A]/15">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-[#0D9488] border-2 border-[#1A1A1A] flex items-center justify-center text-white">
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-[#4A4A4A] uppercase">
                      Live Care State
                    </p>
                    <p className="font-display font-bold text-[#1A1A1A]">Dr. Ananya Rao • Cardiology</p>
                  </div>
                </div>
                <Badge tone="ACCEPTED">ACCEPTED</Badge>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 bg-white border-2 border-[#1A1A1A] rounded-2xl">
                  <div className="flex items-center justify-between text-xs font-extrabold text-[#4A4A4A] mb-1">
                    <span>PATIENT HEALTH PROFILE</span>
                    <span className="inline-flex items-center gap-1 text-[#0D9488]">
                      <Lock className="w-3 h-3" /> Unlocked on Accept
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#1A1A1A]">
                    Blood Group: <span className="text-[#0D9488]">O+</span> • Allergies: Penicillin
                  </p>
                </div>

                <div className="p-3.5 bg-white border-2 border-[#1A1A1A] rounded-2xl">
                  <p className="text-xs font-extrabold text-[#4A4A4A] mb-1">DOCTOR CONSULTATION NOTE</p>
                  <p className="text-sm font-semibold text-[#1A1A1A]">
                    “ECG normal; advised follow-up lipid panel in 2 weeks.”
                  </p>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2">
                    <Badge tone="REQUESTED">REQUESTED</Badge>
                    <span className="text-xs font-extrabold">→</span>
                    <Badge tone="COMPLETED">COMPLETED</Badge>
                  </div>
                  <span className="text-xs font-extrabold text-[#4A4A4A]">Resend Alerts On</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-8">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0D9488]">
            Simple 3-Step Workflow
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1A1A1A] mt-1">
            Built for both patients and doctors
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="p-6 bg-white">
            <div className="w-11 h-11 rounded-2xl bg-[#FFC531] border-2 border-[#1A1A1A] flex items-center justify-center font-display font-extrabold text-lg mb-4">
              01
            </div>
            <h3 className="font-display text-xl font-bold mb-2">Profile & Reports</h3>
            <p className="text-sm text-[#4A4A4A] leading-relaxed font-medium">
              Patients maintain their DOB, blood group, and allergies, and securely upload PDF or
              image lab reports (up to 5 MB) with clear titles.
            </p>
          </Card>

          <Card className="p-6 bg-white">
            <div className="w-11 h-11 rounded-2xl bg-[#6BCB77] border-2 border-[#1A1A1A] flex items-center justify-center font-display font-extrabold text-lg mb-4">
              02
            </div>
            <h3 className="font-display text-xl font-bold mb-2">Request & Consent</h3>
            <p className="text-sm text-[#4A4A4A] leading-relaxed font-medium">
              Search specialists and request an appointment. Doctors receive an instant Resend email
              and only unlock patient records once accepted.
            </p>
          </Card>

          <Card className="p-6 bg-white">
            <div className="w-11 h-11 rounded-2xl bg-[#4D96FF] text-white border-2 border-[#1A1A1A] flex items-center justify-center font-display font-extrabold text-lg mb-4">
              03
            </div>
            <h3 className="font-display text-xl font-bold mb-2">Notes & Completion</h3>
            <p className="text-sm text-[#4A4A4A] leading-relaxed font-medium">
              Doctors record read-only clinical notes for the patient. Appointments can only be
              marked COMPLETED once consultation notes are added.
            </p>
          </Card>
        </div>
      </section>

      {/* Live Doctor Directory */}
      <section id="doctors" className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
        <Card className="p-6 sm:p-8 bg-[#FFF6E8]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0D9488]">
                Doctor Directory
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1A1A1A] mt-1">
                Search specialists by field
              </h2>
            </div>

            <form onSubmit={handleSearch} className="flex w-full md:w-auto gap-2">
              <div className="relative flex-1 md:w-72">
                <Search className="w-4 h-4 text-[#4A4A4A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="e.g. Cardiology, Dermatology..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border-2 border-[#1A1A1A] rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </div>
              <Button type="submit" variant="primary" disabled={searching}>
                {searching ? 'Searching...' : 'Search'}
              </Button>
            </form>
          </div>

          {doctors.length === 0 ? (
            <div className="p-8 text-center bg-white border-2 border-dashed border-[#1A1A1A]/30 rounded-2xl">
              <CalendarCheck className="w-8 h-8 text-[#0D9488] mx-auto mb-2" />
              <p className="font-bold text-[#1A1A1A]">
                {searching
                  ? 'Looking up specialists...'
                  : 'No doctors match that specialization yet.'}
              </p>
              <p className="text-sm text-[#4A4A4A] mt-1">
                Register a Doctor account from Get Started to populate the directory.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {doctors.map((doc) => (
                <div
                  key={doc.id}
                  className="p-4 bg-white border-2 border-[#1A1A1A] rounded-2xl shadow-[3px_3px_0_#1A1A1A] flex flex-col justify-between gap-3"
                >
                  <div>
                    <Badge tone="DOCTOR">{doc.specialization}</Badge>
                    <h3 className="font-display text-lg font-bold text-[#1A1A1A] mt-2.5">
                      {doc.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#4A4A4A]">{doc.email}</p>
                  </div>
                  <Link to={user ? '/dashboard' : '/auth?mode=register'}>
                    <Button variant="secondary" size="sm" className="w-full">
                      Book Appointment
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>
    </div>
  );
}
