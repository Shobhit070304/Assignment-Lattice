import React, { useEffect, useState } from 'react';
import {
  CalendarPlus,
  Download,
  FileText,
  HeartPulse,
  MessageSquareText,
  Plus,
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

const TABS = [
  { id: 'appointments', label: 'Appointments' },
  { id: 'reports', label: 'Medical Reports' },
  { id: 'profile', label: 'Health Profile' },
];

export function PatientDashboard({ notify }) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('appointments');

  // Health profile state
  const [profile, setProfile] = useState({ dateOfBirth: '', bloodGroup: '', allergies: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  // Doctor search & booking modal state
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [specFilter, setSpecFilter] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [reason, setReason] = useState('');
  const [booking, setBooking] = useState(false);

  // Appointments & notes modal state
  const [appointments, setAppointments] = useState([]);
  const [notesModal, setNotesModal] = useState({ open: false, appointment: null, notes: [] });

  // Reports & upload modal state
  const [reports, setReports] = useState([]);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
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
      setDoctorId(res.doctors?.length > 0 ? String(res.doctors[0].id) : '');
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
      setBookModalOpen(false);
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
      setUploadModalOpen(false);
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

  const acceptedCount = appointments.filter((a) => a.status === 'ACCEPTED').length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Clean Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0D9488]">
            Patient Portal
          </p>
          <h1 className="font-display text-3xl font-extrabold text-[#1A1A1A] mt-1">
            Welcome, {user?.name}
          </h1>
          <p className="text-sm text-[#4A4A4A] mt-1">
            {appointments.length} appointments · {acceptedCount} accepted · {reports.length} reports
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="secondary" size="sm" onClick={() => setUploadModalOpen(true)}>
            <Upload className="w-4 h-4" /> Upload Report
          </Button>
          <Button variant="primary" size="sm" onClick={() => setBookModalOpen(true)}>
            <Plus className="w-4 h-4" /> Book Appointment
          </Button>
        </div>
      </div>

      {/* Clean Tab Navigation */}
      <div className="flex gap-2 border-b-[1.5px] border-[#1A1A1A]/15 pb-3">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-sm font-extrabold cursor-pointer transition-colors ${
              activeTab === tab.id
                ? 'bg-[#1A1A1A] text-white'
                : 'text-[#4A4A4A] hover:bg-[#FFF6E8] hover:text-[#1A1A1A]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Appointments */}
      {activeTab === 'appointments' && (
        <Card className="p-6 sm:p-8">
          <CardHeader
            title="Your Appointments"
            subtitle="Track request approvals and read doctor consultation notes."
            action={
              <Button variant="primary" size="sm" onClick={() => setBookModalOpen(true)}>
                <CalendarPlus className="w-4 h-4" /> New Request
              </Button>
            }
          />

          {appointments.length === 0 ? (
            <div className="py-12 text-center bg-[#FFFBF2] rounded-2xl border border-dashed border-[#1A1A1A]/25">
              <p className="font-bold text-[#1A1A1A]">No appointments yet</p>
              <p className="text-sm text-[#4A4A4A] mt-1 mb-4">
                Book your first appointment with a specialist.
              </p>
              <Button variant="secondary" size="sm" onClick={() => setBookModalOpen(true)}>
                Book Appointment
              </Button>
            </div>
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
                    <MessageSquareText className="w-4 h-4" />
                    Notes ({appt.noteCount || 0})
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Tab 2: Medical Reports */}
      {activeTab === 'reports' && (
        <Card className="p-6 sm:p-8">
          <CardHeader
            title="Medical Reports"
            subtitle="PDF, JPG/JPEG, or PNG up to 5 MB. Accessible only to doctors who accept your visit."
            action={
              <Button variant="primary" size="sm" onClick={() => setUploadModalOpen(true)}>
                <Upload className="w-4 h-4" /> Upload Report
              </Button>
            }
          />

          {reports.length === 0 ? (
            <div className="py-12 text-center bg-[#FFFBF2] rounded-2xl border border-dashed border-[#1A1A1A]/25">
              <FileText className="w-8 h-8 text-[#0D9488] mx-auto mb-2" />
              <p className="font-bold text-[#1A1A1A]">No medical reports uploaded</p>
              <p className="text-sm text-[#4A4A4A] mt-1">
                Upload lab results or prescriptions to keep them ready for consultations.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#1A1A1A]/10">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-[#1A1A1A] truncate">{report.title}</p>
                    <p className="text-xs text-[#4A4A4A] truncate mt-0.5">
                      {report.originalFilename} · {(report.fileSize / 1024).toFixed(0)} KB
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => api.downloadReport(report.id, report.originalFilename)}
                    >
                      <Download className="w-4 h-4" /> Download
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteReport(report.id)}
                      title="Delete report"
                      className="text-[#DC2626] hover:!bg-[#FF6B6B]/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Tab 3: Health Profile */}
      {activeTab === 'profile' && (
        <Card className="p-6 sm:p-8 max-w-xl">
          <CardHeader
            title="Health Profile"
            subtitle="Shared only with doctors who have an accepted or completed appointment."
            action={<HeartPulse className="w-5 h-5 text-[#0D9488]" />}
          />

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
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
              label="Known Allergies"
              rows={3}
              placeholder="List any drug, food, or seasonal allergies..."
              value={profile.allergies}
              onChange={(e) => setProfile({ ...profile, allergies: e.target.value })}
            />
            <Button type="submit" variant="primary" disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Save Health Profile'}
            </Button>
          </form>
        </Card>
      )}

      {/* Modal: Request Appointment */}
      <Modal
        open={bookModalOpen}
        onClose={() => setBookModalOpen(false)}
        title="Book an Appointment"
        subtitle="Filter specialists by field and choose your preferred time."
      >
        <div className="space-y-4">
          <form onSubmit={handleDoctorFilter} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#4A4A4A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={specFilter}
                onChange={(e) => setSpecFilter(e.target.value)}
                placeholder="Filter by specialization (e.g. Cardiology)..."
                className="w-full pl-10 pr-3 py-2 bg-white border-2 border-[#1A1A1A] rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>
            <Button type="submit" variant="secondary" size="sm">
              Filter
            </Button>
          </form>

          <form onSubmit={handleBookAppointment} className="space-y-4">
            <Select
              label="Doctor"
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

            <Textarea
              label="Reason for Visit"
              rows={3}
              required
              placeholder="Briefly describe your symptoms or check-up reason..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setBookModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={booking || doctors.length === 0}>
                {booking ? 'Sending...' : 'Send Request'}
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      {/* Modal: Upload Medical Report */}
      <Modal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        title="Upload Medical Report"
        subtitle="Accepted formats: PDF, JPG/JPEG, PNG (max 5 MB)."
      >
        <form onSubmit={handleUploadReport} className="space-y-4">
          <Input
            label="Report Title"
            type="text"
            required
            placeholder="e.g. Complete Blood Count (CBC)"
            value={reportTitle}
            onChange={(e) => setReportTitle(e.target.value)}
          />
          <label className="block space-y-1.5">
            <span className="block text-sm font-bold text-[#1A1A1A]">Select File</span>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              required
              onChange={(e) => setReportFile(e.target.files?.[0] || null)}
              className="w-full text-xs font-semibold file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-2 file:border-[#1A1A1A] file:bg-white file:font-bold file:cursor-pointer"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setUploadModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={uploading}>
              {uploading ? 'Uploading...' : 'Upload Report'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Read-only Doctor Notes */}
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
