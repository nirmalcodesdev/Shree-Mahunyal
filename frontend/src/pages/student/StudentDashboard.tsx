import { useEffect } from 'react';
import { StudentLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import { fetchNotices } from '@/store/slices/noticesSlice';
import { fetchLibraryItems } from '@/store/slices/librarySlice';
import { fetchResults } from '@/store/slices/resultsSlice';
import { BookOpen, FileText, Bell, Download, ArrowRight, TrendingUp, Calendar, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

const StudentDashboard = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { notices } = useAppSelector((state) => state.notices);
  const { items } = useAppSelector((state) => state.library);
  const { results } = useAppSelector((state) => state.results);

  // Fetch dashboard data on mount
  useEffect(() => {
    dispatch(fetchNotices({ limit: 5 }));
    dispatch(fetchLibraryItems({ limit: 5 }));
    if (user?.studentId) {
      dispatch(fetchResults({ studentId: user.studentId, isPublished: true }));
    }
  }, [dispatch, user?.studentId]);

  const latestNotices = notices.slice(0, 3);
  const recentDownloads = items.slice(0, 3);
  const studentResult = [...results]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

  // Calculate dynamic statistics
  const totalDownloads = items.length;  // Total library items available
  const totalNotices = notices.length;  // Total notices
  const studyMaterialsForClass = items.filter(i => i.class === user?.class).length;

  const quickStats = [
    {
      label: 'Current GPA',
      value: studentResult?.gpa || '-',
      icon: TrendingUp,
      color: 'bg-primary/10 text-primary',
      trend: studentResult?.gpa ? 'Latest result' : 'No results yet'
    },
    {
      label: 'Downloads',
      value: totalDownloads.toString(),
      icon: Download,
      color: 'bg-accent/10 text-accent-foreground',
      trend: 'Available items'
    },
    {
      label: 'New Notices',
      value: totalNotices.toString(),
      icon: Bell,
      color: 'bg-destructive/10 text-destructive',
      trend: 'Total notices'
    },
    {
      label: 'Study Materials',
      value: studyMaterialsForClass.toString(),
      icon: BookOpen,
      color: 'bg-muted text-muted-foreground',
      trend: 'For your class'
    },
  ];

  return (
    <StudentLayout>
      <div className="space-y-6 md:space-y-8">
        {/* Welcome Section */}
        <Card className="border-0 bg-gradient-to-br from-primary via-primary to-primary/90 text-primary-foreground overflow-hidden relative">
          <div className="absolute inset-0">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary-foreground/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary-foreground/5 rounded-full blur-3xl" />
          </div>
          <CardContent className="p-6 md:p-8 relative">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <Badge variant="secondary" className="mb-3">Student Portal</Badge>
                <h1 className="text-2xl md:text-3xl font-bold mb-2">Welcome back, {user?.name?.split(' ')[0]}!</h1>
                <p className="text-primary-foreground/80 text-sm md:text-base">
                  Student ID: <span className="font-medium">{user?.studentId}</span> •
                  Class: <span className="font-medium">{user?.class}</span>
                  {user?.stream && ['9', '10', '11', '12'].includes(user?.class || '') && (
                    <> • Stream: <span className="font-medium">{user?.stream}</span></>
                  )}
                  {user?.section && (
                    <> • Section: <span className="font-medium">{user?.section}</span></>
                  )}
                </p>
              </div>
              <div className="flex gap-3">
                <Link to="/student/results">
                  <Button variant="secondary" size="sm" className="gap-2">
                    <FileText className="w-4 h-4" />
                    View Results
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickStats.map((stat, index) => (
            <Card
              key={stat.label}
              className="border-0 shadow-md hover:shadow-lg transition-all duration-300 animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardContent className="p-4 md:p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className={cn('w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center', stat.color)}>
                    <stat.icon className="w-5 h-5 md:w-6 md:h-6" />
                  </div>
                </div>
                <div>
                  <p className="text-2xl md:text-3xl font-bold">{stat.value}</p>
                  <p className="text-xs md:text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-xs text-muted-foreground/70 mt-1">{stat.trend}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Latest Notices */}
          <Card className="border-0 shadow-lg overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-primary" />
                </div>
                <CardTitle className="text-lg">Latest Notices</CardTitle>
              </div>
              <Link to="/notices">
                <Button variant="ghost" size="sm" className="gap-1 text-primary">
                  View All <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {latestNotices.map((notice, index) => (
                <div
                  key={notice.id}
                  className="flex items-start gap-3 p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors cursor-pointer group animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className={cn(
                    'w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ring-4',
                    notice.priority === 'urgent'
                      ? 'bg-destructive ring-destructive/20'
                      : 'bg-primary ring-primary/20'
                  )} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {notice.priority === 'urgent' && (
                        <Badge variant="destructive" className="text-xs px-2">Urgent</Badge>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {new Date(notice.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <p className="font-medium text-sm line-clamp-1 group-hover:text-primary transition-colors">{notice.title}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recent Downloads / Study Materials */}
          <Card className="border-0 shadow-lg overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-accent-foreground" />
                </div>
                <CardTitle className="text-lg">Study Materials</CardTitle>
              </div>
              <Link to="/student/library">
                <Button variant="ghost" size="sm" className="gap-1 text-primary">
                  E-Library <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {recentDownloads.map((item, index) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors group animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <BookOpen className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm line-clamp-1 group-hover:text-primary transition-colors">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.subject} • {item.fileSize}</p>
                  </div>
                  <Button variant="ghost" size="icon" className="shrink-0 h-8 w-8">
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'View Results', icon: FileText, href: '/student/results', color: 'bg-primary/10 text-primary' },
                { label: 'E-Library', icon: BookOpen, href: '/student/library', color: 'bg-accent/10 text-accent-foreground' },
                { label: 'My Profile', icon: Calendar, href: '/student/profile', color: 'bg-muted text-muted-foreground' },
                { label: 'All Notices', icon: Bell, href: '/notices', color: 'bg-destructive/10 text-destructive' },
              ].map((action, index) => (
                <Link key={action.label} to={action.href}>
                  <Button
                    variant="outline"
                    className="w-full h-auto py-4 flex-col gap-2 hover:shadow-md transition-all animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', action.color)}>
                      <action.icon className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-medium">{action.label}</span>
                  </Button>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
};

export default StudentDashboard;
