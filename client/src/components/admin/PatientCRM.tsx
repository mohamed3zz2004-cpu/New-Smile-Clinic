import React, { useState, useEffect } from 'react';
import { Patient, Appointment, Invoice, DentalRecord } from '../../types';
import { api } from '../../services/api';
import { 
  Users, 
  Search, 
  Phone, 
  Mail, 
  Calendar, 
  ShieldAlert, 
  FileText, 
  X, 
  ChevronRight,
  Plus,
  Activity,
  CreditCard 
} from 'lucide-react';

export const PatientCRM: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatientDetail, setSelectedPatientDetail] = useState<(Patient & { appointments: Appointment[]; records: DentalRecord[]; invoices: Invoice[] }) | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    api.getPatients().then(setPatients).catch(console.error);
  }, []);

  const filteredPatients = patients.filter((p) => {
    const full = `${p.firstName} ${p.lastName} ${p.email} ${p.phone} ${p.insuranceProvider || ''}`.toLowerCase();
    return full.includes(searchTerm.toLowerCase());
  });

  const handleOpenPatientDossier = (patientId: string) => {
    setLoadingDetails(true);
    api.getPatientById(patientId)
      .then((data) => {
        setSelectedPatientDetail(data);
        setLoadingDetails(false);
      })
      .catch((err) => {
        console.error(err);
        setLoadingDetails(false);
      });
  };

  return (
    <div className="space-y-6">
      
      {/* Top Search Header */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search patients by name, email, phone, or insurance..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-dental-400"
          />
        </div>

        <div className="text-xs text-slate-500 font-semibold">
          Showing {filteredPatients.length} Registered Patients
        </div>
      </div>

      {/* Patient Directory Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-400 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
                <th className="py-3.5 px-6">Patient Name</th>
                <th className="py-3.5 px-6">Contact Info</th>
                <th className="py-3.5 px-6">Insurance Carrier</th>
                <th className="py-3.5 px-6">Allergy Alerts</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredPatients.map((patient) => (
                <tr 
                  key={patient.id} 
                  className="hover:bg-dental-50/40 transition-colors cursor-pointer"
                  onClick={() => handleOpenPatientDossier(patient.id)}
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 rounded-xl bg-dental-100 text-dental-700 font-bold flex items-center justify-center text-xs">
                        {patient.firstName[0]}{patient.lastName[0]}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{patient.firstName} {patient.lastName}</p>
                        <p className="text-[11px] text-slate-400">DOB: {patient.dateOfBirth} ({patient.gender})</p>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-6">
                    <p className="font-medium text-slate-800">{patient.email}</p>
                    <p className="text-[11px] text-slate-500">{patient.phone}</p>
                  </td>

                  <td className="py-4 px-6">
                    <span className="font-semibold text-slate-800">
                      {patient.insuranceProvider || 'Self-Pay'}
                    </span>
                    {patient.insurancePolicyNo && (
                      <p className="text-[10px] text-slate-400">{patient.insurancePolicyNo}</p>
                    )}
                  </td>

                  <td className="py-4 px-6">
                    {patient.allergies && patient.allergies.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {patient.allergies.map((a, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            {a}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-400 text-xs">None recorded</span>
                    )}
                  </td>

                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenPatientDossier(patient.id);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-dental-600 hover:text-white text-slate-700 text-xs font-semibold transition inline-flex items-center"
                    >
                      <span>View Dossier</span>
                      <ChevronRight className="w-3.5 h-3.5 ml-1" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Patient Dossier Modal / Drawer */}
      {selectedPatientDetail && (
        <div 
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto"
        >
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl relative my-8 animate-in fade-in zoom-in-95">
            <button
              onClick={() => setSelectedPatientDetail(null)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-6">
              
              {/* Header */}
              <div className="flex items-start space-x-4 border-b border-slate-100 pb-4">
                <div className="w-14 h-14 rounded-2xl bg-dental-600 text-white font-black text-xl flex items-center justify-center shadow-md">
                  {selectedPatientDetail.firstName[0]}{selectedPatientDetail.lastName[0]}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-xl font-bold text-slate-900">
                      {selectedPatientDetail.firstName} {selectedPatientDetail.lastName}
                    </h3>
                    <span className="text-xs px-2 py-0.5 rounded-full font-mono bg-slate-100 text-slate-600">
                      {selectedPatientDetail.id}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedPatientDetail.email} • {selectedPatientDetail.phone} • DOB: {selectedPatientDetail.dateOfBirth}
                  </p>
                </div>
              </div>

              {/* Patient Dossier Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-slate-400 block font-semibold uppercase tracking-wider text-[10px]">
                    Insurance & Billing
                  </span>
                  <p className="font-bold text-slate-900 mt-1">
                    {selectedPatientDetail.insuranceProvider || 'Self-Pay'}
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    {selectedPatientDetail.insurancePolicyNo || 'No ID on file'}
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-slate-400 block font-semibold uppercase tracking-wider text-[10px]">
                    Medical Notes & Conditions
                  </span>
                  <p className="text-slate-700 mt-1 leading-relaxed">
                    {selectedPatientDetail.medicalNotes || 'No special conditions reported.'}
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-slate-400 block font-semibold uppercase tracking-wider text-[10px]">
                    Emergency Contact
                  </span>
                  <p className="font-bold text-slate-900 mt-1">
                    {selectedPatientDetail.emergencyContactName || 'None listed'}
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    {selectedPatientDetail.emergencyContactPhone || ''}
                  </p>
                </div>
              </div>

              {/* Patient Appointments History in Dossier */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Appointment History ({selectedPatientDetail.appointments.length})
                </h4>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden max-h-48 overflow-y-auto">
                  {selectedPatientDetail.appointments.map((apt) => (
                    <div key={apt.id} className="p-3 bg-white flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-slate-800">{apt.serviceName}</span>
                        <p className="text-slate-400 text-[11px]">with {apt.dentistName} on {apt.appointmentDate} @ {apt.timeSlot}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        apt.status === 'Confirmed' ? 'badge-confirmed' :
                        apt.status === 'Pending' ? 'badge-pending' :
                        apt.status === 'Completed' ? 'badge-completed' : 'badge-cancelled'
                      }`}>
                        {apt.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Clinical Dental Records in Dossier */}
              {selectedPatientDetail.records && selectedPatientDetail.records.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Treatment & Diagnostic Logs ({selectedPatientDetail.records.length})
                  </h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {selectedPatientDetail.records.map((rec) => (
                      <div key={rec.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                        <div className="flex justify-between font-bold text-slate-900">
                          <span>Tooth #{rec.toothNumber || 'General'}: {rec.diagnosis}</span>
                          <span className="text-slate-400 font-normal">{rec.recordedDate}</span>
                        </div>
                        <p className="text-slate-600 mt-1">{rec.clinicalNotes}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setSelectedPatientDetail(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                >
                  Close Dossier
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};
