import { useState, useEffect } from 'react';
import { StudentLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Download, BookOpen, FileText, BookMarked, Filter, Grid3X3, List } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import { fetchLibraryItems, incrementDownloads } from '@/store/slices/librarySlice';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const typeIcons: Record<string, React.ElementType> = {
  book: BookOpen,
  notes: FileText,
  paper: FileText,
  reference: BookMarked,
};

const typeColors: Record<string, string> = {
  book: 'bg-primary/10 text-primary',
  notes: 'bg-success/10 text-success',
  paper: 'bg-warning/10 text-warning',
  reference: 'bg-accent/10 text-accent-foreground',
};

const StudentLibrary = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { items, isLoading } = useAppSelector((state) => state.library);

  // Fetch library items on mount
  useEffect(() => {
    dispatch(fetchLibraryItems({ limit: 100 }));
  }, [dispatch]);
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState<string>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const classes = ['all', ...new Set(items.map((item) => item.class))];
  const subjects = ['all', ...new Set(items.map((item) => item.subject))];

  const filteredItems = items.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.author.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesClass = classFilter === 'all' || item.class === classFilter;
    const matchesSubject = subjectFilter === 'all' || item.subject === subjectFilter;
    return matchesSearch && matchesClass && matchesSubject;
  });

  const handleDownload = (title: string) => {
    toast({
      title: 'Download Started',
      description: `Downloading "${title}"...`,
    });
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold">E-Library</h1>
            <p className="text-muted-foreground">Access study materials, notes, and question papers</p>
          </div>
          <Badge variant="secondary" className="self-start sm:self-auto">
            {filteredItems.length} Resources Available
          </Badge>
        </div>

        {/* Filters */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4 lg:p-6">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by title or author..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11"
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <Select value={classFilter} onValueChange={setClassFilter}>
                  <SelectTrigger className="w-full sm:w-40 h-11">
                    <SelectValue placeholder="Class" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((cls) => (
                      <SelectItem key={cls} value={cls}>
                        {cls === 'all' ? 'All Classes' : `Class ${cls}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={subjectFilter} onValueChange={setSubjectFilter}>
                  <SelectTrigger className="w-full sm:w-48 h-11">
                    <SelectValue placeholder="Subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((subject) => (
                      <SelectItem key={subject} value={subject}>
                        {subject === 'all' ? 'All Subjects' : subject}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="hidden lg:flex border rounded-lg overflow-hidden">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'p-2.5 transition-colors',
                      viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                    )}
                  >
                    <Grid3X3 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={cn(
                      'p-2.5 transition-colors',
                      viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                    )}
                  >
                    <List className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Resources Grid */}
        {filteredItems.length === 0 ? (
          <Card className="border-0 shadow-lg">
            <CardContent className="py-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-lg mb-2">No resources found</h3>
              <p className="text-muted-foreground">Try adjusting your search or filter criteria.</p>
            </CardContent>
          </Card>
        ) : (
          <div className={cn(
            'gap-4 lg:gap-6',
            viewMode === 'grid' ? 'grid md:grid-cols-2 xl:grid-cols-3' : 'flex flex-col'
          )}>
            {filteredItems.map((item, index) => {
              const Icon = typeIcons[item.type] || BookOpen;
              const colorClass = typeColors[item.type] || 'bg-primary/10 text-primary';
              
              return (
                <Card 
                  key={item.id} 
                  className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 group animate-fade-in overflow-hidden"
                  style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
                >
                  <CardContent className={cn(
                    'p-5',
                    viewMode === 'list' && 'flex items-center gap-6'
                  )}>
                    <div className={cn(
                      'flex items-start gap-4',
                      viewMode === 'list' && 'flex-1'
                    )}>
                      <div className={cn(
                        'w-14 h-14 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform',
                        colorClass
                      )}>
                        <Icon className="w-7 h-7" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <Badge variant="secondary" className="text-xs capitalize">
                            {item.type}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            Class {item.class}
                          </Badge>
                        </div>
                        <h3 className="font-bold text-base line-clamp-2 group-hover:text-primary transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">{item.author}</p>
                        <p className="text-sm text-muted-foreground">{item.subject}</p>
                      </div>
                    </div>
                    
                    {item.description && viewMode === 'grid' && (
                      <p className="text-sm text-muted-foreground mt-4 line-clamp-2">
                        {item.description}
                      </p>
                    )}
                    
                    <div className={cn(
                      'flex items-center justify-between pt-4 border-t border-border',
                      viewMode === 'grid' ? 'mt-4' : 'w-48 flex-col gap-2 items-end border-t-0 pt-0'
                    )}>
                      <div className="text-xs text-muted-foreground">
                        <span>{item.fileSize}</span>
                        {viewMode === 'grid' && (
                          <>
                            <span className="mx-2">•</span>
                            <span>{item.downloads.toLocaleString()} downloads</span>
                          </>
                        )}
                      </div>
                      <Button 
                        size="sm" 
                        onClick={() => handleDownload(item.title)}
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
        )}
      </div>
    </StudentLayout>
  );
};

export default StudentLibrary;
