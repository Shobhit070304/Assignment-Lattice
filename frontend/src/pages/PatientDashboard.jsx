import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarPlus,
  Download,
  Eye,
  FileText,
  HeartPulse,
  MessageSquareText,
  Pencil,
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
import { ReportPreviewModal } from '../components/ReportPreviewModal';

const ALLOWED_EXT = /\.(pdf|jpe?g|png)$/i;
const MAX_BYTES = 5 * 1024 * 1024;

export function PatientDashboard({ notify }) {
  const { user } = useAuth();

  // Patient info (main top section)
  const [profile, setProfile] = useState({ dateOfBirth: '', bloodGroup: '', allergies: '' });
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileDraft, setProfileDraft] = useState({ dateOfBirth: '', bloodGroup: '', allergies: '' });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  // Appointments & notes
  const [appointments, setAppointments] = useState([]);
  const [notesModal, setNotesModal] = useState({ open: false, appointment: null, notes: [] });

  // Medical reports & preview
  const [reports, setReports] = useState([]);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [reportTitle, setReportTitle] = useState('');
  const [reportFile, setReportFile] = useState(null);
  const [reportErrors, setReportErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const [previewReport, setPreviewReport] = useState(null);

  async function loadAll() {
    try {
      const [profileRes, apptsRes, reportsRes] = await Promise.all([
        api.getMyProfile(),
        api.listAppointments(),
        api.listReports(),
      ]);

      const p = profileRes.profile || {};
      const normalized = {
        dateOfBirth: p.dateOfBirth ? String(p.dateOfBirth).slice(0, 10) : '',
        bloodGroup: p.bloodGroup || '',
        allergies: p.allergies || '',
      };
      setProfile(normalized);
      setProfileDraft(normalized);
      setAppointments(apptsRes.appointments || []);
      setReports(reportsRes.reports || []);
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function openProfileEditor() {
    setProfileDraft(profile);
    setProfileErrors({});
    setProfileModalOpen(true);
  }

  function validateProfileForm() {
    const errs = {};
    if (profileDraft.dateOfBirth) {
      const dob = new Date(profileDraft.dateOfBirth);
      if (Number.isNaN(dob.getTime()) || dob > new Date()) {
        errs.dateOfBirth = 'Date of birth must be a valid date in the past.';
      }
    }
    if (profileDraft.allergies && profileDraft.allergies.length > 500) {
      errs.allergies = 'Allergies must be 500 characters or fewer.';
    }
    setProfileErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    if (!validateProfileForm()) return;

    setSavingProfile(true);
    try {
      const res = await api.updateMyProfile(profileDraft);
      const updated = {
        dateOfBirth: res.profile?.dateOfBirth ? String(res.profile.dateOfBirth).slice(0, 10) : '',
        bloodGroup: res.profile?.bloodGroup || '',
        allergies: res.profile?.allergies || '',
      };
      setProfile(updated);
      setProfileModalOpen(false);
      notify('Health profile updated.');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  }

  function validateReportForm() {
    const errs = {};
    const cleanTitle = reportTitle.trim();
    if (cleanTitle.length < 2 || cleanTitle.length > 200) {
      errs.title = 'Title must be between 2 and 200 characters.';
    }
    if (!reportFile) {
      errs.file = 'Please select a PDF, JPG, JPEG, or PNG file.';
    } else if (!ALLOWED_EXT.test(reportFile.name)) {
      errs.file = 'Only PDF, JPG, JPEG, and PNG files are allowed.';
    } else if (reportFile.size > MAX_BYTES) {
      errs.file = 'File size must not exceed 5 MB.';
    }
    setReportErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleUploadReport(e) {
    e.preventDefault();
    if (!validateReportForm()) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('title', reportTitle.trim());
      formData.append('file', reportFile);
      await api.uploadReport(formData);
      setReportTitle('');
      setReportFile(null);
      setReportErrors({});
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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* 1. MAIN TOP SECTION: Patient Info */}
      <Card elevated className="p-6 sm:p-8 bg-[#FFF6E8]">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#1A1A1A]/15">
          <div>
            <div className="flex items-center gap-2">
              <Badge tone="PATIENT">PATIENT PROFILE</Badge>
              <span className="text-xs font-bold text-[#4A4A4A]">{user?.email}</span>
            </div>
            <h1 className="font-display text-3xl font-extrabold text-[#1A1A1A] mt-2">
              {user?.name}
            </h1>
            <p className="text-sm text-[#4A4A4A] mt-1">
              Your health profile stays locked to doctors until an appointment is accepted.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Button variant="secondary" size="sm" onClick={openProfileEditor}>
              <Pencil className="w-4 h-4" /> Edit Health Profile
            </Button>
            <Link to="/doctors">
              <Button variant="primary" size="sm">
                <CalendarPlus className="w-4 h-4" /> Book Appointment
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
          <div className="p-4 bg-white border border-[#1A1A1A]/15 rounded-2xl">
            <p className="text-xs font-bold text-[#4A4A4A] uppercase">Date of Birth</p>
            <p className="font-display font-bold text-base text-[#1A1A1A] mt-1">
              {profile.dateOfBirth || 'Not set'}
            </p>
          </div>
          <div className="p-4 bg-white border border-[#1A1A1A]/15 rounded-2xl">
            <p className="text-xs font-bold text-[#4A4A4A] uppercase">Blood Group</p>
            <p className="font-display font-bold text-base text-[#0D9488] mt-1">
              {profile.bloodGroup || 'Not set'}
            </p>
          </div>
          <div className="p-4 bg-white border border-[#1A1A1A]/15 rounded-2xl col-span-2">
            <p className="text-xs font-bold text-[#4A4A4A] uppercase">Known Allergies</p>
            <p className="font-semibold text-sm text-[#1A1A1A] mt-1">
              {profile.allergies || 'None listed'}
            </p>
          </div>
        </div>
      </Card>

      {/* 2. APPOINTMENTS */}
      <Card className="p-6 sm:p-8">
        <CardHeader
          title="My Appointments"
          subtitle={`${appointments.length} total appointment${appointments.length === 1 ? '' : 's'}`}
          action={
            <Link to="/doctors">
              <Button variant="secondary" size="sm">
                <CalendarPlus className="w-4 h-4" /> New Request
              </Button>
            </Link>
          }
        />

        {appointments.length === 0 ? (
          <div className="py-10 text-center bg-[#FFFBF2] rounded-2xl border border-dashed border-[#1A1A1A]/25">
            <p className="font-bold text-[#1A1A1A]">No appointments yet</p>
            <p className="text-sm text-[#4A4A4A] mt-1 mb-4">
              Visit the Doctors page to search specialists and request a slot.
            </p>
            <Link to="/doctors">
              <Button variant="primary" size="sm">
                Browse Doctors
              </Button>
            </Link>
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

      {/* 3. MEDICAL REPORTS */}
      <Card className="p-6 sm:p-8">
        <CardHeader
          title="Medical Reports"
          subtitle="PDF, JPG/JPEG, or PNG up to 5 MB · Preview inline or download anytime."
          action={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setReportErrors({});
                setUploadModalOpen(true);
              }}
            >
              <Upload className="w-4 h-4" /> Upload Report
            </Button>
          }
        />

        {reports.length === 0 ? (
          <div className="py-10 text-center bg-[#FFFBF2] rounded-2xl border border-dashed border-[#1A1A1A]/25">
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
                className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-bold text-sm text-[#1A1A1A] truncate">{report.title}</p>
                  <p className="text-xs text-[#4A4A4A] truncate mt-0.5">
                    {report.originalFilename} · {(report.fileSize / 1024).toFixed(0)} KB
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPreviewReport(report)}
                  >
                    <Eye className="w-4 h-4" /> Preview
                  </Button>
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

      {/* Modal: Edit Health Profile */}
      <Modal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        title="Update Health Profile"
        subtitle="Visible to doctors only when an appointment is accepted or completed."
      >
        <form onSubmit={handleSaveProfile} noValidate className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Date of Birth"
              type="date"
              max={new Date().toISOString().slice(0, 10)}
              value={profileDraft.dateOfBirth}
              error={profileErrors.dateOfBirth}
              onChange={(e) => {
                setProfileDraft({ ...profileDraft, dateOfBirth: e.target.value });
                setProfileErrors((prev) => ({ ...prev, dateOfBirth: undefined }));
              }}
            />
            <Select
              label="Blood Group"
              value={profileDraft.bloodGroup}
              onChange={(e) => setProfileDraft({ ...profileDraft, bloodGroup: e.target.value })}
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
            value={profileDraft.allergies}
            error={profileErrors.allergies}
            onChange={(e) => {
              setProfileDraft({ ...profileDraft, allergies: e.target.value });
              setProfileErrors((prev) => ({ ...prev, allergies: undefined }));
            }}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setProfileModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={savingProfile}>
              <HeartPulse className="w-4 h-4" />
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Upload Medical Report */}
      <Modal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        title="Upload Medical Report"
        subtitle="Accepted formats: PDF, JPG/JPEG, PNG (max 5 MB)."
      >
        <form onSubmit={handleUploadReport} noValidate className="space-y-4">
          <Input
            label="Report Title"
            type="text"
            placeholder="e.g. Complete Blood Count (CBC)"
            value={reportTitle}
            error={reportErrors.title}
            onChange={(e) => {
              setReportTitle(e.target.value);
              setReportErrors((prev) => ({ ...prev, title: undefined }));
            }}
          />
          <label className="block space-y-1.5">
            <span className="block text-sm font-bold text-[#1A1A1A]">Select File</span>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => {
                setReportFile(e.target.files?.[0] || null);
                setReportErrors((prev) => ({ ...prev, file: undefined }));
              }}
              className="w-full text-xs font-semibold file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-2 file:border-[#1A1A1A] file:bg-white file:font-bold file:cursor-pointer"
            />
            {reportErrors.file && (
              <span className="block text-xs font-bold text-[#DC2626]">{reportErrors.file}</span>
            )}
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

      {/* Modal: Inline Report Preview */}
      <ReportPreviewModal
        report={previewReport}
        onClose={() => setPreviewReport(null)}
        notify={notify}
      />
    </div>
  );
}
