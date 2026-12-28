import React, { useEffect, useState } from 'react';
import {
  CalendarPlus,
  Download,
  FileText,
  HeartPulse,
  MessageSquareText,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input, Select, Textarea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';

export function PatientDashboard({ notify }) {
  const { user } = useAuth();

  // Health profile state
  const [profile, setProfile] = useState({ dateOfBirth: '', bloodGroup: '', allergies: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  // Doctor search & booking state
  const [specFilter, setSpecFilter] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [reason, setReason] = useState('');
  const [booking, setBooking] = useState(false);

  // Appointments & notes modal state
  const [appointments, setAppointments] = useState([]);
  const [notesModal, setNotesModal] = useState({ open: false, appointment: null, notes: [] });

  // Reports state
  const [reports, setReports] = useState([]);
  const [reportTitle, setReportTitle] = useState('');
  const [reportFile, setReportFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  async function loadAll() {
    try {
      const [profileRes, doctorsRes, apptsRes, reportsRes] = await Promise.all([
        api.getMyProfile(),
        api.searchDoctors(''),
        api.listAppointments(),
        api.listReports(),
      ]);

      const p = profileRes.profile || {};
      setProfile({
        dateOfBirth: p.dateOfBirth ? String(p.dateOfBirth).slice(0, 10) : '',
        bloodGroup: p.bloodGroup || '',
        allergies: p.allergies || '',
      });
      setDoctors(doctorsRes.doctors || []);
      if (!doctorId && doctorsRes.doctors?.length > 0) {
        setDoctorId(String(doctorsRes.doctors[0].id));
      }
      setAppointments(apptsRes.appointments || []);
      setReports(reportsRes.reports || []);
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleDoctorFilter(e) {
    e.preventDefault();
    try {
      const res = await api.searchDoctors(specFilter);
      setDoctors(res.doctors || []);
      if (res.doctors?.length > 0) {
        setDoctorId(String(res.doctors[0].id));
      } else {
        setDoctorId('');
      }
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.updateMyProfile(profile);
      notify('Health profile updated.');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleBookAppointment(e) {
    e.preventDefault();
    if (!doctorId) {
      notify('Please select a doctor first.', 'error');
      return;
    }
    setBooking(true);
    try {
      await api.createAppointment({
        doctorId: Number(doctorId),
        appointmentDate,
        reason,
      });
      setReason('');
      setAppointmentDate('');
      notify('Appointment requested! Doctor notified.');
      const apptsRes = await api.listAppointments();
      setAppointments(apptsRes.appointments || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBooking(false);
    }
  }

  async function handleUploadReport(e) {
    e.preventDefault();
    if (!reportFile) {
      notify('Please select a PDF, JPG, or PNG file.', 'error');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('title', reportTitle);
      formData.append('file', reportFile);
      await api.uploadReport(formData);
      setReportTitle('');
      setReportFile(null);
      e.target.reset();
      notify('Medical report uploaded.');
      const reportsRes = await api.listReports();
      setReports(reportsRes.reports || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteReport(id) {
    try {
      await api.deleteReport(id);
      setReports((prev) => prev.filter((r) => r.id !== id));
      notify('Medical report deleted.');
    } catch (err) {
      notify(err.message, 'error');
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header & Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge tone="PATIENT">PATIENT PORTAL</Badge>
          <h1 className="font-display text-3xl font-extrabold text-[#1A1A1A] mt-2">
            Hello, {user?.name}
          </h1>
          <p className="text-sm text-[#4A4A4A]">
            Manage your health profile, book specialists, and store medical reports.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="px-4 py-2.5 bg-white border-2 border-[#1A1A1A] rounded-2xl shadow-[3px_3px_0_#1A1A1A]">
            <p className="text-[11px] font-extrabold text-[#4A4A4A] uppercase">Appointments</p>
            <p className="font-display text-xl font-extrabold">{appointments.length}</p>
          </div>
          <div className="px-4 py-2.5 bg-[#FFF6E8] border-2 border-[#1A1A1A] rounded-2xl shadow-[3px_3px_0_#1A1A1A]">
            <p className="text-[11px] font-extrabold text-[#4A4A4A] uppercase">Reports</p>
            <p className="font-display text-xl font-extrabold">{reports.length}</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Health Profile + Medical Reports */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6">
            <CardHeader
              title="Health Profile"
              subtitle="Shared only with doctors who accept your appointment."
              action={<HeartPulse className="w-6 h-6 text-[#0D9488]" />}
            />
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Date of Birth"
                  type="date"
                  value={profile.dateOfBirth}
                  onChange={(e) => setProfile({ ...profile, dateOfBirth: e.target.value })}
                />
                <Select
                  label="Blood Group"
                  value={profile.bloodGroup}
                  onChange={(e) => setProfile({ ...profile, bloodGroup: e.target.value })}
                >
                  <option value="">Select</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </Select>
              </div>
              <Textarea
                label="Allergies"
                rows={2}
                placeholder="List food, drug, or seasonal allergies..."
                value={profile.allergies}
                onChange={(e) => setProfile({ ...profile, allergies: e.target.value })}
              />
              <Button type="submit" variant="primary" className="w-full" disabled={savingProfile}>
                {savingProfile ? 'Saving...' : 'Save Health Profile'}
              </Button>
            </form>
          </Card>

          <Card className="p-6 bg-[#FFF6E8]">
            <CardHeader
              title="Medical Reports Vault"
              subtitle="PDF, JPG/JPEG, PNG only • Max 5 MB per file."
              action={<FileText className="w-6 h-6 text-[#0D9488]" />}
            />

            <form onSubmit={handleUploadReport} className="space-y-3 pb-5 mb-5 border-b-2 border-[#1A1A1A]/15">
              <Input
                label="Report Title"
                type="text"
                required
                placeholder="e.g. Complete Blood Count (CBC)"
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
              />
              <label className="block space-y-1.5">
                <span className="block text-sm font-bold text-[#1A1A1A]">Attach File</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  required
                  onChange={(e) => setReportFile(e.target.files?.[0] || null)}
                  className="w-full text-xs font-semibold file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-2 file:border-[#1A1A1A] file:bg-white file:font-bold file:cursor-pointer"
                />
              </label>
              <Button type="submit" variant="secondary" className="w-full" disabled={uploading}>
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading...' : 'Upload Report'}
              </Button>
            </form>

            <div className="space-y-2.5">
              {reports.length === 0 ? (
                <p className="text-sm text-[#4A4A4A] font-semibold">No reports uploaded yet.</p>
              ) : (
                reports.map((report) => (
                  <div
                    key={report.id}
                    className="p-3 bg-white border-2 border-[#1A1A1A] rounded-2xl flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-[#1A1A1A] truncate">{report.title}</p>
                      <p className="text-xs text-[#4A4A4A] truncate">
                        {report.originalFilename} • {(report.fileSize / 1024).toFixed(0)} KB
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => api.downloadReport(report.id, report.originalFilename)}
                        className="p-2 rounded-xl border-2 border-[#1A1A1A] bg-[#FFFBF2] hover:bg-[#6BCB77] cursor-pointer transition-colors"
                        title="Download report"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteReport(report.id)}
                        className="p-2 rounded-xl border-2 border-[#1A1A1A] bg-[#FFFBF2] hover:bg-[#FF6B6B] cursor-pointer transition-colors"
                        title="Delete report"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* Right Column: Book Appointment + Appointment List */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-6">
            <CardHeader
              title="Request an Appointment"
              subtitle="Search doctors by specialization and pick your preferred slot."
              action={<CalendarPlus className="w-6 h-6 text-[#0D9488]" />}
            />

            <form onSubmit={handleDoctorFilter} className="flex gap-2 mb-4">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#4A4A4A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={specFilter}
                  onChange={(e) => setSpecFilter(e.target.value)}
                  placeholder="Filter doctors by specialization..."
                  className="w-full pl-10 pr-3 py-2 bg-[#FFFBF2] border-2 border-[#1A1A1A] rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </div>
              <Button type="submit" variant="secondary" size="sm">
                Filter
              </Button>
            </form>

            <form onSubmit={handleBookAppointment} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <Select
                  label="Select Doctor"
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  required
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
                  required
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                />
              </div>

              <Textarea
                label="Reason for Visit"
                rows={2}
                required
                placeholder="Describe symptoms or consultation purpose..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />

              <Button type="submit" variant="primary" disabled={booking || doctors.length === 0}>
                {booking ? 'Sending Request...' : 'Request Appointment'}
              </Button>
            </form>
          </Card>

          <Card className="p-6">
            <CardHeader
              title="My Appointments"
              subtitle="Track request approvals and read doctor consultation notes."
            />

            <div className="space-y-3">
              {appointments.length === 0 ? (
                <div className="p-6 text-center bg-[#FFFBF2] border-2 border-dashed border-[#1A1A1A]/30 rounded-2xl">
                  <p className="font-bold text-[#1A1A1A]">No appointments yet.</p>
                  <p className="text-sm text-[#4A4A4A] mt-1">
                    Use the form above to schedule your first clinic visit.
                  </p>
                </div>
              ) : (
                appointments.map((appt) => (
                  <div
                    key={appt.id}
                    className="p-4 bg-[#FFFBF2] border-2 border-[#1A1A1A] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display font-bold text-base text-[#1A1A1A]">
                          {appt.doctorName}
                        </span>
                        <Badge tone="DOCTOR">{appt.doctorSpecialization}</Badge>
                        <Badge tone={appt.status}>{appt.status}</Badge>
                      </div>
                      <p className="text-xs font-bold text-[#4A4A4A]">
                        {new Date(appt.appointmentDate).toLocaleString()}
                      </p>
                      <p className="text-sm font-medium text-[#1A1A1A]">{appt.reason}</p>
                    </div>

                    <div className="shrink-0">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => openNotesModal(appt)}
                      >
                        <MessageSquareText className="w-4 h-4" />
                        Notes ({appt.noteCount || 0})
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Read-only Doctor Notes Modal */}
      <Modal
        open={notesModal.open}
        onClose={() => setNotesModal({ open: false, appointment: null, notes: [] })}
        title="Doctor Consultation Notes"
        subtitle={
          notesModal.appointment
            ? `${notesModal.appointment.doctorName} • ${notesModal.appointment.status}`
            : ''
        }
      >
        {notesModal.notes.length === 0 ? (
          <p className="text-sm font-semibold text-[#4A4A4A]">
            No consultation notes have been added for this appointment yet.
          </p>
        ) : (
          <div className="space-y-3">
            {notesModal.notes.map((n) => (
              <div key={n.id} className="p-4 bg-white border-2 border-[#1A1A1A] rounded-2xl">
                <div className="flex items-center justify-between text-xs font-extrabold text-[#4A4A4A] mb-1.5">
                  <span>{n.doctorName}</span>
                  <span>{new Date(n.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-sm font-semibold text-[#1A1A1A] whitespace-pre-wrap">{n.note}</p>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
