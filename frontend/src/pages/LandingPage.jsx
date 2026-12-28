import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Lock, Search, Stethoscope } from 'lucide-react';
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
    <div className="pb-24">
      {/* Hero */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 pb-20">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#CCFBF1] border-[1.5px] border-[#1A1A1A] text-xs font-extrabold text-[#0F766E]">
              <span className="w-2 h-2 rounded-full bg-[#0D9488]" />
              CONSENT-FIRST CLINIC CARE
            </span>

            <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-[1.1] tracking-tight text-[#1A1A1A]">
              Clinic appointments &amp; medical records, kept{' '}
              <span className="underline decoration-[#FFC531] decoration-4 underline-offset-4">
                simple and private
              </span>
              .
            </h1>

            <p className="text-base sm:text-lg text-[#4A4A4A] max-w-lg leading-relaxed">
              Book specialists, upload lab reports, and keep your health profile locked until a
              doctor accepts your visit.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to={user ? '/dashboard' : '/auth?mode=register'}>
                <Button size="lg" variant="primary">
                  {user ? 'Open Dashboard' : 'Get Started'}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <a href="#doctors">
                <Button size="lg" variant="secondary">
                  Find a Doctor
                </Button>
              </a>
            </div>
          </div>

          {/* Clean Preview Card */}
          <div className="lg:col-span-5">
            <Card elevated className="p-6 bg-[#FFF6E8]">
              <div className="flex items-center justify-between pb-4 border-b border-[#1A1A1A]/15">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#0D9488] border-[1.5px] border-[#1A1A1A] flex items-center justify-center text-white">
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-display font-bold text-[#1A1A1A]">Dr. Ananya Rao</p>
                    <p className="text-xs font-semibold text-[#4A4A4A]">Cardiology</p>
                  </div>
                </div>
                <Badge tone="ACCEPTED">ACCEPTED</Badge>
              </div>

              <div className="py-4 space-y-3 text-sm">
                <div className="flex items-center justify-between text-[#4A4A4A]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Lock className="w-3.5 h-3.5 text-[#0D9488]" /> Health profile access
                  </span>
                  <span className="font-bold text-[#1A1A1A]">Unlocked</span>
                </div>
                <div className="flex items-center justify-between text-[#4A4A4A]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0D9488]" /> Doctor notes
                  </span>
                  <span className="font-bold text-[#1A1A1A]">Added before complete</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#1A1A1A]/15 flex items-center justify-between text-xs font-bold text-[#4A4A4A]">
                <span>REQUESTED → ACCEPTED → COMPLETED</span>
                <span className="text-[#0D9488]">Resend alerts</span>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1A1A1A] mb-8">
          How CarePin works
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              color: 'bg-[#FFC531]',
              title: 'Health Profile & Reports',
              desc: 'Save your DOB, blood group, and allergies. Upload PDF or image reports up to 5 MB.',
            },
            {
              step: '02',
              color: 'bg-[#6BCB77]',
              title: 'Request & Approval',
              desc: 'Book a specialist by field. Your profile stays private until the doctor accepts.',
            },
            {
              step: '03',
              color: 'bg-[#4D96FF] text-white',
              title: 'Notes & Completion',
              desc: 'Doctors record read-only clinical notes before marking any visit completed.',
            },
          ].map((item) => (
            <Card key={item.step} className="p-6">
              <div
                className={`w-9 h-9 rounded-xl ${item.color} border-[1.5px] border-[#1A1A1A] flex items-center justify-center font-display font-extrabold text-sm mb-4`}
              >
                {item.step}
              </div>
              <h3 className="font-display text-lg font-bold mb-1.5">{item.title}</h3>
              <p className="text-sm text-[#4A4A4A] leading-relaxed">{item.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Doctor Directory */}
      <section id="doctors" className="max-w-5xl mx-auto px-4 sm:px-6 pt-8">
        <Card className="p-6 sm:p-8 bg-[#FFF6E8]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#1A1A1A]">
                Find a specialist
              </h2>
              <p className="text-sm text-[#4A4A4A]">Search available doctors by specialization.</p>
            </div>

            <form onSubmit={handleSearch} className="flex w-full sm:w-auto gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-[#4A4A4A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="Cardiology, Pediatrics..."
                  className="w-full pl-10 pr-3 py-2 bg-white border-[1.5px] border-[#1A1A1A] rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </div>
              <Button type="submit" variant="primary" size="sm" disabled={searching}>
                {searching ? 'Searching...' : 'Search'}
              </Button>
            </form>
          </div>

          {doctors.length === 0 ? (
            <p className="text-sm font-semibold text-[#4A4A4A] py-6 text-center bg-white rounded-2xl border border-[#1A1A1A]/15">
              {searching ? 'Searching specialists...' : 'No doctors found for that specialization.'}
            </p>
          ) : (
            <div className="bg-white border-[1.5px] border-[#1A1A1A] rounded-2xl divide-y divide-[#1A1A1A]/10">
              {doctors.map((doc) => (
                <div
                  key={doc.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-display font-bold text-base text-[#1A1A1A]">
                        {doc.name}
                      </h3>
                      <Badge tone="DOCTOR">{doc.specialization}</Badge>
                    </div>
                    <p className="text-xs text-[#4A4A4A] mt-0.5">{doc.email}</p>
                  </div>
                  <Link to={user ? '/dashboard' : '/auth?mode=register'}>
                    <Button variant="secondary" size="sm">
                      Book Visit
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
