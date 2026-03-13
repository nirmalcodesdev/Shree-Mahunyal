import { useEffect, useMemo, useState } from 'react';
import { AdminLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import {
  BarChart3, Download, Users, CreditCard, CalendarDays,
  TrendingUp, FileText, PieChart
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart as RePieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { fetchStudents } from '@/store/slices/studentsSlice';
import { fetchFeePayments } from '@/store/slices/feesSlice';
import { fetchAttendance } from '@/store/slices/attendanceSlice';
import { fetchResults } from '@/store/slices/resultsSlice';

// Colors for charts
const CHART_COLORS = {
  paid: 'hsl(142, 76%, 36%)',
  partial: 'hsl(45, 93%, 47%)',
  pending: 'hsl(217, 91%, 60%)',
  overdue: 'hsl(0, 84%, 60%)',
  male: 'hsl(217, 91%, 60%)',
  female: 'hsl(330, 81%, 60%)',
  other: 'hsl(280, 65%, 60%)',
};

// Shimmer loading component
const Shimmer = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse bg-muted/60 rounded", className)} />
);

const reports = [
  {
    title: 'Student Enrollment Report',
    description: 'Complete list of enrolled students by class',
    icon: Users,
    color: 'bg-primary/10 text-primary'
  },
  {
    title: 'Attendance Report',
    description: 'Class-wise attendance statistics',
    icon: CalendarDays,
    color: 'bg-accent/10 text-accent-foreground'
  },
  {
    title: 'Academic Performance',
    description: 'Exam results and GPA analysis',
    icon: TrendingUp,
    color: 'bg-warning/10 text-warning-foreground'
  },
];

const AdminReports = () => {
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState(true);

  // Get data from Redux store
  const { students } = useAppSelector((state) => state.students);
  const { payments } = useAppSelector((state) => state.fees);
  const { records } = useAppSelector((state) => state.attendance);
  const { results } = useAppSelector((state) => state.results);

  // Fetch data on component mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([
        dispatch(fetchStudents({ limit: 1000 })),
        dispatch(fetchFeePayments({ limit: 1000 })),
        dispatch(fetchAttendance({ limit: 2000 })),
        dispatch(fetchResults({ limit: 1000 })),
      ]);
      setTimeout(() => setIsLoading(false), 300);
    };
    loadData();
  }, [dispatch]);

  // Calculate real statistics using useMemo for performance
  const stats = useMemo(() => {
    const totalStudents = students.length;

    // Calculate average attendance from records
    const attendanceByStudent = records.reduce((acc: any, record) => {
      if (!acc[record.studentId]) {
        acc[record.studentId] = { total: 0, present: 0 };
      }
      acc[record.studentId].total++;
      if (record.status === 'present') {
        acc[record.studentId].present++;
      }
      return acc;
    }, {});

    const avgAttendance = Object.keys(attendanceByStudent).length > 0
      ? (Object.values(attendanceByStudent).reduce((sum: number, s: any) =>
        sum + (s.present / s.total * 100), 0) / Object.keys(attendanceByStudent).length).toFixed(1)
      : '0';

    const collectionRate = payments.length > 0
      ? ((payments.filter(f => f.status === 'paid').length / payments.length) * 100).toFixed(0)
      : '0';

    // Calculate average GPA from published results
    const publishedResults = results.filter(r => r.isPublished);
    const avgGpa = publishedResults.length > 0
      ? (publishedResults.reduce((sum, r) => sum + (r.gpa || 0), 0) / publishedResults.length).toFixed(2)
      : '0.00';

    return { totalStudents, avgAttendance, collectionRate, avgGpa };
  }, [students, records, payments, results]);

  // Calculate class-wise performance data
  const classPerformance = useMemo(() => {
    const classSummary: { [key: string]: { totalGpa: number; count: number; students: number } } = {};

    // Group students by class
    students.forEach(student => {
      if (!classSummary[student.class]) {
        classSummary[student.class] = { totalGpa: 0, count: 0, students: 0 };
      }
      classSummary[student.class].students++;
    });

    // Add GPA data from results
    results.filter(r => r.isPublished).forEach(result => {
      if (classSummary[result.class]) {
        classSummary[result.class].totalGpa += result.gpa || 0;
        classSummary[result.class].count++;
      }
    });

    // Convert to array and calculate averages
    return Object.entries(classSummary)
      .map(([className, data]) => ({
        class: `Class ${className}`,
        avgGpa: data.count > 0 ? parseFloat((data.totalGpa / data.count).toFixed(2)) : 0,
        students: data.students,
      }))
      .sort((a, b) => {
        const numA = parseInt(a.class.replace('Class ', ''));
        const numB = parseInt(b.class.replace('Class ', ''));
        return numA - numB;
      });
  }, [students, results]);

  // Calculate fee status distribution
  const feeStatusDistribution = useMemo(() => {
    if (payments.length === 0) {
      return [
        { name: 'No Data', value: 100, color: 'hsl(240, 5%, 64%)' }
      ];
    }

    const statusCounts = payments.reduce((acc: any, payment) => {
      const status = payment.status || 'pending';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    const total = payments.length;
    const distribution = [];

    if (statusCounts.paid) {
      distribution.push({
        name: 'Paid',
        value: Math.round((statusCounts.paid / total) * 100),
        color: CHART_COLORS.paid
      });
    }
    if (statusCounts.partial) {
      distribution.push({
        name: 'Partial',
        value: Math.round((statusCounts.partial / total) * 100),
        color: CHART_COLORS.partial
      });
    }
    if (statusCounts.pending) {
      distribution.push({
        name: 'Pending',
        value: Math.round((statusCounts.pending / total) * 100),
        color: CHART_COLORS.pending
      });
    }
    if (statusCounts.overdue) {
      distribution.push({
        name: 'Overdue',
        value: Math.round((statusCounts.overdue / total) * 100),
        color: CHART_COLORS.overdue
      });
    }

    return distribution;
  }, [payments]);

  // FIXED: Calculate monthly attendance trend (last 7 months) using actual record dates
  const monthlyAttendance = useMemo(() => {
    // Get last 7 months in Gregorian calendar
    const months = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      months.push({
        year: d.getFullYear(),
        month: d.getMonth(), // 0-11
        monthName: d.toLocaleString('default', { month: 'short' }),
        fullMonthName: d.toLocaleString('default', { month: 'long' }),
      });
    }

    // Group attendance by actual month from records
    const monthlyData = records.reduce((acc: any, record) => {
      const recordDate = new Date(record.date);
      const year = recordDate.getFullYear();
      const month = recordDate.getMonth();
      const key = `${year}-${month}`;

      if (!acc[key]) {
        acc[key] = { total: 0, present: 0, monthName: recordDate.toLocaleString('default', { month: 'short' }) };
      }
      acc[key].total++;
      if (record.status === 'present') {
        acc[key].present++;
      }
      return acc;
    }, {});

    // Map to last 7 months, using actual data or 0 if no data
    return months.map(m => {
      const key = `${m.year}-${m.month}`;
      const data = monthlyData[key];

      return {
        month: m.monthName,
        attendance: data ? Math.round((data.present / data.total) * 100) : 0,
        hasData: !!data,
      };
    });
  }, [records]);

  // Calculate class-wise student distribution
  const classDistribution = useMemo(() => {
    if (students.length === 0) {
      return [
        { name: 'No Data', value: 100, color: 'hsl(240, 5%, 64%)' }
      ];
    }

    const classCounts = students.reduce((acc: any, student) => {
      const className = `Class ${student.class}`;
      acc[className] = (acc[className] || 0) + 1;
      return acc;
    }, {});

    const colors = [
      'hsl(217, 91%, 60%)',
      'hsl(330, 81%, 60%)',
      'hsl(142, 76%, 36%)',
      'hsl(45, 93%, 47%)',
      'hsl(280, 65%, 60%)',
    ];

    return Object.entries(classCounts)
      .map(([className, count], index) => ({
        name: className,
        value: count as number,
        color: colors[index % colors.length]
      }))
      .sort((a, b) => {
        const numA = parseInt(a.name.replace('Class ', ''));
        const numB = parseInt(b.name.replace('Class ', ''));
        return numA - numB;
      })
      .slice(0, 5);
  }, [students]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Reports & Analytics</h1>
            <p className="text-muted-foreground mt-1">View detailed reports and analytics</p>
          </div>
          <div className="flex gap-2">
            {isLoading ? (
              <Shimmer className="h-10 w-32" />
            ) : (
              <Select defaultValue="2081">
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Year" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2081">2081 BS</SelectItem>
                  <SelectItem value="2080">2080 BS</SelectItem>
                  <SelectItem value="2079">2079 BS</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        {/* Key Metrics with shimmer */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {isLoading ? (
            // Shimmer stats
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="border-0 shadow-lg">
                <CardContent className="p-4">
                  <Shimmer className="w-6 h-6 md:w-8 md:h-8 mb-2 rounded" />
                  <Shimmer className="h-8 md:h-10 w-16 mb-2" />
                  <Shimmer className="h-3 md:h-4 w-24" />
                </CardContent>
              </Card>
            ))
          ) : (
            <>
              <Card className="border-0 shadow-lg bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
                <CardContent className="p-4">
                  <Users className="w-6 h-6 md:w-8 md:h-8 mb-2 opacity-80" />
                  <p className="text-2xl md:text-3xl font-bold">{stats.totalStudents}</p>
                  <p className="text-xs md:text-sm opacity-80">Total Students</p>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-lg bg-gradient-to-br from-info to-info/80 text-info-foreground">
                <CardContent className="p-4">
                  <CalendarDays className="w-6 h-6 md:w-8 md:h-8 mb-2 opacity-80" />
                  <p className="text-2xl md:text-3xl font-bold">{stats.avgAttendance}%</p>
                  <p className="text-xs md:text-sm opacity-80">Avg Attendance</p>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-lg bg-gradient-to-br from-accent to-accent/80 text-accent-foreground">
                <CardContent className="p-4">
                  <TrendingUp className="w-6 h-6 md:w-8 md:h-8 mb-2 opacity-80" />
                  <p className="text-2xl md:text-3xl font-bold">{stats.avgGpa}</p>
                  <p className="text-xs md:text-sm opacity-80">Avg GPA</p>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Charts Row 1 with shimmer */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Attendance Trend */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-base">Monthly Attendance Rate</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="h-64 flex items-center justify-center">
                  <Shimmer className="h-full w-full rounded-lg" />
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyAttendance}>
                      <defs>
                        <linearGradient id="colorAttendance" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(142, 76%, 36%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(142, 76%, 36%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                        formatter={(value: number) => [`${value}%`, 'Attendance']}
                      />
                      <Area
                        type="monotone"
                        dataKey="attendance"
                        stroke="hsl(142, 76%, 36%)"
                        strokeWidth={2}
                        fill="url(#colorAttendance)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Class Performance */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-base">Class-wise Average GPA</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="h-64 flex items-center justify-center">
                  <Shimmer className="h-full w-full rounded-lg" />
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={classPerformance}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="class" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 4]} tick={{ fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                      />
                      <Bar dataKey="avgGpa" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Avg GPA" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2 with shimmer */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Class Distribution */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-base">Student Distribution by Class</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="h-48 flex items-center justify-center">
                  <Shimmer className="h-32 w-32 rounded-full" />
                </div>
              ) : (
                <div className="h-48 flex items-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                      <Pie
                        data={classDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {classDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Legend />
                      <Tooltip />
                    </RePieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Placeholder for second chart or additional stats */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-base">Quick Stats</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="h-48 space-y-4">
                  <Shimmer className="h-12 w-full" />
                  <Shimmer className="h-12 w-full" />
                  <Shimmer className="h-12 w-full" />
                </div>
              ) : (
                <div className="h-48 flex flex-col justify-center space-y-4">
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <span className="text-sm font-medium">Total Classes</span>
                    <span className="text-lg font-bold">{Object.keys(classPerformance).length}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <span className="text-sm font-medium">Active Records</span>
                    <span className="text-lg font-bold">{records.length}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <span className="text-sm font-medium">Published Results</span>
                    <span className="text-lg font-bold">{results.filter(r => r.isPublished).length}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Reports with shimmer */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-base">Generate Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {isLoading ? (
                // Shimmer report cards
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="p-4 rounded-xl border space-y-3">
                    <Shimmer className="w-10 h-10 rounded-xl" />
                    <Shimmer className="h-5 w-3/4" />
                    <Shimmer className="h-3 w-full" />
                    <Shimmer className="h-9 w-full" />
                  </div>
                ))
              ) : (
                reports.map((report, index) => (
                  <div
                    key={report.title}
                    className="p-4 rounded-xl border hover:shadow-md transition-all cursor-pointer group animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-3", report.color)}>
                      <report.icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-sm mb-1">{report.title}</h3>
                    <p className="text-xs text-muted-foreground mb-3">{report.description}</p>
                    <Button variant="outline" size="sm" className="w-full gap-2 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <Download className="w-4 h-4" />
                      Download
                    </Button>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminReports;