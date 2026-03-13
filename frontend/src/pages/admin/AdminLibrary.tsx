import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AdminLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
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
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import { fetchLibraryItems, uploadLibraryFile, downloadLibraryFile, deleteLibraryItemAsync } from '@/store/slices/librarySlice';
import { BookOpen, Upload, Download, TrendingUp, FileText, Plus, Trash2, Search } from 'lucide-react';
import { LibraryItem } from '@/types';
import { cn } from '@/lib/utils';

const uploadSchema = z.object({
  title: z.string().min(5, 'Title required').max(200),
  author: z.string().min(2, 'Author required').max(100),
  subject: z.string().min(2, 'Subject required'),
  class: z.string().min(1, 'Class required'),
  type: z.enum(['book', 'notes', 'paper', 'reference']),
  description: z.string().max(500).optional(),
  file: z.any().optional(),
});

type UploadFormData = z.infer<typeof uploadSchema>;

const typeColors: Record<string, string> = {
  book: 'bg-primary/10 text-primary',
  notes: 'bg-success/10 text-success',
  paper: 'bg-warning/10 text-warning',
  reference: 'bg-accent/10 text-accent-foreground',
};

// Shimmer loading component - Same as AdminDashboard
const Shimmer = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse bg-muted/60 rounded", className)} />
);

