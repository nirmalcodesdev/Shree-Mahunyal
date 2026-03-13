import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'en' | 'np';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  showLanguagePrompt: boolean;
  setShowLanguagePrompt: (show: boolean) => void;
  dismissPrompt: () => void;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Header
    'nav.home': 'Home',
    'nav.about': 'About',
    'nav.academics': 'Academics',
    'nav.gallery': 'Gallery',
    'nav.events': 'Events',
    'nav.notices': 'Notices',
    'nav.admissions': 'Admissions',
    'nav.contact': 'Contact',
    'nav.login': 'Student/Admin Login',
    'nav.apply': 'Apply Now',
    'nav.callUs': 'Call Us',
    'nav.emailUs': 'Email Us',
    'nav.followUs': 'Follow us:',
    'nav.curriculum': 'Curriculum',
    'nav.curriculum.desc': 'Our comprehensive academic programs',
    'nav.faculty': 'Faculty',
    'nav.faculty.desc': 'Meet our experienced teaching staff',
    'nav.facilities': 'Facilities',
    'nav.facilities.desc': 'Modern infrastructure & labs',
    'nav.courses': 'Courses',
    'nav.courses.desc': 'Our academic programs',

    // Hero
    'hero.badge': 'Admissions Open for 2082 B.S.',
    'hero.welcome': 'Welcome to',
    'hero.schoolName': 'Shree Mahunyal Secondary School',
    'hero.location': 'Bardagoriya - 06, Baskoti (Kailali)',
    'hero.description': 'Where learning begins with joy and dreams take flight. We are committed to providing quality education, discipline, and overall personality development for every student.',
    'hero.apply': 'Apply for Admission',
    'hero.learnMore': 'Learn More',
    'hero.smartClassrooms': 'Modern Smart Classrooms',
    'hero.labs': 'Science & Computer Labs',
    'hero.sports': 'Sports Facilities',

    // Quick Links
    'quick.studentPortal': 'Student Portal',
    'quick.studentPortal.desc': 'Access dashboard',
    'quick.noticeBoard': 'Notice Board',
    'quick.noticeBoard.desc': 'Announcements',
    'quick.admissions': 'Admissions',
    'quick.admissions.desc': 'Apply now',
    'quick.downloads': 'Downloads',
    'quick.downloads.desc': 'Resources',

    // Stats
    'stats.students': 'Students',
    'stats.teachers': 'Expert Teachers',
    'stats.experience': 'Years Experience',
    'stats.successRate': 'Success Rate',

    // About
    'about.badge': 'About Our School',
    'about.title': 'Building',
    'about.titleHighlight': 'Bright Futures',
    'about.titleEnd': 'Since Decades',
    'about.para1': 'Shree Mahunyal Secondary School is committed to education, discipline, and overall personality development. Our goal is to provide students with a modern educational environment, co-curricular opportunities, and a safe learning atmosphere.',
    'about.para2': 'We believe in nurturing not just academic excellence but also character, creativity, and critical thinking skills that prepare students for the challenges of tomorrow.',
    'about.qualityEducation': 'Quality Education',
    'about.expertFaculty': 'Expert Faculty',
    'about.modernLabs': 'Modern Labs',
    'about.safeCampus': 'Safe Campus',
    'about.readMore': 'Read More About Us',
    'about.yearsExcellence': 'Years of Excellence',

    // Principal
    'principal.badge': 'Message',
    'principal.title': "From the",
    'principal.titleHighlight': "Principal's Desk",
    'principal.message': '"Education is the most powerful weapon which you can use to change the world. At Shree Mahunyal Secondary School, we are committed to providing quality education that transforms lives and builds a brighter future for our community. Our dedicated faculty, modern facilities, and nurturing environment create the perfect setting for holistic development."',
    'principal.name': 'Chandrika Joshi',
    'principal.role': 'Principal, Shree Mahunyal Secondary School',

    // Courses
    'courses.badge': 'Our Programs',
    'courses.title': 'Academic',
    'courses.titleHighlight': 'Courses',
    'courses.description': 'We offer comprehensive programs designed to prepare students for success in their chosen fields.',
    'courses.viewAll': 'View All Programs',
    'courses.computerEng': 'Diploma in Computer Engineering',
    'courses.computerEng.desc': 'A three-year diploma program designed to provide students with knowledge and skills in software, hardware, networking, and modern computing systems.',
    'courses.education': 'Diploma in Education',
    'courses.education.desc': 'A comprehensive program aimed at preparing skilled teachers with strong academic and teaching abilities.',
    'courses.humanities': 'Humanities',
    'courses.humanities.desc': 'A two-year program that develops critical thinking, communication, and understanding of social, cultural, and historical issues.',

    // Why Choose Us
    'why.title': 'Why Choose',
    'why.titleHighlight': 'Our School',
    'why.description': "Discover what makes Shree Mahunyal Secondary School the right choice for your child's education.",
    'why.faculty': 'Experienced Faculty',
    'why.faculty.desc': 'Highly qualified and dedicated teachers committed to student success',
    'why.infrastructure': 'Modern Infrastructure',
    'why.infrastructure.desc': 'Well-equipped classrooms, labs, and learning facilities',
    'why.safe': 'Safe Environment',
    'why.safe.desc': 'Secure campus with focus on student well-being',
    'why.holistic': 'Holistic Development',
    'why.holistic.desc': 'Balance of academics, sports, and co-curricular activities',

    // Facilities
    'facilities.badge': 'Our Infrastructure',
    'facilities.title': 'World-Class',
    'facilities.titleHighlight': 'Facilities',
    'facilities.description': 'Modern infrastructure designed to enhance the learning experience.',
    'facilities.computerLab': 'Computer Lab',
    'facilities.scienceLab': 'Science Lab',
    'facilities.library': 'Library',
    'facilities.sportsGround': 'Sports Ground',
    'facilities.transportation': 'Transportation',
    'facilities.smartClasses': 'Smart Classes',

    // Notices & Events
    'notices.badge': 'Stay Updated',
    'notices.title': 'Latest Notices',
    'notices.viewAll': 'View All',
    'events.badge': 'Mark Your Calendar',
    'events.title': 'Upcoming Events',

    // Testimonials
    'testimonials.badge': 'Testimonials',
    'testimonials.title': 'What People',
    'testimonials.titleHighlight': 'Say About Us',
    'testimonials.description': 'Hear from our parents, students, and alumni about their experiences.',

    // CTA
    'cta.badge': 'Admissions 2082 B.S.',
    'cta.title': 'Start Your Journey Towards',
    'cta.titleEnd': 'Academic Excellence',
    'cta.description': 'Applications are now open for the academic year 2082 B.S. Give your child the gift of quality education and holistic development.',
    'cta.apply': 'Apply for Admission',
    'cta.contact': 'Contact Us',

    // Location
    'location.badge': 'Find Us',
    'location.title': 'Our',
    'location.titleHighlight': 'Location',
    'location.address': 'Bardagoriya Rural Municipality-06, Baskoti (Kailali), Nepal',
    'location.mapPlaceholder': 'Interactive Map',

    // Footer
    'footer.description': 'Our school is committed to education, discipline, and overall personality development. Our goal is to provide students with a modern educational environment, co-curricular opportunities, and a safe learning atmosphere.',
    'footer.quickLinks': 'Quick Links',
    'footer.contactUs': 'Contact Us',
    'footer.officeHours': 'Office Hours:',
    'footer.officeTime': 'Sun-Fri, 11:00 AM - 4:30 PM',
    'footer.rights': 'All rights reserved.',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Use',

    // Language Prompt
    'lang.prompt.title': 'Choose Your Language',
    'lang.prompt.description': 'Select your preferred language for browsing our website.',
    'lang.prompt.english': 'Continue in English',
    'lang.prompt.nepali': 'नेपालीमा हेर्नुहोस्',
    'lang.switch': 'नेपाली',
  },
  np: {
    // Header
    'nav.home': 'गृहपृष्ठ',
    'nav.about': 'हाम्रोबारे',
    'nav.academics': 'शैक्षिक',
    'nav.gallery': 'ग्यालेरी',
    'nav.events': 'कार्यक्रमहरू',
    'nav.notices': 'सूचनाहरू',
    'nav.admissions': 'भर्ना',
    'nav.contact': 'सम्पर्क',
    'nav.login': 'विद्यार्थी/एडमिन लगइन',
    'nav.apply': 'आवेदन दिनुहोस्',
    'nav.callUs': 'फोन गर्नुहोस्',
    'nav.emailUs': 'इमेल गर्नुहोस्',
    'nav.followUs': 'हामीलाई फलो गर्नुहोस्:',
    'nav.curriculum': 'पाठ्यक्रम',
    'nav.curriculum.desc': 'हाम्रा विस्तृत शैक्षिक कार्यक्रमहरू',
    'nav.faculty': 'शिक्षकहरू',
    'nav.faculty.desc': 'हाम्रा अनुभवी शिक्षकहरूलाई भेट्नुहोस्',
    'nav.facilities': 'सुविधाहरू',
    'nav.facilities.desc': 'आधुनिक पूर्वाधार र प्रयोगशालाहरू',
    'nav.courses': 'पाठ्यक्रमहरू',
    'nav.courses.desc': 'हाम्रा शैक्षिक कार्यक्रमहरू',

    // Hero
    'hero.badge': '२०८२ सालको भर्ना खुला छ',
    'hero.welcome': 'स्वागत छ',
    'hero.schoolName': 'श्री महुन्याल माध्यमिक विद्यालय',
    'hero.location': 'बर्दगोरिया - ०६, बास्कोटी (कैलाली)',
    'hero.description': 'जहाँ सिकाइ खुशीसँग सुरु हुन्छ र सपनाहरूले उडान भर्छन्। हामी हरेक विद्यार्थीलाई गुणस्तरीय शिक्षा, अनुशासन र समग्र व्यक्तित्व विकास प्रदान गर्न प्रतिबद्ध छौं।',
    'hero.apply': 'भर्नाको लागि आवेदन दिनुहोस्',
    'hero.learnMore': 'थप जान्नुहोस्',
    'hero.smartClassrooms': 'आधुनिक स्मार्ट कक्षाहरू',
    'hero.labs': 'विज्ञान र कम्प्युटर प्रयोगशाला',
    'hero.sports': 'खेलकुद सुविधाहरू',

    // Quick Links
    'quick.studentPortal': 'विद्यार्थी पोर्टल',
    'quick.studentPortal.desc': 'ड्यासबोर्ड हेर्नुहोस्',
    'quick.noticeBoard': 'सूचना पाटी',
    'quick.noticeBoard.desc': 'घोषणाहरू',
    'quick.admissions': 'भर्ना',
    'quick.admissions.desc': 'आवेदन दिनुहोस्',
    'quick.downloads': 'डाउनलोड',
    'quick.downloads.desc': 'स्रोतहरू',

    // Stats
    'stats.students': 'विद्यार्थीहरू',
    'stats.teachers': 'अनुभवी शिक्षकहरू',
    'stats.experience': 'वर्षको अनुभव',
    'stats.successRate': 'सफलता दर',

    // About
    'about.badge': 'हाम्रो विद्यालयको बारेमा',
    'about.title': 'दशकौंदेखि',
    'about.titleHighlight': 'उज्ज्वल भविष्य',
    'about.titleEnd': 'निर्माण गर्दै',
    'about.para1': 'श्री महुन्याल माध्यमिक विद्यालय शिक्षा, अनुशासन र समग्र व्यक्तित्व विकासमा प्रतिबद्ध छ। हाम्रो लक्ष्य विद्यार्थीहरूलाई आधुनिक शैक्षिक वातावरण, सह-पाठ्यक्रम अवसरहरू र सुरक्षित सिकाइ वातावरण प्रदान गर्नु हो।',
    'about.para2': 'हामी शैक्षिक उत्कृष्टता मात्र होइन, भोलिका चुनौतीहरूको लागि विद्यार्थीहरूलाई तयार गर्ने चरित्र, रचनात्मकता र आलोचनात्मक सोच कौशल पनि विकास गर्छौं।',
    'about.qualityEducation': 'गुणस्तरीय शिक्षा',
    'about.expertFaculty': 'अनुभवी शिक्षकहरू',
    'about.modernLabs': 'आधुनिक प्रयोगशालाहरू',
    'about.safeCampus': 'सुरक्षित क्याम्पस',
    'about.readMore': 'हाम्रोबारे थप पढ्नुहोस्',
    'about.yearsExcellence': 'वर्षको उत्कृष्टता',

    // Principal
    'principal.badge': 'सन्देश',
    'principal.title': 'प्रधानाध्यापकको',
    'principal.titleHighlight': 'डेस्कबाट',
    'principal.message': '"शिक्षा सबैभन्दा शक्तिशाली हतियार हो जुन तपाईंले संसार बदल्न प्रयोग गर्न सक्नुहुन्छ। श्री महुन्याल माध्यमिक विद्यालयमा, हामी गुणस्तरीय शिक्षा प्रदान गर्न प्रतिबद्ध छौं जसले जीवन रूपान्तरण गर्छ र हाम्रो समुदायको लागि उज्ज्वल भविष्य निर्माण गर्छ।"',
    'principal.name': 'चन्द्रिका जोशी',
    'principal.role': 'प्रधानाध्यापक, श्री महुन्याल माध्यमिक विद्यालय',

    // Courses
    'courses.badge': 'हाम्रा कार्यक्रमहरू',
    'courses.title': 'शैक्षिक',
    'courses.titleHighlight': 'पाठ्यक्रमहरू',
    'courses.description': 'हामी विद्यार्थीहरूलाई तिनीहरूको छनोट गरिएको क्षेत्रमा सफलताको लागि तयार गर्न व्यापक कार्यक्रमहरू प्रदान गर्छौं।',
    'courses.viewAll': 'सबै कार्यक्रम हेर्नुहोस्',
    'courses.computerEng': 'कम्प्युटर इन्जिनियरिङमा डिप्लोमा',
    'courses.computerEng.desc': 'सफ्टवेयर, हार्डवेयर, नेटवर्किङ र आधुनिक कम्प्युटिङ प्रणालीहरूमा ज्ञान र सीपहरू प्रदान गर्न डिजाइन गरिएको तीन वर्षे डिप्लोमा कार्यक्रम।',
    'courses.education': 'शिक्षामा डिप्लोमा',
    'courses.education.desc': 'बलियो शैक्षिक र शिक्षण क्षमताहरू भएका दक्ष शिक्षकहरू तयार गर्ने उद्देश्यले बनाइएको व्यापक कार्यक्रम।',
    'courses.humanities': 'मानविकी',
    'courses.humanities.desc': 'आलोचनात्मक सोच, सञ्चार र सामाजिक, सांस्कृतिक र ऐतिहासिक मुद्दाहरूको बुझाइ विकास गर्ने दुई वर्षे कार्यक्रम।',

    // Why Choose Us
    'why.title': 'हाम्रो विद्यालय',
    'why.titleHighlight': 'किन छान्ने',
    'why.description': 'तपाईंको बच्चाको शिक्षाको लागि श्री महुन्याल माध्यमिक विद्यालय सही छनोट किन हो पत्ता लगाउनुहोस्।',
    'why.faculty': 'अनुभवी शिक्षकहरू',
    'why.faculty.desc': 'विद्यार्थी सफलताको लागि समर्पित उच्च योग्य शिक्षकहरू',
    'why.infrastructure': 'आधुनिक पूर्वाधार',
    'why.infrastructure.desc': 'राम्रोसँग सुसज्जित कक्षाकोठा, प्रयोगशालाहरू र सिकाइ सुविधाहरू',
    'why.safe': 'सुरक्षित वातावरण',
    'why.safe.desc': 'विद्यार्थी कल्याणमा केन्द्रित सुरक्षित क्याम्पस',
    'why.holistic': 'समग्र विकास',
    'why.holistic.desc': 'शैक्षिक, खेलकुद र सह-पाठ्यक्रम गतिविधिहरूको सन्तुलन',

    // Facilities
    'facilities.badge': 'हाम्रो पूर्वाधार',
    'facilities.title': 'विश्वस्तरीय',
    'facilities.titleHighlight': 'सुविधाहरू',
    'facilities.description': 'सिकाइ अनुभव बढाउन डिजाइन गरिएको आधुनिक पूर्वाधार।',
    'facilities.computerLab': 'कम्प्युटर प्रयोगशाला',
    'facilities.scienceLab': 'विज्ञान प्रयोगशाला',
    'facilities.library': 'पुस्तकालय',
    'facilities.sportsGround': 'खेल मैदान',
    'facilities.transportation': 'यातायात',
    'facilities.smartClasses': 'स्मार्ट कक्षाहरू',

    // Notices & Events
    'notices.badge': 'अपडेट रहनुहोस्',
    'notices.title': 'नवीनतम सूचनाहरू',
    'notices.viewAll': 'सबै हेर्नुहोस्',
    'events.badge': 'क्यालेन्डरमा चिन्ह लगाउनुहोस्',
    'events.title': 'आगामी कार्यक्रमहरू',

    // Testimonials
    'testimonials.badge': 'प्रशंसापत्रहरू',
    'testimonials.title': 'मानिसहरू के',
    'testimonials.titleHighlight': 'भन्छन् हाम्रोबारे',
    'testimonials.description': 'हाम्रा अभिभावक, विद्यार्थी र पूर्व विद्यार्थीहरूबाट तिनीहरूको अनुभव सुन्नुहोस्।',

    // CTA
    'cta.badge': 'भर्ना २०८२ बि.एस.',
    'cta.title': 'तपाईंको यात्रा सुरु गर्नुहोस्',
    'cta.titleEnd': 'शैक्षिक उत्कृष्टतातर्फ',
    'cta.description': 'शैक्षिक वर्ष २०८२ बि.एस. को लागि आवेदनहरू अब खुला छन्। आफ्नो बच्चालाई गुणस्तरीय शिक्षा र समग्र विकासको उपहार दिनुहोस्।',
    'cta.apply': 'भर्नाको लागि आवेदन दिनुहोस्',
    'cta.contact': 'सम्पर्क गर्नुहोस्',

    // Location
    'location.badge': 'हामीलाई भेट्नुहोस्',
    'location.title': 'हाम्रो',
    'location.titleHighlight': 'स्थान',
    'location.address': 'बर्दगोरिया गाउँपालिका-०६, बास्कोटी (कैलाली), नेपाल',
    'location.mapPlaceholder': 'अन्तरक्रियात्मक नक्सा',

    // Footer
    'footer.description': 'हाम्रो विद्यालय शिक्षा, अनुशासन र समग्र व्यक्तित्व विकासमा प्रतिबद्ध छ। हाम्रो लक्ष्य विद्यार्थीहरूलाई आधुनिक शैक्षिक वातावरण, सह-पाठ्यक्रम अवसरहरू र सुरक्षित सिकाइ वातावरण प्रदान गर्नु हो।',
    'footer.quickLinks': 'द्रुत लिङ्कहरू',
    'footer.contactUs': 'सम्पर्क गर्नुहोस्',
    'footer.officeHours': 'कार्यालय समय:',
    'footer.officeTime': 'आइत-शुक्र, ११:०० बिहान - ४:३० बेलुका',
    'footer.rights': 'सर्वाधिकार सुरक्षित।',
    'footer.privacy': 'गोपनीयता नीति',
    'footer.terms': 'प्रयोगका सर्तहरू',

    // Language Prompt
    'lang.prompt.title': 'भाषा छान्नुहोस्',
    'lang.prompt.description': 'हाम्रो वेबसाइट ब्राउज गर्नको लागि आफ्नो मनपर्ने भाषा छान्नुहोस्।',
    'lang.prompt.english': 'Continue in English',
    'lang.prompt.nepali': 'नेपालीमा हेर्नुहोस्',
    'lang.switch': 'English',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>('en');
  const [showLanguagePrompt, setShowLanguagePrompt] = useState(false);

  useEffect(() => {
    // Check localStorage for saved language
    const savedLanguage = localStorage.getItem('language') as Language;
    if (savedLanguage) {
      setLanguageState(savedLanguage);
    }

    // Check if prompt was already shown
    const promptShown = localStorage.getItem('languagePromptShown');
    if (!promptShown) {
      // Show prompt after a short delay
      setTimeout(() => {
        setShowLanguagePrompt(true);
      }, 1000);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
  };

  const dismissPrompt = () => {
    setShowLanguagePrompt(false);
    localStorage.setItem('languagePromptShown', 'true');
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ 
      language, 
      setLanguage, 
      t, 
      showLanguagePrompt, 
      setShowLanguagePrompt,
      dismissPrompt 
    }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
