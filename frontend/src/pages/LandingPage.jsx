import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  FileCheck2,
  Lock,
  MailCheck,
  Stethoscope,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';

export function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="pb-20">
      {/* Section 1: Hero */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-14 pb-16 sm:pt-20 sm:pb-20">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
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
              Manage your health profile, upload medical reports, and book specialists. Doctors only
              unlock your records after accepting your visit.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to={user ? '/dashboard' : '/auth?mode=register'}>
                <Button size="lg" variant="primary">
                  {user ? 'Open Dashboard' : 'Get Started'}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/doctors">
                <Button size="lg" variant="secondary">
                  Browse Doctors
                </Button>
              </Link>
            </div>
          </div>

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
                    <Lock className="w-3.5 h-3.5 text-[#0D9488]" /> Patient record access
                  </span>
                  <span className="font-bold text-[#1A1A1A]">Unlocked</span>
                </div>
                <div className="flex items-center justify-between text-[#4A4A4A]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0D9488]" /> Consultation notes
                  </span>
                  <span className="font-bold text-[#1A1A1A]">Required to complete</span>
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

      {/* Section 2: How It Works */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-8">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0D9488]">Workflow</p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1A1A1A] mt-1">
            Three steps from booking to consultation notes
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              color: 'bg-[#FFC531]',
              title: 'Health Profile & Reports',
              desc: 'Keep your DOB, blood group, and allergies updated. Upload PDF or image reports up to 5 MB.',
            },
            {
              step: '02',
              color: 'bg-[#6BCB77]',
              title: 'Book & Consent',
              desc: 'Pick a specialist and slot. Your health profile stays private until the doctor accepts.',
            },
            {
              step: '03',
              color: 'bg-[#4D96FF] text-white',
              title: 'Notes & Completion',
              desc: 'Doctors record read-only clinical notes before marking an appointment completed.',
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

      {/* Section 3: Built-in Safeguards */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid sm:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-[#FFF6E8] border-[1.5px] border-[#1A1A1A]">
            <Lock className="w-6 h-6 text-[#0D9488] mb-3" />
            <h3 className="font-display font-bold text-base mb-1">Appointment-Gated Access</h3>
            <p className="text-sm text-[#4A4A4A]">
              Doctors cannot view patient profiles or download reports without an accepted or
              completed visit.
            </p>
          </div>
          <div className="p-6 rounded-3xl bg-[#FFF6E8] border-[1.5px] border-[#1A1A1A]">
            <CalendarCheck className="w-6 h-6 text-[#0D9488] mb-3" />
            <h3 className="font-display font-bold text-base mb-1">Slot Conflict Protection</h3>
            <p className="text-sm text-[#4A4A4A]">
              Transactional booking locks prevent double-booking a doctor within a 30-minute
              window.
            </p>
          </div>
          <div className="p-6 rounded-3xl bg-[#FFF6E8] border-[1.5px] border-[#1A1A1A]">
            <div className="flex items-center gap-2 mb-3">
              <FileCheck2 className="w-6 h-6 text-[#0D9488]" />
              <MailCheck className="w-5 h-5 text-[#0D9488]" />
            </div>
            <h3 className="font-display font-bold text-base mb-1">Inline Preview &amp; Emails</h3>
            <p className="text-sm text-[#4A4A4A]">
              Preview PDFs and images right in the browser, with Resend email alerts on every
              milestone.
            </p>
          </div>
        </div>
      </section>

      {/* Section 4: Ready CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-6">
        <Card className="p-8 sm:p-10 bg-[#CCFBF1]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1A1A1A]">
              Ready to book your next visit?
            </h2>
            <p className="text-sm sm:text-base text-[#4A4A4A] mt-1">
              Explore available specialists by field or open your CarePin dashboard.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/doctors">
              <Button variant="primary" size="lg">
                Go to Doctors <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </Card>
      </section>
    </div>
  );
}
