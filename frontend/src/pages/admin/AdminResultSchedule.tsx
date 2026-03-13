import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import {
  Calendar,
  Clock,
  Bell,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Plus,
  Eye,
  Trash2,
  Send,
  Edit,
} from 'lucide-react';
import {
  fetchResultSchedules,
  createResultSchedule,
  updateResultSchedule,
  deleteResultSchedule,
  cancelResultSchedule,
  publishResultsNow,
} from '@/store/slices/resultScheduleSlice';
import { CLASSES } from '@/constants/classes';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';

const AdminExamSchedule = () => {
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  const { schedules, isLoading } = useSelector((state: RootState) => state.resultSchedule);

  // Filters
  const [filterClass, setFilterClass] = useState('');
  const [filterExamType, setFilterExamType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Dialog state
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<any>(null);

  // Form state
  const [formData, setFormData] = useState({
    examType: '',
    class: '',
    stream: '',
    section: '',
    academicYear: '2081',
    scheduledPublishDate: '',
    scheduledPublishTime: '09:00',
    autoPublish: true,
    notifyStudents: true,
    notifyBeforeDays: [7, 3, 1],
    remarks: '',
  });

  // Load schedules on mount
  useEffect(() => {
    dispatch(fetchResultSchedules({ limit: 1000 }));
  }, [dispatch]);

  // Apply filters
  const filteredSchedules = schedules.filter((schedule) => {
    if (filterClass && schedule.class !== filterClass) return false;
    if (filterExamType && schedule.examType !== filterExamType) return false;
    if (filterStatus && schedule.status !== filterStatus) return false;
    return true;
  });

  const handleCreateSchedule = async () => {
    if (!formData.examType || !formData.class || !formData.scheduledPublishDate) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    try {
      await dispatch(createResultSchedule(formData)).unwrap();
      toast({
        title: 'Success',
        description: 'Result schedule created successfully',
      });
      setIsCreateDialogOpen(false);
      resetForm();
      dispatch(fetchResultSchedules({ limit: 1000 }));
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error || 'Failed to create schedule',
        variant: 'destructive',
      });
    }
  };

  const handlePublishNow = async (scheduleId: string) => {
    if (!confirm('Are you sure you want to publish results now? This will override the scheduled time.')) {
      return;
    }

    try {
      await dispatch(publishResultsNow(scheduleId)).unwrap();
      toast({
        title: 'Success',
        description: 'Results published successfully',
      });
      dispatch(fetchResultSchedules({ limit: 1000 }));
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error || 'Failed to publish results',
        variant: 'destructive',
      });
    }
  };

  const handleCancelSchedule = async (scheduleId: string) => {
    const reason = prompt('Reason for cancellation:');
    if (!reason) return;

    try {
      await dispatch(cancelResultSchedule({ id: scheduleId, reason })).unwrap();
      toast({
        title: 'Success',
        description: 'Schedule cancelled successfully',
      });
      dispatch(fetchResultSchedules({ limit: 1000 }));
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error || 'Failed to cancel schedule',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteSchedule = async (scheduleId: string) => {
    if (!confirm('Are you sure you want to delete this schedule?')) {
      return;
    }

    try {
      await dispatch(deleteResultSchedule(scheduleId)).unwrap();
      toast({
        title: 'Success',
        description: 'Schedule deleted successfully',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error || 'Failed to delete schedule',
        variant: 'destructive',
      });
    }
  };

  const resetForm = () => {
    setFormData({
      examType: '',
      class: '',
      stream: '',
      section: '',
      academicYear: '2081',
      scheduledPublishDate: '',
      scheduledPublishTime: '09:00',
      autoPublish: true,
      notifyStudents: true,
      notifyBeforeDays: [7, 3, 1],
      remarks: '',
    });
  };

  const getStatusBadge = (status: string) => {
    const variants: any = {
      scheduled: { color: 'bg-blue-100 text-blue-700 border-blue-200', icon: Clock },
      published: { color: 'bg-green-100 text-green-700 border-green-200', icon: CheckCircle },
      cancelled: { color: 'bg-gray-100 text-gray-700 border-gray-200', icon: XCircle },
      delayed: { color: 'bg-orange-100 text-orange-700 border-orange-200', icon: AlertTriangle },
    };

    const variant = variants[status] || variants.scheduled;
    const Icon = variant.icon;

    return (
      <Badge className={`${variant.color} border flex items-center gap-1`}>
        <Icon className="w-3 h-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const formatDateTime = (date: string, time: string) => {
    const d = new Date(date);
    return `${d.toLocaleDateString()} at ${time}`;
  };

  const getDaysUntil = (schedule: any) => {
    if (schedule.daysUntilPublish !== undefined) {
      return schedule.daysUntilPublish;
    }
    const scheduled = new Date(schedule.scheduledPublishDate);
    const now = new Date();
    const diffTime = scheduled.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
              <Calendar className="w-7 h-7" />
              Result Publication Schedule
            </h1>
            <p className="text-muted-foreground mt-1">
              Schedule when results will be published to students
            </p>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Create Schedule
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Class</Label>
                <Select value={filterClass} onValueChange={setFilterClass}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Classes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Classes</SelectItem>
                    {CLASSES.map((cls) => (
                      <SelectItem key={cls} value={cls}>
                        Class {cls}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Exam Type</Label>
                <Select value={filterExamType} onValueChange={setFilterExamType}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Exams" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Exams</SelectItem>
                    <SelectItem value="First Term">First Term</SelectItem>
                    <SelectItem value="Second Term">Second Term</SelectItem>
                    <SelectItem value="Final">Final</SelectItem>
                    <SelectItem value="Unit Test">Unit Test</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Status</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="delayed">Delayed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Schedules Table */}
        <Card>
          <CardHeader>
            <CardTitle>Scheduled Publications</CardTitle>
            <CardDescription>
              {filteredSchedules.length} schedule(s) found
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Exam</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead>Scheduled Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Days Until</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSchedules.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No schedules found. Create one to get started.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredSchedules.map((schedule) => (
                      <TableRow key={schedule.id}>
                        <TableCell>
                          <div className="font-medium">{schedule.examType}</div>
                          <div className="text-sm text-muted-foreground">
                            {schedule.academicYear}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>Class {schedule.class}</div>
                          {schedule.stream && (
                            <div className="text-sm text-muted-foreground">
                              {schedule.stream}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            {formatDateTime(schedule.scheduledPublishDate, schedule.scheduledPublishTime)}
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(schedule.status)}</TableCell>
                        <TableCell>
                          {schedule.isPublished ? (
                            <span className="text-green-600">Published</span>
                          ) : (
                            <span className={getDaysUntil(schedule) < 0 ? 'text-red-600 font-semibold' : ''}>
                              {getDaysUntil(schedule) === 0
                                ? 'Today'
                                : getDaysUntil(schedule) < 0
                                  ? `${Math.abs(getDaysUntil(schedule))} days overdue`
                                  : `${getDaysUntil(schedule)} days`}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedSchedule(schedule);
                                setIsViewDialogOpen(true);
                              }}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            {!schedule.isPublished && schedule.status === 'scheduled' && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handlePublishNow(schedule.id)}
                                >
                                  <Send className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleCancelSchedule(schedule.id)}
                                >
                                  <XCircle className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteSchedule(schedule.id)}
                                  className="text-red-600"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Create Schedule Dialog */}
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Result Publication Schedule</DialogTitle>
              <DialogDescription>
                Schedule when results will be automatically published to students
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Exam Type *</Label>
                  <Select
                    value={formData.examType}
                    onValueChange={(value) => setFormData({ ...formData, examType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select exam type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="First Term">First Term</SelectItem>
                      <SelectItem value="Second Term">Second Term</SelectItem>
                      <SelectItem value="Final">Final</SelectItem>
                      <SelectItem value="Unit Test">Unit Test</SelectItem>
                      <SelectItem value="Mid Term">Mid Term</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Class *</Label>
                  <Select
                    value={formData.class}
                    onValueChange={(value) => setFormData({ ...formData, class: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select class" />
                    </SelectTrigger>
                    <SelectContent>
                      {CLASSES.map((cls) => (
                        <SelectItem key={cls} value={cls}>
                          Class {cls}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {['9', '10', '11', '12'].includes(formData.class) && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Stream</Label>
                    <Select
                      value={formData.stream}
                      onValueChange={(value) => setFormData({ ...formData, stream: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select stream" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Streams</SelectItem>
                        <SelectItem value="General">General</SelectItem>
                        <SelectItem value="Technical">Technical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Section</Label>
                    <Input
                      placeholder="e.g., A, B (optional)"
                      value={formData.section}
                      onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Scheduled Date *</Label>
                  <Input
                    type="date"
                    value={formData.scheduledPublishDate}
                    onChange={(e) => setFormData({ ...formData, scheduledPublishDate: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div>
                  <Label>Scheduled Time *</Label>
                  <Input
                    type="time"
                    value={formData.scheduledPublishTime}
                    onChange={(e) => setFormData({ ...formData, scheduledPublishTime: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label>Academic Year</Label>
                <Input
                  value={formData.academicYear}
                  onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="autoPublish"
                    checked={formData.autoPublish}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, autoPublish: checked as boolean })
                    }
                  />
                  <Label htmlFor="autoPublish" className="cursor-pointer">
                    Auto-publish at scheduled time
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="notifyStudents"
                    checked={formData.notifyStudents}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, notifyStudents: checked as boolean })
                    }
                  />
                  <Label htmlFor="notifyStudents" className="cursor-pointer">
                    Send notifications to students
                  </Label>
                </div>
              </div>

              <div>
                <Label>Remarks (Optional)</Label>
                <Textarea
                  placeholder="Add any notes about this schedule..."
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateSchedule} disabled={isLoading}>
                Create Schedule
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* View Schedule Dialog */}
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Schedule Details</DialogTitle>
            </DialogHeader>
            {selectedSchedule && (
              <div className="space-y-4">
                <div>
                  <Label className="text-muted-foreground">Exam Type</Label>
                  <div className="font-medium">{selectedSchedule.examType}</div>
                </div>
                <div>
                  <Label className="text-muted-foreground">Class</Label>
                  <div className="font-medium">
                    Class {selectedSchedule.class}
                    {selectedSchedule.stream && ` - ${selectedSchedule.stream}`}
                    {selectedSchedule.section && ` (${selectedSchedule.section})`}
                  </div>
                </div>
                <div>
                  <Label className="text-muted-foreground">Scheduled Publication</Label>
                  <div className="font-medium">
                    {formatDateTime(selectedSchedule.scheduledPublishDate, selectedSchedule.scheduledPublishTime)}
                  </div>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <div className="mt-1">{getStatusBadge(selectedSchedule.status)}</div>
                </div>
                {selectedSchedule.remarks && (
                  <div>
                    <Label className="text-muted-foreground">Remarks</Label>
                    <div className="mt-1">{selectedSchedule.remarks}</div>
                  </div>
                )}
                {selectedSchedule.publishedResults !== undefined && (
                  <div>
                    <Label className="text-muted-foreground">Published Results</Label>
                    <div className="font-medium">
                      {selectedSchedule.publishedResults} / {selectedSchedule.totalStudents} students
                    </div>
                  </div>
                )}
              </div>
            )}
            <DialogFooter>
              <Button onClick={() => setIsViewDialogOpen(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminExamSchedule;
