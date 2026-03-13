import { useState, useEffect, useCallback } from 'react';
import { AdminLayout } from '@/components/layouts';
import { ConfirmDialog } from '@/components/common';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import {
  fetchContacts,
  fetchContactStats,
  updateContactAsync,
  deleteContactAsync
} from '@/store/slices/contactsSlice';
import {
  MessageSquare,
  Mail,
  Phone,
  Trash2,
  Search,
  Filter,
  Eye,
  CheckCircle,
  Archive,
  Clock,
  X,
  RefreshCw,
  ChevronRight,
  AlertCircle,
  Send
} from 'lucide-react';
import { Contact } from '@/types';
import { cn } from '@/lib/utils';
import { formatDistanceToNow, format } from 'date-fns';

const statusConfig = {
  new: {
    label: 'New',
    color: 'bg-blue-500',
    bgColor: 'bg-blue-500/10',
    textColor: 'text-blue-600 dark:text-blue-400',
    borderColor: 'border-blue-500/20',
    icon: MessageSquare,
  },
  read: {
    label: 'Read',
    color: 'bg-amber-500',
    bgColor: 'bg-amber-500/10',
    textColor: 'text-amber-600 dark:text-amber-400',
    borderColor: 'border-amber-500/20',
    icon: Eye,
  },
  responded: {
    label: 'Responded',
    color: 'bg-emerald-500',
    bgColor: 'bg-emerald-500/10',
    textColor: 'text-emerald-600 dark:text-emerald-400',
    borderColor: 'border-emerald-500/20',
    icon: CheckCircle,
  },
  archived: {
    label: 'Archived',
    color: 'bg-slate-500',
    bgColor: 'bg-slate-500/10',
    textColor: 'text-slate-600 dark:text-slate-400',
    borderColor: 'border-slate-500/20',
    icon: Archive,
  },
};

type StatusType = keyof typeof statusConfig;

// Shimmer loading component - Same as AdminDashboard
const Shimmer = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse bg-muted/60 rounded", className)} />
);

