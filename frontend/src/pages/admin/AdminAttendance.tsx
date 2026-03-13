import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import {
  CalendarDays, Search, CheckCircle, XCircle, Clock,
  Calendar, Users, TrendingUp, Download
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fetchAttendance, markAttendance, updateAttendance } from '@/store/slices/attendanceSlice';
import { fetchStudents } from '@/store/slices/studentsSlice';

const AdminAttendance = () => {
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const getLocalDateString = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [selectedDate, setSelectedDate] = useState(getLocalDateString());
  const [classFilter, setClassFilter] = useState('10');
  const [streamFilter, setStreamFilter] = useState('all');
  const [sectionFilter, setSectionFilter] = useState('all');
  const [markingAttendance, setMarkingAttendance] = useState<Record<string, boolean>>({});

  // Get data from Redux store
  const { students } = useAppSelector((state) => state.students);
  const { records, isLoading } = useAppSelector((state) => state.attendance);

  // Fetch data on component mount and when filters change
  useEffect(() => {
    dispatch(fetchStudents({ limit: 500 }));
  }, [dispatch]);

  useEffect(() => {
    const params: any = {
      date: selectedDate,
      class: classFilter
    };

    // Only add section if it's a specific section (not 'all' or 'nosection')
    if (sectionFilter !== 'all' && sectionFilter !== 'nosection') {
      params.section = sectionFilter;
    }

    // Add stream filter for classes 9-12
    if (['9', '10', '11', '12'].includes(classFilter) && streamFilter !== 'all') {
      params.stream = streamFilter;
    }

    dispatch(fetchAttendance(params));
  }, [dispatch, selectedDate, classFilter, streamFilter, sectionFilter]);

  const handleMarkAttendance = async (studentId: string, studentName: string, status: 'present' | 'absent' | 'late' | 'leave') => {
    const markingKey = `${studentId}-${status}`;
    setMarkingAttendance(prev => ({ ...prev, [markingKey]: true }));

    try {
      // Check if attendance already exists
      const existingAttendance = dateAttendance.find(a => a.studentId === studentId);

      if (existingAttendance) {
        // Update existing attendance
        await dispatch(updateAttendance({
          id: existingAttendance.id,
          data: { status }
        })).unwrap();
      } else {
        // Mark new attendance
        const attendanceData: any = {
          studentId,
          studentName,
          class: classFilter,
          date: selectedDate,
          status,
        };

        // Only add section if it's a specific section (not 'all' or 'nosection')
        if (sectionFilter !== 'all' && sectionFilter !== 'nosection') {
          attendanceData.section = sectionFilter;
        }

        // Add stream for classes 9-12
        if (['9', '10', '11', '12'].includes(classFilter)) {
          const student = classStudents.find(s => s.studentId === studentId);
          if (student?.stream) {
            attendanceData.stream = student.stream;
          }
        }

        await dispatch(markAttendance(attendanceData)).unwrap();
      }

      toast({
        title: 'Attendance Marked',
        description: `${studentName} marked as ${status}`
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error || 'Failed to mark attendance',
        variant: 'destructive'
      });
    } finally {
      setMarkingAttendance(prev => ({ ...prev, [markingKey]: false }));
    }
  };

  const handleMarkAllPresent = async () => {
    try {
      const unmarkedStudents = classStudents.filter(student =>
        !dateAttendance.find(a => a.studentId === student.studentId)
      );

      for (const student of unmarkedStudents) {
        const attendanceData: any = {
          studentId: student.studentId,
          studentName: student.name,
          class: classFilter,
          section: student.section || undefined,
          date: selectedDate,
          status: 'present',
        };

        // Add stream for classes 9-12
        if (['9', '10', '11', '12'].includes(classFilter) && student.stream) {
          attendanceData.stream = student.stream;
        }

        await dispatch(markAttendance(attendanceData)).unwrap();
      }

      toast({
        title: 'Attendance Marked',
        description: `All unmarked students marked as present`
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error || 'Failed to mark attendance',
        variant: 'destructive'
      });
    }
  };

  // Get students for selected class
  const classStudents = students.filter(
    s => {
      const classMatch = s.class === classFilter;

      // Handle section filtering
      let sectionMatch = true;
      if (sectionFilter === 'all') {
        sectionMatch = true; // All sections
      } else if (sectionFilter === 'nosection') {
        sectionMatch = !s.section || s.section === ''; // No section
      } else {
        sectionMatch = s.section === sectionFilter; // Specific section
      }

      // For classes 9-12, also filter by stream
      if (['9', '10', '11', '12'].includes(classFilter)) {
        const streamMatch = streamFilter === 'all' || s.stream === streamFilter;
        return classMatch && sectionMatch && streamMatch;
      }

      return classMatch && sectionMatch;
    }
  );

  // Helper function to normalize date to YYYY-MM-DD format
  const normalizeDate = (date: string | Date): string => {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  };

  // Get attendance for selected date
  const dateAttendance = records.filter(
    r => {
      // Normalize both dates to YYYY-MM-DD format for comparison
      const recordDate = normalizeDate(r.date);
      const selectedDateNormalized = normalizeDate(selectedDate);
      const dateMatch = recordDate === selectedDateNormalized;
      const classMatch = r.class === classFilter;

      // Handle section filtering
      let sectionMatch = true;
      if (sectionFilter === 'all') {
        sectionMatch = true; // All sections
      } else if (sectionFilter === 'nosection') {
        sectionMatch = !r.section || r.section === ''; // No section
      } else {
        sectionMatch = r.section === sectionFilter; // Specific section
      }

      // For classes 9-12, also filter by stream
      if (['9', '10', '11', '12'].includes(classFilter)) {
        const streamMatch = streamFilter === 'all' || r.stream === streamFilter;
        return dateMatch && classMatch && sectionMatch && streamMatch;
      }

      return dateMatch && classMatch && sectionMatch;
    }
  );

  // Calculate stats
  const totalStudents = classStudents.length;
  const presentCount = dateAttendance.filter(a => a.status === 'present').length;
  const absentCount = dateAttendance.filter(a => a.status === 'absent').length;
  const lateCount = dateAttendance.filter(a => a.status === 'late').length;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present': return <CheckCircle className="w-5 h-5 text-success" />;
      case 'absent': return <XCircle className="w-5 h-5 text-destructive" />;
      case 'late': return <Clock className="w-5 h-5 text-warning" />;
      case 'leave': return <Calendar className="w-5 h-5 text-primary" />;
      default: return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'present': return 'bg-success/10 text-success border-success/20';
      case 'absent': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'late': return 'bg-warning/10 text-warning border-warning/20';
      case 'leave': return 'bg-primary/10 text-primary border-primary/20';
      default: return '';
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Attendance Management</h1>
            <p className="text-muted-foreground mt-1">Mark and track student attendance</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="w-4 h-4" />
              Export
            </Button>
            <Button
              size="sm"
              className="gap-2"
              onClick={handleMarkAllPresent}
              disabled={isLoading || classStudents.length === 0}
            >
              <CheckCircle className="w-4 h-4" />
              Mark All Present
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Students</p>
                  <p className="text-2xl font-bold">{totalStudents}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Marked</p>
                  <p className="text-2xl font-bold text-primary">{dateAttendance.length}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Present</p>
                  <p className="text-2xl font-bold text-success">{presentCount}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-success" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Absent</p>
                  <p className="text-2xl font-bold text-destructive">{absentCount}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                  <XCircle className="w-5 h-5 text-destructive" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Late</p>
                  <p className="text-2xl font-bold text-warning">{lateCount}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-warning" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <label className="text-sm font-medium mb-2 block">Date</label>
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="h-11"
                />
              </div>
              <div className="flex-1">
                <label className="text-sm font-medium mb-2 block">Class</label>
                <Select value={classFilter} onValueChange={setClassFilter}>
                  <SelectTrigger className="w-32 h-11">
                    <SelectValue placeholder="Class" />
                  </SelectTrigger>
                  <SelectContent>
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].map(c => (
                      <SelectItem key={c} value={c}>Class {c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {['9', '10', '11', '12'].includes(classFilter) && (
                <div className="flex-1">
                  <label className="text-sm font-medium mb-2 block">Stream</label>
                  <Select value={streamFilter} onValueChange={setStreamFilter}>
                    <SelectTrigger className="w-32 h-11">
                      <SelectValue placeholder="Stream" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Streams</SelectItem>
                      <SelectItem value="General">General</SelectItem>
                      <SelectItem value="Technical">Technical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="flex-1">
                <label className="text-sm font-medium mb-2 block">Section</label>
                <Select value={sectionFilter} onValueChange={setSectionFilter}>
                  <SelectTrigger className="w-32 h-11">
                    <SelectValue placeholder="Section" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sections</SelectItem>
                    <SelectItem value="nosection">No Section</SelectItem>
                    <SelectItem value="A">Section A</SelectItem>
                    <SelectItem value="B">Section B</SelectItem>
                    <SelectItem value="C">Section C</SelectItem>
                    <SelectItem value="D">Section D</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Attendance List */}
        <Card className="border-0 shadow-lg overflow-hidden">
          <CardHeader className="border-b bg-muted/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <CalendarDays className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg">
                    Class {classFilter}
                    {sectionFilter !== 'all' && sectionFilter !== 'nosection' && `-${sectionFilter}`}
                    {sectionFilter === 'nosection' && ' (No Section)'}
                    {sectionFilter === 'all' && ' (All Sections)'}
                    {['9', '10', '11', '12'].includes(classFilter) && streamFilter !== 'all' && ` (${streamFilter})`} Attendance
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
              </div>
              <Badge variant="secondary" className="text-sm">
                {presentCount}/{totalStudents} Present
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {classStudents.length === 0 ? (
              <div className="p-8 text-center">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No students found in this class</p>
              </div>
            ) : (
              <div className="divide-y">
                {classStudents.map((student, index) => {
                  const attendance = dateAttendance.find(a => a.studentId === student.studentId);
                  const status = attendance?.status || 'not-marked';
                  const isMarked = status !== 'not-marked';


                  return (
                    <div
                      key={student.studentId}
                      className={cn(
                        "p-4 md:p-5 flex items-center justify-between transition-colors animate-fade-in",
                        isMarked
                          ? "bg-accent/20 border-l-4 border-l-primary"
                          : "hover:bg-muted/30"
                      )}
                      style={{ animationDelay: `${index * 30}ms` }}
                    >
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center font-semibold",
                          isMarked ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
                        )}>
                          {student.rollNumber}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{student.name}</h3>
                            {isMarked && (
                              <Badge variant="secondary" className="text-xs h-5 px-2">
                                ✓ Marked
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{student.studentId}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {status !== 'not-marked' ? (
                          <>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(status)}
                              <Badge className={cn("border capitalize", getStatusBadge(status))}>
                                {status}
                              </Badge>
                            </div>
                            {/* Change Attendance Buttons */}
                            <div className="flex gap-1 ml-2">
                              {status !== 'present' && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 w-7 p-0 text-success hover:bg-success/10"
                                  onClick={() => handleMarkAttendance(student.studentId, student.name, 'present')}
                                  disabled={markingAttendance[`${student.studentId}-present`]}
                                  title="Mark Present"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </Button>
                              )}
                              {status !== 'absent' && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10"
                                  onClick={() => handleMarkAttendance(student.studentId, student.name, 'absent')}
                                  disabled={markingAttendance[`${student.studentId}-absent`]}
                                  title="Mark Absent"
                                >
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              )}
                              {status !== 'late' && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 w-7 p-0 text-warning hover:bg-warning/10"
                                  onClick={() => handleMarkAttendance(student.studentId, student.name, 'late')}
                                  disabled={markingAttendance[`${student.studentId}-late`]}
                                  title="Mark Late"
                                >
                                  <Clock className="w-4 h-4" />
                                </Button>
                              )}
                              {status !== 'leave' && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 w-7 p-0 text-primary hover:bg-primary/10"
                                  onClick={() => handleMarkAttendance(student.studentId, student.name, 'leave')}
                                  disabled={markingAttendance[`${student.studentId}-leave`]}
                                  title="Mark Leave"
                                >
                                  <Calendar className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
                          </>
                        ) : (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 px-3 text-success border-success/30 hover:bg-success/10"
                              onClick={() => handleMarkAttendance(student.studentId, student.name, 'present')}
                              disabled={markingAttendance[`${student.studentId}-present`]}
                            >
                              <CheckCircle className="w-4 h-4 mr-1" /> Present
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 px-3 text-destructive border-destructive/30 hover:bg-destructive/10"
                              onClick={() => handleMarkAttendance(student.studentId, student.name, 'absent')}
                              disabled={markingAttendance[`${student.studentId}-absent`]}
                            >
                              <XCircle className="w-4 h-4 mr-1" /> Absent
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 px-3 text-warning border-warning/30 hover:bg-warning/10"
                              onClick={() => handleMarkAttendance(student.studentId, student.name, 'late')}
                              disabled={markingAttendance[`${student.studentId}-late`]}
                            >
                              <Clock className="w-4 h-4 mr-1" /> Late
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 px-3 text-primary border-primary/30 hover:bg-primary/10"
                              onClick={() => handleMarkAttendance(student.studentId, student.name, 'leave')}
                              disabled={markingAttendance[`${student.studentId}-leave`]}
                            >
                              <Calendar className="w-4 h-4 mr-1" /> Leave
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminAttendance;