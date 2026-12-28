import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCheck,
  Download,
  FileText,
  Lock,
  MessageSquarePlus,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Textarea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';

const STATUS_TABS = ['ALL', 'REQUESTED', 'ACCEPTED', 'COMPLETED', 'REJECTED'];

export function DoctorDashboard({ notify }) {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  // Patient Profile + Reports Modal
  const [patientModal, setPatientModal] = useState({
    open: false,
    profile: null,
    reports: [],
    loading: false,
  });

  // Doctor Notes & Completion Modal
  const [notesModal, setNotesModal] = useState({
    open: false,
    appointment: null,
    notes: [],
  });
  const [newNote, setNewNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  async function loadAppointments() {
    setLoading(true);
    try {
      const res = await api.listAppointments();
      setAppointments(res.appointments || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  async function handleStatusChange(appointmentId, nextStatus) {
    try {
      const res = await api.updateAppointmentStatus(appointmentId, nextStatus);
      setAppointments((prev) =>
        prev.map((a) => (a.id === appointmentId ? res.appointment : a))
      );
      if (notesModal.open && notesModal.appointment?.id === appointmentId) {
        setNotesModal((prev) => ({ ...prev, appointment: res.appointment }));
      }
      notify(`Appointment marked ${nextStatus}.`);
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function openPatientModal(patientId) {
    setPatientModal({ open: true, profile: null, reports: [], loading: true });
    try {
      const [profileRes, reportsRes] = await Promise.all([
        api.getPatientProfile(patientId),
        api.listReports(patientId),
      ]);
      setPatientModal({
        open: true,
        profile: profileRes.profile,
        reports: reportsRes.reports || [],
        loading: false,
      });
    } catch (err) {
      setPatientModal({ open: false, profile: null, reports: [], loading: false });
      notify(err.message, 'error');
    }
  }

  async function openNotesModal(appt) {
    try {
      const res = await api.getAppointmentNotes(appt.id);
      setNotesModal({ open: true, appointment: appt, notes: res.notes || [] });
      setNewNote('');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleAddNote(e) {
    e.preventDefault();
    if (!newNote.trim() || !notesModal.appointment) return;
    setSavingNote(true);
    try {
      const res = await api.addDoctorNote(notesModal.appointment.id, newNote.trim());
      setNotesModal((prev) => ({
        ...prev,
        notes: [...prev.notes, res.note],
        appointment: {
          ...prev.appointment,
          noteCount: Number(prev.appointment.noteCount || 0) + 1,
        },
      }));
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === notesModal.appointment.id
            ? { ...a, noteCount: Number(a.noteCount || 0) + 1 }
            : a
        )
      );
      setNewNote('');
      notify('Consultation note added.');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingNote(false);
    }
  }

  async function handleDeleteNote(noteId) {
    try {
      await api.deleteDoctorNote(noteId);
      setNotesModal((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => n.id !== noteId),
      }));
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === notesModal.appointment?.id
            ? { ...a, noteCount: Math.max(0, Number(a.noteCount || 1) - 1) }
            : a
        )
      );
      notify('Doctor note deleted.');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  const filteredAppointments =
    statusFilter === 'ALL'
      ? appointments
      : appointments.filter((a) => a.status === statusFilter);

  const requestedCount = appointments.filter((a) => a.status === 'REQUESTED').length;
  const acceptedCount = appointments.filter((a) => a.status === 'ACCEPTED').length;
  const completedCount = appointments.filter((a) => a.status === 'COMPLETED').length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Doctor Header & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge tone="DOCTOR">DOCTOR PORTAL</Badge>
            {user?.specialization && <Badge tone="NEUTRAL">{user.specialization}</Badge>}
          </div>
          <h1 className="font-display text-3xl font-extrabold text-[#1A1A1A] mt-2">
            {user?.name}
          </h1>
          <p className="text-sm text-[#4A4A4A]">
            Review appointment requests, inspect authorized patient profiles, and record notes.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="px-4 py-2.5 bg-[#FFC531]/30 border-2 border-[#1A1A1A] rounded-2xl shadow-[3px_3px_0_#1A1A1A]">
            <p className="text-[11px] font-extrabold text-[#4A4A4A] uppercase">Pending</p>
            <p className="font-display text-xl font-extrabold">{requestedCount}</p>
          </div>
          <div className="px-4 py-2.5 bg-[#6BCB77]/35 border-2 border-[#1A1A1A] rounded-2xl shadow-[3px_3px_0_#1A1A1A]">
            <p className="text-[11px] font-extrabold text-[#4A4A4A] uppercase">Accepted</p>
            <p className="font-display text-xl font-extrabold">{acceptedCount}</p>
          </div>
          <div className="px-4 py-2.5 bg-[#4D96FF]/25 border-2 border-[#1A1A1A] rounded-2xl shadow-[3px_3px_0_#1A1A1A]">
            <p className="text-[11px] font-extrabold text-[#4A4A4A] uppercase">Completed</p>
            <p className="font-display text-xl font-extrabold">{completedCount}</p>
          </div>
        </div>
      </div>

      {/* Appointment Queue */}
      <Card className="p-6">
        <CardHeader
          title="Appointment Requests & Schedule"
          subtitle="Patient health records unlock automatically once you accept an appointment."
          action={
            <div className="flex flex-wrap gap-1.5">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 border-[#1A1A1A] cursor-pointer transition-colors ${
                    statusFilter === tab
                      ? 'bg-[#1A1A1A] text-white'
                      : 'bg-[#FFFBF2] text-[#1A1A1A] hover:bg-[#FFC531]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          }
        />

        {loading ? (
          <p className="text-sm font-bold text-[#4A4A4A]">Loading appointments...</p>
        ) : filteredAppointments.length === 0 ? (
          <div className="p-8 text-center bg-[#FFFBF2] border-2 border-dashed border-[#1A1A1A]/30 rounded-2xl">
            <p className="font-bold text-[#1A1A1A]">No appointments in this view.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAppointments.map((appt) => {
              const hasAccess = appt.status === 'ACCEPTED' || appt.status === 'COMPLETED';
              const hasNotes = Number(appt.noteCount || 0) > 0;

              return (
                <div
                  key={appt.id}
                  className="p-4 sm:p-5 bg-[#FFFBF2] border-2 border-[#1A1A1A] rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display font-bold text-lg text-[#1A1A1A]">
                        {appt.patientName}
                      </span>
                      <Badge tone={appt.status}>{appt.status}</Badge>
                      {!hasAccess && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#4A4A4A]">
                          <Lock className="w-3.5 h-3.5" /> Profile locked until accepted
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-[#4A4A4A]">
                      {appt.patientEmail} • {new Date(appt.appointmentDate).toLocaleString()}
                    </p>
                    <p className="text-sm font-semibold text-[#1A1A1A]">Reason: {appt.reason}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {appt.status === 'REQUESTED' && (
                      <>
                        <Button
                          variant="mint"
                          size="sm"
                          onClick={() => handleStatusChange(appt.id, 'ACCEPTED')}
                        >
                          <Check className="w-4 h-4" /> Accept
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleStatusChange(appt.id, 'REJECTED')}
                        >
                          <X className="w-4 h-4" /> Reject
                        </Button>
                      </>
                    )}

                    {hasAccess && (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openPatientModal(appt.patientId)}
                        >
                          <UserCheck className="w-4 h-4" /> Profile & Reports
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openNotesModal(appt)}
                        >
                          <MessageSquarePlus className="w-4 h-4" /> Notes ({appt.noteCount || 0})
                        </Button>
                      </>
                    )}

                    {appt.status === 'ACCEPTED' && (
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={!hasNotes}
                        title={
                          hasNotes
                            ? 'Mark appointment completed'
                            : 'Add at least one doctor note before completing'
                        }
                        onClick={() => handleStatusChange(appt.id, 'COMPLETED')}
                      >
                        <CheckCheck className="w-4 h-4" /> Complete
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Patient Profile & Medical Reports Modal */}
      <Modal
        open={patientModal.open}
        onClose={() => setPatientModal({ open: false, profile: null, reports: [], loading: false })}
        title="Authorized Patient Record"
        subtitle="Accessible because you have an ACCEPTED or COMPLETED appointment."
      >
        {patientModal.loading ? (
          <p className="text-sm font-bold">Loading patient record...</p>
        ) : patientModal.profile ? (
          <div className="space-y-5">
            <div className="p-4 bg-white border-2 border-[#1A1A1A] rounded-2xl grid sm:grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs font-extrabold text-[#4A4A4A] uppercase">Patient Name</p>
                <p className="font-bold">{patientModal.profile.name}</p>
              </div>
              <div>
                <p className="text-xs font-extrabold text-[#4A4A4A] uppercase">Date of Birth</p>
                <p className="font-bold">
                  {patientModal.profile.dateOfBirth
                    ? String(patientModal.profile.dateOfBirth).slice(0, 10)
                    : 'Not provided'}
                </p>
              </div>
              <div>
                <p className="text-xs font-extrabold text-[#4A4A4A] uppercase">Blood Group</p>
                <p className="font-bold text-[#0D9488]">
                  {patientModal.profile.bloodGroup || 'Not provided'}
                </p>
              </div>
              <div>
                <p className="text-xs font-extrabold text-[#4A4A4A] uppercase">Allergies</p>
                <p className="font-bold">{patientModal.profile.allergies || 'None listed'}</p>
              </div>
            </div>

            <div>
              <h4 className="font-display font-bold text-base mb-2.5 flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#0D9488]" /> Uploaded Medical Reports
              </h4>
              {patientModal.reports.length === 0 ? (
                <p className="text-sm font-semibold text-[#4A4A4A]">
                  Patient has not uploaded any reports.
                </p>
              ) : (
                <div className="space-y-2">
                  {patientModal.reports.map((report) => (
                    <div
                      key={report.id}
                      className="p-3 bg-white border-2 border-[#1A1A1A] rounded-2xl flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-sm truncate">{report.title}</p>
                        <p className="text-xs text-[#4A4A4A] truncate">
                          {report.originalFilename} • {(report.fileSize / 1024).toFixed(0)} KB
                        </p>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => api.downloadReport(report.id, report.originalFilename)}
                      >
                        <Download className="w-4 h-4" /> Download
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Doctor Notes & Completion Modal */}
      <Modal
        open={notesModal.open}
        onClose={() => setNotesModal({ open: false, appointment: null, notes: [] })}
        title="Consultation Notes"
        subtitle={
          notesModal.appointment
            ? `Patient: ${notesModal.appointment.patientName} • Status: ${notesModal.appointment.status}`
            : ''
        }
      >
        <div className="space-y-5">
          <form onSubmit={handleAddNote} className="space-y-3">
            <Textarea
              label="Add Clinical Note"
              rows={3}
              required
              placeholder="Diagnosis, vitals, prescription, or follow-up instructions..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button type="submit" variant="primary" disabled={savingNote}>
                {savingNote ? 'Saving Note...' : 'Add Note'}
              </Button>
              {notesModal.appointment?.status === 'ACCEPTED' && (
                <Button
                  type="button"
                  variant="mint"
                  disabled={notesModal.notes.length === 0}
                  onClick={() => handleStatusChange(notesModal.appointment.id, 'COMPLETED')}
                >
                  <CheckCheck className="w-4 h-4" /> Mark Completed
                </Button>
              )}
            </div>
          </form>

          <div className="space-y-2.5 pt-3 border-t-2 border-[#1A1A1A]/15">
            {notesModal.notes.length === 0 ? (
              <p className="text-sm font-semibold text-[#4A4A4A]">
                Add at least one note above before marking this appointment COMPLETED.
              </p>
            ) : (
              notesModal.notes.map((n) => (
                <div key={n.id} className="p-3.5 bg-white border-2 border-[#1A1A1A] rounded-2xl">
                  <div className="flex items-center justify-between text-xs font-extrabold text-[#4A4A4A] mb-1">
                    <span>{new Date(n.createdAt).toLocaleString()}</span>
                    {notesModal.appointment?.status !== 'COMPLETED' && (
                      <button
                        type="button"
                        onClick={() => handleDeleteNote(n.id)}
                        className="p-1 rounded-lg hover:bg-[#FF6B6B] cursor-pointer"
                        title="Delete note"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-[#1A1A1A] whitespace-pre-wrap">
                    {n.note}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
