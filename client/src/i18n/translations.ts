export type Language = 'ar' | 'en';
export type Currency = 'EGP' | 'USD' | 'SAR';

export interface CurrencyRate {
  code: Currency;
  nameAr: string;
  nameEn: string;
  symbolAr: string;
  symbolEn: string;
  rateAgainstEgp: number; // 1 EGP = ? in target
}

export const currencies: Record<Currency, CurrencyRate> = {
  EGP: {
    code: 'EGP',
    nameAr: 'جنيه مصري',
    nameEn: 'Egyptian Pound',
    symbolAr: 'ج.م',
    symbolEn: 'EGP',
    rateAgainstEgp: 1,
  },
  USD: {
    code: 'USD',
    nameAr: 'دولار أمريكي',
    nameEn: 'US Dollar',
    symbolAr: '$',
    symbolEn: '$',
    rateAgainstEgp: 1 / 50, // 50 EGP = 1 USD
  },
  SAR: {
    code: 'SAR',
    nameAr: 'ريال سعودي',
    nameEn: 'Saudi Riyal',
    symbolAr: 'ر.س',
    symbolEn: 'SAR',
    rateAgainstEgp: 1 / 13.3, // 13.3 EGP = 1 SAR
  },
};

export function formatPrice(
  amountInEgp: number,
  currency: Currency = 'EGP',
  language: Language = 'ar'
): string {
  const c = currencies[currency];
  const converted = Math.round(amountInEgp * c.rateAgainstEgp);

  if (language === 'ar') {
    if (currency === 'USD') return `$${converted.toLocaleString()}`;
    return `${converted.toLocaleString()} ${c.symbolAr}`;
  } else {
    if (currency === 'USD') return `$${converted.toLocaleString()}`;
    return `${converted.toLocaleString()} ${c.symbolEn}`;
  }
}

export function isConsultationService(service?: {
  id?: string;
  slug?: string;
  name?: string;
  nameAr?: string;
} | null): boolean {
  if (!service) return false;
  if (service.id === 'srv-1' || service.slug === 'clinical-dental-consultation') return true;
  const name = (service.name || '').toLowerCase();
  const nameAr = service.nameAr || '';
  return (
    name.includes('consultation') ||
    name.includes('diagnostic exam') ||
    nameAr.includes('الكشف') ||
    nameAr.includes('فحص وتشخيص')
  );
}

export function formatServicePriceDisplay(
  service?: {
    id?: string;
    slug?: string;
    name?: string;
    nameAr?: string;
    price: number;
  } | null,
  currency: Currency = 'EGP',
  language: Language = 'ar'
): string {
  if (!service) return '';
  if (isConsultationService(service)) {
    return formatPrice(service.price, currency, language);
  }
  return language === 'ar' ? '«يُحدد السعر بعد الفحص الطبي»' : 'Determined upon clinical exam';
}

