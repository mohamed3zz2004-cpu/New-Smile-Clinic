import React from 'react';
import { Invoice } from '../../types';
import { useClinicStore } from '../../store/useClinicStore';
import { translations, formatPrice } from '../../i18n/translations';
import { CreditCard } from 'lucide-react';

interface PatientInvoicesProps {
  invoices: Invoice[];
}

export const PatientInvoices: React.FC<PatientInvoicesProps> = ({ invoices }) => {
  const { language, currency } = useClinicStore();
  const t = translations[language];

  if (invoices.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-xs space-y-3">
        <CreditCard className="w-12 h-12 text-slate-300 mx-auto" />
        <h3 className="text-base font-bold text-slate-800">
          {language === 'ar' ? 'لا توجد فواتير مسجلة' : 'No Invoices on Record'}
        </h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          {language === 'ar' ? 'يتم إصدار الفواتير وسندات الدفع تلقائياً عند إجراء الكشف أو العمليات.' : 'Statements and payment receipts will be generated here upon scheduling or completing procedures.'}
        </p>
      </div>
    );
  }

  const totalOutstanding = invoices.reduce(
    (sum, inv) => sum + Math.max(0, inv.totalAmount - inv.paidAmount),
    0
  );

  return (
    <div className="space-y-6">
      
      {/* Financial Summary Capsule */}
      <div className="bg-gradient-to-r from-slate-900 to-dental-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-cyanAccent-400">
            {t.portal.accountBalance}
          </span>
          <h3 className="text-3xl font-black mt-1">
            {formatPrice(totalOutstanding, currency, language)}
          </h3>
          <p className="text-xs text-slate-300 mt-1">
            {totalOutstanding > 0 
              ? (language === 'ar' ? 'رصيد مستحق مطلوب سداده أو تغطيته بالتأمين' : 'Outstanding balance awaiting insurance or patient copay')
              : (language === 'ar' ? 'تمت تسوية جميع الفواتير. الرصيد الحالي 0' : 'All invoices settled. Zero balance.')
            }
          </p>
        </div>

      </div>

      {/* Invoices List */}
      <div className="space-y-4">
        {invoices.map((inv) => {
          const balance = inv.totalAmount - inv.paidAmount;
          const isPaid = inv.paymentStatus === 'Paid';
          const isPartial = inv.paymentStatus === 'Partial';

          const statusBadgeText = isPaid 
            ? t.portal.statusPaid 
            : isPartial 
            ? t.portal.statusPartial 
            : t.portal.statusUnpaid;

          return (
            <div
              key={inv.id}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs hover:shadow-md transition-shadow space-y-4"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center space-x-2 rtl:space-x-reverse">
                    <h4 className="text-base font-bold text-slate-900" dir="ltr">{inv.invoiceNumber}</h4>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      isPaid ? 'badge-paid' : isPartial ? 'badge-partial' : 'badge-unpaid'
                    }`}>
                      {statusBadgeText}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {language === 'ar' ? 'تاريخ الإصدار:' : 'Issued:'} {inv.issuedDate} • {language === 'ar' ? 'تاريخ الاستحقاق:' : 'Due:'} {inv.dueDate}
                  </p>
                </div>

                <div className="text-left sm:text-right rtl:sm:text-left">
                  <p className="text-xl font-black text-slate-900">{formatPrice(inv.totalAmount, currency, language)}</p>
                  {inv.insuranceCoverage > 0 && (
                    <p className="text-[11px] text-emerald-600 font-medium">
                      {language === 'ar' ? 'تغطية التأمين:' : 'Insurance covered'} {formatPrice(inv.insuranceCoverage, currency, language)}
                    </p>
                  )}
                </div>
              </div>

              {/* Line Items */}
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {language === 'ar' ? 'بيان بنود الكشف والعلاج' : 'Itemized Dental Charges'}
                </p>
                <div className="divide-y divide-slate-100 bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  {inv.items.map((item) => (
                    <div key={item.id} className="py-2 flex justify-between text-xs">
                      <span className="font-medium text-slate-800">{item.description} (x{item.quantity})</span>
                      <span className="font-bold text-slate-900">{formatPrice(item.total, currency, language)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Breakdown */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50/60 p-3.5 rounded-xl border border-slate-100">
                <div>
                  <span className="text-slate-500 block">{language === 'ar' ? 'المجموع الفرعي:' : 'Subtotal:'}</span>
                  <span className="font-semibold text-slate-800">{formatPrice(inv.subtotal, currency, language)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">{language === 'ar' ? 'تغطية التأمين:' : 'Insurance Benefit:'}</span>
                  <span className="font-semibold text-emerald-600">-{formatPrice(inv.insuranceCoverage, currency, language)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">{language === 'ar' ? 'المدفوع حتى الآن:' : 'Paid to Date:'}</span>
                  <span className="font-semibold text-slate-800">{formatPrice(inv.paidAmount, currency, language)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">{language === 'ar' ? 'المتبقي للسداد:' : 'Remaining Due:'}</span>
                  <span className={`font-bold ${balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {formatPrice(balance, currency, language)}
                  </span>
                </div>
              </div>

              {!isPaid && (
                <p className="text-xs text-slate-600">
                  {language === 'ar' ? 'تواصل مع العيادة لإتمام السداد.' : 'Contact the clinic to arrange payment.'}
                </p>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};
