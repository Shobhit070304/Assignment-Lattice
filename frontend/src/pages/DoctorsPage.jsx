import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarPlus, MessageSquareText, Search, Stethoscope } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input, Select, Textarea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';

function getMinDateTimeLocal() {
  const now = new Date(Date.now() + 5 * 60_000);
  const offsetMs = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 16);
}

export function DoctorsPage({ notify }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Doctors listing & search
  const [specialization, setSpecialization] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [searching, setSearching] = useState(false);

  // Booking form (top of page)
  const [doctorId, setDoctorId] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState({});
  const [booking, setBooking] = useState(false);

  // Old/existing appointments (for logged-in patients)
  const [appointments, setAppointments] = useState([]);
  const [notesModal, setNotesModal] = useState({ open: false, appointment: null, notes: [] });

  async function fetchDoctors(query = '') {
    setSearching(true);
    try {
      const res = await api.searchDoctors(query);
      const list = res.doctors || [];
      setDoctors(list);
      if (list.length > 0 && !list.some((d) => String(d.id) === doctorId)) {
        setDoctorId(String(list[0].id));
      }
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSearching(false);
    }
  }

  async function fetchMyAppointments() {
    if (!user || user.role !== 'PATIENT') return;
    try {
      const res = await api.listAppointments();
      setAppointments(res.appointments || []);
    } catch {
      // Non-fatal
    }
  }

  useEffect(() => {
    fetchDoctors('');
    fetchMyAppointments();
  }, [user?.id, user?.role]);

  function handleSearch(e) {
    e.preventDefault();
    fetchDoctors(specialization);
  }

  function handleSelectDoctor(id) {
    setDoctorId(String(id));
    setErrors((prev) => ({ ...prev, doctorId: undefined }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function validateBookingForm() {
    const nextErrors = {};
    if (!doctorId) nextErrors.doctorId = 'Please select a doctor.';
    if (!appointmentDate) {
      nextErrors.appointmentDate = 'Please choose a date and time.';
    } else if (new Date(appointmentDate).getTime() <= Date.now()) {
      nextErrors.appointmentDate = 'Appointment time must be in the future.';
    }
    if (!reason.trim() || reason.trim().length < 5) {
      nextErrors.reason = 'Please enter at least 5 characters describing your visit.';
    } else if (reason.trim().length > 500) {
      nextErrors.reason = 'Reason must be 500 characters or fewer.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleBook(e) {
    e.preventDefault();
    if (!user) {
      navigate('/auth?mode=login');
      return;
    }
    if (user.role !== 'PATIENT') {
      notify('Only Patient accounts can request appointments.', 'error');
      return;
    }
    if (!validateBookingForm()) return;

    setBooking(true);
    try {
      await api.createAppointment({
        doctorId: Number(doctorId),
        appointmentDate: new Date(appointmentDate).toISOString(),
        reason: reason.trim(),
      });
      setReason('');
      setAppointmentDate('');
      setErrors({});
      notify('Appointment requested! Doctor notified via email.');
      await fetchMyAppointments();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBooking(false);
    }
  }

  async function openNotesModal(appt) {
    try {
      const res = await api.getAppointmentNotes(appt.id);
      setNotesModal({ open: true, appointment: appt, notes: res.notes || [] });
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* TOP: Appointment Booking Form */}
      <section>
        <div className="mb-5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0D9488]">
            Book a Consultation
          </p>
          <h1 className="font-display text-3xl font-extrabold text-[#1A1A1A] mt-1">
            Doctors &amp; Appointments
          </h1>
          <p className="text-sm text-[#4A4A4A] mt-1">
            Request an appointment above, or pick a specialist from the directory below.
          </p>
        </div>

        <Card elevated className="p-6 sm:p-8 bg-[#FFF6E8]">
          <CardHeader
            title="New Appointment Request"
            subtitle="30-minute conflict protection is enforced automatically."
            action={<CalendarPlus className="w-6 h-6 text-[#0D9488]" />}
          />

          {user?.role === 'DOCTOR' ? (
            <div className="p-4 bg-white border border-[#1A1A1A]/20 rounded-2xl text-sm font-semibold text-[#4A4A4A]">
              You are signed in as a <strong>Doctor</strong>. Sign in with a Patient account to
              book an appointment, or manage your incoming requests on your{' '}
              <Link to="/dashboard" className="text-[#0D9488] underline font-bold">
                Dashboard
              </Link>
              .
            </div>
          ) : (
            <form onSubmit={handleBook} noValidate className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <Select
                  label="Select Doctor"
                  value={doctorId}
                  error={errors.doctorId}
                  onChange={(e) => {
                    setDoctorId(e.target.value);
                    setErrors((prev) => ({ ...prev, doctorId: undefined }));
                  }}
                >
                  {doctors.length === 0 ? (
                    <option value="">No doctors available</option>
                  ) : (
                    doctors.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.name} — {doc.specialization}
                      </option>
                    ))
                  )}
                </Select>

                <Input
                  label="Preferred Date & Time"
                  type="datetime-local"
                  min={getMinDateTimeLocal()}
                  value={appointmentDate}
                  error={errors.appointmentDate}
                  onChange={(e) => {
                    setAppointmentDate(e.target.value);
                    setErrors((prev) => ({ ...prev, appointmentDate: undefined }));
                  }}
                />
              </div>

              <Textarea
                label="Reason for Visit"
                rows={2}
                placeholder="Briefly describe symptoms or consultation purpose (min 5 characters)..."
                value={reason}
                error={errors.reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  setErrors((prev) => ({ ...prev, reason: undefined }));
                }}
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                {!user && (
                  <p className="text-xs font-bold text-[#4A4A4A]">
                    Sign in as a Patient to submit your request.
                  </p>
                )}
                <Button
                  type="submit"
                  variant="primary"
                  disabled={booking || (Boolean(user) && doctors.length === 0)}
                  className="ml-auto"
                >
                  {!user
                    ? 'Sign in to Book'
                    : booking
                    ? 'Booking Slot...'
                    : 'Request Appointment'}
                </Button>
              </div>
            </form>
          )}
        </Card>
      </section>

      {/* BOTTOM 1: Doctors Listing */}
      <section>
        <Card className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#1A1A1A]">
                Available Doctors
              </h2>
              <p className="text-sm text-[#4A4A4A]">
                Search by specialization and select a doctor to pre-fill the form above.
              </p>
            </div>

            <form onSubmit={handleSearch} className="flex w-full sm:w-auto gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-[#4A4A4A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="Cardiology, Dermatology..."
                  className="w-full pl-10 pr-3 py-2 bg-[#FFFBF2] border-[1.5px] border-[#1A1A1A] rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </div>
              <Button type="submit" variant="secondary" size="sm" disabled={searching}>
                {searching ? 'Searching...' : 'Search'}
              </Button>
            </form>
          </div>

          {doctors.length === 0 ? (
            <p className="text-sm text-[#4A4A4A] py-8 text-center bg-[#FFFBF2] rounded-2xl border border-dashed border-[#1A1A1A]/20">
              No doctors matched your specialization query.
            </p>
          ) : (
            <div className="divide-y divide-[#1A1A1A]/10">
              {doctors.map((doc) => {
                const isSelected = String(doc.id) === doctorId;
                return (
                  <div
                    key={doc.id}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-[#CCFBF1] border-[1.5px] border-[#1A1A1A] flex items-center justify-center text-[#0F766E] shrink-0">
                        <Stethoscope className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display font-bold text-base text-[#1A1A1A]">
                            {doc.name}
                          </span>
                          <Badge tone="DOCTOR">{doc.specialization}</Badge>
                        </div>
                        <p className="text-xs text-[#4A4A4A] mt-0.5">{doc.email}</p>
                      </div>
                    </div>

                    {user?.role !== 'DOCTOR' && (
                      <Button
                        variant={isSelected ? 'mint' : 'secondary'}
                        size="sm"
                        onClick={() => handleSelectDoctor(doc.id)}
                        className="shrink-0"
                      >
                        {isSelected ? 'Selected' : 'Select Doctor'}
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </section>

      {/* BOTTOM 2: Past & Existing Appointments (Patients) */}
      {user?.role === 'PATIENT' && (
        <section>
          <Card className="p-6 sm:p-8">
            <CardHeader
              title="Your Appointments"
              subtitle="Recent and past appointment requests with consultation notes."
            />

            {appointments.length === 0 ? (
              <p className="text-sm text-[#4A4A4A]">
                You have not requested any appointments yet.
              </p>
            ) : (
              <div className="divide-y divide-[#1A1A1A]/10">
                {appointments.map((appt) => (
                  <div
                    key={appt.id}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display font-bold text-base text-[#1A1A1A]">
                          {appt.doctorName}
                        </span>
                        <span className="text-xs font-bold text-[#0D9488]">
                          · {appt.doctorSpecialization}
                        </span>
                        <Badge tone={appt.status}>{appt.status}</Badge>
                      </div>
                      <p className="text-xs font-semibold text-[#4A4A4A]">
                        {new Date(appt.appointmentDate).toLocaleString()}
                      </p>
                      <p className="text-sm text-[#1A1A1A]">{appt.reason}</p>
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => openNotesModal(appt)}
                      className="shrink-0"
                    >
                      <MessageSquareText className="w-4 h-4" /> Notes ({appt.noteCount || 0})
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </section>
      )}

      {/* Read-only Doctor Notes Modal */}
      <Modal
        open={notesModal.open}
        onClose={() => setNotesModal({ open: false, appointment: null, notes: [] })}
        title="Consultation Notes"
        subtitle={
          notesModal.appointment
            ? `${notesModal.appointment.doctorName} · ${notesModal.appointment.status}`
            : ''
        }
      >
        {notesModal.notes.length === 0 ? (
          <p className="text-sm text-[#4A4A4A]">
            No consultation notes have been added for this appointment yet.
          </p>
        ) : (
          <div className="space-y-3">
            {notesModal.notes.map((n) => (
              <div key={n.id} className="p-4 bg-white border border-[#1A1A1A]/20 rounded-2xl">
                <div className="flex items-center justify-between text-xs font-bold text-[#4A4A4A] mb-1.5">
                  <span>{n.doctorName}</span>
                  <span>{new Date(n.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-sm text-[#1A1A1A] whitespace-pre-wrap">{n.note}</p>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