export const translations = {
  ar: {
    clinicName: 'عيادة نيو سمايل لطب الأسنان',
    clinicSubtitle: 'مركز تخصصي متكامل في طب وزراعة وتجميل الأسنان',
    address: 'القاهرة - مدينة السلام - مساكن القاهرة ( و ) - امام نادي سانتوس الرياضي',
    phone1: '01155518321',
    phone2: '01224032936',
    callNow: 'اتصل بنا',
    bookingHotline: 'حجز المواعيد والاستفسارات',
    hoursHeader: 'مواعيد العمل',
    hoursTamerGeneral: 'يومياً من 4 عصراً إلى 10 مساءً',
    hoursTamerSpecial: 'الاثنين والخميس من 2 ظهراً إلى 7 مساءً',
    hoursFridayOff: 'يوم الجمعة: دكتورة دينا فقط (5م - 9م)',
    hoursSummary: 'يومياً 4م - 10م (الاثنين والخميس 2م - 7م) • الجمعة: دكتورة دينا فقط (5م - 9م)',

    // Navigation
    nav: {
      services: 'الخدمات والعلاجات',
      doctors: 'الأطباء',
      transformations: 'قبل وبعد',
      testimonials: 'آراء المرضى',
      clinicInfo: 'المواعيد والعنوان',
      patientPortal: 'بوابة المريض',
      adminCrm: 'الإدارة والحسابات',
      bookAppointment: 'احجز موعدك الآن',
      bookShort: 'حجز',
    },

    // Hero
    hero: {
      eyebrow: 'مركز متكامل لطب وتجميل الأسنان بأحدث التقنيات الرقمية',
      titlePart1: 'ابتسامتك تبدأ هنا مع',
      titleHighlight: 'نخبة من كبار أطباء الأسنان',
      titlePart2: 'بأعلى معايير الدقة والراحة',
      subtitle: 'خبرة تمتد لأكثر من 20 عاماً في زراعة وتجميل وعلاج جذور الأسنان، بأحدث أجهزة الليزر والأشعة الرقمية ثلاثية الأبعاد وبدون ألم.',
      bookNow: 'احجز كشفك الآن أونلاين',
      explorePricing: 'استعراض الخدمات والعلاجات',
      emergencyNote: 'فحص رقمي دقيق بأحدث الأجهزة • حجز مسبق منظم لتجنب أي انتظار',
      stat1Number: '+20,000',
      stat1Label: 'ابتسامة تم علاجها وتجميلها',
      stat2Number: '99.7%',
      stat2Label: 'نسبة رضا المرضى',
      stat3Number: '+20 عاماً',
      stat3Label: 'خبرة طبية متراكمة',
      stat4Number: '100%',
      stat4Label: 'تعقيم وأمان بأعلى المعايير الطبية',
      slotsAvailableBadge: 'اطّلع على المواعيد المتاحة',
      instantBookingBadge: 'تأكيد فوري ومنع الازدواجية',
      ratingBadge: 'تقييم ممتاز 4.99 من 5.0',
      ratingSubtext: 'بناءً على مئات المراجعات والتجارب الإيجابية',
    },

    // Services Catalog
    servicesSection: {
      eyebrow: 'خدمات طب وجراحة وتجميل الأسنان',
      title: 'رعاية تخصصية متكاملة لابتسامة صحية وجذابة',
      subtitle: 'خطة علاج واضحة وتحديد دقيق لتكلفة الإجراءات بعد الفحص السريري، مع ثبات ووضوح سعر الكشف المبدئي.',
      all: 'الكل',
      bookProcedure: 'حجز هذا العلاج',
      details: 'التفاصيل الطبية',
      recoveryDays: 'أيام التعافي',
      noDowntime: 'ممارسة طبيعية فورية',
      minutes: 'دقيقة تقريباً',
      advantages: 'المزايا والإجراءات الطبية',
      suitableFor: 'الحالات المناسبة',
      close: 'إغلاق',
      proceedBooking: 'المتابعة لحجز هذا العلاج',
      priceOnExam: '«يُحدد السعر بعد الفحص الطبي»',
      consultationFeeLabel: 'سعر الكشف الطبي',
    },

    // Doctors Directory
    doctorsSection: {
      eyebrow: 'الفريق الطبي للعيادة',
      title: 'أطباؤنا ونخبة الاستشاريين المتخصصين',
      subtitle: 'أطباء معتمدون يجمعون بين الخبرة الطويلة وأحدث أساليب العلاج المريح بدون ألم.',
      experience: 'سنوات الخبرة',
      workingDays: 'أيام العمل',
      shiftHours: 'ساعات التواجد',
      bookWith: 'احجز كشف مع',
      fridayNote: 'يوم الجمعة: دكتورة دينا فقط (من 5 مساءً حتى 9 مساءً)',
    },

    // Before & After
    beforeAfter: {
      eyebrow: 'أمثلة لنتائج العلاج والتجميل',
      title: 'شاهد تحولات الابتسامة قبل وبعد العلاج',
      subtitle: 'حرك الشريط التفاعلي لرؤية دقة تجميل الأسنان وتبييضها وزراعتها في عيادتنا.',
      dragNote: 'اسحب أو اضغط على الصورة لمقارنة النتيجة قبل وبعد العلاج',
      before: 'قبل العلاج',
      after: 'بعد النتيجة النهائية',
      caseDetails: 'تفاصيل الحالة',
      procedure: 'الإجراء الطبي',
      duration: 'مدة العلاج',
      doctor: 'الطبيب المعالج',
    },

    // Testimonials
    testimonials: {
      eyebrow: 'شهادات وتجارب المرضى',
      title: 'ماذا يقول مرضانا عن تجربتهم في العيادة؟',
      subtitle: 'نماذج توضيحية لتجارب المرضى مع خدمات العيادة.',
      verified: 'مثال توضيحي',
    },

    // Clinic Info & Location
    clinicInfo: {
      bannerTag: 'الرعاية الطبية المتكاملة',
      bannerTitle: 'رعاية تخصصية لابتسامتك بأعلى معايير الدقة والراحة',
      bannerSub: 'نعتمد أحدث أجهزة الأشعة الرقمية والتخدير الموضعي المريح وبدون ألم، لضمان تجربة علاجية استثنائية لجميع أفراد الأسرة.',
      callHotline: 'الاتصال للحجز والاستفسار',
      bookVisit: 'احجز موعدك الآن',
      hoursTitle: 'أوقات العمل واستقبال المرضى',
      openNow: 'بتوقيت القاهرة',
      saturdayToWed: 'السبت والأحد والثلاثاء والأربعاء:',
      monAndThu: 'الاثنين والخميس:',
      fridayStatus: 'الجمعة:',
      fridayClosed: 'دكتورة دينا فقط (5م - 9م)',
      timeDaily: '4:00 عصراً – 10:00 مساءً',
      timeSpecial: '2:00 ظهراً – 7:00 مساءً',
      addressTitle: 'عنوان وموقع العيادة',
      transitTitle: 'إرشادات الوصول والمواصلات',
      transitDesc: 'تقع العيادة في موقع مميز وسهل الوصول بمدينة السلام بمساكن القاهرة (و)، مباشرة أمام نادي سانتوس الرياضي، مع توفر أماكن مريحة لركن السيارات.',
      phonesTitle: 'أرقام التواصل والحجز',
    },

    // FAQ
    faq: {
      eyebrow: 'الأسئلة الشائعة',
      title: 'إجابات على أهم تساؤلات المرضى',
      subtitle: 'كل ما تحتاج معرفته عن الحجز والمواعيد وطرق العلاج.',
    },

    // Booking Wizard
    booking: {
      backToHome: 'العودة للرئيسية',
      liveScheduling: 'نظام الحجز المباشر متصل',
      step1: 'الخدمة',
      step2: 'الطبيب',
      step3: 'الموعد',
      step4: 'بيانات المريض',
      step5: 'تم التأكيد',
      step1Title: 'الخطوة 1: اختيار الإجراء أو العلاج المطلوب',
      step1Sub: 'حدد الخدمة أو الاستشارة التي ترغب في حجزها اليوم.',
      step2Title: 'الخطوة 2: اختيار الطبيب المعالج',
      step2Sub: 'اختر الطبيب المناسب بناءً على خبرته ومواعيد تواجده بالعيادة.',
      step3Title: 'الخطوة 3: تحديد اليوم والموعد المناسب',
      step3Sub: 'مواعيد الكشف المتاحة لحظياً لمنع الازدواجية.',
      step4Title: 'الخطوة 4: بيانات ومعلومات المريض',
      step4Sub: 'يرجى إدخال بياناتك بدقة لتأكيد الحجز وفتح ملف إلكتروني.',
      step5Title: 'تم تأكيد حجزك بنجاح!',
      step5Sub: 'تم تسجيل موعدك في جدول العيادة.',
      bookingRef: 'رقم الحجز المرجعي',
      nextChooseDoctor: 'التالي: اختيار الطبيب ←',
      nextChooseDateTime: 'التالي: تحديد اليوم والوقت ←',
      nextPatientDetails: 'التالي: إدخال بيانات المريض ←',
      confirmReservation: 'تأكيد وحفظ الحجز النهائي',
      back: 'رجوع',
      availableSlot: 'موعد متاح',
      reservedSlot: 'محجوز / غير متاح',
      doctorOffDuty: 'الطبيب في إجازة هذا اليوم',
      firstName: 'الاسم الأول *',
      lastName: 'اسم العائلة / اللقب *',
      email: 'البريد الإلكتروني *',
      phone: 'رقم الهاتف المحمول (واتساب) *',
      birthDate: 'تاريخ الميلاد *',
      gender: 'النوع *',
      male: 'ذكر',
      female: 'أنثى',
      other: 'آخر',
      notes: 'ملاحظات أو شكوى معينة للطبيب (اختياري)',
      downloadCalendar: 'تحميل تذكير التقويم (.ics)',
      goToPortal: 'الانتقال إلى ملف المريض والحسابات',
      bookAnother: 'حجز موعد جديد آخر',
    },

    // Patient Portal
    portal: {
      title: 'بوابة المريض الإلكترونية',
      welcome: 'أهلاً بك،',
      myAppointments: 'مواعيدي',
      dentalRecords: 'ملف الأسنان وسجل الكشوفات',
      prescriptions: 'الروشتات والأدوية',
      billing: 'الفواتير والمدفوعات',
      upcomingVisits: 'المواعيد القادمة المؤكدة',
      pastVisits: 'سجل الزيارات السابقة',
      reschedule: 'تعديل الموعد',
      cancel: 'إلغاء الموعد',
      bookNew: 'حجز كشف جديد',
      accountBalance: 'الرصيد المستحق',
      payOnline: 'دفع بالفيزا / إنستاباي',
      statusConfirmed: 'مؤكد',
      statusPending: 'قيد المراجعة',
      statusCompleted: 'مكتمل',
      statusCancelled: 'ملغي',
      statusPaid: 'مدفوع',
      statusPartial: 'مدفوع جزئياً',
      statusUnpaid: 'غير مدفوع',
    },

    // Admin & CRM
    admin: {
      title: 'لوحة التحكم وإدارة العيادة والحسابات',
      subtitle: 'مخصصة للدكتور والسكرتير لإدارة المواعيد والخدمات والأسعار',
      calendarTab: 'جدول المواعيد العام',
      crmTab: 'دليل وسجلات المرضى (CRM)',
      billingTab: 'الحسابات والفواتير',
      staffTab: 'مواعيد وجدول الأطباء',
      servicesTab: 'إدارة الخدمات والأسعار',
      totalBookings: 'إجمالي الحجوزات',
      todayVisits: 'كشوفات اليوم',
      totalRevenue: 'الإيرادات المحصلة',
      doctorsCount: 'الأطباء المعتمدون',
    },

    footer: {
      aboutClinic: 'عيادة نيو سمايل لطب وجراحة وتجميل الأسنان بمدينة السلام بالقاهرة. نقدم خدمات علاجية وتجميلية متكاملة تحت إشراف نخبة من كبار أطباء واستشاريي الأسنان بأحدث التقنيات وبدون ألم.',
      rights: 'جميع الحقوق محفوظة © 2026 عيادة نيو سمايل لطب الأسنان.',
    },
  },

  en: {
    clinicName: 'New Smile Dental Clinic & Implant Center',
    clinicSubtitle: 'Advanced Dental Surgery, Cosmetic Aesthetics & Implants',
    address: 'Cairo - Al-Salam City - Masaken Al-Qahira (Waw) - In front of Santos Sports Club',
    phone1: '01155518321',
    phone2: '01224032936',
    callNow: 'Call Us',
    bookingHotline: 'Appointments & Inquiries Hotline',
    hoursHeader: 'Clinical Hours',
    hoursTamerGeneral: 'Daily 4:00 PM to 10:00 PM',
    hoursTamerSpecial: 'Mon & Thu: 2:00 PM to 7:00 PM',
    hoursFridayOff: 'Friday: Dr. Dina Only (5 PM - 9 PM)',
    hoursSummary: 'Daily 4-10 PM (Mon/Thu 2-7 PM) • Friday: Dr. Dina Only (5-9 PM)',

    // Navigation
    nav: {
      services: 'Treatments',
      doctors: 'Specialists',
      transformations: 'Before & After',
      testimonials: 'Reviews',
      clinicInfo: 'Hours & Location',
      patientPortal: 'Patient Portal',
      adminCrm: 'Admin / CRM',
      bookAppointment: 'Book Appointment',
      bookShort: 'Book',
    },

    // Hero
    hero: {
      eyebrow: 'Next-Generation Digital Dentistry & 3D Imaging Center',
      titlePart1: 'Engineering Radiant Smiles with',
      titleHighlight: 'Senior Dental Consultants',
      titlePart2: 'with Absolute Precision & Comfort',
      subtitle: 'Over 20 years of clinical experience in cosmetic veneers, dental implants, pain-free root canals, and restorative smile design in Cairo.',
      bookNow: 'Book Appointment Online',
      explorePricing: 'Explore Medical Services',
      emergencyNote: 'Digital diagnostic imaging • Pre-scheduled visits to avoid waiting time',
      stat1Number: '+20,000',
      stat1Label: 'Smiles Perfected & Restored',
      stat2Number: '99.7%',
      stat2Label: 'Patient Satisfaction Rate',
      stat3Number: '+20 Yrs',
      stat3Label: 'Clinical Excellence',
      stat4Number: '100%',
      stat4Label: 'Clinical Sterilization & Safety',
      slotsAvailableBadge: 'Check available appointments',
      instantBookingBadge: 'Instant Collision-Free Confirmation',
      ratingBadge: '4.99 / 5.0 Top Rating',
      ratingSubtext: 'Based on patient reviews',
    },

    // Services Catalog
    servicesSection: {
      eyebrow: 'Comprehensive Dental Treatments',
      title: 'Specialized Care Designed Around Your Health & Comfort',
      subtitle: 'Clear treatment plans with final procedure pricing determined upon clinical exam, with fixed upfront consultation fee.',
      all: 'All',
      bookProcedure: 'Book Procedure',
      details: 'Clinical Details',
      recoveryDays: 'Recovery Days',
      noDowntime: 'Immediate Normal Activity',
      minutes: 'minutes approx',
      advantages: 'Clinical Inclusions & Benefits',
      suitableFor: 'Ideal Candidates',
      close: 'Close',
      proceedBooking: 'Proceed to Book This Treatment',
      priceOnExam: 'Determined upon clinical examination',
      consultationFeeLabel: 'Clinical Exam Fee',
    },

    // Doctors Directory
    doctorsSection: {
      eyebrow: 'Clinical Faculty',
      title: 'Meet Our Senior Dental Specialists',
      subtitle: 'Board-certified dentists combining decades of expertise with gentle, anxiety-free bedside manner.',
      experience: 'Experience',
      workingDays: 'Working Days',
      shiftHours: 'Shift Hours',
      bookWith: 'Book with',
      fridayNote: 'Friday is exclusively for Dr. Dina clinic (5:00 PM - 9:00 PM)',
    },

    // Before & After
    beforeAfter: {
      eyebrow: 'Documented Clinical Cases',
      title: 'Real Transformations. Real Patient Smiles.',
      subtitle: 'Drag the interactive slider to inspect the natural aesthetic results achieved in our clinic.',
      dragNote: 'Drag or click anywhere to compare Before and After treatment',
      before: 'Before Treatment',
      after: 'After Transformation',
      caseDetails: 'Case Overview',
      procedure: 'Procedure Performed',
      duration: 'Treatment Duration',
      doctor: 'Attending Doctor',
    },

    // Testimonials
    testimonials: {
      eyebrow: 'Sample Patient Testimonials',
      title: 'Hear From Our Smiling Patients',
      subtitle: 'Examples of the experiences patients can share about their care.',
      verified: 'Illustrative example',
    },

    // Clinic Info & Location
    clinicInfo: {
      bannerTag: 'Comprehensive Specialty Care',
      bannerTitle: 'Advanced Care for Your Smile with Absolute Precision & Comfort',
      bannerSub: 'Utilizing modern digital 3D imaging, precision instruments, and painless local anesthesia to guarantee an exceptional treatment experience for the whole family.',
      callHotline: 'Call for Booking & Inquiries',
      bookVisit: 'Book Your Appointment Now',
      hoursTitle: 'Clinical Hours & Schedule',
      openNow: 'Cairo time',
      saturdayToWed: 'Sat, Sun, Tue, Wed:',
      monAndThu: 'Mon & Thu (Special):',
      fridayStatus: 'Friday:',
      fridayClosed: 'Dr. Dina Only (5 PM - 9 PM)',
      timeDaily: '4:00 PM – 10:00 PM',
      timeSpecial: '2:00 PM – 7:00 PM',
      addressTitle: 'Clinic Address & Location',
      transitTitle: 'Transit & Directions Guide',
      transitDesc: 'The clinic is conveniently located in Al-Salam City, Masaken Al-Qahira (Waw), directly opposite Santos Sports Club, with easy parking available.',
      phonesTitle: 'Direct Inquiries & Booking',
    },

    // FAQ
    faq: {
      eyebrow: 'Frequently Asked Questions',
      title: 'Answers to Important Questions',
      subtitle: 'Learn about our booking policies, doctors, and treatments.',
    },

    // Booking Wizard
    booking: {
      backToHome: 'Back to Main Page',
      liveScheduling: 'Real-Time Scheduling Active',
      step1: 'Service',
      step2: 'Doctor',
      step3: 'Date & Time',
      step4: 'Patient Info',
      step5: 'Confirmed',
      step1Title: 'Step 1: Select Dental Treatment',
      step1Sub: 'Choose the procedure or consultation you would like to schedule today.',
      step2Title: 'Step 2: Choose Your Dental Specialist',
      step2Sub: 'Select your doctor based on their clinical specialty and schedule.',
      step3Title: 'Step 3: Select Date & Time Slot',
      step3Sub: 'Real-time slot availability checking to prevent double-booking.',
      step4Title: 'Step 4: Patient Information',
      step4Sub: 'Please provide your contact and clinical intake details.',
      step5Title: 'Appointment Reserved Successfully!',
      step5Sub: 'Your visit has been confirmed in our clinic master schedule.',
      bookingRef: 'Booking Reference Code',
      nextChooseDoctor: 'Next: Choose Doctor →',
      nextChooseDateTime: 'Next: Pick Date & Time →',
      nextPatientDetails: 'Next: Patient Details →',
      confirmReservation: 'Confirm & Reserve Appointment',
      back: 'Back',
      availableSlot: 'Available Slot',
      reservedSlot: 'Reserved / Unavailable',
      doctorOffDuty: 'Doctor is off-duty on this day',
      firstName: 'First Name *',
      lastName: 'Last Name *',
      email: 'Email Address *',
      phone: 'Mobile / WhatsApp Number *',
      birthDate: 'Date of Birth *',
      gender: 'Gender *',
      male: 'Male',
      female: 'Female',
      other: 'Other',
      notes: 'Chief Dental Concern / Notes (Optional)',
      downloadCalendar: 'Add to Calendar (.ics)',
      goToPortal: 'View in Patient Portal',
      bookAnother: 'Schedule Another Appointment',
    },

    // Patient Portal
    portal: {
      title: 'Patient Self-Service Portal',
      welcome: 'Welcome back,',
      myAppointments: 'My Appointments',
      dentalRecords: 'Dental Records & Tooth Map',
      prescriptions: 'Prescriptions',
      billing: 'Billing & Invoices',
      upcomingVisits: 'Upcoming Scheduled Visits',
      pastVisits: 'Past Visit History',
      reschedule: 'Reschedule Date/Slot',
      cancel: 'Cancel Appointment',
      bookNew: 'Book New Visit',
      accountBalance: 'Account Balance',
      payOnline: 'Pay Online',
      statusConfirmed: 'Confirmed',
      statusPending: 'Pending',
      statusCompleted: 'Completed',
      statusCancelled: 'Cancelled',
      statusPaid: 'Paid',
      statusPartial: 'Partial',
      statusUnpaid: 'Unpaid',
    },

    // Admin & CRM
    admin: {
      title: 'Clinic Director & Receptionist Console',
      subtitle: 'Staff management, appointment calendars, and financial ledger',
      calendarTab: 'Master Appointment Calendar',
      crmTab: 'Patient CRM Directory',
      billingTab: 'Invoicing & Financial Ledger',
      staffTab: 'Staff Rosters & Hours',
      servicesTab: 'Manage Services & Pricing',
      totalBookings: 'Total Bookings',
      todayVisits: "Today's Schedule",
      totalRevenue: 'Revenue Realized',
      doctorsCount: 'Active Specialists',
    },

    footer: {
      aboutClinic: 'New Smile Dental Clinic & Center located in Al-Salam City, Cairo. Providing comprehensive cosmetic, restorative, and surgical dental care led by senior dental consultants with over 20 years of experience.',
      rights: 'All rights reserved © 2026 New Smile Dental Clinic & Center.',
    },
  },
};
