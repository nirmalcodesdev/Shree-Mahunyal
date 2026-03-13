import { useState, useEffect } from 'react';
import { PublicLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Download, 
  FileText, 
  Search, 
  Calendar, 
  BookOpen, 
  Clock, 
  FileCheck,
  BarChart,
  File
} from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import { fetchDownloadResources } from '@/store/slices/downloadsSlice';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const categoryConfig: Record<string, { icon: React.ElementType; label: string; color: string; bgColor: string }> = {
  forms: { icon: FileText, label: 'Forms', color: 'text-primary', bgColor: 'bg-primary/10' },
  syllabus: { icon: BookOpen, label: 'Syllabus', color: 'text-accent-foreground', bgColor: 'bg-accent/10' },
  calendar: { icon: Calendar, label: 'Calendar', color: 'text-destructive', bgColor: 'bg-destructive/10' },
  guidelines: { icon: FileCheck, label: 'Guidelines', color: 'text-muted-foreground', bgColor: 'bg-muted' },
  reports: { icon: BarChart, label: 'Reports', color: 'text-primary', bgColor: 'bg-primary/10' },
};

const DownloadsPage = () => {
  const dispatch = useAppDispatch();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { toast } = useToast();
  const { resources, isLoading } = useAppSelector((state) => state.downloads);

  // Fetch download resources on mount
  useEffect(() => {
    dispatch(fetchDownloadResources({ limit: 100 }));
  }, [dispatch]);

  const categories = [
    { value: 'all', label: 'All', count: resources.length },
    { value: 'forms', label: 'Forms', count: resources.filter(r => r.category === 'forms').length },
    { value: 'syllabus', label: 'Syllabus', count: resources.filter(r => r.category === 'syllabus').length },
    { value: 'calendar', label: 'Calendar', count: resources.filter(r => r.category === 'calendar').length },
    { value: 'guidelines', label: 'Guidelines', count: resources.filter(r => r.category === 'guidelines').length },
  ];

  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || resource.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleDownload = (title: string) => {
    toast({
      title: 'Download Started',
      description: `Downloading ${title}...`,
    });
  };

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/5 via-background to-accent/5 py-12 md:py-20 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-10 left-10 w-32 h-32 md:w-64 md:h-64 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-40 h-40 md:w-80 md:h-80 bg-accent/10 rounded-full blur-3xl" />
        </div>
        
        <div className="container mx-auto px-4 relative">
          <div className="text-center max-w-3xl mx-auto">
            <div className="w-14 h-14 md:w-20 md:h-20 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/25 animate-fade-in">
              <Download className="w-7 h-7 md:w-10 md:h-10 text-primary-foreground" />
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 animate-fade-in">Downloads & Resources</h1>
            <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto animate-fade-in">
              Access important forms, academic resources, calendars, and official 
              documents for students and parents.
            </p>
          </div>
        </div>
      </section>

      {/* Search & Filter - Sticky */}
      <section className="sticky top-16 md:top-20 z-20 bg-background/95 backdrop-blur-sm border-b border-border py-4">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            {/* Search */}
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search resources..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            {/* Category Filters */}
            <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 w-full sm:w-auto">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setSelectedCategory(cat.value)}
                  className={cn(
                    'flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 shrink-0',
                    selectedCategory === cat.value
                      ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25'
                      : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  {cat.label}
                  <span className={cn(
                    'text-xs px-1.5 py-0.5 rounded-full',
                    selectedCategory === cat.value
                      ? 'bg-primary-foreground/20'
                      : 'bg-muted-foreground/20'
                  )}>
                    {cat.count}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Downloads Grid */}
      <section className="py-8 md:py-12">
        <div className="container mx-auto px-4">
          {filteredResources.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {filteredResources.map((resource, index) => {
                const config = categoryConfig[resource.category];
                const Icon = config?.icon || File;
                
                return (
                  <Card 
                    key={resource.id} 
                    className="border-0 shadow-md hover:shadow-xl transition-all duration-300 group animate-fade-in overflow-hidden"
                    style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <Badge className={cn('capitalize', config?.bgColor, config?.color)}>
                          <Icon className="w-3 h-3 mr-1" />
                          {config?.label || resource.category}
                        </Badge>
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                          {resource.fileSize}
                        </span>
                      </div>
                      <CardTitle className="text-base md:text-lg mt-3 group-hover:text-primary transition-colors">
                        {resource.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {resource.description && (
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                          {resource.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between pt-3 border-t border-border">
                        <span className="text-xs text-muted-foreground">
                          {new Date(resource.uploadedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                        <Button 
                          size="sm" 
                          onClick={() => handleDownload(resource.title)}
                          className="gap-2"
                        >
                          <Download className="w-4 h-4" />
                          Download
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-lg mb-2">No resources found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search or filter criteria.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-12 md:py-16 bg-gradient-to-b from-secondary/30 to-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <Badge variant="outline" className="mb-4">Quick Access</Badge>
            <h2 className="text-2xl md:text-3xl font-bold">Popular Downloads</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {resources.slice(0, 4).map((resource, index) => {
              const config = categoryConfig[resource.category];
              const Icon = config?.icon || File;
              
              return (
                <Button 
                  key={resource.id} 
                  variant="outline" 
                  className="h-auto py-6 flex-col gap-3 hover:shadow-lg hover:border-primary/50 transition-all animate-fade-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                  onClick={() => handleDownload(resource.title)}
                >
                  <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', config?.bgColor)}>
                    <Icon className={cn('w-6 h-6', config?.color)} />
                  </div>
                  <span className="text-sm text-center line-clamp-2">{resource.title}</span>
                </Button>
              );
            })}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default DownloadsPage;
