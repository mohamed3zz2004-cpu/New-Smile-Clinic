import React, { useEffect, useState } from 'react';
import { Invoice, Patient, Service } from '../../types';
import { useClinicStore } from '../../store/useClinicStore';
import { api } from '../../services/api';
import { translations, formatPrice } from '../../i18n/translations';
import { 
  CreditCard, 
  DollarSign, 
  Plus, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  X, 
  Trash2,
  FileText 
} from 'lucide-react';

interface BillingModuleProps {
  invoices: Invoice[];
  patients: Patient[];
  services: Service[];
}

export const BillingModule: React.FC<BillingModuleProps> = ({
  invoices,
  patients,
  services,
}) => {
  const { refreshInvoices, recordInvoicePayment, addToast, language, currency } = useClinicStore();
  const t = translations[language];

  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Create Invoice Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id || '');
  useEffect(() => {
    if (!selectedPatientId && patients.length) setSelectedPatientId(patients[0].id);
  }, [patients, selectedPatientId]);
  const [invoiceItems, setInvoiceItems] = useState([
    { description: 'Dental Consultation & Oral Examination', quantity: 1, unitPrice: 150, total: 150 },
  ]);
  const [taxAmount, setTaxAmount] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [insuranceCoverage, setInsuranceCoverage] = useState(0);
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });
  const [submittingInvoice, setSubmittingInvoice] = useState(false);

  // Record Payment Modal State
  const [payingInvoice, setPayingInvoice] = useState<Invoice | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [submittingPayment, setSubmittingPayment] = useState(false);

  // Financial Metrics
  const totalBilled = invoices.reduce((sum, i) => sum + i.totalAmount, 0);
  const totalCollected = invoices.reduce((sum, i) => sum + i.paidAmount, 0);
  const totalOutstanding = invoices.reduce((sum, i) => sum + (i.totalAmount - i.paidAmount), 0);

  const filteredInvoices = invoices.filter((inv) => {
    const matchesStatus = filterStatus === 'all' || inv.paymentStatus.toLowerCase() === filterStatus.toLowerCase();
    const matchesSearch = inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          inv.patientName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Invoice Items Builder Helpers
  const handleAddItem = () => {
    setInvoiceItems([...invoiceItems, { description: 'Dental Procedure', quantity: 1, unitPrice: 100, total: 100 }]);
  };

  const handleRemoveItem = (index: number) => {
    setInvoiceItems(invoiceItems.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: string, val: any) => {
    const next = [...invoiceItems];
    const item = { ...next[index], [field]: val };
    item.total = item.quantity * item.unitPrice;
    next[index] = item;
    setInvoiceItems(next);
  };

  const handleSelectPredefinedService = (serviceId: string) => {
    const s = services.find((srv) => srv.id === serviceId);
    if (s) {
      setInvoiceItems([...invoiceItems, { description: s.name, quantity: 1, unitPrice: s.price, total: s.price }]);
    }
  };

  const calculateSubtotal = () => invoiceItems.reduce((sum, item) => sum + item.total, 0);

  const handleCreateInvoiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId || invoiceItems.length === 0) return;

    setSubmittingInvoice(true);
    try {
      await api.createInvoice({
        patientId: selectedPatientId,
        items: invoiceItems,
        taxAmount,
        discountAmount,
        insuranceCoverage,
        dueDate,
      });

      addToast({
        type: 'success',
        title: 'Invoice Generated',
        message: 'New billing statement has been issued to the patient.',
      });

      await refreshInvoices();
      setShowCreateModal(false);
      // Reset form
      setInvoiceItems([{ description: 'Dental Consultation', quantity: 1, unitPrice: 150, total: 150 }]);
    } catch (err: any) {
      console.error(err);
      addToast({
        type: 'error',
        title: 'Failed to create invoice',
        message: err.message || 'Error occurred',
      });
    } finally {
      setSubmittingInvoice(false);
    }
  };

  const handleRecordPaymentSubmit = async () => {
    if (!payingInvoice || paymentAmount <= 0) return;

    setSubmittingPayment(true);
    try {
      await recordInvoicePayment(payingInvoice.id, paymentAmount, paymentMethod);
      setPayingInvoice(null);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingPayment(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Financial KPIs Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            {language === 'ar' ? 'إجمالي الفواتير الصادرة' : 'Total Billed Revenue'}
          </p>
          <h3 className="text-3xl font-black text-slate-900 mt-1">{formatPrice(totalBilled, currency, language)}</h3>
          <p className="text-xs text-slate-500 mt-1">
            {language === 'ar' ? 'إجمالي خطط وتكلفة العلاج المسجلة' : 'Total clinical treatment plans issued'}
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            {language === 'ar' ? 'المدفوعات المحصلة' : 'Collected Payments'}
          </p>
          <h3 className="text-3xl font-black text-emerald-600 mt-1">{formatPrice(totalCollected, currency, language)}</h3>
          <p className="text-xs text-slate-500 mt-1">
            {totalBilled > 0 ? `${Math.round((totalCollected / totalBilled) * 100)}% ${language === 'ar' ? 'نسبة التحصيل' : 'realization rate'}` : (language === 'ar' ? 'أموال مستقرة' : 'Settled funds')}
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            {language === 'ar' ? 'الأرصدة والمستحقات المتبقية' : 'Outstanding Accounts Due'}
          </p>
          <h3 className="text-3xl font-black text-rose-600 mt-1">{formatPrice(totalOutstanding, currency, language)}</h3>
          <p className="text-xs text-slate-500 mt-1">
            {language === 'ar' ? 'مستحقات كشوفات وتأمينات قيد التحصيل' : 'Unsettled copays and insurance balances'}
          </p>
        </div>
      </div>

      {/* Action and Filter Bar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search invoice # or patient..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-dental-400"
          />
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="text-xs font-semibold text-slate-800 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-dental-400"
          >
            <option value="all">All Payment Statuses</option>
            <option value="paid">Paid</option>
            <option value="partial">Partial</option>
            <option value="unpaid">Unpaid</option>
          </select>

          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center px-4 py-2 rounded-xl bg-dental-600 text-white font-bold text-xs hover:bg-dental-700 transition shadow-sm whitespace-nowrap"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            <span>Create New Invoice</span>
          </button>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-400 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
                <th className="py-3.5 px-6">Invoice #</th>
                <th className="py-3.5 px-6">Patient</th>
                <th className="py-3.5 px-6">Issued Date</th>
                <th className="py-3.5 px-6">Total Amount</th>
                <th className="py-3.5 px-6">Paid / Balance</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredInvoices.map((inv) => {
                const balance = inv.totalAmount - inv.paidAmount;
                const isPaid = inv.paymentStatus === 'Paid';
                const isPartial = inv.paymentStatus === 'Partial';

                return (
                  <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-6 font-mono font-bold text-slate-900">
                      {inv.invoiceNumber}
                    </td>

                    <td className="py-4 px-6">
                      <p className="font-bold text-slate-900">{inv.patientName}</p>
                      <p className="text-[11px] text-slate-400">Due: {inv.dueDate}</p>
                    </td>

                    <td className="py-4 px-6 text-slate-600">
                      {inv.issuedDate}
                    </td>

                    <td className="py-4 px-6 font-bold text-slate-900">
                      {formatPrice(inv.totalAmount, currency, language)}
                    </td>

                    <td className="py-4 px-6">
                      <span className="font-semibold text-emerald-600">{formatPrice(inv.paidAmount, currency, language)}</span>
                      {balance > 0 && (
                        <span className="text-rose-600 font-bold ml-1 text-xs">
                          ({language === 'ar' ? 'المتبقي:' : 'Due:'} {formatPrice(balance, currency, language)})
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        isPaid ? 'badge-paid' : isPartial ? 'badge-partial' : 'badge-unpaid'
                      }`}>
                        {inv.paymentStatus}
                      </span>
                    </td>

                    <td className="py-4 px-6 text-right">
                      {!isPaid && (
                        <button
                          onClick={() => {
                            setPayingInvoice(inv);
                            setPaymentAmount(balance);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-dental-50 hover:bg-dental-600 hover:text-white text-dental-700 text-xs font-semibold transition"
                        >
                          Record Payment
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Create New Invoice */}
      {showCreateModal && (
        <div 
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto"
        >
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative my-8 animate-in fade-in zoom-in-95">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>

            <form onSubmit={handleCreateInvoiceSubmit} className="space-y-5">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Issue New Patient Invoice</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Generate itemized billing statement and insurance copay calculation.
                </p>
              </div>

              {/* Patient Selection & Due Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Select Patient *
                  </label>
                  <select
                    value={selectedPatientId}
                    onChange={(e) => setSelectedPatientId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-dental-400"
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.firstName} {p.lastName} ({p.insuranceProvider || 'Self-Pay'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Due Date *
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-400"
                  />
                </div>
              </div>

              {/* Predefined Service Quick Add */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Quick Add Catalog Procedure
                </label>
                <select
                  onChange={(e) => {
                    if (e.target.value) handleSelectPredefinedService(e.target.value);
                  }}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs bg-slate-50 focus:outline-none"
                  defaultValue=""
                >
                  <option value="" disabled>-- Select service to insert as line item --</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (${s.price})
                    </option>
                  ))}
                </select>
              </div>

              {/* Line Items Builder */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Itemized Services & Charges
                  </span>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="text-xs font-bold text-dental-600 hover:text-dental-800 flex items-center"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    <span>Add Custom Row</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto p-1">
                  {invoiceItems.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                        placeholder="Description"
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                      />
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) => handleItemChange(idx, 'quantity', Number(e.target.value))}
                        className="w-16 px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-center"
                        title="Quantity"
                      />
                      <input
                        type="number"
                        min={0}
                        value={item.unitPrice}
                        onChange={(e) => handleItemChange(idx, 'unitPrice', Number(e.target.value))}
                        className="w-24 px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-right"
                        title="Unit Price ($)"
                      />
                      <span className="w-20 font-bold text-slate-900 text-right">
                        ${item.total}
                      </span>
                      {invoiceItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Adjustments (Insurance, Discounts, Total) */}
              <div className="grid grid-cols-3 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div>
                  <label className="block text-slate-500 font-semibold mb-1">Insurance Copay ($)</label>
                  <input
                    type="number"
                    min={0}
                    value={insuranceCoverage}
                    onChange={(e) => setInsuranceCoverage(Number(e.target.value))}
                    className="w-full p-2 rounded-lg border border-slate-300 text-xs text-emerald-700 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-semibold mb-1">Courtesy Discount ($)</label>
                  <input
                    type="number"
                    min={0}
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(Number(e.target.value))}
                    className="w-full p-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-semibold mb-1">Net Patient Total</label>
                  <p className="text-lg font-black text-slate-900 mt-1">
                    ${Math.max(0, calculateSubtotal() - insuranceCoverage - discountAmount).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingInvoice || invoiceItems.length === 0}
                  className="px-6 py-2.5 rounded-xl bg-dental-600 text-white font-bold text-xs hover:bg-dental-700 disabled:opacity-50 transition shadow-sm"
                >
                  {submittingInvoice ? 'Generating...' : 'Save & Issue Invoice'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Modal: Record Payment */}
      {payingInvoice && (
        <div 
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95">
            <button
              onClick={() => setPayingInvoice(null)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-dental-600">
                <CreditCard className="w-6 h-6" />
                <h3 className="text-xl font-bold text-slate-900">Record Patient Payment</h3>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1">
                <p><strong>Invoice: </strong>{payingInvoice.invoiceNumber}</p>
                <p><strong>Patient: </strong>{payingInvoice.patientName}</p>
                <p><strong>Outstanding Balance: </strong>${payingInvoice.totalAmount - payingInvoice.paidAmount}</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Amount Received ($)
                </label>
                <input
                  type="number"
                  min={1}
                  max={payingInvoice.totalAmount - payingInvoice.paidAmount}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-dental-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Tender
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white focus:outline-none"
                >
                  <option value="Credit Card">Credit Card</option>
                  <option value="Debit Card">Debit Card</option>
                  <option value="Cash">Cash Tender</option>
                  <option value="Insurance Direct Wire">Insurance Direct Wire</option>
                  <option value="CareCredit">CareCredit Medical Loan</option>
                </select>
              </div>

              <div className="pt-3 flex items-center gap-3 border-t border-slate-100">
                <button
                  onClick={() => setPayingInvoice(null)}
                  className="flex-1 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRecordPaymentSubmit}
                  disabled={submittingPayment || paymentAmount <= 0}
                  className="flex-1 py-3 rounded-xl bg-dental-600 text-white font-bold text-xs hover:bg-dental-700 disabled:opacity-50 transition shadow-md"
                >
                  {submittingPayment ? 'Processing...' : 'Apply Payment'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