const AdminLibrary = () => {
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  // Get data from Redux store
  const { items, isLoading } = useAppSelector((state) => state.library);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<UploadFormData>({
    resolver: zodResolver(uploadSchema),
  });

  // Fetch library items on component mount
  useEffect(() => {
    dispatch(fetchLibraryItems({ limit: 200 }));
  }, [dispatch]);

  const totalDownloads = items.reduce((acc, item) => acc + item.downloads, 0);
  const mostDownloaded = [...items].sort((a, b) => b.downloads - a.downloads).slice(0, 5);

  const filteredItems = items.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!validTypes.includes(file.type)) {
        toast({
          title: 'Invalid File Type',
          description: 'Please upload PDF or DOC files only',
          variant: 'destructive'
        });
        return;
      }

      // Validate file size (20MB max)
      const maxSize = 20 * 1024 * 1024;
      if (file.size > maxSize) {
        toast({
          title: 'File Too Large',
          description: 'File size must be less than 20MB',
          variant: 'destructive'
        });
        return;
      }

      setSelectedFile(file);
    }
  };

  const onSubmit = async (data: UploadFormData) => {
    if (!selectedFile) {
      toast({
        title: 'No File Selected',
        description: 'Please select a file to upload',
        variant: 'destructive'
      });
      return;
    }

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('title', data.title);
      formData.append('author', data.author);
      formData.append('subject', data.subject);
      formData.append('class', data.class);
      formData.append('type', data.type);
      if (data.description) {
        formData.append('description', data.description);
      }

      // Upload file using Redux thunk
      await dispatch(uploadLibraryFile(formData)).unwrap();

      toast({
        title: 'Resource Uploaded',
        description: `${data.title} has been added to the library.`
      });

      setIsModalOpen(false);
      reset();
      setSelectedFile(null);
    } catch (error: any) {
      toast({
        title: 'Upload Failed',
        description: error || 'Failed to upload resource',
        variant: 'destructive'
      });
    }
  };

  const handleDownload = async (item: LibraryItem) => {
    try {
      await dispatch(downloadLibraryFile({ id: item.id, title: item.title })).unwrap();
      toast({
        title: 'Download Started',
        description: `Downloading ${item.title}`
      });
    } catch (error: any) {
      toast({
        title: 'Download Failed',
        description: error || 'Failed to download file',
        variant: 'destructive'
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await dispatch(deleteLibraryItemAsync(id)).unwrap();
      toast({ title: 'Resource Deleted', description: 'Resource has been removed from the library.' });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error || 'Failed to delete resource',
        variant: 'destructive'
      });
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">E-Library Manager</h1>
            <p className="text-muted-foreground">Upload and manage study materials</p>
          </div>
          <Button onClick={() => setIsModalOpen(true)} className="gap-2">
            <Upload className="w-4 h-4" /> Upload Resource
          </Button>
        </div>

        {/* Stats with Shimmer */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {isLoading ? (
            // Shimmer loading state for stats cards
            Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="border-0 shadow-lg">
                <CardContent className="p-4 flex items-center gap-4">
                  <Shimmer className="w-12 h-12 rounded-xl shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Shimmer className="h-7 w-16" />
                    <Shimmer className="h-3 w-24" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <>
              <Card className="border-0 shadow-lg">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{items.length}</p>
                    <p className="text-xs text-muted-foreground">Total Resources</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-lg">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                    <Download className="w-6 h-6 text-success" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{totalDownloads.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Total Downloads</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-lg">
                <CardContent className="p-4">
                  <p className="text-2xl font-bold">{items.filter(i => i.type === 'notes').length}</p>
                  <p className="text-xs text-muted-foreground">Notes</p>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-lg">
                <CardContent className="p-4">
                  <p className="text-2xl font-bold">{items.filter(i => i.type === 'paper').length}</p>
                  <p className="text-xs text-muted-foreground">Question Papers</p>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Most Downloaded with Shimmer */}
          <Card className="lg:col-span-1 border-0 shadow-lg">
            <CardHeader className="border-b bg-muted/30">
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" /> Most Downloaded
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {isLoading ? (
                // Shimmer loading state for most downloaded
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-muted/30">
                    <Shimmer className="w-6 h-6 rounded" />
                    <div className="flex-1 space-y-2">
                      <Shimmer className="h-4 w-full" />
                      <Shimmer className="h-3 w-20" />
                    </div>
                  </div>
                ))
              ) : (
                mostDownloaded.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <span className="text-lg font-bold text-primary w-6">{index + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium line-clamp-1">{item.title}</p>
                      <p className="text-xs text-muted-foreground">{item.downloads.toLocaleString()} downloads</p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* All Resources with Shimmer */}
          <Card className="lg:col-span-2 border-0 shadow-lg overflow-hidden">
            <CardHeader className="border-b bg-muted/30">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <CardTitle className="text-lg">All Resources</CardTitle>
                {isLoading ? (
                  <Shimmer className="h-10 w-full sm:w-64 rounded-md" />
                ) : (
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search resources..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 w-full sm:w-64"
                    />
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-0 max-h-[500px] overflow-y-auto">
              {isLoading ? (
                // Shimmer loading state for resources list
                <div className="divide-y">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 p-4">
                      <Shimmer className="w-12 h-12 rounded-xl shrink-0" />
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex gap-2">
                          <Shimmer className="h-4 w-16 rounded-full" />
                          <Shimmer className="h-4 w-20 rounded-full" />
                        </div>
                        <Shimmer className="h-4 w-full" />
                        <Shimmer className="h-3 w-32" />
                      </div>
                      <div className="text-right shrink-0 space-y-2">
                        <Shimmer className="h-4 w-12" />
                        <Shimmer className="h-3 w-16" />
                      </div>
                      <div className="flex gap-1">
                        <Shimmer className="h-8 w-8 rounded" />
                        <Shimmer className="h-8 w-8 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="p-8 text-center">
                  <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No resources found</p>
                </div>
              ) : (
                <div className="divide-y">
                  {filteredItems.map((item, index) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-4 p-4 hover:bg-muted/30 transition-colors animate-fade-in"
                      style={{ animationDelay: `${index * 30}ms` }}
                    >
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                        typeColors[item.type] || 'bg-primary/10'
                      )}>
                        <FileText className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="secondary" className="text-xs capitalize">{item.type}</Badge>
                          <Badge variant="outline" className="text-xs">Class {item.class}</Badge>
                        </div>
                        <p className="font-medium text-sm line-clamp-1">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.subject} • {item.fileSize}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold">{item.downloads}</p>
                        <p className="text-xs text-muted-foreground">downloads</p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDownload(item)}
                          title="Download"
                        >
                          <Download className="w-4 h-4 text-primary" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(item.id)}
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Upload Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Upload New Resource</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input {...register('title')} placeholder="Resource title" className={errors.title ? 'border-destructive' : ''} />
              {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Author *</Label>
                <Input {...register('author')} placeholder="Author name" className={errors.author ? 'border-destructive' : ''} />
                {errors.author && <p className="text-xs text-destructive">{errors.author.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Subject *</Label>
                <Input {...register('subject')} placeholder="Subject" className={errors.subject ? 'border-destructive' : ''} />
                {errors.subject && <p className="text-xs text-destructive">{errors.subject.message}</p>}
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Class *</Label>
                <Select onValueChange={(v) => setValue('class', v)}>
                  <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                  <SelectContent>
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].map(c => <SelectItem key={c} value={c}>Class {c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Type *</Label>
                <Select onValueChange={(v) => setValue('type', v as any)}>
                  <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="notes">Notes</SelectItem>
                    <SelectItem value="book">Book</SelectItem>
                    <SelectItem value="paper">Question Paper</SelectItem>
                    <SelectItem value="reference">Reference</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea {...register('description')} placeholder="Brief description..." rows={3} />
            </div>
            <div className="space-y-2">
              <Label>File *</Label>
              <div className="border-2 border-dashed rounded-xl p-6 text-center hover:bg-muted/30 transition-colors">
                <input
                  type="file"
                  id="file-upload"
                  className="hidden"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                />
                <label htmlFor="file-upload" className="cursor-pointer block">
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  {selectedFile ? (
                    <div>
                      <p className="text-sm font-medium text-primary">{selectedFile.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm text-muted-foreground">Click to upload or drag and drop</p>
                      <p className="text-xs text-muted-foreground">PDF, DOC up to 20MB</p>
                    </>
                  )}
                </label>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsModalOpen(false);
                  setSelectedFile(null);
                }}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading || !selectedFile}>
                {isLoading ? 'Uploading...' : 'Upload Resource'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminLibrary;