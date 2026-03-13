import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AdminLayout } from '@/components/layouts';
import { ConfirmDialog } from '@/components/common';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppDispatch';
import { fetchEvents, createEvent, updateEventAsync, deleteEventAsync } from '@/store/slices/eventsSlice';
import { Plus, Pencil, Trash2, Search, Calendar, MapPin, Clock, Filter } from 'lucide-react';
import { Event } from '@/types';
import { cn } from '@/lib/utils';

const eventSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  description: z.string().min(10, 'Description must be at least 10 characters').max(1000),
  date: z.string().min(1, 'Date is required'),
  time: z.string().min(1, 'Time is required'),
  location: z.string().min(3, 'Location is required').max(200),
  type: z.enum(['academic', 'cultural', 'sports', 'holiday', 'exam']),
});

type EventFormData = z.infer<typeof eventSchema>;

const eventTypeOptions = [
  { value: 'academic', label: 'Academic', color: 'bg-primary/10 text-primary' },
  { value: 'cultural', label: 'Cultural', color: 'bg-accent/10 text-accent-foreground' },
  { value: 'sports', label: 'Sports', color: 'bg-destructive/10 text-destructive' },
  { value: 'holiday', label: 'Holiday', color: 'bg-muted text-muted-foreground' },
  { value: 'exam', label: 'Exam', color: 'bg-secondary/10 text-secondary-foreground' },
];

// Shimmer loading component - inspired by AdminDashboard
const Shimmer = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse bg-muted/60 rounded", className)} />
);

