import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Globe } from 'lucide-react';

export const LanguageSwitcher = ({ variant = 'default' }: { variant?: 'default' | 'navbar' }) => {
  const { language, setLanguage, t } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'np' : 'en');
  };

  if (variant === 'navbar') {
    return (
      <button
        onClick={toggleLanguage}
        className="flex items-center gap-2 px-4 py-4 text-sm font-medium text-primary-foreground/90 hover:text-primary-foreground hover:bg-primary-foreground/10 transition-all"
      >
        <Globe className="w-4 h-4" />
        {t('lang.switch')}
      </button>
    );
  }

  return (
    <Button 
      variant="outline" 
      size="sm" 
      onClick={toggleLanguage}
      className="gap-2"
    >
      <Globe className="w-4 h-4" />
      {t('lang.switch')}
    </Button>
  );
};
