import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Users, Bell, Download, UserPlus, BookOpen, GraduationCap,
  TrendingUp, ChevronRight, FileText, Clock, AlertCircle, School
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import { cn } from '@/lib/utils';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { fetchDashboardStats, fetchActivityLogs, fetchEnrollmentTrend } from '@/store/slices/dashboardSlice';
import { fetchStudents } from '@/store/slices/studentsSlice';
import { fetchAdmissions } from '@/store/slices/admissionsSlice';
import { fetchNotices } from '@/store/slices/noticesSlice';

// Shimmer loading component
const Shimmer = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse bg-muted/60 rounded", className)} />
);

const AdminDashboard = () => {
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState(true);

  const dashboardState = useAppSelector((state) => state.dashboard);
  const studentsState = useAppSelector((state) => state.students);
  const admissionsState = useAppSelector((state) => state.admissions);
  const noticesState = useAppSelector((state) => state.notices);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([
        dispatch(fetchDashboardStats()),
        dispatch(fetchActivityLogs(10)),
        dispatch(fetchStudents({ limit: 100 })),
        dispatch(fetchAdmissions({ limit: 50 })),
        dispatch(fetchEnrollmentTrend()),
        dispatch(fetchNotices({ limit: 20 })),
      ]);
      // Small delay for smooth transition
      setTimeout(() => setIsLoading(false), 300);
    };
    loadData();
  }, [dispatch]);

  const stats = dashboardState?.stats || {
    totalStudents: 0,
    totalTeachers: 0,
    pendingAdmissions: 0,
    activeNotices: 0,
    totalDownloads: 0
  };

  const activityLogs = dashboardState?.activityLogs || [];
  const students = studentsState?.students || [];
  const applications = admissionsState?.applications || [];
  const notices = noticesState?.notices || [];
  const enrollmentTrend = dashboardState?.enrollmentTrend || [];

  const pendingAdmissions = applications.filter(a => a.status === 'pending');

  const classDistribution = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].map((cls, index) => ({
    name: `Class ${cls}`,
    students: students.filter(s => s.class === cls).length,
    color: `hsl(var(--chart-${(index % 5) + 1}))`
  })).filter(item => item.students > 0);

  const statsCards = [
    {
      title: 'Total Students',
      value: stats.totalStudents,
      icon: Users,
      trend: '+12%',
      trendUp: true,
      color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
    },
    {
      title: 'Teachers',
      value: stats.totalTeachers,
      icon: GraduationCap,
      trend: 'Active',
      trendUp: true,
      color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
    },
    {
      title: 'Admissions',
      value: stats.pendingAdmissions,
      icon: UserPlus,
      trend: 'Pending',
      trendUp: false,
      color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
    },
    {
      title: 'Notices',
      value: stats.activeNotices,
      icon: Bell,
      trend: 'Active',
      trendUp: true,
      color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
    },
    {
      title: 'Downloads',
      value: stats.totalDownloads.toLocaleString(),
      icon: Download,
      trend: 'Resources',
      trendUp: true,
      color: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400'
    },
  ];

  const quickActions = [
    { label: 'Add Student', href: '/admin/students', icon: Users, color: 'bg-blue-500 text-white' },
    { label: 'Post Notice', href: '/admin/notices', icon: Bell, color: 'bg-purple-500 text-white' },
    { label: 'Library', href: '/admin/library', icon: BookOpen, color: 'bg-cyan-500 text-white' },
    { label: 'Admissions', href: '/admin/admissions', icon: UserPlus, color: 'bg-amber-500 text-white' },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground mt-1 text-sm">Overview of your school management system</p>
          </div>
          <Button variant="outline" size="sm" className="gap-2">
            <FileText className="w-4 h-4" />
            Export
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
          {isLoading ? (
            // Shimmer loading state
            Array.from({ length: 5 }).map((_, i) => (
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
                    {stat.trend && (
                      <span className={cn(
                        "text-xs font-medium px-2 py-0.5 rounded-full",
                        stat.trendUp ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                      )}>
                        {stat.trend}
                      </span>
                    )}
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

        {/* Quick Actions */}
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <Shimmer key={i} className="h-20 rounded-xl" />
                ))
              ) : (
                quickActions.map((action) => (
                  <Link key={action.label} to={action.href}>
                    <Button
                      variant="outline"
                      className="w-full h-auto py-4 flex-col gap-2 hover:shadow-md transition-all border-muted hover:border-transparent hover:bg-muted/50"
                    >
                      <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center shadow-sm", action.color)}>
                        <action.icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-medium">{action.label}</span>
                    </Button>
                  </Link>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-4">
          {/* Enrollment Trend */}
          <Card className="border-0 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Enrollment Trend</CardTitle>
              <Badge variant="secondary" className="text-xs font-normal">This Year</Badge>
            </CardHeader>
            <CardContent className="pt-0">
              {isLoading ? (
                <div className="h-64 flex items-center justify-center">
                  <Shimmer className="w-full h-full rounded-lg" />
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={enrollmentTrend}>
                      <defs>
                        <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
                      <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                        dy={10}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          fontSize: '12px',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="students"
                        stroke="hsl(var(--primary))"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorStudents)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Class Distribution */}
          <Card className="border-0 shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Students by Class</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="h-64 flex items-center justify-center">
                  <Shimmer className="w-48 h-48 rounded-full" />
                </div>
              ) : classDistribution.length > 0 ? (
                <div className="h-64 flex items-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={classDistribution}
                        cx="40%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="students"
                      >
                        {classDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          fontSize: '12px'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex-1 space-y-2 overflow-y-auto max-h-48 pr-2">
                    {classDistribution.map((item) => (
                      <div key={item.name} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="text-muted-foreground">{item.name}</span>
                        </div>
                        <span className="font-medium">{item.students}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
                  No data available
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Recent Activity */}
          <Card className="border-0 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm font-medium">Recent Activity</CardTitle>
              <Button variant="ghost" size="sm" className="text-xs h-7 text-muted-foreground hover:text-foreground">
                View All
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <Shimmer className="w-8 h-8 rounded-full shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Shimmer className="h-3 w-3/4" />
                      <Shimmer className="h-2 w-1/2" />
                    </div>
                  </div>
                ))
              ) : activityLogs.length > 0 ? (
                activityLogs.slice(0, 5).map((log, index) => (
                  <div
                    key={log.id}
                    className="flex items-start gap-3 group cursor-pointer hover:bg-muted/50 p-2 -mx-2 rounded-lg transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                      <Clock className="w-3.5 h-3.5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{log.action}</p>
                      <p className="text-xs text-muted-foreground truncate">{log.details}</p>
                      <p className="text-[10px] text-muted-foreground/70 mt-0.5">
                        {log.user} • {new Date(log.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  No recent activity
                </div>
              )}
            </CardContent>
          </Card>

          {/* Alerts & Notices */}
          <Card className="border-0 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm font-medium">Alerts & Notices</CardTitle>
              <Link to="/admin/notices">
                <Button variant="ghost" size="sm" className="text-xs h-7 gap-1 text-muted-foreground hover:text-foreground">
                  View All <ChevronRight className="w-3 h-3" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Shimmer key={i} className="h-16 rounded-lg w-full" />
                ))
              ) : (
                <>
                  {pendingAdmissions.length > 0 && (
                    <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
                      <UserPlus className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-amber-800 dark:text-amber-300">Pending Admissions</p>
                        <p className="text-xs text-amber-700/80 dark:text-amber-400/80">{pendingAdmissions.length} applications awaiting review</p>
                      </div>
                    </div>
                  )}

                  {notices.length > 0 ? (
                    notices.slice(0, 3).map((notice) => (
                      <div key={notice.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 hover:bg-muted/60 transition-colors cursor-pointer group">
                        <div className={cn(
                          "w-1.5 h-1.5 rounded-full mt-2 shrink-0",
                          notice.priority === 'urgent' ? 'bg-red-500' : 'bg-primary'
                        )} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            {notice.priority === 'urgent' && (
                              <Badge variant="destructive" className="text-[10px] px-1.5 h-4">Urgent</Badge>
                            )}
                            <span className="text-[10px] text-muted-foreground">{notice.viewCount} views</span>
                          </div>
                          <p className="text-sm font-medium line-clamp-1 group-hover:text-primary transition-colors">{notice.title}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-muted-foreground text-sm">
                      No notices available
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;