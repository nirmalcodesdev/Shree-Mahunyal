import { useEffect } from 'react';
import { StudentLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import { fetchUpcomingSchedules } from '@/store/slices/resultScheduleSlice';
import { fetchResults } from '@/store/slices/resultsSlice';
import { 
  Calendar, Clock, Bell, CheckCircle, Trophy, TrendingUp, AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

const StudentResultSchedule = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { upcomingSchedules, isLoading } = useAppSelector((state) => state.resultSchedule);
  const { results } = useAppSelector((state) => state.results);

  useEffect(() => {
    dispatch(fetchUpcomingSchedules());
    if (user?.studentId) {
      dispatch(fetchResults({ studentId: user.studentId }));
    }
  }, [dispatch, user?.studentId]);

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

  const getTimeRemaining = (schedule: any) => {
    const scheduledDate = new Date(schedule.scheduledPublishDate);
    const [hours, minutes] = schedule.scheduledPublishTime.split(':');
    scheduledDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    
    const now = new Date();
    const diffTime = scheduledDate.getTime() - now.getTime();
    
    if (diffTime <= 0) return 'Available now';
    
    const days = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const hoursLeft = Math.floor((diffTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) {
      return `${days} day${days > 1 ? 's' : ''}, ${hoursLeft} hour${hoursLeft > 1 ? 's' : ''}`;
    } else {
      return `${hoursLeft} hour${hoursLeft > 1 ? 's' : ''}`;
    }
  };

  const formatDateTime = (date: string, time: string) => {
    const d = new Date(date);
    return `${d.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })} at ${time}`;
  };

  // Get published results
  const publishedResults = results.filter(r => r.isPublished);

  return (
    <StudentLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <Calendar className="w-7 h-7" />
            Result Schedule
          </h1>
          <p className="text-muted-foreground mt-1">
            See when your results will be published
          </p>
        </div>

        {/* Upcoming Schedules */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Upcoming Result Publications</h2>
          
          {upcomingSchedules.length === 0 ? (
            <Card className="border-0 shadow-lg">
              <CardContent className="py-16 text-center">
                <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="font-semibold text-lg mb-2">No Scheduled Results</h3>
                <p className="text-muted-foreground">
                  There are no upcoming result publications at this time.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {upcomingSchedules.map((schedule, index) => {
                const daysUntil = getDaysUntil(schedule);
                const isUrgent = daysUntil <= 3;
                const isToday = daysUntil === 0;
                
                return (
                  <Card 
                    key={schedule.id}
                    className={cn(
                      "border-0 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in overflow-hidden",
                      isToday && "border-l-4 border-l-primary"
                    )}
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className={cn(
                      "h-1.5 bg-gradient-to-r",
                      isToday ? "from-primary to-accent" : 
                      isUrgent ? "from-warning to-orange-500" :
                      "from-blue-500 to-cyan-500"
                    )} />
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        {/* Left side - Exam info */}
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <div className={cn(
                              "w-12 h-12 rounded-xl flex items-center justify-center",
                              isToday ? "bg-primary/10" :
                              isUrgent ? "bg-warning/10" :
                              "bg-blue-500/10"
                            )}>
                              <Trophy className={cn(
                                "w-6 h-6",
                                isToday ? "text-primary" :
                                isUrgent ? "text-warning" :
                                "text-blue-600"
                              )} />
                            </div>
                            <div>
                              <h3 className="text-xl font-bold">{schedule.examType}</h3>
                              <p className="text-sm text-muted-foreground">
                                Class {schedule.class} • Academic Year {schedule.academicYear}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm">
                              <Calendar className="w-4 h-4 text-muted-foreground" />
                              <span>{formatDateTime(schedule.scheduledPublishDate, schedule.scheduledPublishTime)}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Bell className="w-4 h-4 text-muted-foreground" />
                              <span>You'll be notified when results are published</span>
                            </div>
                          </div>
                        </div>

                        {/* Right side - Countdown */}
                        <div className={cn(
                          "text-center p-6 rounded-2xl",
                          isToday ? "bg-primary/5 border-2 border-primary/20" :
                          isUrgent ? "bg-warning/5 border-2 border-warning/20" :
                          "bg-blue-500/5 border-2 border-blue-500/20"
                        )}>
                          <div className={cn(
                            "text-4xl font-bold mb-1",
                            isToday ? "text-primary" :
                            isUrgent ? "text-warning" :
                            "text-blue-600"
                          )}>
                            {isToday ? "Today!" : 
                             daysUntil === 1 ? "1 Day" :
                             `${daysUntil} Days`}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {getTimeRemaining(schedule)}
                          </div>
                          {isToday && (
                            <Badge className="mt-2 bg-primary text-primary-foreground">
                              <Clock className="w-3 h-3 mr-1" />
                              Coming Soon
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Important Notice */}
        <Card className="border-0 shadow-lg bg-blue-50 dark:bg-blue-950/20 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-blue-900 dark:text-blue-100">
                  Stay Updated
                </p>
                <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                  You'll receive notifications before results are published and when they become available. 
                  Make sure notifications are enabled in your browser.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Published Results */}
        {publishedResults.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Previously Published Results</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {publishedResults.map((result) => (
                <Card key={result.id} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-bold text-lg">{result.examType}</h3>
                        <p className="text-sm text-muted-foreground">
                          {result.academicYear}
                        </p>
                      </div>
                      <CheckCircle className="w-8 h-8 text-success" />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">GPA</span>
                        <span className="font-bold text-lg">{result.gpa}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Percentage</span>
                        <span className="font-semibold">{result.percentage.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Status</span>
                        <Badge className={result.passed ? "bg-success/10 text-success border-success/20" : "bg-destructive/10 text-destructive border-destructive/20"}>
                          {result.passed ? 'Passed' : 'Failed'}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  );
};

export default StudentResultSchedule;
