import React, { useState, useEffect } from 'react';
import { Appointment, AvailableSlot } from '../../types';
import { useClinicStore } from '../../store/useClinicStore';
import { api } from '../../services/api';
import { X, Calendar, Clock, Loader2, AlertCircle } from 'lucide-react';

interface RescheduleModalProps {
  appointment: Appointment;
  onClose: () => void;
  onSuccess: () => void;
}

export const RescheduleModal: React.FC<RescheduleModalProps> = ({
  appointment,
  onClose,
  onSuccess,
}) => {
  const { rescheduleAppointment } = useClinicStore();

  const [newDate, setNewDate] = useState(() => {
    const d = new Date(new Date().toLocaleDateString('sv-SE', { timeZone: 'Africa/Cairo' }) + 'T12:00:00');
    d.setDate(d.getDate() + 2);
    return d.toLocaleDateString('sv-SE');
  });
  const [newSlot, setNewSlot] = useState('');
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!newDate || !appointment.dentistId) return;

    let isMounted = true;
    setLoadingSlots(true);
    setError(null);
    setNewSlot('');

    api.getAvailableSlots(appointment.dentistId, newDate, appointment.durationMinutes)
      .then((data) => {
        if (isMounted) {
          setSlots(data);
          setLoadingSlots(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || 'Failed to fetch slots');
          setLoadingSlots(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [newDate, appointment.dentistId, appointment.durationMinutes]);

  const handleReschedule = async () => {
    if (!newDate || !newSlot) {
      setError('Please select both a date and an available slot');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await rescheduleAppointment(appointment.id, newDate, newSlot, appointment.dentistId);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to reschedule');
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
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-dental-600">
              Reschedule Appointment
            </span>
            <h3 className="text-xl font-bold text-slate-900 mt-1">
              {appointment.serviceName}
            </h3>
            <p className="text-xs text-slate-500">
              Doctor: {appointment.dentistName} • Ref: {appointment.bookingReference}
            </p>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
            <span className="text-slate-500">Current Booking: </span>
            <strong className="text-slate-900">{appointment.appointmentDate} at {appointment.timeSlot}</strong>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* New Date Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select New Date
            </label>
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              min={new Date().toLocaleDateString('sv-SE', { timeZone: 'Africa/Cairo' })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-500"
            />
          </div>

          {/* New Time Slot Grid */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Select Available Slot
            </label>

            {loadingSlots ? (
              <div className="py-8 flex items-center justify-center space-x-2 text-slate-400 text-xs">
                <Loader2 className="w-4 h-4 animate-spin text-dental-600" />
                <span>Checking available slots...</span>
              </div>
            ) : slots.length === 0 ? (
              <p className="text-xs text-slate-400 py-3">No available slots for this date.</p>
            ) : (
              <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto p-1">
                {slots.map((slot) => {
                  const isSelected = newSlot === slot.time;
                  return (
                    <button
                      key={slot.time}
                      type="button"
                      disabled={!slot.isAvailable}
                      onClick={() => setNewSlot(slot.time)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold text-center transition ${
                        isSelected
                          ? 'bg-dental-600 text-white shadow-md'
                          : slot.isAvailable
                          ? 'bg-dental-50 text-dental-800 border border-dental-200 hover:bg-dental-100'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed opacity-50'
                      }`}
                    >
                      {slot.formattedTime}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="pt-3 flex items-center gap-3 border-t border-slate-100">
            <button
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleReschedule}
              disabled={submitting || !newSlot}
              className="flex-1 py-3 rounded-xl bg-dental-600 text-white font-bold text-xs hover:bg-dental-700 disabled:opacity-50 transition shadow-md"
            >
              {submitting ? 'Saving...' : 'Confirm New Time'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
