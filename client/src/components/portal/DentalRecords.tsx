import React from 'react';
import { DentalRecord } from '../../types';
import { Activity, FileText, CheckCircle, Calendar, Stethoscope, Image as ImageIcon } from 'lucide-react';

interface DentalRecordsProps {
  records: DentalRecord[];
}

export const DentalRecords: React.FC<DentalRecordsProps> = ({ records }) => {
  if (records.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-xs space-y-3">
        <Activity className="w-12 h-12 text-slate-300 mx-auto" />
        <h3 className="text-base font-bold text-slate-800">No Clinical Records Found</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Your diagnostic history and digital dental notes will automatically populate after your first consultation.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Universal Tooth Chart Visual Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-dental-600" />
            <h3 className="text-base font-bold text-slate-900">Digital Odontogram & Tooth Map</h3>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-dental-50 text-dental-700 border border-dental-200">
            Universal Numbering System (1–32)
          </span>
        </div>

        {/* Interactive Stylized Dental Arch */}
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80">
          <p className="text-[11px] text-slate-500 uppercase tracking-wider font-bold mb-2 text-center">
            Upper Maxillary Arch (1 - 16) & Lower Mandibular Arch (17 - 32)
          </p>

          <div className="grid grid-cols-8 sm:grid-cols-16 gap-1 sm:gap-1.5 text-center">
            {[...Array(32)].map((_, i) => {
              const toothNum = i + 1;
              const hasRecord = records.some((r) => r.toothNumber === toothNum);

              return (
                <div
                  key={toothNum}
                  className={`p-2 rounded-xl text-center border transition-all ${
                    hasRecord
                      ? 'bg-dental-600 text-white font-bold border-dental-600 shadow-xs scale-105'
                      : 'bg-white text-slate-600 border-slate-200 text-xs'
                  }`}
                  title={hasRecord ? `Tooth #${toothNum}: Treatment on file` : `Tooth #${toothNum}: Healthy`}
                >
                  <span className="text-[10px] block opacity-70">T</span>
                  <span className="text-xs font-bold">{toothNum}</span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-center space-x-6 text-[11px] text-slate-500 mt-3">
            <span className="flex items-center">
              <span className="w-2.5 h-2.5 rounded-full bg-dental-600 mr-1.5" />
              Treated / Diagnostic Note
            </span>
            <span className="flex items-center">
              <span className="w-2.5 h-2.5 rounded-full bg-white border border-slate-300 mr-1.5" />
              Intact Natural Dentition
            </span>
          </div>
        </div>
      </div>

      {/* Clinical Notes Timeline */}
      <div className="space-y-4">
        {records.map((rec) => (
          <div
            key={rec.id}
            className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs hover:shadow-md transition-shadow space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-dental-50 text-dental-600 flex items-center justify-center font-bold text-sm">
                  #{rec.toothNumber || 'All'}
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">{rec.diagnosis}</h4>
                  <p className="text-xs text-slate-500">
                    Recorded by <strong className="text-slate-700">{rec.dentistName}</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-1.5 text-xs text-slate-500">
                <Calendar className="w-3.5 h-3.5 text-dental-500" />
                <span>{rec.recordedDate}</span>
              </div>
            </div>

            {/* Clinical Observations */}
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Clinical Examination</p>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                {rec.clinicalNotes}
              </p>
            </div>

            {/* Treatment Performed */}
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Treatment Executed</p>
              <p className="text-xs sm:text-sm font-semibold text-slate-900 flex items-center">
                <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 shrink-0" />
                {rec.treatmentPerformed}
              </p>
            </div>

            {/* X-ray Review Note */}
            {rec.xrayNote && (
              <div className="flex items-start space-x-2 text-xs text-cyanAccent-800 bg-cyanAccent-50/60 p-3 rounded-xl border border-cyanAccent-100">
                <ImageIcon className="w-4 h-4 text-cyanAccent-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold">Digital Radiograph / CBCT Diagnostic: </strong>
                  <span>{rec.xrayNote}</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

    </div>
  );
};