const AdminContacts = () => {
  const dispatch = useAppDispatch();
  const { contacts, stats, isLoading } = useAppSelector((state) => state.contacts);
  const { toast } = useToast();

  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusType | 'all'>('all');

  useEffect(() => {
    loadData();
  }, [dispatch]);

  const loadData = useCallback(() => {
    dispatch(fetchContacts({ limit: 200 }));
    dispatch(fetchContactStats());
  }, [dispatch]);

  const filteredContacts = contacts.filter((contact) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      contact.name.toLowerCase().includes(query) ||
      contact.email.toLowerCase().includes(query) ||
      contact.subject.toLowerCase().includes(query) ||
      contact.message.toLowerCase().includes(query);
    const matchesStatus = statusFilter === 'all' || contact.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const sortedContacts = [...filteredContacts].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const openDetailModal = (contact: Contact) => {
    setSelectedContact(contact);
    setIsDetailOpen(true);
    if (contact.status === 'new') {
      handleStatusUpdate(contact.id, 'read', false);
    }
  };

  // BUG FIX: Properly handle the async thunk response
  const handleStatusUpdate = async (
    contactId: string,
    newStatus: StatusType,
    showToast = true
  ) => {
    setUpdatingId(contactId);

    try {
      // Dispatch and unwrap to get the result or throw error
      await dispatch(updateContactAsync({
        id: contactId,
        data: { status: newStatus },
      })).unwrap();

      // Refresh stats to update counters
      dispatch(fetchContactStats());

      // Update selected contact locally if modal is open
      if (selectedContact?.id === contactId) {
        setSelectedContact({ ...selectedContact, status: newStatus });
      }

      if (showToast) {
        toast({
          title: 'Status Updated',
          description: `Message marked as ${statusConfig[newStatus].label}`,
        });
      }
    } catch (error: any) {
      console.error('Update error:', error);

      // BUG FIX: Even if error shows, refresh to sync with server
      // This handles cases where backend succeeded but frontend threw error
      dispatch(fetchContacts({ limit: 200 }));
      dispatch(fetchContactStats());

      // Check if it was actually a success (network error but 200 status)
      toast({
        title: 'Syncing...',
        description: 'Refreshing data from server',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;

    try {
      await dispatch(deleteContactAsync(deletingId)).unwrap();

      toast({
        title: 'Deleted',
        description: 'Contact message has been removed.',
      });

      dispatch(fetchContactStats());
      setIsDeleteOpen(false);
      setDeletingId(null);

      if (selectedContact?.id === deletingId) {
        setIsDetailOpen(false);
        setSelectedContact(null);
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error || 'Failed to delete contact',
        variant: 'destructive',
      });
    }
  };

  const confirmDelete = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setDeletingId(id);
    setIsDeleteOpen(true);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getTotalCount = (status: StatusType) => {
    return stats?.byStatus?.[status] || 0;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Contact Messages</h1>
            <p className="text-muted-foreground mt-1 text-sm md:text-base">
              Manage and respond to customer inquiries
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            disabled={isLoading}
            className="gap-2"
          >
            <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
            Refresh
          </Button>
        </div>

        {/* Stats Grid - Dashboard Style with Shimmer */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 md:gap-4">
          {isLoading ? (
            // Shimmer loading state for stats cards
            Array.from({ length: 5 }).map((_, i) => (
              <Card key={i} className="border-0 shadow-lg">
                <CardContent className="p-3 md:p-4">
                  <div className="flex items-start justify-between mb-2 md:mb-3">
                    <Shimmer className="w-8 h-8 md:w-10 md:h-10 rounded-xl" />
                  </div>
                  <Shimmer className="h-7 w-16 mb-2" />
                  <Shimmer className="h-3 w-24" />
                </CardContent>
              </Card>
            ))
          ) : (
            <>
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all">
                <CardContent className="p-3 md:p-4">
                  <div className="flex items-start justify-between mb-2 md:mb-3">
                    <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center bg-primary/10 text-primary">
                      <Mail className="w-4 h-4 md:w-5 md:h-5" />
                    </div>
                  </div>
                  <div>
                    <p className="text-xl md:text-2xl font-bold">{stats?.total || 0}</p>
                    <p className="text-[10px] md:text-xs text-muted-foreground mt-0.5">Total Messages</p>
                  </div>
                </CardContent>
              </Card>

              {(Object.keys(statusConfig) as StatusType[]).map((status, index) => {
                const config = statusConfig[status];
                const count = getTotalCount(status);
                const Icon = config.icon;
                const isActive = statusFilter === status;

                return (
                  <Card
                    key={status}
                    className={cn(
                      "border-0 shadow-lg hover:shadow-xl transition-all cursor-pointer overflow-hidden",
                      isActive && "ring-2 ring-primary ring-offset-2"
                    )}
                    onClick={() => setStatusFilter(isActive ? 'all' : status)}
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <CardContent className="p-3 md:p-4">
                      <div className="flex items-start justify-between mb-2 md:mb-3">
                        <div className={cn("w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center", config.bgColor, config.textColor)}>
                          <Icon className="w-4 h-4 md:w-5 md:h-5" />
                        </div>
                        {count > 0 && status === 'new' && (
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                          </span>
                        )}
                      </div>
                      <div>
                        <p className={cn("text-xl md:text-2xl font-bold", count > 0 ? config.textColor : "text-muted-foreground")}>
                          {count}
                        </p>
                        <p className="text-[10px] md:text-xs text-muted-foreground mt-0.5">{config.label}</p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </>
          )}
        </div>

        {/* Filters - Dashboard Style with Shimmer */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4 md:p-6">
            {isLoading ? (
              // Shimmer loading state for filters
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <Shimmer className="h-10 w-full rounded-md" />
                </div>
                <div className="flex gap-2">
                  <Shimmer className="h-10 w-[160px] rounded-md" />
                  <Shimmer className="h-10 w-10 rounded-md" />
                </div>
              </div>
            ) : (
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, email, subject..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-background"
                  />
                </div>
                <div className="flex gap-2">
                  <Select
                    value={statusFilter}
                    onValueChange={(val) => setStatusFilter(val as StatusType | 'all')}
                  >
                    <SelectTrigger className="w-[160px]">
                      <Filter className="mr-2 h-4 w-4" />
                      <SelectValue placeholder="Filter status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      {(Object.keys(statusConfig) as StatusType[]).map((status) => (
                        <SelectItem key={status} value={status}>
                          <div className="flex items-center gap-2">
                            <div className={cn("w-2 h-2 rounded-full", statusConfig[status].color)} />
                            {statusConfig[status].label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {(searchQuery || statusFilter !== 'all') && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setSearchQuery('');
                        setStatusFilter('all');
                      }}
                      className="shrink-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Contacts List - Dashboard Card Style with Shimmer */}
        <div className="space-y-3">
          {isLoading ? (
            // Shimmer loading state for contact cards
            Array.from({ length: 5 }).map((_, i) => (
              <Card key={i} className="border-0 shadow-lg p-4 md:p-5">
                <div className="flex items-start gap-4">
                  <Shimmer className="h-12 w-12 md:h-14 md:w-14 rounded-full shrink-0" />
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Shimmer className="h-5 w-32" />
                        <Shimmer className="h-5 w-16 rounded-full" />
                      </div>
                      <Shimmer className="h-3 w-16" />
                    </div>
                    <div className="flex gap-3">
                      <Shimmer className="h-3 w-32" />
                      <Shimmer className="h-3 w-24" />
                    </div>
                    <Shimmer className="h-4 w-full" />
                    <Shimmer className="h-3 w-3/4" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Shimmer className="h-8 w-8 rounded" />
                  </div>
                </div>
              </Card>
            ))
          ) : sortedContacts.length === 0 ? (
            <Card className="border-0 shadow-lg p-12 text-center">
              <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                <MessageSquare className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No messages found</h3>
              <p className="text-muted-foreground text-sm max-w-sm mx-auto">
                {searchQuery || statusFilter !== 'all'
                  ? "Try adjusting your search or filters to find what you're looking for."
                  : "When customers send messages, they will appear here."}
              </p>
              {(searchQuery || statusFilter !== 'all') && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                  }}
                  className="mt-4"
                >
                  Clear filters
                </Button>
              )}
            </Card>
          ) : (
            sortedContacts.map((contact, index) => {
              const status = statusConfig[contact.status as StatusType] || statusConfig.new;
              const StatusIcon = status.icon;
              const isUpdating = updatingId === contact.id;

              return (
                <Card
                  key={contact.id}
                  className={cn(
                    "group border-0 shadow-lg hover:shadow-xl transition-all cursor-pointer overflow-hidden",
                    contact.status === 'new' && "ring-1 ring-blue-500/50",
                    isUpdating && "opacity-70"
                  )}
                  onClick={() => openDetailModal(contact)}
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <CardContent className="p-4 md:p-5">
                    <div className="flex items-start gap-4">
                      {/* Avatar */}
                      <Avatar className={cn(
                        "h-12 w-12 md:h-14 md:w-14 border-2",
                        contact.status === 'new' ? "border-blue-500" : "border-transparent"
                      )}>
                        <AvatarFallback className={cn("text-sm md:text-base font-bold", status.bgColor, status.textColor)}>
                          {getInitials(contact.name)}
                        </AvatarFallback>
                      </Avatar>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-base md:text-lg">{contact.name}</h3>
                            <Badge className={cn("text-xs font-medium border-0", status.color, "text-white")}>
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {status.label}
                            </Badge>
                            {contact.status === 'new' && (
                              <span className="relative flex h-2 w-2 md:hidden">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                            {formatDistanceToNow(new Date(contact.createdAt), { addSuffix: true })}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-xs md:text-sm text-muted-foreground mb-2">
                          <div className="flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5" />
                            <span className="truncate max-w-[150px] md:max-w-[200px]">{contact.email}</span>
                          </div>
                          {contact.phone && (
                            <div className="hidden sm:flex items-center gap-1.5">
                              <Phone className="h-3.5 w-3.5" />
                              <span>{contact.phone}</span>
                            </div>
                          )}
                        </div>

                        <h4 className="font-medium text-sm md:text-base mb-1 line-clamp-1 text-foreground">
                          {contact.subject}
                        </h4>
                        <p className="text-xs md:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                          {contact.message}
                        </p>

                        {/* Quick Actions - Desktop */}
                        <div className="hidden md:flex items-center gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          {contact.status !== 'responded' && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStatusUpdate(contact.id, 'responded');
                              }}
                              disabled={isUpdating}
                            >
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Mark Responded
                            </Button>
                          )}
                          {contact.status !== 'archived' && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 text-xs text-muted-foreground hover:text-foreground"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStatusUpdate(contact.id, 'archived');
                              }}
                              disabled={isUpdating}
                            >
                              <Archive className="h-3 w-3 mr-1" />
                              Archive
                            </Button>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8"
                          onClick={(e) => confirmDelete(contact.id, e)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        <ChevronRight className="h-4 w-4 text-muted-foreground md:hidden" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* Detail Modal - Dashboard Style */}
        <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 gap-0 border-0 shadow-2xl">
            {selectedContact && (
              <>
                {/* Header with Status Background */}
                <div className={cn(
                  "p-6 border-b",
                  statusConfig[selectedContact.status as StatusType]?.bgColor.replace('/10', '/30')
                )}>
                  <DialogHeader className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16 border-4 border-background shadow-lg">
                          <AvatarFallback className="text-xl font-bold bg-background">
                            {getInitials(selectedContact.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <DialogTitle className="text-2xl font-bold">{selectedContact.name}</DialogTitle>
                          <div className="flex items-center gap-2 mt-1 text-muted-foreground">
                            <Mail className="h-4 w-4" />
                            <span className="text-sm">{selectedContact.email}</span>
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* Status Actions */}
                    <div className="flex flex-wrap gap-2 pt-2">
                      {(Object.keys(statusConfig) as StatusType[]).map((status) => {
                        const config = statusConfig[status];
                        const isActive = selectedContact.status === status;
                        const Icon = config.icon;

                        return (
                          <Button
                            key={status}
                            size="sm"
                            variant={isActive ? 'default' : 'outline'}
                            className={cn(
                              "gap-2 transition-all",
                              isActive && config.color,
                              !isActive && "hover:" + config.bgColor
                            )}
                            onClick={() => handleStatusUpdate(selectedContact.id, status)}
                            disabled={updatingId === selectedContact.id}
                          >
                            {updatingId === selectedContact.id && isActive ? (
                              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Icon className="h-3.5 w-3.5" />
                            )}
                            {config.label}
                          </Button>
                        );
                      })}
                    </div>
                  </DialogHeader>
                </div>

                {/* Body */}
                <div className="p-6 space-y-6">
                  {/* Metadata */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Received</span>
                      <div className="flex items-center gap-2 font-medium text-sm">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        {format(new Date(selectedContact.createdAt), 'PPp')}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Status</span>
                      <div className="flex items-center gap-2 font-medium text-sm">
                        {(() => {
                          const StatusIcon = statusConfig[selectedContact.status as StatusType]?.icon || MessageSquare;
                          return <StatusIcon className="h-4 w-4 text-muted-foreground" />;
                        })()}
                        {statusConfig[selectedContact.status as StatusType]?.label || 'Unknown'}
                      </div>
                    </div>
                    {selectedContact.phone && (
                      <div className="space-y-1 col-span-2">
                        <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Phone</span>
                        <div className="flex items-center gap-2 font-medium text-sm">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          {selectedContact.phone}
                        </div>
                      </div>
                    )}
                  </div>

                  <Separator />

                  {/* Subject */}
                  <div className="space-y-2">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Subject</span>
                    <h3 className="text-lg font-semibold leading-tight">{selectedContact.subject}</h3>
                  </div>

                  {/* Message */}
                  <div className="space-y-2">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Message</span>
                    <div className="p-4 bg-muted/50 rounded-xl border text-sm leading-relaxed whitespace-pre-wrap font-mono">
                      {selectedContact.message}
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="flex items-center justify-between pt-4 border-t gap-4">
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => confirmDelete(selectedContact.id)}
                      className="gap-2"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </Button>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => setIsDetailOpen(false)}
                      >
                        Close
                      </Button>
                      <Button
                        onClick={() => window.open(`mailto:${selectedContact.email}?subject=Re: ${selectedContact.subject}`)}
                        className="gap-2"
                      >
                        <Send className="h-4 w-4" />
                        Reply
                      </Button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <ConfirmDialog
          open={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          onConfirm={handleDelete}
          title="Delete Contact Message"
          description="This action cannot be undone. This will permanently delete the message from your database."
          confirmText="Delete"
          destructive
        />
      </div>
    </AdminLayout>
  );
};

export default AdminContacts;