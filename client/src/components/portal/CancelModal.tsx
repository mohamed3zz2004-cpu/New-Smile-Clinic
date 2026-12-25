import React, { useState } from 'react';
import { Appointment } from '../../types';
import { useClinicStore } from '../../store/useClinicStore';
import { X, AlertTriangle } from 'lucide-react';

interface CancelModalProps {
  appointment: Appointment;
  onClose: () => void;
  onSuccess: () => void;
}

export const CancelModal: React.FC<CancelModalProps> = ({
  appointment,
  onClose,
  onSuccess,
}) => {
  const { updateAppointmentStatus } = useClinicStore();
  const [reason, setReason] = useState('Schedule Conflict');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const reasons = [
    'Schedule Conflict',
    'Feeling Unwell / Symptoms Resolved',
    'Financial / Insurance Delay',
    'Need to Change Doctor',
    'Other Personal Reasons',
  ];

  const handleConfirmCancel = async () => {
    setSubmitting(true);
    try {
      const fullReason = notes ? `${reason}: ${notes}` : reason;
      await updateAppointmentStatus(appointment.id, 'Cancelled', fullReason);
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div 
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
    >
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">
            <AlertTriangle className="w-6 h-6" />
          </div>

          <div>
            <h3 className="text-xl font-bold text-slate-900">
              Cancel Appointment?
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              You are about to release your reserved time slot for <strong>{appointment.serviceName}</strong> on {appointment.appointmentDate} at {appointment.timeSlot}.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Please tell us the reason for cancellation:
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-rose-400"
            >
              {reasons.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Additional Feedback (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any details you'd like our care team to know..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </div>

          <div className="pt-3 flex items-center gap-3 border-t border-slate-100">
            <button
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition"
            >
              Keep Appointment
            </button>
            <button
              onClick={handleConfirmCancel}
              disabled={submitting}
              className="flex-1 py-3 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 disabled:opacity-50 transition shadow-md shadow-rose-600/20"
            >
              {submitting ? 'Cancelling...' : 'Yes, Cancel'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
