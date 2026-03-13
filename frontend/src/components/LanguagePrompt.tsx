import { useLanguage } from '@/contexts/LanguageContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Globe } from 'lucide-react';

export const LanguagePrompt = () => {
  const { showLanguagePrompt, setLanguage, dismissPrompt, t } = useLanguage();

  const handleSelectLanguage = (lang: 'en' | 'np') => {
    setLanguage(lang);
    dismissPrompt();
  };

  return (
    <Dialog open={showLanguagePrompt} onOpenChange={(open) => !open && dismissPrompt()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Globe className="w-8 h-8 text-primary" />
          </div>
          <DialogTitle className="text-2xl">{t('lang.prompt.title')}</DialogTitle>
          <DialogDescription className="text-base">
            {t('lang.prompt.description')}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3 mt-4">
          <Button 
            size="lg" 
            className="w-full h-14 text-base font-semibold"
            onClick={() => handleSelectLanguage('en')}
          >
            🇬🇧 {t('lang.prompt.english')}
          </Button>
          <Button 
            size="lg" 
            variant="outline"
            className="w-full h-14 text-base font-semibold"
            onClick={() => handleSelectLanguage('np')}
          >
            🇳🇵 {t('lang.prompt.nepali')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
