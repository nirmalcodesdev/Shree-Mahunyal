import { useState, useEffect } from 'react';
import { PublicLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Clock, MapPin, CalendarDays, Trophy, BookOpen, Music, PartyPopper, ChevronRight } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import { fetchEvents } from '@/store/slices/eventsSlice';
import { cn } from '@/lib/utils';

const eventTypeConfig: Record<string, { icon: React.ElementType; color: string; bgColor: string }> = {
  academic: { icon: BookOpen, color: 'text-primary', bgColor: 'bg-primary/10' },
  cultural: { icon: Music, color: 'text-accent-foreground', bgColor: 'bg-accent/10' },
  sports: { icon: Trophy, color: 'text-destructive', bgColor: 'bg-destructive/10' },
  holiday: { icon: PartyPopper, color: 'text-muted-foreground', bgColor: 'bg-muted' },
  exam: { icon: CalendarDays, color: 'text-secondary-foreground', bgColor: 'bg-secondary' },
};

// Academic Calendar Data
const academicCalendar = [
  { month: 'Baishakh', range: 'Apr-May', events: ['New Academic Session Begins', 'Admission Open'] },
  { month: 'Jestha', range: 'May-Jun', events: ['First Unit Test', 'Environment Day Program'] },
  { month: 'Ashadh', range: 'Jun-Jul', events: ['Summer Activities', 'Parents Meeting'] },
  { month: 'Shrawan', range: 'Jul-Aug', events: ['Janai Purnima Holiday', 'Independence Day'] },
  { month: 'Bhadra', range: 'Aug-Sep', events: ['Teej Holiday', 'Father\'s Day'] },
  { month: 'Ashwin', range: 'Sep-Oct', events: ['Dashain Vacation (2 weeks)', 'First Term Exam'] },
  { month: 'Kartik', range: 'Oct-Nov', events: ['Tihar Vacation', 'Chhath Holiday'] },
  { month: 'Mangsir', range: 'Nov-Dec', events: ['Sports Week', 'Science Exhibition'] },
  { month: 'Poush', range: 'Dec-Jan', events: ['Second Term Exam', 'Winter Vacation'] },
  { month: 'Magh', range: 'Jan-Feb', events: ['Republic Day', 'Annual Cultural Program'] },
  { month: 'Falgun', range: 'Feb-Mar', events: ['Holi Holiday', 'Pre-Board Exams (Class 10)'] },
  { month: 'Chaitra', range: 'Mar-Apr', events: ['Final Examinations', 'Result Publication', 'Session Ends'] },
];

const EventsPage = () => {
  const dispatch = useAppDispatch();
  const [activeTab, setActiveTab] = useState('upcoming');
  const { events, isLoading } = useAppSelector((state) => state.events);

  // Fetch events on mount
  useEffect(() => {
    dispatch(fetchEvents({ limit: 100 }));
  }, [dispatch]);

  const upcomingEvents = events.filter(e => new Date(e.date) >= new Date());
  const pastEvents = events.filter(e => new Date(e.date) < new Date());

  const EventCard = ({ event, index }: { event: typeof events[0]; index: number }) => {
    const config = eventTypeConfig[event.type];
    const Icon = config.icon;

    return (
      <Card 
        className="hover:shadow-lg transition-all duration-300 border-0 bg-card/80 group animate-fade-in"
        style={{ animationDelay: `${index * 100}ms` }}
      >
        <CardContent className="p-4 md:p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Date Box */}
            <div className="w-full sm:w-20 h-20 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex flex-col items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
              </span>
              <span className="text-2xl md:text-3xl font-bold text-primary">
                {new Date(event.date).getDate()}
              </span>
              <span className="text-xs text-primary/70">
                {new Date(event.date).getFullYear()}
              </span>
            </div>
            
            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <Badge className={cn('capitalize', config.bgColor, config.color)}>
                  <Icon className="w-3 h-3 mr-1" />
                  {event.type}
                </Badge>
              </div>
              <h3 className="font-bold text-base md:text-lg mb-2 group-hover:text-primary transition-colors">{event.title}</h3>
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{event.description}</p>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-primary/70" /> {event.time}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-primary/70" /> {event.location}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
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
              <Calendar className="w-7 h-7 md:w-10 md:h-10 text-primary-foreground" />
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 animate-fade-in">Events & Calendar</h1>
            <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto animate-fade-in">
              Stay updated with school events, important dates, and academic calendar 
              for the year 2081 B.S.
            </p>
          </div>
        </div>
      </section>

      {/* Events Section */}
      <section className="py-8 md:py-16">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
            {/* Events List */}
            <div className="lg:col-span-2">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="w-full sm:w-auto mb-6 grid grid-cols-2 sm:flex">
                  <TabsTrigger value="upcoming" className="gap-2">
                    <CalendarDays className="w-4 h-4" />
                    Upcoming
                  </TabsTrigger>
                  <TabsTrigger value="past" className="gap-2">
                    <Clock className="w-4 h-4" />
                    Past Events
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="upcoming" className="space-y-4 mt-0">
                  {upcomingEvents.length > 0 ? (
                    upcomingEvents.map((event, index) => (
                      <EventCard key={event.id} event={event} index={index} />
                    ))
                  ) : (
                    <Card className="border-0 bg-card/80">
                      <CardContent className="p-8 md:p-12 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                          <Calendar className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <h3 className="font-semibold text-lg mb-2">No Upcoming Events</h3>
                        <p className="text-muted-foreground">Check back later for new events.</p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="past" className="space-y-4 mt-0">
                  {pastEvents.length > 0 ? (
                    pastEvents.map((event, index) => (
                      <EventCard key={event.id} event={event} index={index} />
                    ))
                  ) : (
                    <Card className="border-0 bg-card/80">
                      <CardContent className="p-8 md:p-12 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                          <Clock className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <h3 className="font-semibold text-lg mb-2">No Past Events</h3>
                        <p className="text-muted-foreground">Past events will appear here.</p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>
              </Tabs>
            </div>

            {/* Academic Calendar - Sticky on Desktop */}
            <div className="lg:sticky lg:top-24 lg:self-start">
              <Card className="border-0 shadow-lg overflow-hidden">
                <CardHeader className="bg-gradient-to-br from-primary to-primary/90 text-primary-foreground pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <CalendarDays className="w-5 h-5" />
                    Academic Calendar 2081
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0 max-h-[60vh] overflow-y-auto">
                  <div className="divide-y divide-border">
                    {academicCalendar.map((month, index) => (
                      <div 
                        key={index} 
                        className="p-4 hover:bg-muted/50 transition-colors group cursor-pointer"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-sm group-hover:text-primary transition-colors">{month.month}</h4>
                          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{month.range}</span>
                        </div>
                        <ul className="space-y-1.5">
                          {month.events.map((event, i) => (
                            <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                              <ChevronRight className="w-3.5 h-3.5 mt-0.5 text-primary/60 shrink-0" />
                              <span>{event}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default EventsPage;
