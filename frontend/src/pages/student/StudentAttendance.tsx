import { useState, useEffect } from 'react';
import { StudentLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import { fetchAttendance } from '@/store/slices/attendanceSlice';
import { 
  CalendarDays, CheckCircle, XCircle, Clock, 
  Calendar, TrendingUp, AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

const StudentAttendance = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { records, isLoading } = useAppSelector((state) => state.attendance);

  // Fetch attendance records on mount
  useEffect(() => {
    if (user?.studentId) {
      dispatch(fetchAttendance({ studentId: user.studentId }));
    }
  }, [dispatch, user?.studentId]);
  
  // Get attendance data for current student
  const studentAttendance = records.filter(record => record.studentId === user?.studentId);
  
  // Calculate dynamic attendance summary
  const presentDays = studentAttendance.filter(r => r.status === 'present').length;
  const absentDays = studentAttendance.filter(r => r.status === 'absent').length;
  const lateDays = studentAttendance.filter(r => r.status === 'late').length;
  const leaveDays = studentAttendance.filter(r => r.status === 'leave').length;
  const totalDays = studentAttendance.length;
  
  // Calculate attendance percentage (Present + Late = attended)
  const attendedDays = presentDays + lateDays;
  const attendancePercentage = totalDays > 0 
    ? Math.round((attendedDays / totalDays) * 100 * 10) / 10  // Round to 1 decimal
    : 0;
  
  // Get current month and year
  const currentDate = new Date();
  const month = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  
  const attendanceSummary = {
    totalDays,
    presentDays,
    absentDays,
    lateDays,
    leaveDays,
    attendancePercentage,
    month
  };
  const summary = attendanceSummary;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present': return <CheckCircle className="w-4 h-4 text-success" />;
      case 'absent': return <XCircle className="w-4 h-4 text-destructive" />;
      case 'late': return <Clock className="w-4 h-4 text-warning" />;
      case 'leave': return <Calendar className="w-4 h-4 text-primary" />;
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

  const attendancePercentageColor = summary.attendancePercentage >= 90 
    ? 'text-success' 
    : summary.attendancePercentage >= 75 
    ? 'text-warning' 
    : 'text-destructive';

  // Loading state
  if (isLoading) {
    return (
      <StudentLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Attendance Records</h1>
            <p className="text-muted-foreground mt-1">Track your daily attendance</p>
          </div>
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading attendance records...</p>
            </div>
          </div>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Attendance Records</h1>
          <p className="text-muted-foreground mt-1">Track your daily attendance</p>
        </div>

        {/* Summary Card */}
        <Card className="border-0 shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-primary to-primary/80 p-6 text-primary-foreground">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="text-primary-foreground/70 text-sm">{summary.month}</p>
                <h2 className="text-3xl md:text-4xl font-bold mt-1">{summary.attendancePercentage}%</h2>
                <p className="text-primary-foreground/80 text-sm mt-1">Overall Attendance</p>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-8 h-8 text-primary-foreground/50" />
              </div>
            </div>
          </div>
          <CardContent className="p-0">
            <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0">
              <div className="p-4 md:p-6 text-center">
                <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-2">
                  <CheckCircle className="w-5 h-5 text-success" />
                </div>
                <p className="text-2xl font-bold text-success">{summary.presentDays}</p>
                <p className="text-xs text-muted-foreground">Present</p>
              </div>
              <div className="p-4 md:p-6 text-center">
                <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-2">
                  <XCircle className="w-5 h-5 text-destructive" />
                </div>
                <p className="text-2xl font-bold text-destructive">{summary.absentDays}</p>
                <p className="text-xs text-muted-foreground">Absent</p>
              </div>
              <div className="p-4 md:p-6 text-center">
                <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center mx-auto mb-2">
                  <Clock className="w-5 h-5 text-warning" />
                </div>
                <p className="text-2xl font-bold text-warning">{summary.lateDays}</p>
                <p className="text-xs text-muted-foreground">Late</p>
              </div>
              <div className="p-4 md:p-6 text-center">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                  <Calendar className="w-5 h-5 text-primary" />
                </div>
                <p className="text-2xl font-bold text-primary">{summary.leaveDays}</p>
                <p className="text-xs text-muted-foreground">Leave</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Progress Bar */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Attendance Progress</h3>
              <span className={cn("text-lg font-bold", attendancePercentageColor)}>
                {summary.attendancePercentage}%
              </span>
            </div>
            <div className="h-4 bg-muted rounded-full overflow-hidden">
              <div 
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  summary.attendancePercentage >= 90 ? "bg-success" :
                  summary.attendancePercentage >= 75 ? "bg-warning" : "bg-destructive"
                )}
                style={{ width: `${summary.attendancePercentage}%` }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span>0%</span>
              <span className="text-warning font-medium">75% (Minimum Required)</span>
              <span>100%</span>
            </div>
          </CardContent>
        </Card>

        {/* Recent Attendance */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="border-b">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <CalendarDays className="w-5 h-5 text-primary" />
              </div>
              <CardTitle>Recent Attendance</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {studentAttendance.length === 0 ? (
              <div className="p-8 text-center">
                <CalendarDays className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No attendance records found</p>
              </div>
            ) : (
              <div className="divide-y">
                {studentAttendance.map((record, index) => (
                  <div 
                    key={record.id}
                    className="p-4 md:p-5 flex items-center justify-between hover:bg-muted/30 transition-colors animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center",
                        record.status === 'present' ? "bg-success/10" :
                        record.status === 'absent' ? "bg-destructive/10" :
                        record.status === 'late' ? "bg-warning/10" : "bg-primary/10"
                      )}>
                        {getStatusIcon(record.status)}
                      </div>
                      <div>
                        <p className="font-medium">
                          {new Date(record.date).toLocaleDateString('en-US', { 
                            weekday: 'long', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </p>
                        {record.remarks && (
                          <p className="text-xs text-muted-foreground mt-0.5">{record.remarks}</p>
                        )}
                      </div>
                    </div>
                    <Badge className={cn("border capitalize", getStatusBadge(record.status))}>
                      {record.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Warning if below threshold */}
        {summary.attendancePercentage < 75 && (
          <Card className="border-0 shadow-lg bg-destructive/5 border-destructive/20">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center shrink-0">
                  <AlertCircle className="w-5 h-5 text-destructive" />
                </div>
                <div>
                  <h3 className="font-semibold text-destructive">Low Attendance Warning</h3>
                  <p className="text-sm text-destructive/80 mt-1">
                    Your attendance is below the required 75%. Please improve your attendance 
                    to avoid academic penalties. Contact your class teacher if you have concerns.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </StudentLayout>
  );
};

export default StudentAttendance;