const AdminEvents = () => {
  const dispatch = useAppDispatch();
  const { events } = useAppSelector((state) => state.events);
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      type: 'academic',
      date: new Date().toISOString().split('T')[0],
      time: '10:00',
    },
  });

  const selectedType = watch('type');

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await dispatch(fetchEvents({ limit: 200 }));
      // Small delay for smooth transition - inspired by AdminDashboard
      setTimeout(() => setIsLoading(false), 300);
    };
    loadData();
  }, [dispatch]);

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || event.type === typeFilter;
    return matchesSearch && matchesType;
  });

  // Sort events by date
  const sortedEvents = [...filteredEvents].sort((a, b) =>
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const upcomingEvents = sortedEvents.filter(e => new Date(e.date) >= new Date());
  const pastEvents = sortedEvents.filter(e => new Date(e.date) < new Date());

  const openAddModal = () => {
    setEditingEvent(null);
    reset({
      title: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      time: '10:00',
      location: '',
      type: 'academic',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (event: Event) => {
    setEditingEvent(event);
    reset({
      title: event.title,
      description: event.description,
      date: new Date(event.date).toISOString().split('T')[0],
      time: event.time,
      location: event.location,
      type: event.type,
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (data: EventFormData) => {
    try {
      if (editingEvent) {
        await dispatch(updateEventAsync({
          id: editingEvent.id,
          data,
        })).unwrap();
        toast({ title: 'Event Updated', description: 'Event has been updated successfully.' });
      } else {
        await dispatch(createEvent(data)).unwrap();
        toast({ title: 'Event Created', description: 'Event has been created successfully.' });
      }
      setIsModalOpen(false);
      reset();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error || 'Failed to save event',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;

    try {
      await dispatch(deleteEventAsync(deletingId)).unwrap();
      toast({ title: 'Event Deleted', description: 'Event has been deleted successfully.' });
      setIsDeleteOpen(false);
      setDeletingId(null);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error || 'Failed to delete event',
        variant: 'destructive',
      });
    }
  };

  const confirmDelete = (id: string) => {
    setDeletingId(id);
    setIsDeleteOpen(true);
  };

  const getTypeBadgeClass = (type: string) => {
    const option = eventTypeOptions.find(o => o.value === type);
    return option?.color || 'bg-muted text-muted-foreground';
  };

  // Calculate stats for stat cards
  const statsCards = [
    {
      title: 'Total Events',
      value: events.length,
      icon: Calendar,
      color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
    },
    {
      title: 'Upcoming',
      value: upcomingEvents.length,
      icon: Calendar,
      color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
    },
    ...eventTypeOptions.slice(0, 3).map((type) => ({
      title: type.label,
      value: events.filter(e => e.type === type.value).length,
      icon: Calendar,
      color: type.color.replace('bg-', 'bg-').replace('text-', 'text-').includes('primary')
        ? 'bg-primary/10 text-primary'
        : type.color.includes('accent')
          ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
          : type.color.includes('destructive')
            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
            : 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400'
    })),
  ];

  const EventCard = ({ event }: { event: Event }) => (
    <Card className="overflow-hidden group border-0 shadow-md hover:shadow-lg transition-all duration-300">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">{event.title}</h3>
              <Badge className={cn('shrink-0', getTypeBadgeClass(event.type))}>
                {event.type}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2">{event.description}</p>
          </div>
        </div>

        <div className="space-y-2 text-sm text-muted-foreground mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0" />
            <span className="truncate">
              {new Date(event.date).toLocaleDateString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0" />
            <span>{event.time}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0" />
            <span className="truncate">{event.location}</span>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => openEditModal(event)}
            className="flex-1 gap-1 hover:bg-muted/50"
          >
            <Pencil className="h-3 w-3" /> Edit
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => confirmDelete(event.id)}
            className="flex-1 gap-1 hover:scale-105 transition-transform"
          >
            <Trash2 className="h-3 w-3" /> Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  // Shimmer card for loading state
  const ShimmerEventCard = () => (
    <Card className="overflow-hidden border-0 shadow-md">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Shimmer className="h-6 w-3/4" />
              <Shimmer className="h-5 w-16" />
            </div>
            <Shimmer className="h-4 w-full" />
            <Shimmer className="h-4 w-2/3" />
          </div>
        </div>
        <div className="space-y-2">
          <Shimmer className="h-4 w-40" />
          <Shimmer className="h-4 w-24" />
          <Shimmer className="h-4 w-32" />
        </div>
        <div className="flex gap-2">
          <Shimmer className="h-9 flex-1" />
          <Shimmer className="h-9 flex-1" />
        </div>
      </CardContent>
    </Card>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header - inspired by AdminDashboard */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Events Management</h1>
            <p className="text-muted-foreground mt-1 text-sm">Manage school events and calendar</p>
          </div>
          <Button onClick={openAddModal} className="gap-2">
            <Plus className="h-4 w-4" /> Add Event
          </Button>
        </div>

        {/* Stats Grid - inspired by AdminDashboard with shimmer */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
          {isLoading ? (
            // Shimmer loading state - matches AdminDashboard style
            Array.from({ length: 5 }).map((_, i) => (
              <Card key={i} className="border-0 shadow-md">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <Shimmer className="w-10 h-10 rounded-xl" />
                  </div>
                  <Shimmer className="h-7 w-16 mb-2" />
                  <Shimmer className="h-3 w-20" />
                </CardContent>
              </Card>
            ))
          ) : (
            statsCards.map((stat, index) => (
              <Card
                key={stat.title}
                className="border-0 shadow-md hover:shadow-lg transition-all duration-300 group"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105", stat.color)}>
                      <stat.icon className="w-5 h-5" />
                    </div>
                  </div>
                  <div>
                    <p className="text-2xl font-bold tracking-tight">{stat.value}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{stat.title}</p>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Filters Card - styled like AdminDashboard */}
        <Card className="border-0 shadow-md">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search events by title, description, or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[200px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {eventTypeOptions.map((type) => (
                    <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Events List with shimmer */}
        <div className="space-y-6">
          {isLoading ? (
            // Shimmer loading state for events
            <>
              <div>
                <Shimmer className="h-8 w-48 mb-4" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <ShimmerEventCard key={i} />
                  ))}
                </div>
              </div>
              <div>
                <Shimmer className="h-8 w-40 mb-4" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <ShimmerEventCard key={`past-${i}`} />
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Upcoming Events */}
              {upcomingEvents.length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    Upcoming Events
                    <Badge variant="secondary" className="font-normal">{upcomingEvents.length}</Badge>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {upcomingEvents.map((event) => (
                      <EventCard key={event.id} event={event} />
                    ))}
                  </div>
                </div>
              )}

              {/* Past Events */}
              {pastEvents.length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-muted-foreground">
                    Past Events
                    <Badge variant="outline" className="font-normal">{pastEvents.length}</Badge>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {pastEvents.map((event) => (
                      <EventCard key={event.id} event={event} />
                    ))}
                  </div>
                </div>
              )}

              {filteredEvents.length === 0 && (
                <div className="text-center py-12">
                  <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No events found</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Add/Edit Event Modal */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingEvent ? 'Edit Event' : 'Add Event'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <Label htmlFor="title">Event Title *</Label>
                <Input id="title" {...register('title')} placeholder="Enter event title" />
                {errors.title && <p className="text-sm text-destructive mt-1">{errors.title.message}</p>}
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  {...register('description')}
                  placeholder="Describe the event"
                  rows={3}
                />
                {errors.description && <p className="text-sm text-destructive mt-1">{errors.description.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">Date *</Label>
                  <Input id="date" type="date" {...register('date')} />
                  {errors.date && <p className="text-sm text-destructive mt-1">{errors.date.message}</p>}
                </div>

                <div>
                  <Label htmlFor="time">Time *</Label>
                  <Input id="time" type="time" {...register('time')} />
                  {errors.time && <p className="text-sm text-destructive mt-1">{errors.time.message}</p>}
                </div>
              </div>

              <div>
                <Label htmlFor="location">Location *</Label>
                <Input id="location" {...register('location')} placeholder="Event location" />
                {errors.location && <p className="text-sm text-destructive mt-1">{errors.location.message}</p>}
              </div>

              <div>
                <Label htmlFor="type">Event Type *</Label>
                <Select value={selectedType} onValueChange={(value: any) => setValue('type', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {eventTypeOptions.map((type) => (
                      <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.type && <p className="text-sm text-destructive mt-1">{errors.type.message}</p>}
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">{editingEvent ? 'Update' : 'Create'} Event</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <ConfirmDialog
          open={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          onConfirm={handleDelete}
          title="Delete Event"
          description="Are you sure you want to delete this event? This action cannot be undone."
        />
      </div>
    </AdminLayout>
  );
};

export default AdminEvents;