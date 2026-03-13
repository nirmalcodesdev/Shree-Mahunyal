import { useEffect } from 'react';
import { StudentLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import { fetchExamSchedules } from '@/store/slices/examsSlice';
import { 
  CalendarDays, Clock, MapPin, BookOpen, AlertCircle, FileText
} from 'lucide-react';
import { cn } from '@/lib/utils';

const subjectColors: Record<string, string> = {
  'Mathematics': 'bg-blue-100 text-blue-700 border-blue-200',
  'Science': 'bg-green-100 text-green-700 border-green-200',
  'English': 'bg-purple-100 text-purple-700 border-purple-200',
  'Nepali': 'bg-red-100 text-red-700 border-red-200',
  'Social Studies': 'bg-amber-100 text-amber-700 border-amber-200',
  'Computer': 'bg-cyan-100 text-cyan-700 border-cyan-200',
  'O. Mathematics': 'bg-indigo-100 text-indigo-700 border-indigo-200',
  'HPE': 'bg-orange-100 text-orange-700 border-orange-200',
};

const StudentExams = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { schedules, isLoading } = useAppSelector((state) => state.exams);

  // Fetch exam schedules on mount
  useEffect(() => {
    if (user?.class && user?.stream) {
      dispatch(fetchExamSchedules({ 
        stream: user.stream,
        limit: 100 
      }));
    }
  }, [dispatch, user?.class, user?.stream]);
  
  // Filter exams for current student's class using classRange
  const userClass = parseInt(user?.class || '0');
  const classExams = schedules.filter(exam => {
    // Check if student's class is within the schedule's class range
    const classFrom = exam.classFrom || exam.classRange?.from;
    const classTo = exam.classTo || exam.classRange?.to;
    
    if (classFrom && classTo) {
      return userClass >= classFrom && userClass <= classTo;
    }
    // Fallback to exact class match
    return exam.class === user?.class;
  }).sort((a, b) => {
    // Sort by exam type priority
    const examTypeOrder: any = { 'Unit Test': 1, 'Mid Term': 2, 'First Term': 3, 'Second Term': 4, 'Final': 5 };
    return (examTypeOrder[a.examType] || 99) - (examTypeOrder[b.examType] || 99);
  });
  
  const upcomingExams = classExams;
  const pastExams: any[] = [];

  const getDaysUntil = (dateStr?: string) => {
    if (!dateStr) return 0;
    const today = new Date();
    const examDate = new Date(dateStr);
    const diffTime = examDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const examName = classExams[0]?.title || classExams[0]?.examName || 'Examination';

  // Loading state
  if (isLoading) {
    return (
      <StudentLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Exam Schedule</h1>
            <p className="text-muted-foreground mt-1">View your upcoming examination schedule</p>
          </div>
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading exam schedules...</p>
            </div>
          </div>
        </div>
      </StudentLayout>
    );
  }

  // Empty state
  if (classExams.length === 0) {
    return (
      <StudentLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Exam Schedule</h1>
            <p className="text-muted-foreground mt-1">View your upcoming examination schedule</p>
          </div>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-12 text-center">
              <CalendarDays className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Exam Schedules Available</h3>
              <p className="text-muted-foreground">
                Examination schedules for your class will appear here once they are published.
              </p>
            </CardContent>
          </Card>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Exam Schedule</h1>
          <p className="text-muted-foreground mt-1">View your upcoming examination schedule</p>
        </div>

        {/* Exam Info Card */}
        {classExams.length > 0 && (
          <Card className="border-0 shadow-lg bg-gradient-to-br from-primary to-primary/80 text-primary-foreground overflow-hidden relative">
            <div className="absolute inset-0">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary-foreground/5 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary-foreground/5 rounded-full blur-3xl" />
            </div>
            <CardContent className="p-6 md:p-8 relative">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <Badge variant="secondary" className="mb-3">{classExams[0]?.academicYear || '2081'}</Badge>
                  <h2 className="text-2xl md:text-3xl font-bold mb-2">{examName}</h2>
                  <p className="text-primary-foreground/80">
                    Class {user?.class} • {user?.stream} Stream • {upcomingExams.length} schedule(s) available
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm text-primary-foreground/60">Stream</p>
                    <p className="text-2xl font-bold">{user?.stream}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Important Notice */}
        <Card className="border-0 shadow-lg bg-warning/5 border-warning/20">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-warning">Important Instructions</p>
                <ul className="text-sm text-warning/80 mt-1 space-y-1">
                  <li>• Bring your admit card and student ID to every exam</li>
                  <li>• Arrive at least 15 minutes before the scheduled time</li>
                  <li>• Electronic devices are strictly prohibited</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Exam Schedule */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="border-b">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <CalendarDays className="w-5 h-5 text-primary" />
              </div>
              <CardTitle>Examination Schedules</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-8 text-center">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-muted-foreground">Loading schedules...</p>
              </div>
            ) : upcomingExams.length === 0 ? (
              <div className="p-8 text-center">
                <CalendarDays className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground font-medium mb-1">No Exam Schedules Available</p>
                <p className="text-sm text-muted-foreground">
                  Exam schedules for Class {user?.class} ({user?.stream} Stream) will be uploaded soon
                </p>
              </div>
            ) : (
              <div className="divide-y">
                {upcomingExams.map((exam, index) => (
                  <div 
                    key={exam.id}
                    className="p-6 hover:bg-muted/30 transition-colors animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-3">
                          <Badge variant="outline" className="text-sm">
                            {exam.examType}
                          </Badge>
                          <Badge variant="secondary">
                            Class {exam.classFrom === exam.classTo ? exam.classFrom : `${exam.classFrom}-${exam.classTo}`}
                          </Badge>
                        </div>
                        <h3 className="text-lg font-bold mb-2">{exam.title || exam.examName}</h3>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <BookOpen className="w-4 h-4" />
                            {exam.stream} Stream
                          </span>
                          <span className="flex items-center gap-1.5">
                            <CalendarDays className="w-4 h-4" />
                            Academic Year {exam.academicYear}
                          </span>
                        </div>
                        {exam.description && (
                          <p className="text-sm text-muted-foreground mt-2">{exam.description}</p>
                        )}
                      </div>
                      
                      {exam.scheduleImage && (
                        <div className="md:ml-4">
                          <a
                            href={exam.scheduleImage}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                          >
                            <FileText className="w-4 h-4" />
                            View Timetable
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Important Notice */}
        {upcomingExams.length > 0 && upcomingExams[0].scheduleImage && (
          <Card className="border-0 shadow-lg bg-blue-50 dark:bg-blue-950/20">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-blue-900 dark:text-blue-100">
                    Exam Schedule Available
                  </p>
                  <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                    Click "View Timetable" above to see the complete examination schedule with all subjects, dates, and times.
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

export default StudentExams;