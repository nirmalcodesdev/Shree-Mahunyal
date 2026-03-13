import { useState, useEffect } from 'react';
import { PublicLayout } from '@/components/layouts';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, Calendar, Eye, Bell, ChevronRight } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import { fetchNotices } from '@/store/slices/noticesSlice';
import { cn } from '@/lib/utils';

const NoticesPage = () => {
  const dispatch = useAppDispatch();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'urgent' | 'general'>('all');
  const { notices, isLoading } = useAppSelector((state) => state.notices);

  // Fetch notices on mount
  useEffect(() => {
    dispatch(fetchNotices({ limit: 100 }));
  }, [dispatch]);

  const filteredNotices = notices.filter((notice) => {
    const matchesSearch = notice.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notice.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter === 'all' || notice.priority === filter;
    return matchesSearch && matchesFilter && notice.isPublished;
  });

  const filterOptions = [
    { value: 'all', label: 'All Notices', count: notices.filter(n => n.isPublished).length },
    { value: 'urgent', label: 'Urgent', count: notices.filter(n => n.isPublished && n.priority === 'urgent').length },
    { value: 'general', label: 'General', count: notices.filter(n => n.isPublished && n.priority === 'general').length },
  ];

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
              <Bell className="w-7 h-7 md:w-10 md:h-10 text-primary-foreground" />
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 animate-fade-in">Notice Board</h1>
            <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto animate-fade-in">
              Stay updated with the latest announcements, news, and important 
              information from Shree Mahunyal Secondary School.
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
                placeholder="Search notices..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            {/* Filter Buttons */}
            <div className="flex gap-2">
              {filterOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setFilter(option.value as typeof filter)}
                  className={cn(
                    'flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200',
                    filter === option.value
                      ? option.value === 'urgent' 
                        ? 'bg-destructive text-destructive-foreground shadow-md shadow-destructive/25'
                        : 'bg-primary text-primary-foreground shadow-md shadow-primary/25'
                      : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  {option.label}
                  <span className={cn(
                    'text-xs px-1.5 py-0.5 rounded-full',
                    filter === option.value
                      ? 'bg-primary-foreground/20'
                      : 'bg-muted-foreground/20'
                  )}>
                    {option.count}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Notices List */}
      <section className="py-8 md:py-12">
        <div className="container mx-auto px-4">
          {filteredNotices.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                <Bell className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-lg mb-2">No notices found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search or filter criteria.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredNotices.map((notice, index) => (
                <Card 
                  key={notice.id} 
                  className="border-0 shadow-md hover:shadow-xl transition-all duration-300 group animate-fade-in overflow-hidden"
                  style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
                >
                  <CardContent className="p-0">
                    <div className="flex">
                      {/* Priority Indicator */}
                      <div className={cn(
                        'w-1 md:w-1.5 shrink-0',
                        notice.priority === 'urgent' ? 'bg-destructive' : 'bg-primary'
                      )} />
                      
                      <div className="flex-1 p-4 md:p-6">
                        <div className="flex flex-col md:flex-row md:items-start gap-4">
                          <div className="flex-1">
                            {/* Meta Info */}
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              {notice.priority === 'urgent' && (
                                <Badge variant="destructive" className="animate-pulse">Urgent</Badge>
                              )}
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Calendar className="w-3.5 h-3.5" />
                                {new Date(notice.createdAt).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                })}
                              </div>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Eye className="w-3.5 h-3.5" />
                                {notice.viewCount} views
                              </div>
                            </div>
                            
                            {/* Title */}
                            <h3 className="text-lg md:text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                              {notice.title}
                            </h3>
                            
                            {/* Content */}
                            <p className="text-muted-foreground text-sm md:text-base leading-relaxed">
                              {notice.content}
                            </p>
                            
                            {/* Author */}
                            <p className="text-xs text-muted-foreground mt-4 flex items-center gap-2">
                              <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                                <span className="text-[10px] font-medium text-primary">{notice.createdBy.charAt(0)}</span>
                              </span>
                              Posted by: {notice.createdBy}
                            </p>
                          </div>
                          
                          {/* Arrow */}
                          <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all hidden md:block shrink-0" />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
};

export default NoticesPage;
