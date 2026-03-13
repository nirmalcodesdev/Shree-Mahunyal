import { useState, useEffect, useCallback } from 'react';
import { PublicLayout } from '@/components/layouts';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Camera, X, ZoomIn, Calendar, ChevronLeft, ChevronRight, Images, Video, PlayCircle } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import { fetchGalleryImages } from '@/store/slices/gallerySlice';
import { GalleryImage } from '@/types';
import { cn } from '@/lib/utils';

const GalleryPage = () => {
  const dispatch = useAppDispatch();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const { images, isLoading } = useAppSelector((state) => state.gallery);

  // Helper function to get full image URL
  const getImageUrl = (url: string) => {
    // Cloudinary URLs are already absolute, return as-is
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }

    // Fallback for relative URLs (old local uploads)
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
    const backendUrl = apiBaseUrl.replace('/api', '');
    return `${backendUrl}${url}`;
  };

  // Fetch gallery images on mount
  useEffect(() => {
    dispatch(fetchGalleryImages({ limit: 100 }));
  }, [dispatch]);

  const categories = [
    { value: 'all', label: 'All', count: images.length },
    { value: 'events', label: 'Events', count: images.filter(i => i.category === 'events').length },
    { value: 'sports', label: 'Sports', count: images.filter(i => i.category === 'sports').length },
    { value: 'cultural', label: 'Cultural', count: images.filter(i => i.category === 'cultural').length },
    { value: 'academic', label: 'Academic', count: images.filter(i => i.category === 'academic').length },
    { value: 'facilities', label: 'Facilities', count: images.filter(i => i.category === 'facilities').length },
  ];

  const filteredImages = selectedCategory === 'all'
    ? images
    : images.filter(img => img.category === selectedCategory);

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      events: 'bg-accent/15 text-accent-foreground border-accent/20',
      sports: 'bg-destructive/15 text-destructive border-destructive/20',
      cultural: 'bg-secondary text-secondary-foreground border-secondary',
      academic: 'bg-muted text-muted-foreground border-muted',
      facilities: 'bg-primary/15 text-primary border-primary/20',
    };
    return colors[category] || 'bg-muted text-muted-foreground border-muted';
  };

  const openLightbox = (image: GalleryImage, index: number) => {
    setSelectedImage(image);
    setCurrentIndex(index);
  };

  const closeLightbox = () => {
    setSelectedImage(null);
  };

  const goToPrevious = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setSelectedImage(filteredImages[currentIndex - 1]);
    }
  }, [currentIndex, filteredImages]);

  const goToNext = useCallback(() => {
    if (currentIndex < filteredImages.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedImage(filteredImages[currentIndex + 1]);
    }
  }, [currentIndex, filteredImages]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedImage) return;
      if (e.key === 'ArrowLeft') goToPrevious();
      if (e.key === 'ArrowRight') goToNext();
      if (e.key === 'Escape') closeLightbox();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImage, goToPrevious, goToNext]);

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
              <Camera className="w-7 h-7 md:w-10 md:h-10 text-primary-foreground" />
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 animate-fade-in">
              Photo Gallery
            </h1>
            <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto animate-fade-in">
              Explore moments captured at Shree Mahunyal Secondary School - from academic
              achievements to cultural celebrations and sporting events.
            </p>

            {/* Stats */}
            <div className="flex items-center justify-center gap-6 mt-8 animate-fade-in">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Images className="w-4 h-4 text-primary" />
                <span><strong className="text-foreground">{images.length}</strong> Photos</span>
              </div>
              <div className="w-1 h-1 rounded-full bg-muted-foreground/50" />
              <div className="text-sm text-muted-foreground">
                <strong className="text-foreground">{categories.length - 1}</strong> Categories
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter */}
      <section className="sticky top-16 md:top-20 z-20 bg-background/95 backdrop-blur-sm border-b border-border py-4">
        <div className="container mx-auto px-4">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap md:justify-center">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 shrink-0',
                  selectedCategory === cat.value
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25'
                    : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                {cat.label}
                <span className={cn(
                  'text-xs px-1.5 py-0.5 rounded-full',
                  selectedCategory === cat.value
                    ? 'bg-primary-foreground/20 text-primary-foreground'
                    : 'bg-muted-foreground/20 text-muted-foreground'
                )}>
                  {cat.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-8 md:py-12">
        <div className="container mx-auto px-4">
          {filteredImages.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-6">
              {filteredImages.map((image, index) => (
                <Card
                  key={image.id}
                  className="group cursor-pointer overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                  onClick={() => openLightbox(image, index)}
                >
                  <CardContent className="p-0 relative">
                    <div className="aspect-square overflow-hidden bg-muted relative">
                      {image.type === 'video' ? (
                        <>
                          {image.thumbnailUrl ? (
                            <img
                              src={image.thumbnailUrl}
                              alt={image.title}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-muted">
                              <Video className="h-16 w-16 text-muted-foreground" />
                            </div>
                          )}
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="bg-black/70 rounded-full p-4">
                              <PlayCircle className="h-10 w-10 text-white" />
                            </div>
                          </div>
                          <Badge className="absolute top-2 right-2 bg-black/70">
                            <Video className="h-3 w-3 mr-1" />
                            Video
                          </Badge>
                        </>
                      ) : (
                        <img
                          src={getImageUrl(image.url)}
                          alt={image.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          loading="lazy"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x400?text=Image+Not+Found';
                          }}
                        />
                      )}
                    </div>

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 md:p-4">
                      <Badge
                        variant="outline"
                        className={cn('text-xs mb-2 capitalize w-fit border', getCategoryColor(image.category))}
                      >
                        {image.category}
                      </Badge>
                      <p className="text-sm md:text-base font-medium text-background line-clamp-2">
                        {image.title}
                      </p>
                    </div>

                    {/* Zoom Icon */}
                    <div className="absolute top-3 right-3 w-8 h-8 md:w-10 md:h-10 rounded-full bg-background/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                      <ZoomIn className="w-4 h-4 md:w-5 md:h-5 text-foreground" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Camera className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium mb-2">No photos found</h3>
              <p className="text-muted-foreground">
                There are no photos in this category yet.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      <Dialog open={!!selectedImage} onOpenChange={closeLightbox}>
        <DialogContent className="max-w-6xl w-[95vw] p-0 overflow-hidden bg-background/95 backdrop-blur-xl border-border/50">
          {selectedImage && (
            <div className="relative">
              {/* Close Button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={closeLightbox}
                className="absolute top-3 right-3 z-10 bg-background/80 hover:bg-background rounded-full"
              >
                <X className="w-5 h-5" />
              </Button>

              {/* Navigation Arrows */}
              {currentIndex > 0 && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => { e.stopPropagation(); goToPrevious(); }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-10 bg-background/80 hover:bg-background rounded-full w-10 h-10 md:w-12 md:h-12"
                >
                  <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
                </Button>
              )}

              {currentIndex < filteredImages.length - 1 && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => { e.stopPropagation(); goToNext(); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-10 bg-background/80 hover:bg-background rounded-full w-10 h-10 md:w-12 md:h-12"
                >
                  <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
                </Button>
              )}

              {/* Image or Video */}
              <div className="relative bg-muted/50">
                {selectedImage.type === 'video' ? (
                  <video
                    src={getImageUrl(selectedImage.url)}
                    className="w-full h-auto max-h-[60vh] md:max-h-[70vh] object-contain"
                    controls
                    autoPlay
                  />
                ) : (
                  <img
                    src={getImageUrl(selectedImage.url)}
                    alt={selectedImage.title}
                    className="w-full h-auto max-h-[60vh] md:max-h-[70vh] object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/800x600?text=Image+Not+Found';
                    }}
                  />
                )}
              </div>

              {/* Media Info */}
              <div className="p-4 md:p-6 border-t border-border">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Badge
                        variant="outline"
                        className={cn('capitalize border', getCategoryColor(selectedImage.category))}
                      >
                        {selectedImage.category}
                      </Badge>
                      {selectedImage.type === 'video' && (
                        <Badge variant="outline" className="gap-1">
                          <Video className="h-3 w-3" />
                          Video
                        </Badge>
                      )}
                      <span className="text-sm text-muted-foreground">
                        {currentIndex + 1} of {filteredImages.length}
                      </span>
                    </div>
                    <h3 className="text-lg md:text-xl font-semibold mb-2">{selectedImage.title}</h3>
                    {selectedImage.description && (
                      <p className="text-sm text-muted-foreground">{selectedImage.description}</p>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 text-sm text-muted-foreground shrink-0">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {new Date(selectedImage.date).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </div>
                    {selectedImage.type === 'video' && selectedImage.duration && (
                      <div className="flex items-center gap-2">
                        <PlayCircle className="w-4 h-4" />
                        {Math.floor(selectedImage.duration / 60)}:{String(Math.floor(selectedImage.duration % 60)).padStart(2, '0')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </PublicLayout>
  );
};

export default GalleryPage;
