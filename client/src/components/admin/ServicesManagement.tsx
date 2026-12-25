import React, { useState } from 'react';
import { useClinicStore } from '../../store/useClinicStore';
import { translations, formatPrice, isConsultationService } from '../../i18n/translations';
import { Service } from '../../types';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Clock, 
  Coins, 
  Search, 
  Check, 
  X, 
  CheckCircle2, 
  SlidersHorizontal,
  Sparkles,
  Layers,
  Save,
  AlertCircle
} from 'lucide-react';

export const ServicesManagement: React.FC = () => {
  const { 
    services, 
    createService, 
    updateService, 
    deleteService, 
    language, 
    currency 
  } = useClinicStore();
  const t = translations[language];

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState<{
    name: string;
    nameAr: string;
    category: Service['category'];
    categoryAr: string;
    price: number;
    durationMinutes: number;
    recoveryDays: number;
    description: string;
    descriptionAr: string;
    benefitsTextAr: string;
    isActive: boolean;
  }>({
    name: '',
    nameAr: '',
    category: 'Preventative',
    categoryAr: 'وقائي وفحص',
    price: 500,
    durationMinutes: 30,
    recoveryDays: 0,
    description: '',
    descriptionAr: '',
    benefitsTextAr: '',
    isActive: true,
  });

  const categories = [
    { key: 'all', labelAr: 'جميع الخدمات', labelEn: 'All Services' },
    { key: 'Preventative', labelAr: 'وقائي وفحص', labelEn: 'Preventative' },
    { key: 'Cosmetic', labelAr: 'تجميلي', labelEn: 'Cosmetic' },
    { key: 'Restorative', labelAr: 'حشوات وتركيبات', labelEn: 'Restorative' },
    { key: 'Orthodontics', labelAr: 'تقويم الأسنان', labelEn: 'Orthodontics' },
    { key: 'Surgical', labelAr: 'جراحة وزراعة', labelEn: 'Surgical' },
  ];

  const filteredServices = services.filter((srv) => {
    const matchCat = selectedCategory === 'all' || srv.category.toLowerCase() === selectedCategory.toLowerCase() || (srv.categoryAr && srv.categoryAr === selectedCategory);
    const q = searchQuery.toLowerCase().trim();
    const matchQuery = !q || 
      srv.name.toLowerCase().includes(q) || 
      (srv.nameAr && srv.nameAr.toLowerCase().includes(q)) ||
      (srv.description && srv.description.toLowerCase().includes(q)) ||
      (srv.descriptionAr && srv.descriptionAr.toLowerCase().includes(q));
    return matchCat && matchQuery;
  });

  const handleOpenAddModal = () => {
    setEditingService(null);
    setFormData({
      name: '',
      nameAr: '',
      category: 'Preventative',
      categoryAr: 'وقائي وفحص',
      price: 500,
      durationMinutes: 30,
      recoveryDays: 0,
      description: '',
      descriptionAr: '',
      benefitsTextAr: 'فحص رقمي دقيق\nخطة علاج واضحة ومفصلة',
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (service: Service) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      nameAr: service.nameAr || service.name,
      category: service.category || 'Preventative',
      categoryAr: service.categoryAr || 'عام',
      price: service.price,
      durationMinutes: service.durationMinutes,
      recoveryDays: service.recoveryDays || 0,
      description: service.description || '',
      descriptionAr: service.descriptionAr || '',
      benefitsTextAr: (service.benefitsAr || service.benefits || []).join('\n'),
      isActive: service.isActive ?? true,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nameAr.trim() || !formData.name.trim()) {
      alert(language === 'ar' ? 'يرجى إدخال اسم الخدمة بالعربي والإنجليزي' : 'Please provide service name in both Arabic and English');
      return;
    }

    setIsSaving(true);
    try {
      const benefitsAr = formData.benefitsTextAr
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      if (editingService) {
        // Update existing service
        await updateService(editingService.id, {
          name: formData.name,
          nameAr: formData.nameAr,
          category: formData.category,
          categoryAr: formData.categoryAr,
          price: Number(formData.price),
          durationMinutes: Number(formData.durationMinutes),
          recoveryDays: Number(formData.recoveryDays),
          description: formData.description,
          descriptionAr: formData.descriptionAr,
          benefitsAr,
          isActive: formData.isActive,
        });
      } else {
        // Create new service
        await createService({
          name: formData.name,
          nameAr: formData.nameAr,
          category: formData.category,
          categoryAr: formData.categoryAr,
          price: Number(formData.price),
          durationMinutes: Number(formData.durationMinutes),
          recoveryDays: Number(formData.recoveryDays),
          description: formData.description,
          descriptionAr: formData.descriptionAr,
          benefitsAr,
          benefits: benefitsAr,
          isActive: formData.isActive,
        });
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving service:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleQuickPriceChange = async (service: Service, delta: number) => {
    const newPrice = Math.max(50, service.price + delta);
    await updateService(service.id, { price: newPrice });
  };

  const handleQuickDurationChange = async (service: Service, delta: number) => {
    const newDuration = Math.max(10, service.durationMinutes + delta);
    await updateService(service.id, { durationMinutes: newDuration });
  };

  const handleToggleActive = async (service: Service) => {
    await updateService(service.id, { isActive: !service.isActive });
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteService(id);
      setDeleteConfirmId(null);
    } catch (err) {
      console.error('Error deleting service:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Control Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 rtl:space-x-reverse text-dental-600 font-bold text-xs uppercase tracking-wider mb-1">
            <SlidersHorizontal className="w-4 h-4" />
            <span>{language === 'ar' ? 'لوحة تحكم الطبيب والسكرتير' : 'Doctor & Secretary Controls'}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            {language === 'ar' ? 'إدارة الخدمات، الأسعار، ومُدد الكشف' : 'Services, Pricing & Duration Manager'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            {language === 'ar'
              ? 'يمكنك من هنا تعديل أسعار أي خدمة بالجنيه المصري (تتحول تلقائياً للدولار والريال للزوار)، وتحديد مدة الكشف أو الجلسة بالدقائق، أو إضافة خدمات جديدة وحذفها.'
              : 'Edit treatment prices in EGP (automatically converted to USD and SAR across the site), configure procedure duration in minutes, and add or delete clinic offerings.'}
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center justify-center px-5 py-3.5 rounded-2xl bg-gradient-to-r from-dental-600 to-cyanAccent-600 text-white text-xs sm:text-sm font-bold shadow-md shadow-dental-500/20 hover:from-dental-700 hover:to-cyanAccent-700 active:scale-95 transition"
        >
          <Plus className="w-4 h-4 mr-2 ml-2" />
          <span>{language === 'ar' ? 'إضافة خدمة أو كشف جديد' : 'Add New Service'}</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'ar' ? 'ابحث باسم الخدمة أو الوصف...' : 'Search services by name or keyword...'}
            className="w-full pl-10 pr-4 rtl:pl-4 rtl:pr-10 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-500"
          />
        </div>

        {/* Categories Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === cat.key
                  ? 'bg-dental-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {language === 'ar' ? cat.labelAr : cat.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Services List Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs sm:text-sm">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase text-[11px] tracking-wider">
              <tr>
                <th className="px-5 py-3.5 text-start">{language === 'ar' ? 'الخدمة / الإجراء' : 'Service / Procedure'}</th>
                <th className="px-5 py-3.5 text-start">{language === 'ar' ? 'التصنيف' : 'Category'}</th>
                <th className="px-5 py-3.5 text-center">{language === 'ar' ? 'السعر بالجنيه (EGP)' : 'Price (EGP)'}</th>
                <th className="px-5 py-3.5 text-center">{language === 'ar' ? 'المدة (دقيقة)' : 'Duration (Min)'}</th>
                <th className="px-5 py-3.5 text-center">{language === 'ar' ? 'حالة الظهور' : 'Status'}</th>
                <th className="px-5 py-3.5 text-end">{language === 'ar' ? 'إجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredServices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    {language === 'ar' ? 'لم يتم العثور على خدمات مطابقة للبحث' : 'No matching services found'}
                  </td>
                </tr>
              ) : (
                filteredServices.map((service) => {
                  const displayName = language === 'ar' && service.nameAr ? service.nameAr : service.name;
                  const displayCat = language === 'ar' && service.categoryAr ? service.categoryAr : service.category;

                  return (
                    <tr key={service.id} className="hover:bg-slate-50/70 transition">
                      {/* Name & Desc */}
                      <td className="px-5 py-4 max-w-xs">
                        <div className="font-bold text-slate-900">{displayName}</div>
                        <div className="text-[11px] text-slate-500 truncate mt-0.5">
                          {language === 'ar' ? service.descriptionAr || service.description : service.description}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          ID: <span className="font-mono">{service.id}</span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                          {displayCat}
                        </span>
                      </td>

                      {/* Price in EGP */}
                      <td className="px-5 py-4 whitespace-nowrap text-center">
                        {isConsultationService(service) ? (
                          <>
                            <span className="block text-[10px] font-bold text-emerald-700 mb-1">
                              {language === 'ar' ? 'سعر الكشف الرسمي المعروض' : 'Public Exam Fee'}
                            </span>
                            <div className="inline-flex items-center space-x-1.5 rtl:space-x-reverse bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-300">
                              <button
                                onClick={() => handleQuickPriceChange(service, -50)}
                                className="w-5 h-5 rounded-md bg-emerald-200 text-emerald-800 hover:bg-emerald-300 flex items-center justify-center font-bold text-xs"
                                title="-50 EGP"
                              >
                                -
                              </button>
                              <span className="font-black text-emerald-800 text-xs sm:text-sm px-1">
                                {service.price.toLocaleString()} ج.م
                              </span>
                              <button
                                onClick={() => handleQuickPriceChange(service, 50)}
                                className="w-5 h-5 rounded-md bg-emerald-200 text-emerald-800 hover:bg-emerald-300 flex items-center justify-center font-bold text-xs"
                                title="+50 EGP"
                              >
                                +
                              </button>
                            </div>
                            <div className="text-[10px] text-slate-400 mt-1">
                              ≈ {formatPrice(service.price, 'USD', language)} / {formatPrice(service.price, 'SAR', language)}
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="inline-block bg-cyanAccent-50 border border-cyanAccent-200 text-cyanAccent-900 text-[11px] font-bold px-2.5 py-1 rounded-xl shadow-2xs">
                              {t.servicesSection.priceOnExam}
                            </div>
                            <div className="text-[10px] text-slate-400 mt-1">
                              {language === 'ar' ? 'سعر استرشادي داخلي:' : 'Internal baseline:'} {service.price.toLocaleString()} ج.م
                            </div>
                          </>
                        )}
                      </td>

                      {/* Duration in Minutes */}
                      <td className="px-5 py-4 whitespace-nowrap text-center">
                        <div className="inline-flex items-center space-x-1.5 rtl:space-x-reverse bg-dental-50/80 px-3 py-1.5 rounded-xl border border-dental-200/80">
                          <button
                            onClick={() => handleQuickDurationChange(service, -5)}
                            className="w-5 h-5 rounded-md bg-dental-200 text-dental-800 hover:bg-dental-300 flex items-center justify-center font-bold text-xs"
                            title="-5 mins"
                          >
                            -
                          </button>
                          <span className="font-bold text-dental-900 text-xs sm:text-sm px-1">
                            {service.durationMinutes} د
                          </span>
                          <button
                            onClick={() => handleQuickDurationChange(service, 5)}
                            className="w-5 h-5 rounded-md bg-dental-200 text-dental-800 hover:bg-dental-300 flex items-center justify-center font-bold text-xs"
                            title="+5 mins"
                          >
                            +
                          </button>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4 whitespace-nowrap text-center">
                        <button
                          onClick={() => handleToggleActive(service)}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                            service.isActive !== false
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                          }`}
                        >
                          {service.isActive !== false
                            ? (language === 'ar' ? 'مفعل ومتاح' : 'Active')
                            : (language === 'ar' ? 'معطل مؤقتاً' : 'Inactive')}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 whitespace-nowrap text-end">
                        <div className="inline-flex items-center space-x-1.5 rtl:space-x-reverse">
                          <button
                            onClick={() => handleOpenEditModal(service)}
                            className="p-2 rounded-xl text-slate-500 hover:text-dental-600 hover:bg-dental-50 transition"
                            title={language === 'ar' ? 'تعديل كامل' : 'Edit Service'}
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          {deleteConfirmId === service.id ? (
                            <div className="inline-flex items-center space-x-1 rtl:space-x-reverse bg-rose-50 p-1 rounded-xl border border-rose-200">
                              <button
                                onClick={() => handleDelete(service.id)}
                                className="px-2 py-0.5 rounded-lg bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700 transition"
                              >
                                {language === 'ar' ? 'تأكيد' : 'Confirm'}
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="p-1 text-slate-400 hover:text-slate-600"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirmId(service.id)}
                              className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                              title={language === 'ar' ? 'حذف الخدمة' : 'Delete Service'}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Service Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-slate-200 flex items-center justify-between z-10">
              <h3 className="text-lg font-black text-slate-900 flex items-center">
                <Sparkles className="w-4 h-4 mr-2 ml-2 text-dental-600" />
                <span>
                  {editingService
                    ? (language === 'ar' ? 'تعديل بيانات الخدمة والسعر' : 'Edit Service & Pricing')
                    : (language === 'ar' ? 'إضافة خدمة أو كشف جديد' : 'Add New Dental Service')}
                </span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name Arabic */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'ar' ? 'اسم الخدمة بالعربي *' : 'Service Name (Arabic) *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nameAr}
                    onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
                    placeholder="مثال: تنظيف الجير وتلميع الأسنان"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-500"
                  />
                </div>

                {/* Name English */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'ar' ? 'اسم الخدمة بالإنجليزي *' : 'Service Name (English) *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Ultrasonic Scaling & Polishing"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-500"
                  />
                </div>

                {/* Category Arabic */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'ar' ? 'التصنيف بالعربي' : 'Category (Arabic)'}
                  </label>
                  <input
                    type="text"
                    value={formData.categoryAr}
                    onChange={(e) => setFormData({ ...formData, categoryAr: e.target.value })}
                    placeholder="مثال: وقائي وفحص، تجميلي، جراحة"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-500"
                  />
                </div>

                {/* Category English */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'ar' ? 'التصنيف بالإنجليزي' : 'Category (English)'}
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as Service['category'] })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-dental-500"
                  >
                    <option value="Preventative">Preventative (وقائي وفحص)</option>
                    <option value="Cosmetic">Cosmetic (تجميلي)</option>
                    <option value="Restorative">Restorative (حشوات وعلاج جذور)</option>
                    <option value="Orthodontics">Orthodontics (تقويم الأسنان)</option>
                    <option value="Surgical">Surgical (جراحة وزراعة)</option>
                    <option value="Pediatric">Pediatric (طب أسنان الأطفال)</option>
                  </select>
                </div>

                {/* Price in EGP */}
                <div className="bg-emerald-50/70 p-3.5 rounded-2xl border border-emerald-200">
                  <label className="block text-xs font-bold text-emerald-900 mb-1">
                    {language === 'ar' ? 'سعر الخدمة بالجنيه المصري (EGP) *' : 'Service Price in EGP *'}
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl border border-emerald-300 text-sm font-black text-emerald-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                    ≈ {formatPrice(formData.price || 0, 'USD', language)} / {formatPrice(formData.price || 0, 'SAR', language)}
                  </p>
                </div>

                {/* Duration in Minutes */}
                <div className="bg-dental-50/70 p-3.5 rounded-2xl border border-dental-200">
                  <label className="block text-xs font-bold text-dental-900 mb-1">
                    {language === 'ar' ? 'المدة المحددة للكشف / الجلسة (بالدقائق) *' : 'Duration in Minutes *'}
                  </label>
                  <input
                    type="number"
                    required
                    min={5}
                    step={5}
                    value={formData.durationMinutes}
                    onChange={(e) => setFormData({ ...formData, durationMinutes: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl border border-dental-300 text-sm font-black text-dental-900 bg-white focus:outline-none focus:ring-2 focus:ring-dental-500"
                  />
                  <p className="text-[11px] text-dental-700 mt-1">
                    {language === 'ar' ? 'تحدد مدة الخانة في جدول المواعيد المباشر' : 'Used for booking slot intervals'}
                  </p>
                </div>
              </div>

              {/* Description Arabic */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'ar' ? 'الوصف بالعربي' : 'Description (Arabic)'}
                </label>
                <textarea
                  rows={2}
                  value={formData.descriptionAr}
                  onChange={(e) => setFormData({ ...formData, descriptionAr: e.target.value })}
                  placeholder="وصف مختصر للإجراء الطبي يظهر للمريض في قائمة الخدمات..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-500"
                />
              </div>

              {/* Description English */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'ar' ? 'الوصف بالإنجليزي' : 'Description (English)'}
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Short procedure overview for English users..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-500"
                />
              </div>

              {/* Benefits (Line separated) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'ar' ? 'المزايا والإجراءات الطبية (كل ميزة في سطر جديد)' : 'Key Benefits & Inclusions (one per line)'}
                </label>
                <textarea
                  rows={3}
                  value={formData.benefitsTextAr}
                  onChange={(e) => setFormData({ ...formData, benefitsTextAr: e.target.value })}
                  placeholder="ميزة 1&#10;ميزة 2&#10;ميزة 3"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-500 font-mono"
                />
              </div>

              {/* Active Toggle */}
              <div className="flex items-center space-x-3 rtl:space-x-reverse pt-2">
                <input
                  type="checkbox"
                  id="modalIsActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 text-dental-600 rounded focus:ring-dental-500"
                />
                <label htmlFor="modalIsActive" className="text-xs font-bold text-slate-800 cursor-pointer">
                  {language === 'ar' ? 'تفعيل الخدمة وإتاحتها للحجز الفوري على الموقع' : 'Service is active and available for booking'}
                </label>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end space-x-3 rtl:space-x-reverse">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold transition"
                >
                  {language === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-dental-600 text-white text-xs sm:text-sm font-bold shadow-md hover:bg-dental-700 transition flex items-center space-x-2"
                >
                  <Save className="w-4 h-4 mr-1.5 ml-1.5" />
                  <span>{isSaving ? (language === 'ar' ? 'جاري الحفظ...' : 'Saving...') : (language === 'ar' ? 'حفظ التعديلات' : 'Save Changes')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
