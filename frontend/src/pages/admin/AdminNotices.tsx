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
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppDispatch';
import { fetchNotices, createNotice, updateNoticeAsync, deleteNoticeAsync } from '@/store/slices/noticesSlice';
import { Plus, Pencil, Trash2, Eye, Calendar, Bell, AlertTriangle, Search } from 'lucide-react';
import { Notice } from '@/types';
import { cn } from '@/lib/utils';

const noticeSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  content: z.string().min(10, 'Content must be at least 10 characters').max(2000),
  priority: z.enum(['urgent', 'general']),
  isPublished: z.boolean(),
});

type NoticeFormData = z.infer<typeof noticeSchema>;

// Shimmer loading component
const Shimmer = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse bg-muted/60 rounded", className)} />
);

const AdminNotices = () => {
  const dispatch = useAppDispatch();
  const { notices } = useAppSelector((state) => state.notices);
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<Notice | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [priority, setPriority] = useState<'urgent' | 'general'>('general');
  const [isPublished, setIsPublished] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm<NoticeFormData>({
    resolver: zodResolver(noticeSchema),
  });

  // Fetch notices on component mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await dispatch(fetchNotices({ limit: 50 }));
      setTimeout(() => setIsLoading(false), 300);
    };
    loadData();
  }, [dispatch]);

  const filteredNotices = notices.filter(notice =>
    notice.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    notice.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openAddModal = () => {
    setEditingNotice(null);
    setPriority('general');
    setIsPublished(true);
    reset({ title: '', content: '', priority: 'general', isPublished: true });
    setIsModalOpen(true);
  };

  const openEditModal = (notice: Notice) => {
    setEditingNotice(notice);
    setPriority(notice.priority);
    setIsPublished(notice.isPublished);
    reset({
      title: notice.title,
      content: notice.content,
      priority: notice.priority,
      isPublished: notice.isPublished,
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (data: NoticeFormData) => {
    try {
      if (editingNotice) {
        await dispatch(updateNoticeAsync({
          id: editingNotice.id,
          data: {
            title: data.title,
            content: data.content,
            priority: priority,
            isPublished: isPublished,
          },
        })).unwrap();
        toast({ title: 'Notice Updated', description: 'Notice has been updated successfully.' });
      } else {
        await dispatch(createNotice({
          title: data.title,
          content: data.content,
          priority: priority,
          isPublished: isPublished,
        })).unwrap();
        toast({ title: 'Notice Created', description: 'New notice has been published.' });
      }
      setIsModalOpen(false);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error || 'Failed to save notice',
        variant: 'destructive'
      });
    }
  };

  const handleDelete = async () => {
    if (deletingId) {
      try {
        await dispatch(deleteNoticeAsync(deletingId)).unwrap();
        toast({ title: 'Notice Deleted', description: 'Notice has been removed.' });
        setIsDeleteOpen(false);
        setDeletingId(null);
      } catch (error: any) {
        toast({
          title: 'Error',
          description: error || 'Failed to delete notice',
          variant: 'destructive'
        });
      }
    }
  };

  const urgentCount = notices.filter(n => n.priority === 'urgent').length;
  const publishedCount = notices.filter(n => n.isPublished).length;

  // Shimmer notice card for loading
  const ShimmerNoticeCard = () => (
    <Card className="border-0 shadow-lg">
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          <Shimmer className="w-1.5 self-stretch rounded-full shrink-0 h-24" />
          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Shimmer className="h-5 w-16" />
              <Shimmer className="h-5 w-20" />
              <Shimmer className="h-4 w-24" />
              <Shimmer className="h-4 w-20" />
            </div>
            <Shimmer className="h-6 w-3/4" />
            <Shimmer className="h-4 w-full" />
            <Shimmer className="h-4 w-2/3" />
          </div>
          <div className="flex gap-1 shrink-0">
            <Shimmer className="h-9 w-9 rounded" />
            <Shimmer className="h-9 w-9 rounded" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Notice Board Manager</h1>
            <p className="text-muted-foreground">Create and manage school notices</p>
          </div>
          <Button onClick={openAddModal} className="gap-2">
            <Plus className="w-4 h-4" /> Create Notice
          </Button>
        </div>

        {/* Stats with shimmer */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {isLoading ? (
            // Shimmer stats
            Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="border-0 shadow-lg">
                <CardContent className="p-4 flex items-center gap-4">
                  <Shimmer className="w-12 h-12 rounded-xl shrink-0" />
                  <div className="space-y-2">
                    <Shimmer className="h-7 w-8" />
                    <Shimmer className="h-3 w-20" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <>
              <Card className="border-0 shadow-lg">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Bell className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{notices.length}</p>
                    <p className="text-xs text-muted-foreground">Total Notices</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-lg">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-destructive" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{urgentCount}</p>
                    <p className="text-xs text-muted-foreground">Urgent</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-lg">
                <CardContent className="p-4">
                  <p className="text-2xl font-bold text-success">{publishedCount}</p>
                  <p className="text-xs text-muted-foreground">Published</p>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-lg">
                <CardContent className="p-4">
                  <p className="text-2xl font-bold">{notices.reduce((acc, n) => acc + n.viewCount, 0).toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Total Views</p>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Search with shimmer */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            {isLoading ? (
              <Shimmer className="h-11 w-full" />
            ) : (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search notices..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Notices List with shimmer */}
        <div className="space-y-4">
          {isLoading ? (
            // Shimmer notice cards
            Array.from({ length: 4 }).map((_, i) => (
              <ShimmerNoticeCard key={i} />
            ))
          ) : filteredNotices.length === 0 ? (
            <Card className="border-0 shadow-lg">
              <CardContent className="p-8 text-center">
                <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No notices found</p>
              </CardContent>
            </Card>
          ) : (
            filteredNotices.map((notice, index) => (
              <Card
                key={notice.id}
                className="border-0 shadow-lg hover:shadow-xl transition-all animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className={cn(
                      "w-1.5 self-stretch rounded-full shrink-0",
                      notice.priority === 'urgent' ? 'bg-destructive' : 'bg-primary'
                    )} />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <Badge variant={notice.priority === 'urgent' ? 'destructive' : 'default'}>
                          {notice.priority}
                        </Badge>
                        <Badge variant={notice.isPublished ? 'secondary' : 'outline'}>
                          {notice.isPublished ? 'Published' : 'Draft'}
                        </Badge>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(notice.createdAt).toLocaleDateString()}
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {notice.viewCount} views
                        </span>
                      </div>
                      <h3 className="font-semibold text-lg mb-1">{notice.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{notice.content}</p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Button variant="ghost" size="icon" onClick={() => openEditModal(notice)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => { setDeletingId(notice.id); setIsDeleteOpen(true); }}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingNotice ? 'Edit Notice' : 'Create New Notice'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input {...register('title')} placeholder="Notice title" className={errors.title ? 'border-destructive' : ''} />
              {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Content *</Label>
              <Textarea {...register('content')} placeholder="Notice content..." rows={5} className={errors.content ? 'border-destructive' : ''} />
              {errors.content && <p className="text-xs text-destructive">{errors.content.message}</p>}
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <Label>Priority</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={priority === 'general' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPriority('general')}
                  >
                    General
                  </Button>
                  <Button
                    type="button"
                    variant={priority === 'urgent' ? 'destructive' : 'outline'}
                    size="sm"
                    onClick={() => setPriority('urgent')}
                  >
                    Urgent
                  </Button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Label htmlFor="published">Publish immediately</Label>
                <Switch id="published" checked={isPublished} onCheckedChange={setIsPublished} />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="submit">{editingNotice ? 'Update' : 'Create'} Notice</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete Notice"
        description="Are you sure you want to delete this notice? This action cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </AdminLayout>
  );
};

export default AdminNotices;