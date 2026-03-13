import { useState, useEffect, useRef } from 'react';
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
import { fetchGalleryImages, createGalleryImage, deleteGalleryImageAsync } from '@/store/slices/gallerySlice';
import { Plus, Trash2, Search, Image as ImageIcon, Calendar, Filter, Upload, Video, PlayCircle, X, FolderOpen } from 'lucide-react';
import { GalleryImage } from '@/types';
import { cn } from '@/lib/utils';
import api from '@/utils/api';

const uploadSchema = z.object({
  // collectionTitle: z.string().min(3, 'Title must be at least 3 characters').max(200).optional(),
  category: z.enum(['events', 'sports', 'cultural', 'academic', 'facilities']),
  date: z.string().min(1, 'Date is required'),
  description: z.string().max(500).optional(),
});

type UploadFormData = z.infer<typeof uploadSchema>;

const categoryOptions = [
  { value: 'events', label: 'Events', color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20' },
  { value: 'sports', label: 'Sports', color: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20' },
  { value: 'cultural', label: 'Cultural', color: 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20' },
  { value: 'academic', label: 'Academic', color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' },
  { value: 'facilities', label: 'Facilities', color: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20' },
];

// Shimmer loading component - inspired by AdminDashboard
const Shimmer = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse bg-muted/60 rounded", className)} />
);

// Professional Gallery Card Component
const GalleryCard = ({
  item,
  onDelete,
  getImageUrl,
  getCategoryBadgeClass
}: {
  item: GalleryImage;
  onDelete: (id: string) => void;
  getImageUrl: (url: string) => string;
  getCategoryBadgeClass: (category: string) => string;
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="group relative break-inside-avoid mb-4"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative overflow-hidden rounded-xl bg-muted shadow-md hover:shadow-xl transition-all duration-500 ease-out">
        {/* Image Container with Aspect Ratio Preservation */}
        <div className="relative w-full">
          {!imageLoaded && (
            <div className="absolute inset-0 bg-muted animate-pulse flex items-center justify-center">
              <ImageIcon className="h-8 w-8 text-muted-foreground/30" />
            </div>
          )}

          {item.type === 'video' ? (
            <>
              {item.thumbnailUrl ? (
                <img
                  src={item.thumbnailUrl}
                  alt={item.title}
                  className={cn(
                    "w-full h-auto object-cover transition-all duration-700",
                    imageLoaded ? "opacity-100 scale-100" : "opacity-0 scale-105",
                    isHovered && "scale-105"
                  )}
                  onLoad={() => setImageLoaded(true)}
                />
              ) : (
                <div className="w-full aspect-video bg-muted flex items-center justify-center">
                  <Video className="h-12 w-12 text-muted-foreground" />
                </div>
              )}
              {/* Video Overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className={cn(
                  "bg-black/60 backdrop-blur-sm rounded-full p-4 transition-all duration-300",
                  isHovered ? "scale-110 bg-black/70" : "scale-100"
                )}>
                  <PlayCircle className="h-8 w-8 text-white" />
                </div>
              </div>
            </>
          ) : (
            <img
              src={getImageUrl(item.url)}
              alt={item.title}
              className={cn(
                "w-full h-auto object-cover transition-all duration-700 ease-out",
                imageLoaded ? "opacity-100" : "opacity-0",
                isHovered && "scale-105"
              )}
              onLoad={() => setImageLoaded(true)}
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Image+Not+Found';
                setImageLoaded(true);
              }}
            />
          )}

          {/* Hover Overlay with Actions */}
          <div className={cn(
            "absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-300",
            isHovered ? "opacity-100" : "opacity-0"
          )}>
            {/* Top Actions */}
            <div className="absolute top-3 right-3 flex gap-2">
              <Button
                size="icon"
                variant="destructive"
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(item.id);
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            {/* Bottom Info */}
            <div className="absolute bottom-0 left-0 right-0 p-4 transform transition-transform duration-300 translate-y-0">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0 mr-2">
                  <h3 className="text-white font-semibold text-sm truncate drop-shadow-lg">
                    {item.title}
                  </h3>
                  <p className="text-white/80 text-xs mt-0.5 flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(item.date).toLocaleDateString()}
                  </p>
                </div>
                <Badge className={cn("shrink-0 border", getCategoryBadgeClass(item.category))}>
                  {item.category}
                </Badge>
              </div>
              {item.description && (
                <p className="text-white/70 text-xs mt-2 line-clamp-2">
                  {item.description}
                </p>
              )}
            </div>
          </div>

          {/* Type Badge */}
          {item.type === 'video' && (
            <Badge className="absolute top-3 left-3 bg-black/70 text-white border-0 backdrop-blur-sm">
              <Video className="h-3 w-3 mr-1" />
              {item.duration && `${Math.floor(item.duration / 60)}:${String(Math.floor(item.duration % 60)).padStart(2, '0')}`}
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
};

// Collection Card Component
const CollectionCard = ({
  items,
  onDeleteCollection,
  onDeleteItem,
  getImageUrl,
  getCategoryBadgeClass
}: {
  items: GalleryImage[];
  onDeleteCollection: (groupId: string) => void;
  onDeleteItem: (id: string) => void;
  getImageUrl: (url: string) => string;
  getCategoryBadgeClass: (category: string) => string;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const firstItem = items[0];
  const displayItems = isExpanded ? items : items.slice(0, 4);

  return (
    <div className="break-inside-avoid mb-6">
      <div className="border rounded-xl p-4 bg-gradient-to-br from-muted/50 to-muted/20 backdrop-blur-sm">
        {/* Collection Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <FolderOpen className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold truncate">
                {firstItem.groupTitle || 'Collection'}
              </h3>
              <Badge variant="secondary" className="shrink-0">
                {items.length} items
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <Calendar className="h-3 w-3" />
              {new Date(firstItem.date).toLocaleDateString()}
              <span className="w-1 h-1 rounded-full bg-muted-foreground" />
              <span className={cn("px-2 py-0.5 rounded-full text-xs border", getCategoryBadgeClass(firstItem.category))}>
                {firstItem.category}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 4 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-xs"
              >
                {isExpanded ? 'Show Less' : `+${items.length - 4} more`}
              </Button>
            )}
            <Button
              size="sm"
              variant="destructive"
              onClick={() => onDeleteCollection(firstItem.groupId!)}
              className="gap-1"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        </div>

        {/* Collection Grid - Masonry Layout */}
        <div className="columns-2 md:columns-3 lg:columns-4 gap-3 space-y-3">
          {displayItems.map((item) => (
            <GalleryCard
              key={item.id}
              item={item}
              onDelete={onDeleteItem}
              getImageUrl={getImageUrl}
              getCategoryBadgeClass={getCategoryBadgeClass}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const AdminGallery = () => {
  const dispatch = useAppDispatch();
  const { images, isLoading: galleryLoading } = useAppSelector((state) => state.gallery);
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);

  // Helper function to get full image URL
  const getImageUrl = (url: string) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
    const backendUrl = apiBaseUrl.replace('/api', '');
    return `${backendUrl}${url}`;
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<UploadFormData>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      category: 'sports',
      date: new Date().toISOString().split('T')[0],
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    if (files.length === 0) return;

    if (files.length > 25) {
      toast({
        title: 'Too Many Files',
        description: 'Maximum 25 files can be uploaded at once',
        variant: 'destructive',
      });
      return;
    }

    const validFiles: File[] = [];
    const previews: string[] = [];

    for (const file of files) {
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');

      if (!isImage && !isVideo) {
        toast({
          title: 'Invalid File Type',
          description: `${file.name}: Only images and videos are allowed`,
          variant: 'destructive',
        });
        continue;
      }

      const maxSize = isVideo ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
      if (file.size > maxSize) {
        toast({
          title: 'File Too Large',
          description: `${file.name}: Must be smaller than ${isVideo ? '100MB' : '10MB'}`,
          variant: 'destructive',
        });
        continue;
      }

      validFiles.push(file);

      const reader = new FileReader();
      reader.onloadend = () => {
        previews.push(reader.result as string);
        if (previews.length === validFiles.length) {
          setPreviewUrls(previews);
        }
      };
      reader.readAsDataURL(file);
    }

    setSelectedFiles(validFiles);
  };

  const clearFile = () => {
    setSelectedFiles([]);
    setPreviewUrls([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const selectedCategory = watch('category');
  const isMultipleFiles = selectedFiles.length > 1;

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await dispatch(fetchGalleryImages({ limit: 200 }));
      setTimeout(() => setIsLoading(false), 300);
    };
    loadData();
  }, [dispatch]);

  const filteredImages = images.filter(img => {
    const matchesSearch = img.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      img.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      img.groupTitle?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || img.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Separate collections and individual items
  const collections = filteredImages.reduce((acc, item) => {
    if (item.groupId) {
      if (!acc[item.groupId]) {
        acc[item.groupId] = [];
      }
      acc[item.groupId].push(item);
    }
    return acc;
  }, {} as Record<string, GalleryImage[]>);

  const individualItems = filteredImages.filter(item => !item.groupId);

  // Sort collection items by order
  Object.keys(collections).forEach(key => {
    collections[key].sort((a, b) => (a.orderInGroup || 0) - (b.orderInGroup || 0));
  });

  const openAddModal = () => {
    reset({
      collectionTitle: '',
      category: 'events',
      date: new Date().toISOString().split('T')[0],
      description: '',
    });
    clearFile();
    setIsModalOpen(true);
  };

  const onSubmit = async (data: UploadFormData) => {
    if (selectedFiles.length === 0) {
      toast({
        title: 'No Files Selected',
        description: 'Please select at least one image or video to upload',
        variant: 'destructive',
      });
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();

      selectedFiles.forEach((file) => {
        formData.append('files', file);
      });

      if (data.collectionTitle) {
        formData.append('collectionTitle', data.collectionTitle);
      }
      formData.append('category', data.category);
      formData.append('date', data.date);
      if (data.description) {
        formData.append('description', data.description);
      }

      const response = await api.post('/gallery/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 300000,
        onUploadProgress: (progressEvent) => {
          const percentCompleted = progressEvent.total
            ? Math.round((progressEvent.loaded * 100) / progressEvent.total)
            : 0;
          console.log(`Upload progress: ${percentCompleted}%`);
        },
      });

      const count = selectedFiles.length;
      const isCollection = count > 1;

      toast({
        title: isCollection ? 'Collection Uploaded' : 'File Uploaded',
        description: isCollection
          ? `Successfully uploaded ${count} files as a collection to Cloudinary.`
          : 'File has been uploaded to Cloudinary successfully.'
      });

      dispatch(fetchGalleryImages({ limit: 200 }));

      setIsModalOpen(false);
      reset();
      clearFile();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to upload files',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const confirmDelete = (id: string) => {
    setDeletingId(id);
    setIsDeleteOpen(true);
  };

  const confirmDeleteCollection = (groupId: string) => {
    setDeletingId(groupId);
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;

    try {
      if (deletingId.startsWith('collection_')) {
        await api.delete(`/gallery/collection/${deletingId}`);
        toast({ title: 'Collection Deleted', description: 'Gallery collection has been deleted successfully.' });
      } else {
        await dispatch(deleteGalleryImageAsync(deletingId)).unwrap();
        toast({ title: 'Item Deleted', description: 'Gallery item has been deleted successfully.' });
      }

      setIsDeleteOpen(false);
      setDeletingId(null);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error || 'Failed to delete',
        variant: 'destructive',
      });
    }
  };

  const getCategoryBadgeClass = (category: string) => {
    const option = categoryOptions.find(o => o.value === category);
    return option?.color || 'bg-muted text-muted-foreground border-muted';
  };

  const stats = {
    totalItems: images.length,
    collections: Object.keys(collections).length,
    images: images.filter(i => i.type === 'image').length,
    videos: images.filter(i => i.type === 'video').length,
  };

  const statsCards = [
    {
      title: 'Total Items',
      value: stats.totalItems,
      icon: ImageIcon,
      color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
    },
    {
      title: 'Collections',
      value: stats.collections,
      icon: FolderOpen,
      color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
    },
    {
      title: 'Images',
      value: stats.images,
      icon: ImageIcon,
      color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
    },
    {
      title: 'Videos',
      value: stats.videos,
      icon: Video,
      color: 'bg-orange-500/10 text-orange-600 dark:text-orange-400'
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Gallery Management</h1>
            <p className="text-muted-foreground mt-1 text-sm">Manage gallery images and videos</p>
          </div>
          <Button onClick={openAddModal} className="gap-2">
            <Plus className="h-4 w-4" /> Upload Images/Videos
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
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

        {/* Filters Card */}
        <Card className="border-0 shadow-md">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search images by title or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[200px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categoryOptions.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Professional Masonry Gallery */}
        <div className="space-y-8">
          {isLoading ? (
            // Professional Shimmer Loading State
            <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 space-y-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="break-inside-avoid mb-4">
                  <Shimmer className="w-full rounded-xl" style={{ height: `${200 + Math.random() * 200}px` }} />
                  <div className="mt-2 space-y-2">
                    <Shimmer className="h-4 w-3/4" />
                    <Shimmer className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Collections Section */}
              {Object.entries(collections).map(([groupId, items]) => (
                <CollectionCard
                  key={groupId}
                  items={items}
                  onDeleteCollection={confirmDeleteCollection}
                  onDeleteItem={confirmDelete}
                  getImageUrl={getImageUrl}
                  getCategoryBadgeClass={getCategoryBadgeClass}
                />
              ))}

              {/* Individual Items - Masonry Grid */}
              {individualItems.length > 0 && (
                <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 space-y-4">
                  {individualItems.map((item) => (
                    <GalleryCard
                      key={item.id}
                      item={item}
                      onDelete={confirmDelete}
                      getImageUrl={getImageUrl}
                      getCategoryBadgeClass={getCategoryBadgeClass}
                    />
                  ))}
                </div>
              )}

              {/* Empty State */}
              {Object.keys(collections).length === 0 && individualItems.length === 0 && (
                <div className="text-center py-16">
                  <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <ImageIcon className="h-10 w-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold text-muted-foreground">No items found</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {searchQuery || categoryFilter !== 'all'
                      ? 'Try adjusting your filters'
                      : 'Upload your first image or video to get started'}
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Upload Modal */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Upload Images/Videos (Max 25)</DialogTitle>
              <p className="text-sm text-muted-foreground">
                {isMultipleFiles ? '✨ Multiple files = Auto collection' : 'Select 1 or more files'}
              </p>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <Label htmlFor="collectionTitle">
                  {isMultipleFiles ? 'Collection Title *' : 'Title (Optional)'}
                </Label>
                <Input
                  id="collectionTitle"
                  {...register('collectionTitle')}
                  placeholder={isMultipleFiles ? 'E.g., Sports Day 2026' : 'Leave blank for auto title'}
                />
                {errors.collectionTitle && (
                  <p className="text-sm text-destructive mt-1">{errors.collectionTitle.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="file">Select Files (Images/Videos) *</Label>
                <div className="mt-2 space-y-3">
                  <Input
                    id="file"
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/jpg,image/png,image/gif,image/webp,video/mp4,video/quicktime,video/x-msvideo,video/webm"
                    onChange={handleFileChange}
                    className="cursor-pointer"
                  />
                  <p className="text-xs text-muted-foreground">
                    📁 Select up to 25 files • 🖼️ Images (10MB) • 🎥 Videos (100MB)
                  </p>

                  {selectedFiles.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">
                          {selectedFiles.length} file(s) selected
                          {isMultipleFiles && <span className="ml-2 text-primary">→ Will create collection</span>}
                        </p>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={clearFile}
                        >
                          Clear All
                        </Button>
                      </div>
                      <div className="grid grid-cols-4 gap-2 max-h-60 overflow-y-auto">
                        {previewUrls.map((url, index) => {
                          const file = selectedFiles[index];
                          const isVideo = file?.type.startsWith('video/');
                          return (
                            <div key={index} className="relative aspect-square">
                              {isVideo ? (
                                <div className="w-full h-full bg-muted flex items-center justify-center rounded border">
                                  <Video className="h-8 w-8 text-muted-foreground" />
                                </div>
                              ) : (
                                <img
                                  src={url}
                                  alt={`Preview ${index + 1}`}
                                  className="w-full h-full object-cover rounded border"
                                />
                              )}
                              <div className="absolute bottom-1 right-1 bg-black/70 text-white text-xs px-1 rounded">
                                {index + 1}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="category">Category *</Label>
                <Select value={selectedCategory} onValueChange={(value: any) => setValue('category', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category && <p className="text-sm text-destructive mt-1">{errors.category.message}</p>}
              </div>

              <div>
                <Label htmlFor="date">Date *</Label>
                <Input id="date" type="date" {...register('date')} />
                {errors.date && <p className="text-sm text-destructive mt-1">{errors.date.message}</p>}
              </div>

              <div>
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  {...register('description')}
                  placeholder="Brief description of the image"
                  rows={3}
                />
                {errors.description && <p className="text-sm text-destructive mt-1">{errors.description.message}</p>}
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isUploading || selectedFiles.length === 0}>
                  {isUploading ? (
                    <>
                      <Upload className="mr-2 h-4 w-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      Upload {selectedFiles.length > 0 ? `${selectedFiles.length} File${selectedFiles.length > 1 ? 's' : ''}` : 'Files'}
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <ConfirmDialog
          open={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          onConfirm={handleDeleteConfirm}
          title={deletingId?.startsWith('collection_') ? 'Delete Gallery Collection' : 'Delete Gallery Item'}
          description={
            deletingId?.startsWith('collection_')
              ? 'Are you sure you want to delete this entire collection? All items in this collection will be deleted. This action cannot be undone.'
              : 'Are you sure you want to delete this item? This action cannot be undone.'
          }
        />
      </div>
    </AdminLayout>
  );
};

export default AdminGallery;