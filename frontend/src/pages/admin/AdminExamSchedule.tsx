import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppDispatch';
import { fetchExamSchedules, deleteExamScheduleAsync } from '@/store/slices/examsSlice';
import {
  Calendar,
  Plus,
  Trash2,
  Filter,
  FileText,
  Users,
  BookOpen,
  Upload as UploadIcon,
  Image as ImageIcon,
  Clock,
  GraduationCap,
  School,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import api from '@/utils/api';

// Shimmer loading component - Same as AdminDashboard
const Shimmer = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse bg-muted/60 rounded", className)} />
);

const AdminExamSchedule = () => {
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const { schedules, isLoading } = useAppSelector((state) => state.exams);

  const [streamFilter, setStreamFilter] = useState<string>('all');
  const [examTypeFilter, setExamTypeFilter] = useState<string>('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    examType: 'First Term' as 'First Term' | 'Second Term' | 'Final' | 'Unit Test',
    stream: 'General' as 'General' | 'Technical',
    classFrom: '' as string | number,
    classTo: '' as string | number,
    academicYear: new Date().getFullYear().toString(),
    description: '',
    isPublished: true,
  });

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [classRangeError, setClassRangeError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchExamSchedules({
      limit: 200,
      stream: streamFilter !== 'all' ? streamFilter : undefined,
      examType: examTypeFilter !== 'all' ? examTypeFilter : undefined,
    }));
  }, [dispatch, streamFilter, examTypeFilter]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };

      // Validate Technical stream class range
      if (field === 'stream' || field === 'classFrom' || field === 'classTo') {
        const stream = field === 'stream' ? value : newData.stream;
        const classFrom = typeof (field === 'classFrom' ? value : newData.classFrom) === 'number'
          ? (field === 'classFrom' ? value : newData.classFrom)
          : parseInt((field === 'classFrom' ? value : newData.classFrom) as string) || 0;
        const classTo = typeof (field === 'classTo' ? value : newData.classTo) === 'number'
          ? (field === 'classTo' ? value : newData.classTo)
          : parseInt((field === 'classTo' ? value : newData.classTo) as string) || 0;

        if (classFrom && classTo && stream === 'Technical' && (classFrom < 9 || classTo < 9)) {
          setClassRangeError('⚠️ Technical stream is only available for classes 9-12');
        } else if (classFrom && classTo && classFrom > classTo) {
          setClassRangeError('⚠️ Starting class must be less than or equal to ending class');
        } else {
          setClassRangeError('');
        }
      }

      return newData;
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: '❌ File Too Large',
        description: 'File must be less than 10MB',
        variant: 'destructive',
      });
      return;
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: '❌ Invalid File Type',
        description: 'Only JPEG, PNG, and PDF files are allowed',
        variant: 'destructive',
      });
      return;
    }

    setSelectedImage(file);

    // Create preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreview('');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      examType: 'First Term',
      stream: 'General',
      classFrom: '',
      classTo: '',
      academicYear: new Date().getFullYear().toString(),
      description: '',
      isPublished: true,
    });
    setSelectedImage(null);
    setImagePreview('');
    setClassRangeError('');
  };

  const handleCreateSchedule = async () => {
    // Validation
    if (!formData.title.trim()) {
      toast({
        title: '❌ Validation Error',
        description: 'Please provide exam schedule title',
        variant: 'destructive',
      });
      return;
    }

    if (!selectedImage) {
      toast({
        title: '❌ Validation Error',
        description: 'Please upload schedule image/PDF',
        variant: 'destructive',
      });
      return;
    }

    if (classRangeError) {
      toast({
        title: '❌ Validation Error',
        description: classRangeError.replace('⚠️ ', ''),
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const formDataToSend = new FormData();

      // Map frontend field names to backend field names
      formDataToSend.append('examName', formData.title);
      formDataToSend.append('examType', formData.examType);
      formDataToSend.append('stream', formData.stream);

      // Backend expects classRange object with from/to
      const classFrom = formData.classFrom || 1;
      const classTo = formData.classTo || 12;
      formDataToSend.append('classRange[from]', classFrom.toString());
      formDataToSend.append('classRange[to]', classTo.toString());

      // Also set 'class' field for backwards compatibility (use first class)
      formDataToSend.append('class', formData.classFrom.toString());

      formDataToSend.append('academicYear', formData.academicYear);

      if (formData.description) {
        formDataToSend.append('description', formData.description);
      }

      formDataToSend.append('scheduleImage', selectedImage);

      // Use api instance which has auth token configured
      await api.post('/exams', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast({
        title: '✅ Schedule Created',
        description: 'Exam schedule created successfully',
      });

      setIsCreateDialogOpen(false);
      resetForm();
      dispatch(fetchExamSchedules({ limit: 200 }));
    } catch (error: any) {
      toast({
        title: '❌ Error',
        description: error.response?.data?.message || error.message || 'Failed to create schedule',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      await dispatch(deleteExamScheduleAsync(id)).unwrap();
      toast({
        title: '✅ Schedule Deleted',
        description: 'Exam schedule deleted successfully',
      });
      dispatch(fetchExamSchedules({ limit: 200 }));
    } catch (error: any) {
      toast({
        title: '❌ Error',
        description: error || 'Failed to delete schedule',
        variant: 'destructive',
      });
    }
  };

  const filteredSchedules = schedules.filter(schedule => {
    if (streamFilter !== 'all' && schedule.stream !== streamFilter) return false;
    if (examTypeFilter !== 'all' && schedule.examType !== examTypeFilter) return false;
    return true;
  });

  const generalSchedules = filteredSchedules.filter(s => s.stream === 'General');
  const technicalSchedules = filteredSchedules.filter(s => s.stream === 'Technical');

  const getClassRangeText = (schedule: any) => {
    if (schedule.classFrom === schedule.classTo) {
      return `Class ${schedule.classFrom}`;
    }
    return `Class ${schedule.classFrom}-${schedule.classTo}`;
  };

  // Stats cards data
  const statsCards = [
    {
      title: 'General Stream',
      value: generalSchedules.length,
      icon: Users,
      color: 'bg-blue-500/10 text-blue-600',
      trend: 'Class 1-12'
    },
    {
      title: 'Technical Stream',
      value: technicalSchedules.length,
      icon: BookOpen,
      color: 'bg-orange-500/10 text-orange-600',
      trend: 'Class 9-12'
    },
    {
      title: 'Total Schedules',
      value: filteredSchedules.length,
      icon: Calendar,
      color: 'bg-emerald-500/10 text-emerald-600',
      trend: 'All Streams'
    }
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header - Dashboard Style */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
              <Clock className="w-7 h-7 text-primary" />
              Exam Schedules
            </h1>
            <p className="text-muted-foreground mt-1 text-sm md:text-base">
              Manage exam timetables for General and Technical streams
            </p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={(open) => {
            setIsCreateDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Upload Schedule
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <UploadIcon className="w-5 h-5" />
                  Upload Exam Schedule
                </DialogTitle>
                <DialogDescription>
                  Upload exam timetable image/PDF for a class range
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-sm font-medium">Schedule Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="e.g., First Term Examination 2024"
                    className="h-11"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="examType" className="text-sm font-medium">Exam Type *</Label>
                    <Select value={formData.examType} onValueChange={(v) => handleInputChange('examType', v)}>
                      <SelectTrigger className="h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="First Term">First Term</SelectItem>
                        <SelectItem value="Second Term">Second Term</SelectItem>
                        <SelectItem value="Final">Final</SelectItem>
                        <SelectItem value="Unit Test">Unit Test</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stream" className="text-sm font-medium">Stream *</Label>
                    <Select value={formData.stream} onValueChange={(v) => handleInputChange('stream', v)}>
                      <SelectTrigger className="h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="General">General (Class 1-12)</SelectItem>
                        <SelectItem value="Technical">Technical (Class 9-12)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="classFrom" className="text-sm font-medium">Class From *</Label>
                      <Input
                        id="classFrom"
                        type="number"
                        min="1"
                        max="12"
                        placeholder="e.g., 1"
                        value={formData.classFrom}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === '') {
                            handleInputChange('classFrom', '');
                          } else {
                            const numValue = parseInt(value);
                            if (!isNaN(numValue) && numValue >= 1 && numValue <= 12) {
                              handleInputChange('classFrom', numValue);
                            }
                          }
                        }}
                        onFocus={(e) => e.target.select()}
                        className={cn("h-11", classRangeError && 'border-destructive')}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="classTo" className="text-sm font-medium">Class To *</Label>
                      <Input
                        id="classTo"
                        type="number"
                        min="1"
                        max="12"
                        placeholder="e.g., 12"
                        value={formData.classTo}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === '') {
                            handleInputChange('classTo', '');
                          } else {
                            const numValue = parseInt(value);
                            if (!isNaN(numValue) && numValue >= 1 && numValue <= 12) {
                              handleInputChange('classTo', numValue);
                            }
                          }
                        }}
                        onFocus={(e) => e.target.select()}
                        className={cn("h-11", classRangeError && 'border-destructive')}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="academicYear" className="text-sm font-medium">Academic Year *</Label>
                      <Input
                        id="academicYear"
                        value={formData.academicYear}
                        onChange={(e) => handleInputChange('academicYear', e.target.value)}
                        placeholder="2024"
                        className="h-11"
                      />
                    </div>
                  </div>
                  {classRangeError && (
                    <p className="text-sm text-destructive font-medium">
                      {classRangeError}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-sm font-medium">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="e.g., Morning shift, includes practical exams, etc."
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="scheduleImage" className="text-base font-semibold">
                    Exam Timetable Image/PDF *
                  </Label>
                  <div className="border-2 border-dashed rounded-xl p-6 hover:border-primary transition-colors bg-muted/20">
                    <Input
                      id="scheduleImage"
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,application/pdf"
                      onChange={handleImageChange}
                      className="cursor-pointer"
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      <strong>Required:</strong> Upload the complete exam timetable showing all subjects, dates, times, and rooms (Max 10MB, JPEG/PNG/PDF)
                    </p>
                  </div>

                  {imagePreview && (
                    <div className="mt-3 border rounded-xl p-3 bg-muted/30">
                      <p className="text-sm font-medium mb-2">Preview:</p>
                      <img
                        src={imagePreview}
                        alt="Schedule preview"
                        className="max-w-full h-64 object-contain mx-auto rounded-lg border"
                      />
                    </div>
                  )}

                  {selectedImage && selectedImage.type === 'application/pdf' && (
                    <div className="mt-3 p-4 bg-muted rounded-xl flex items-center gap-3">
                      <FileText className="w-8 h-8 text-primary" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{selectedImage.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {(selectedImage.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => {
                  setIsCreateDialogOpen(false);
                  resetForm();
                }}>
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateSchedule}
                  disabled={isSubmitting || !!classRangeError || !selectedImage}
                  className="gap-2"
                >
                  {isSubmitting ? (
                    <>Creating...</>
                  ) : (
                    <>
                      <UploadIcon className="w-4 h-4" />
                      Create Schedule
                    </>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters - Dashboard Style */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            {isLoading ? (
              // Shimmer loading state for filters
              <div className="flex flex-wrap gap-4">
                <Shimmer className="h-10 w-[180px]" />
                <Shimmer className="h-10 w-[180px]" />
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Filters:</span>
                </div>
                <Select value={streamFilter} onValueChange={setStreamFilter}>
                  <SelectTrigger className="w-[180px] h-11">
                    <SelectValue placeholder="All Streams" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Streams</SelectItem>
                    <SelectItem value="General">General</SelectItem>
                    <SelectItem value="Technical">Technical</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={examTypeFilter} onValueChange={setExamTypeFilter}>
                  <SelectTrigger className="w-[180px] h-11">
                    <SelectValue placeholder="All Exam Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Exam Types</SelectItem>
                    <SelectItem value="First Term">First Term</SelectItem>
                    <SelectItem value="Second Term">Second Term</SelectItem>
                    <SelectItem value="Final">Final</SelectItem>
                    <SelectItem value="Unit Test">Unit Test</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stats Cards - Dashboard Style with Shimmer */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {isLoading ? (
            // Shimmer loading state for stats cards
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="border-0 shadow-lg">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <Shimmer className="w-12 h-12 rounded-xl" />
                    <div className="space-y-2">
                      <Shimmer className="h-7 w-16" />
                      <Shimmer className="h-3 w-24" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            statsCards.map((stat, index) => (
              <Card key={stat.title} className="border-0 shadow-lg hover:shadow-xl transition-all">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", stat.color)}>
                      <stat.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className="text-xs text-muted-foreground">{stat.title}</p>
                      <p className="text-xs text-muted-foreground/70">{stat.trend}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* General Stream Schedules */}
        {(streamFilter === 'all' || streamFilter === 'General') && (
          <Card className="border-0 shadow-lg overflow-hidden">
            <CardHeader className="border-b bg-muted/30">
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" />
                General Stream Schedules
                <Badge variant="secondary" className="ml-2">{generalSchedules.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                // Shimmer loading state for table
                <div className="p-4 space-y-3">
                  {/* Table header shimmer */}
                  <div className="flex gap-4 pb-3 border-b">
                    <Shimmer className="h-4 w-32" />
                    <Shimmer className="h-4 w-24" />
                    <Shimmer className="h-4 w-24" />
                    <Shimmer className="h-4 w-28" />
                    <Shimmer className="h-4 w-16" />
                  </div>
                  {/* Table rows shimmer */}
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 py-3">
                      <div className="flex-1 space-y-2">
                        <Shimmer className="h-4 w-48" />
                        <Shimmer className="h-3 w-24" />
                      </div>
                      <Shimmer className="h-6 w-20 rounded-full" />
                      <Shimmer className="h-4 w-16" />
                      <Shimmer className="h-4 w-24" />
                      <Shimmer className="h-8 w-8 rounded" />
                    </div>
                  ))}
                </div>
              ) : generalSchedules.length === 0 ? (
                <div className="p-12 text-center">
                  <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No schedules for General stream</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead>Schedule Title</TableHead>
                        <TableHead>Class Range</TableHead>
                        <TableHead>Academic Year</TableHead>
                        <TableHead>Timetable</TableHead>
                        <TableHead className="w-16">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {generalSchedules.map((schedule) => (
                        <TableRow key={schedule.id} className="hover:bg-muted/50">
                          <TableCell>
                            <div>
                              <p className="font-medium">{schedule.title}</p>
                              <Badge variant="outline" className="text-xs mt-1">
                                {schedule.examType}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{getClassRangeText(schedule)}</Badge>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm font-medium">{schedule.academicYear}</span>
                          </TableCell>
                          <TableCell>
                            {schedule.scheduleImage ? (
                              <a
                                href={schedule.scheduleImage}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 text-primary hover:underline"
                              >
                                <ImageIcon className="w-4 h-4" />
                                View Timetable
                              </a>
                            ) : (
                              <span className="text-muted-foreground text-sm">No file</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(schedule.id, schedule.title)}
                              className="text-destructive hover:bg-destructive/10 h-8 w-8"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Technical Stream Schedules */}
        {(streamFilter === 'all' || streamFilter === 'Technical') && (
          <Card className="border-0 shadow-lg overflow-hidden">
            <CardHeader className="border-b bg-muted/30">
              <CardTitle className="text-lg flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-orange-500" />
                Technical Stream Schedules
                <Badge variant="secondary" className="ml-2">{technicalSchedules.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                // Shimmer loading state for table
                <div className="p-4 space-y-3">
                  {/* Table header shimmer */}
                  <div className="flex gap-4 pb-3 border-b">
                    <Shimmer className="h-4 w-32" />
                    <Shimmer className="h-4 w-24" />
                    <Shimmer className="h-4 w-24" />
                    <Shimmer className="h-4 w-28" />
                    <Shimmer className="h-4 w-16" />
                  </div>
                  {/* Table rows shimmer */}
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 py-3">
                      <div className="flex-1 space-y-2">
                        <Shimmer className="h-4 w-48" />
                        <Shimmer className="h-3 w-24" />
                      </div>
                      <Shimmer className="h-6 w-20 rounded-full" />
                      <Shimmer className="h-4 w-16" />
                      <Shimmer className="h-4 w-24" />
                      <Shimmer className="h-8 w-8 rounded" />
                    </div>
                  ))}
                </div>
              ) : technicalSchedules.length === 0 ? (
                <div className="p-12 text-center">
                  <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No schedules for Technical stream</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead>Schedule Title</TableHead>
                        <TableHead>Class Range</TableHead>
                        <TableHead>Academic Year</TableHead>
                        <TableHead>Timetable</TableHead>
                        <TableHead className="w-16">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {technicalSchedules.map((schedule) => (
                        <TableRow key={schedule.id} className="hover:bg-muted/50">
                          <TableCell>
                            <div>
                              <p className="font-medium">{schedule.title}</p>
                              <Badge variant="outline" className="text-xs mt-1">
                                {schedule.examType}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{getClassRangeText(schedule)}</Badge>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm font-medium">{schedule.academicYear}</span>
                          </TableCell>
                          <TableCell>
                            {schedule.scheduleImage ? (
                              <a
                                href={schedule.scheduleImage}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 text-primary hover:underline"
                              >
                                <ImageIcon className="w-4 h-4" />
                                View Timetable
                              </a>
                            ) : (
                              <span className="text-muted-foreground text-sm">No file</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(schedule.id, schedule.title)}
                              className="text-destructive hover:bg-destructive/10 h-8 w-8"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminExamSchedule;