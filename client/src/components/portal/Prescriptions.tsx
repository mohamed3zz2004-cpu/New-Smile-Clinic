import React from 'react';
import { DentalRecord } from '../../types';
import { Pill, AlertCircle, Clock, CheckCircle2, ShieldCheck, Printer } from 'lucide-react';

interface PrescriptionsProps {
  records: DentalRecord[];
}

export const Prescriptions: React.FC<PrescriptionsProps> = ({ records }) => {
  // Flatten all prescriptions from dental records
  const allPrescriptions = records.flatMap((r) =>
    r.prescriptions.map((p) => ({
      ...p,
      recordDate: r.recordedDate,
      dentistName: r.dentistName,
      diagnosis: r.diagnosis,
    }))
  );

  if (allPrescriptions.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-xs space-y-3">
        <Pill className="w-12 h-12 text-slate-300 mx-auto" />
        <h3 className="text-base font-bold text-slate-800">No Active Prescriptions</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          You currently have no active pharmaceutical scripts on file. Any postoperative antibiotics or analgesics will appear here.
        </p>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner with Print */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Active & Historical Dental Prescriptions</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Verified by New Smile Dental Electronic Prescribing Service (e-Rx)
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="inline-flex items-center px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition"
        >
          <Printer className="w-4 h-4 mr-1.5" />
          <span>Print RX Summary</span>
        </button>
      </div>

      {/* Prescription Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {allPrescriptions.map((rx, idx) => (
          <div
            key={idx}
            className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs hover:border-dental-300 transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="w-10 h-10 rounded-xl bg-dental-50 text-dental-600 flex items-center justify-center">
                    <Pill className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900">{rx.medicine}</h4>
                    <p className="text-xs text-dental-600 font-semibold">{rx.dosage}</p>
                  </div>
                </div>

                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  e-Prescribed
                </span>
              </div>

              {/* Instructions Capsule */}
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1 text-xs">
                <p className="text-slate-800 font-medium">
                  <strong>Directions: </strong> {rx.frequency} for {rx.duration}
                </p>
                <p className="text-slate-500 italic">
                  <strong>Notes: </strong> {rx.instructions}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span>Prescribing Doctor: <strong className="text-slate-600">{rx.dentistName}</strong></span>
              <span>{rx.recordDate}</span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
