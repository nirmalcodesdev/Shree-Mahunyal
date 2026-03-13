import { ReactNode, useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { GraduationCap, Menu, X, ChevronDown, Phone, Mail, MapPin, Facebook, Youtube, Clock, ChevronRight, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import { EMAIL, FACEBOOK_LINK, PHONE_NUMBER } from '@/constants';

interface PublicLayoutProps {
  children: ReactNode;
}

export const PublicLayout = ({ children }: PublicLayoutProps) => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const { t, language, setLanguage } = useLanguage();

  const mainNavLinks = [
    { label: t('nav.home'), href: '/' },
    { label: t('nav.about'), href: '/about' },
    {
      label: t('nav.academics'),
      href: '/academics',
      children: [
        { label: t('nav.curriculum'), href: '/academics/curriculum', description: t('nav.curriculum.desc') },
        { label: t('nav.courses'), href: '/academics/courses', description: t('nav.courses.desc') },
        // { label: t('nav.faculty'), href: '/academics/faculty', description: t('nav.faculty.desc') },
        { label: t('nav.facilities'), href: '/academics/facilities', description: t('nav.facilities.desc') },
      ]
    },
    { label: t('nav.gallery'), href: '/gallery' },
    { label: t('nav.events'), href: '/events' },
    { label: t('nav.notices'), href: '/notices' },
    { label: t('nav.admissions'), href: '/admissions' },
    { label: t('nav.contact'), href: '/contact' },
  ];

  const quickLinks = [
    { label: t('nav.about'), href: '/about' },
    { label: t('nav.academics'), href: '/academics' },
    // { label: t('nav.faculty'), href: '/academics/faculty' },
    { label: t('nav.gallery'), href: '/gallery' },
    { label: t('nav.events'), href: '/events' },
    { label: t('nav.notices'), href: '/notices' },
    { label: 'Downloads', href: '/downloads' },
    { label: t('nav.admissions'), href: '/admissions' },
    { label: t('nav.contact'), href: '/contact' },
  ];

  // Scroll detection with throttle
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setScrolled(window.scrollY > 60);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Use ResizeObserver to accurately track header height at all times
  // This fixes the mobile white-space bug — spacer always matches real header height
  const updateHeight = useCallback(() => {
    if (headerRef.current) {
      setHeaderHeight(headerRef.current.offsetHeight);
    }
  }, []);

  useEffect(() => {
    updateHeight();
    resizeObserverRef.current = new ResizeObserver(updateHeight);
    if (headerRef.current) {
      resizeObserverRef.current.observe(headerRef.current);
    }
    return () => resizeObserverRef.current?.disconnect();
  }, [updateHeight]);

  // Close menu & dropdown on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileMenuOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-background">

      {/* ── FIXED HEADER ── */}
      <div
        ref={headerRef}
        style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999 }}
      >
        {/* Top info bar — slides up and fades out on scroll */}
        <div
          style={{
            overflow: 'hidden',
            maxHeight: scrolled ? '0px' : '48px',
            opacity: scrolled ? 0 : 1,
            transition: 'max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease',
          }}
          className="bg-primary text-primary-foreground"
        >
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row items-center justify-between py-2 lg:py-0 lg:h-10 text-xs lg:text-sm">
              <div className="flex flex-wrap items-center justify-center gap-4 lg:gap-6">
                <a href={`tel:${PHONE_NUMBER}`} className="flex items-center gap-2 hover:text-accent transition-colors duration-200">
                  <Phone className="w-3.5 h-3.5" />
                  <span>{PHONE_NUMBER}</span>
                </a>
                <a href={`mailto:${EMAIL}`} className="flex items-center gap-2 hover:text-accent transition-colors duration-200">
                  <Mail className="w-3.5 h-3.5" />
                  <span>{EMAIL}</span>
                </a>
                <span className="hidden md:flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5" />
                  Sun-Fri: 11:00 AM - 4:30 PM
                </span>
              </div>
              <div className="hidden lg:flex items-center gap-4">
                <span className="text-primary-foreground/70">{t('nav.followUs')}</span>
                <a href={FACEBOOK_LINK} target="_blank" rel="noopener noreferrer"
                  className="hover:text-accent transition-colors duration-200 hover:scale-110 inline-block transform">
                  <Facebook className="w-4 h-4" />
                </a>

              </div>
            </div>
          </div>
        </div>

        {/* Main header bar */}
        <header
          style={{
            transition: 'box-shadow 0.3s ease, background-color 0.3s ease',
            boxShadow: scrolled
              ? '0 4px 24px -4px rgba(0,0,0,0.15), 0 2px 8px -2px rgba(0,0,0,0.08)'
              : '0 1px 3px rgba(0,0,0,0.06)',
          }}
          className="bg-background"
        >
          {/* Logo row */}
          <div className="container mx-auto px-4">
            <div
              style={{
                transition: 'padding 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                paddingTop: scrolled ? '10px' : '16px',
                paddingBottom: scrolled ? '10px' : '16px',
              }}
              className="flex items-center justify-between border-b border-border/40"
            >
              <Link to="/" className="flex items-center gap-3 lg:gap-4 group">

                <img
                  src='/logo.png'
                  style={{ transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)', width: scrolled ? '50px' : '65px', height: scrolled ? '50px' : '65px' }}
                  className="text-primary-foreground rounded-full"
                />
                <div style={{ transition: 'all 0.4s ease' }}>
                  <h1
                    style={{
                      transition: 'font-size 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                      fontSize: scrolled ? '1rem' : '1.25rem',
                    }}
                    className="font-bold text-foreground leading-tight lg:text-2xl"
                  >
                    {language === 'np' ? 'श्री महुन्याल माध्यमिक विद्यालय' : 'Shree Mahunyal Secondary School'}
                  </h1>
                  <p
                    style={{
                      transition: 'opacity 0.3s ease, max-height 0.3s ease',
                      opacity: scrolled ? 0 : 1,
                      maxHeight: scrolled ? '0' : '24px',
                      overflow: 'hidden',
                    }}
                    className="text-xs lg:text-sm text-muted-foreground"
                  >
                    {language === 'np' ? 'बर्दगोरिया - ०६, बास्कोटी (कैलाली)' : 'Bardagoriya - 06, Baskoti (Kailali)'}
                  </p>
                </div>
              </Link>

              {/* Desktop contact info */}
              <div
                style={{
                  transition: 'opacity 0.3s ease, transform 0.3s ease',
                  opacity: scrolled ? 0 : 1,
                  transform: scrolled ? 'translateY(-4px)' : 'translateY(0)',
                  pointerEvents: scrolled ? 'none' : 'auto',
                }}
                className="hidden xl:flex items-center gap-8"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Phone className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{t('nav.callUs')}</p>
                    <p className="text-sm font-semibold">{PHONE_NUMBER}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{t('nav.emailUs')}</p>
                    <p className="text-sm font-semibold">{EMAIL}</p>
                  </div>
                </div>
                <Link to="/admissions/apply">
                  <Button size="lg" className="font-semibold shadow-lg shadow-primary/25 transition-all duration-200 hover:scale-105 hover:shadow-xl hover:shadow-primary/30">
                    {t('nav.apply')}
                  </Button>
                </Link>
              </div>

              {/* Compact apply button when scrolled on desktop */}
              <div
                style={{
                  transition: 'opacity 0.3s ease, transform 0.3s ease',
                  opacity: scrolled ? 1 : 0,
                  transform: scrolled ? 'translateY(0)' : 'translateY(4px)',
                  pointerEvents: scrolled ? 'auto' : 'none',
                }}
                className="hidden xl:flex items-center gap-3 absolute right-4"
              >
                <Link to="/admissions/apply">
                  <Button size="sm" className="font-semibold transition-all duration-200 hover:scale-105">
                    {t('nav.apply')}
                  </Button>
                </Link>
              </div>

              {/* Mobile menu toggle */}
              <button
                className="lg:hidden p-2.5 rounded-xl hover:bg-muted transition-all duration-200 active:scale-95"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle menu"
                aria-expanded={mobileMenuOpen}
              >
                <div style={{ transition: 'transform 0.3s ease, opacity 0.2s ease' }}>
                  {mobileMenuOpen
                    ? <X className="w-6 h-6" />
                    : <Menu className="w-6 h-6" />
                  }
                </div>
              </button>
            </div>
          </div>

          {/* Desktop nav bar */}
          <nav className="hidden lg:block bg-primary">
            <div className="container mx-auto px-4">
              <ul className="flex items-center">
                {mainNavLinks.map((link, i) => (
                  <li
                    key={link.href}
                    className="relative"
                    onMouseEnter={() => link.children && setOpenDropdown(link.label)}
                    onMouseLeave={() => setOpenDropdown(null)}
                    style={{ animationDelay: `${i * 40}ms` }}
                  >
                    <Link
                      to={link.href}
                      className={cn(
                        'flex items-center gap-1 px-4 lg:px-5 py-4 text-sm font-medium text-primary-foreground/90 transition-all duration-200 relative overflow-hidden',
                        'hover:text-primary-foreground',
                        'after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-accent after:scale-x-0 after:transition-transform after:duration-300 after:origin-left hover:after:scale-x-100',
                        location.pathname === link.href && 'bg-primary-foreground/10 text-primary-foreground after:scale-x-100'
                      )}
                    >
                      {link.label}
                      {link.children && (
                        <ChevronDown
                          className={cn(
                            'w-3.5 h-3.5 ml-0.5 transition-transform duration-300',
                            openDropdown === link.label && 'rotate-180'
                          )}
                        />
                      )}
                    </Link>

                    {/* Dropdown with smooth animation */}
                    {link.children && (
                      <div
                        style={{
                          transition: 'opacity 0.25s ease, transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                          opacity: openDropdown === link.label ? 1 : 0,
                          transform: openDropdown === link.label ? 'translateY(0) scaleY(1)' : 'translateY(-8px) scaleY(0.95)',
                          transformOrigin: 'top',
                          pointerEvents: openDropdown === link.label ? 'auto' : 'none',
                          visibility: openDropdown === link.label ? 'visible' : 'hidden',
                        }}
                        className="absolute top-full left-0 w-64 bg-card shadow-2xl rounded-b-xl border border-border/60 overflow-hidden z-50"
                      >
                        {link.children.map((child, ci) => (
                          <Link
                            key={child.href}
                            to={child.href}
                            style={{ transitionDelay: `${ci * 30}ms` }}
                            className="block px-4 py-3 hover:bg-muted transition-all duration-200 border-b border-border/40 last:border-0 hover:pl-6 group"
                          >
                            <span className="font-medium text-foreground group-hover:text-primary transition-colors duration-200">{child.label}</span>
                            <p className="text-xs text-muted-foreground mt-0.5">{child.description}</p>
                          </Link>
                        ))}
                      </div>
                    )}
                  </li>
                ))}

                <li className="ml-auto flex items-center">
                  <button
                    onClick={() => setLanguage(language === 'en' ? 'np' : 'en')}
                    className="flex items-center gap-2 px-4 py-4 text-sm font-medium text-primary-foreground/90 hover:text-primary-foreground hover:bg-primary-foreground/10 transition-all duration-200 active:scale-95"
                  >
                    <Globe className="w-4 h-4" />
                    <span style={{ transition: 'opacity 0.2s ease' }}>
                      {language === 'en' ? 'नेपाली' : 'English'}
                    </span>
                  </button>
                </li>
                <li>
                  <Link
                    to="/login"
                    className="flex items-center gap-2 px-5 py-4 text-sm font-medium text-accent hover:bg-primary-foreground/10 transition-all duration-200 hover:gap-3"
                  >
                    {t('nav.login')}
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </li>
              </ul>
            </div>
          </nav>

          {/* ── MOBILE MENU ──
              Bug fix: use transform+opacity instead of max-height.
              max-height causes layout thrash that leaves white space.
              transform is GPU-accelerated and doesn't affect document flow. */}
          <div
            style={{
              position: 'fixed',
              // Positioned directly below the header, not relative to it
              top: headerHeight,
              left: 0,
              right: 0,
              bottom: mobileMenuOpen ? 0 : 'auto',
              zIndex: 9998,
              // Slide + fade animation
              opacity: mobileMenuOpen ? 1 : 0,
              transform: mobileMenuOpen ? 'translateY(0)' : 'translateY(-12px)',
              transition: 'opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
              pointerEvents: mobileMenuOpen ? 'auto' : 'none',
              visibility: mobileMenuOpen ? 'visible' : 'hidden',
            }}
            className="lg:hidden bg-background border-b border-border shadow-2xl overflow-y-auto"
          >
            <nav className="container mx-auto px-4 py-5">
              <div className="space-y-1">
                {mainNavLinks.map((link, i) => (
                  <div
                    key={link.href}
                    style={{
                      transition: `opacity 0.3s ease ${i * 35}ms, transform 0.3s ease ${i * 35}ms`,
                      opacity: mobileMenuOpen ? 1 : 0,
                      transform: mobileMenuOpen ? 'translateX(0)' : 'translateX(-16px)',
                    }}
                  >
                    <Link
                      to={link.href}
                      className={cn(
                        'flex items-center justify-between px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 active:scale-98',
                        location.pathname === link.href
                          ? 'text-primary bg-primary/10'
                          : 'text-foreground hover:bg-muted hover:pl-6'
                      )}
                    >
                      {link.label}
                      {link.children && <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                    </Link>
                    {link.children && (
                      <div className="ml-4 mt-1 space-y-0.5">
                        {link.children.map((child) => (
                          <Link
                            key={child.href}
                            to={child.href}
                            className="block px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-all duration-200 hover:pl-6"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div
                style={{
                  transition: `opacity 0.3s ease ${mainNavLinks.length * 35 + 50}ms, transform 0.3s ease ${mainNavLinks.length * 35 + 50}ms`,
                  opacity: mobileMenuOpen ? 1 : 0,
                  transform: mobileMenuOpen ? 'translateX(0)' : 'translateX(-16px)',
                }}
                className="mt-4 pt-4 border-t border-border"
              >
                <button
                  onClick={() => setLanguage(language === 'en' ? 'np' : 'en')}
                  className="flex items-center gap-2 w-full px-4 py-3 text-sm font-medium rounded-xl hover:bg-muted transition-all duration-200 active:scale-98"
                >
                  <Globe className="w-4 h-4" />
                  {language === 'en' ? 'नेपालीमा हेर्नुहोस्' : 'View in English'}
                </button>
              </div>

              <div
                style={{
                  transition: `opacity 0.3s ease ${mainNavLinks.length * 35 + 100}ms`,
                  opacity: mobileMenuOpen ? 1 : 0,
                }}
                className="flex flex-col gap-3 mt-4 pt-4 border-t border-border pb-6"
              >
                <Link to="/login">
                  <Button variant="outline" className="w-full font-medium transition-all duration-200 hover:scale-[1.02] active:scale-98">
                    {t('nav.login')}
                  </Button>
                </Link>
                <Link to="/admissions/apply">
                  <Button className="w-full font-medium transition-all duration-200 hover:scale-[1.02] active:scale-98 shadow-lg shadow-primary/20">
                    {t('nav.apply')}
                  </Button>
                </Link>
              </div>
            </nav>
          </div>
        </header>
      </div>

      {/* Dynamic spacer — ResizeObserver keeps this pixel-perfect */}
      <div style={{ height: headerHeight, flexShrink: 0 }} aria-hidden="true" />

      {/* Backdrop for mobile menu */}
      <div
        onClick={() => setMobileMenuOpen(false)}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9997,
          background: 'rgba(0,0,0,0.4)',
          opacity: mobileMenuOpen ? 1 : 0,
          transition: 'opacity 0.3s ease',
          pointerEvents: mobileMenuOpen ? 'auto' : 'none',
          backdropFilter: mobileMenuOpen ? 'blur(2px)' : 'none',
        }}
        aria-hidden="true"
      />

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-foreground text-background relative overflow-hidden w-full">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 right-0 w-96 h-96 bg-background rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-background rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 py-12 lg:py-16 relative">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-4 mb-6">
                <img
                  src='/logo.png'
                  style={{ transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)', width: '60px', height: '60px' }}
                  className="text-primary-foreground rounded-full"
                />
                <div>
                  <h3 className="text-xl font-bold">
                    {language === 'np' ? 'श्री महुन्याल माध्यमिक विद्यालय' : 'Shree Mahunyal Secondary School'}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {language === 'np' ? 'बर्दगोरिया - ०६, बास्कोटी (कैलाली)' : 'Bardagoriya - 06, Baskoti (Kailali)'}
                  </p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground max-w-md leading-relaxed mb-6">
                {t('footer.description')}
              </p>
              <div className="flex items-center gap-3">
                <a href={FACEBOOK_LINK} target="_blank" rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-background/10 flex items-center justify-center hover:bg-primary transition-all duration-300 hover:scale-110">
                  <Facebook className="w-5 h-5" />
                </a>

              </div>
            </div>

            <div>
              <h4 className="font-bold mb-4 text-lg">{t('footer.quickLinks')}</h4>
              <ul className="space-y-2.5">
                {quickLinks.slice(0, 6).map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className="text-sm text-muted-foreground hover:text-background hover:translate-x-2 transition-all duration-200 inline-flex items-center gap-1 group"
                    >
                      <span className="w-0 group-hover:w-3 overflow-hidden transition-all duration-200 text-accent">›</span>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4 text-lg">{t('footer.contactUs')}</h4>
              <ul className="space-y-4">
                <li className="flex items-start gap-3 text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
                  <span>{t('location.address')}</span>
                </li>
                <li className="flex items-start gap-3 text-sm text-muted-foreground">
                  <Phone className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
                  <span>{PHONE_NUMBER}</span>
                </li>
                <li className="flex items-start gap-3 text-sm text-muted-foreground">
                  <Mail className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
                  <span>{EMAIL}</span>
                </li>
              </ul>
              <div className="mt-6 pt-4 border-t border-muted-foreground/20">
                <p className="text-xs text-muted-foreground">
                  <strong className="text-background/80">{t('footer.officeHours')}</strong><br />
                  {t('footer.officeTime')}
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-muted-foreground/20 mt-12 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} {language === 'np' ? 'श्री महुन्याल माध्यमिक विद्यालय' : 'Shree Mahunyal Secondary School'}. {t('footer.rights')}
            </p>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link to="/about" className="hover:text-background transition-colors duration-200">{t('footer.privacy')}</Link>
              <Link to="/about" className="hover:text-background transition-colors duration-200">{t('footer.terms')}</Link>
            </div>
          </div>
        </div>
      </footer >
    </div >
  );
};