import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AdminLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  Calculator,
  CheckCircle,
  TrendingUp,
  Users,
  Award,
  BarChart3,
  FileText,
  AlertCircle,
  Upload,
  Loader2,
  Plus,
  X,
  Search,
  GraduationCap,
  School,
  BookOpen,
  ClipboardList,
} from 'lucide-react';
import { fetchStudents } from '@/store/slices/studentsSlice';
import {
  fetchResults,
  createResult,
  updateResultAsync,
  bulkPublishResults,
  fetchResultStatistics,
} from '@/store/slices/resultsSlice';
import { CLASSES } from '@/constants/classes';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import BulkResultUpload from '@/components/admin/BulkResultUpload';
import { cn } from '@/lib/utils';

// Shimmer loading component - Same as AdminDashboard
const Shimmer = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse bg-muted/60 rounded", className)} />
);

const AdminResults = () => {
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  const { students, isLoading: studentsLoading } = useSelector((state: RootState) => state.students);
  const { results, statistics, isLoading, isLoadingStats } = useSelector((state: RootState) => state.results);

  // Combined loading state
  const pageLoading = studentsLoading || isLoading;

  // Form state
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStream, setSelectedStream] = useState<'General' | 'Technical' | ''>('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [examType, setExamType] = useState<'First Term' | 'Second Term' | 'Final' | 'Mid Term' | 'Unit Test' | ''>('');
  const [academicYear, setAcademicYear] = useState('2081');
  const [gradingSystem, setGradingSystem] = useState<'nepal' | 'university'>('nepal');

  // Subject marks state
  const [subjects, setSubjects] = useState<Array<{
    name: string;
    code: string;
    fullMarks: number;
    passMarks: number;
    obtainedMarks: number;
    isGraded?: boolean;
    isAbsent?: boolean;
    theoryFullMarks?: number;
    theoryObtainedMarks?: number;
    practicalFullMarks?: number;
    practicalObtainedMarks?: number;
  }>>([]);

  // Additional info
  const [teacherComments, setTeacherComments] = useState('');
  const [totalWorkingDays, setTotalWorkingDays] = useState('');
  const [daysPresent, setDaysPresent] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('entry');

  // Load data on mount
  useEffect(() => {
    dispatch(fetchStudents({ limit: 1000 }));
    dispatch(fetchResults({ limit: 1000 }));
  }, [dispatch]);

  // Load statistics when class/exam is selected
  useEffect(() => {
    if (selectedClass && examType && academicYear) {
      dispatch(fetchResultStatistics({
        class: selectedClass,
        stream: selectedStream || undefined,
        section: selectedSection || undefined,
        examType,
        academicYear,
      }));
    }
  }, [selectedClass, selectedStream, selectedSection, examType, academicYear, dispatch]);

  // Filter students by class
  const classStudents = students.filter(
    (s) =>
      s.class === selectedClass &&
      (!selectedStream || s.stream === selectedStream) &&
      (!selectedSection || s.section === selectedSection)
  );

  const selectedStudentData = classStudents.find((s) => s.id === selectedStudent);

  // Check if result exists
  const existingResult = results.find(
    (r) =>
      r.studentId === selectedStudent &&
      r.examType === examType &&
      r.academicYear === academicYear
  );

  // Initialize subjects when student is selected
  useEffect(() => {
    if (selectedStudent && subjects.length === 0) {
      const defaultSubjects = [
        { name: 'English', code: 'ENG', fullMarks: 100, passMarks: 40, obtainedMarks: 0 },
        { name: 'Nepali', code: 'NEP', fullMarks: 100, passMarks: 40, obtainedMarks: 0 },
        { name: 'Mathematics', code: 'MATH', fullMarks: 100, passMarks: 40, obtainedMarks: 0 },
        { name: 'Science', code: 'SCI', fullMarks: 100, passMarks: 40, obtainedMarks: 0 },
        { name: 'Social Studies', code: 'SS', fullMarks: 100, passMarks: 40, obtainedMarks: 0 },
      ];
      setSubjects(defaultSubjects);
    }
  }, [selectedStudent]);

  // Load existing result if available
  useEffect(() => {
    if (existingResult) {
      setSubjects(existingResult.subjects.map(s => ({
        name: s.name,
        code: s.code || '',
        fullMarks: s.fullMarks,
        passMarks: s.passMarks,
        obtainedMarks: s.obtainedMarks,
        isGraded: s.isGraded,
        isAbsent: s.isAbsent,
        theoryFullMarks: s.theoryFullMarks,
        theoryObtainedMarks: s.theoryObtainedMarks,
        practicalFullMarks: s.practicalFullMarks,
        practicalObtainedMarks: s.practicalObtainedMarks,
      })));
      setTeacherComments(existingResult.teacherComments || '');
      setTotalWorkingDays(existingResult.totalWorkingDays?.toString() || '');
      setDaysPresent(existingResult.daysPresent?.toString() || '');
    }
  }, [existingResult]);

  const handleSubjectChange = (index: number, field: string, value: string) => {
    const updated = [...subjects];
    updated[index] = { ...updated[index], [field]: field.includes('Marks') || field === 'fullMarks' || field === 'passMarks' ? parseFloat(value) || 0 : value };
    setSubjects(updated);
  };

  const addSubject = () => {
    setSubjects([
      ...subjects,
      { name: '', code: '', fullMarks: 100, passMarks: 40, obtainedMarks: 0 },
    ]);
  };

  const removeSubject = (index: number) => {
    setSubjects(subjects.filter((_, i) => i !== index));
  };

  const calculatePreview = () => {
    const totalMarks = subjects.reduce((sum, s) => sum + s.fullMarks, 0);
    const obtainedMarks = subjects.reduce((sum, s) => sum + s.obtainedMarks, 0);
    const percentage = totalMarks > 0 ? (obtainedMarks / totalMarks) * 100 : 0;

    return {
      totalMarks,
      obtainedMarks,
      percentage: percentage.toFixed(2),
      subjectCount: subjects.length,
    };
  };

  const preview = calculatePreview();

  const handlePublish = async () => {
    if (!selectedStudent || !examType || subjects.length === 0) {
      toast({
        title: 'Error',
        description: 'Please select student, exam type, and enter marks',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    try {
      const resultData: any = {
        studentId: selectedStudent,
        studentName: selectedStudentData!.name,
        class: selectedClass,
        stream: selectedStream || undefined,
        section: selectedSection || undefined,
        rollNumber: selectedStudentData!.rollNumber,
        examType,
        academicYear,
        gradingSystem,
        subjects: subjects.map(s => ({
          name: s.name,
          code: s.code,
          fullMarks: s.fullMarks,
          passMarks: s.passMarks,
          obtainedMarks: s.obtainedMarks,
          isGraded: s.isGraded,
          isAbsent: s.isAbsent,
          theoryFullMarks: s.theoryFullMarks,
          theoryObtainedMarks: s.theoryObtainedMarks,
          practicalFullMarks: s.practicalFullMarks,
          practicalObtainedMarks: s.practicalObtainedMarks,
        })),
        teacherComments,
        totalWorkingDays: totalWorkingDays ? parseInt(totalWorkingDays) : undefined,
        daysPresent: daysPresent ? parseInt(daysPresent) : undefined,
        isPublished: true,
      };

      if (existingResult) {
        await dispatch(updateResultAsync({ id: existingResult.id, data: resultData })).unwrap();
      } else {
        await dispatch(createResult(resultData)).unwrap();
      }

      await dispatch(fetchResults({ limit: 1000 }));
      if (selectedClass && examType) {
        await dispatch(fetchResultStatistics({
          class: selectedClass,
          stream: selectedStream || undefined,
          section: selectedSection || undefined,
          examType,
          academicYear,
        }));
      }

      toast({
        title: 'Success',
        description: `Result ${existingResult ? 'updated' : 'created'} and published successfully.`,
      });

      setSelectedStudent('');
      setSubjects([]);
      setTeacherComments('');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: typeof error === 'string' ? error : (error?.message || 'Failed to save result'),
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleBulkPublish = async () => {
    if (!selectedClass || !examType) {
      toast({
        title: 'Error',
        description: 'Please select class and exam type',
        variant: 'destructive',
      });
      return;
    }

    try {
      await dispatch(bulkPublishResults({
        class: selectedClass,
        stream: selectedStream || undefined,
        section: selectedSection || undefined,
        examType,
        academicYear,
      })).unwrap();

      await dispatch(fetchResults({ limit: 1000 }));
      await dispatch(fetchResultStatistics({
        class: selectedClass,
        stream: selectedStream || undefined,
        section: selectedSection || undefined,
        examType,
        academicYear,
      }));

      toast({
        title: 'Success',
        description: 'All results published successfully',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: typeof error === 'string' ? error : (error?.message || 'Failed to publish'),
        variant: 'destructive',
      });
    }
  };

  // Stats cards data
  const statsCards = [
    {
      title: 'Total Students',
      value: students.filter(s => s.status === 'active').length,
      icon: Users,
      color: 'bg-primary/10 text-primary',
      trend: 'Active'
    },
    {
      title: 'Published Results',
      value: results.filter(r => r.isPublished).length,
      icon: CheckCircle,
      color: 'bg-emerald-500/10 text-emerald-600',
      trend: 'Published'
    },
    {
      title: 'Draft Results',
      value: results.filter(r => !r.isPublished).length,
      icon: FileText,
      color: 'bg-amber-500/10 text-amber-600',
      trend: 'Pending'
    },
    {
      title: 'Classes',
      value: '12',
      icon: School,
      color: 'bg-purple-500/10 text-purple-600',
      trend: 'Levels'
    }
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header - Dashboard Style */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
              <Calculator className="w-7 h-7 text-primary" />
              Result Management System
            </h1>
            <p className="text-muted-foreground mt-1 text-sm md:text-base">
              Enter marks and let the system calculate grades, GPA, and rankings automatically
            </p>
          </div>
        </div>

        {/* Overview Stats - Dashboard Style with Shimmer */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {pageLoading ? (
            // Shimmer loading state for stats cards
            Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="border-0 shadow-lg">
                <CardContent className="p-3 md:p-4">
                  <div className="flex items-start justify-between mb-2 md:mb-3">
                    <Shimmer className="w-8 h-8 md:w-10 md:h-10 rounded-xl" />
                  </div>
                  <Shimmer className="h-7 w-16 mb-2" />
                  <Shimmer className="h-3 w-24" />
                  <Shimmer className="h-3 w-16 mt-1" />
                </CardContent>
              </Card>
            ))
          ) : (
            statsCards.map((stat, index) => (
              <Card
                key={stat.title}
                className="border-0 shadow-lg hover:shadow-xl transition-all"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardContent className="p-3 md:p-4">
                  <div className="flex items-start justify-between mb-2 md:mb-3">
                    <div className={cn("w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center", stat.color)}>
                      <stat.icon className="w-4 h-4 md:w-5 md:h-5" />
                    </div>
                  </div>
                  <div>
                    <p className="text-xl md:text-2xl font-bold">{stat.value}</p>
                    <p className="text-[10px] md:text-xs text-muted-foreground mt-0.5">{stat.title}</p>
                    <p className="text-[10px] md:text-xs text-muted-foreground/70 mt-0.5">{stat.trend}</p>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 max-w-2xl">
            <TabsTrigger value="entry">Single Entry</TabsTrigger>
            <TabsTrigger value="bulk">Bulk Upload</TabsTrigger>
            <TabsTrigger value="view">View Results</TabsTrigger>
            <TabsTrigger value="statistics">Statistics</TabsTrigger>
          </TabsList>

          {/* Single Result Entry Tab */}
          <TabsContent value="entry" className="space-y-6">
            {/* Filters - Dashboard Style */}
            <Card className="border-0 shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <School className="w-5 h-5 text-primary" />
                  Select Student & Exam
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {pageLoading ? (
                  // Shimmer loading state for filters
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Shimmer className="h-10 w-full" />
                    <Shimmer className="h-10 w-full" />
                    <Shimmer className="h-10 w-full" />
                    <Shimmer className="h-10 w-full" />
                    <Shimmer className="h-10 w-full" />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Class *</Label>
                      <Select value={selectedClass} onValueChange={setSelectedClass}>
                        <SelectTrigger className="h-11">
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

                    {['9', '10', '11', '12'].includes(selectedClass) && (
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Stream</Label>
                        <Select value={selectedStream || 'all'} onValueChange={(v: any) => setSelectedStream(v === 'all' ? '' : v)}>
                          <SelectTrigger className="h-11">
                            <SelectValue placeholder="Select stream" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Streams</SelectItem>
                            <SelectItem value="General">General</SelectItem>
                            <SelectItem value="Technical">Technical</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Exam Type *</Label>
                      <Select value={examType} onValueChange={(v: any) => setExamType(v)}>
                        <SelectTrigger className="h-11">
                          <SelectValue placeholder="Select exam" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="First Term">First Term</SelectItem>
                          <SelectItem value="Second Term">Second Term</SelectItem>
                          <SelectItem value="Final">Final</SelectItem>
                          <SelectItem value="Mid Term">Mid Term</SelectItem>
                          <SelectItem value="Unit Test">Unit Test</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Academic Year *</Label>
                      <Input
                        value={academicYear}
                        onChange={(e) => setAcademicYear(e.target.value)}
                        placeholder="2081"
                        className="h-11"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Grading System</Label>
                      <Select value={gradingSystem} onValueChange={(v: any) => setGradingSystem(v)}>
                        <SelectTrigger className="h-11">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="nepal">Nepal (A+ to E)</SelectItem>
                          <SelectItem value="university">University (A+ to F)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {selectedClass && !pageLoading && (
                  <div className="space-y-2 pt-2">
                    <Label className="text-sm font-medium">Select Student *</Label>
                    <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder="Select student" />
                      </SelectTrigger>
                      <SelectContent>
                        {classStudents.map((student) => (
                          <SelectItem key={student.id} value={student.id}>
                            {student.name} - Roll: {student.rollNumber}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-1">
                      {classStudents.length} students in Class {selectedClass}
                      {selectedStream && ` - ${selectedStream}`}
                    </p>
                  </div>
                )}

                {existingResult && !pageLoading && (
                  <div className="flex items-center gap-2 p-3 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-yellow-600" />
                    <p className="text-sm text-yellow-900 dark:text-yellow-200">
                      {existingResult.isPublished
                        ? '⚠️ Published result exists - will be updated'
                        : '📝 Draft exists - will be updated'}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Marks Entry */}
            {selectedStudent && !pageLoading && (
              <>
                <Card className="border-0 shadow-lg">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-primary" />
                        Enter Marks for {selectedStudentData?.name}
                      </span>
                      <Button onClick={addSubject} size="sm" variant="outline" className="gap-1">
                        <Plus className="w-4 h-4" /> Add Subject
                      </Button>
                    </CardTitle>
                    <CardDescription>
                      Enter marks for each subject. Calculations are done automatically.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {subjects.map((subject, index) => (
                        <div key={index} className="border rounded-xl p-4 space-y-3 bg-muted/20">
                          <div className="flex justify-between items-start gap-2">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 flex-1">
                              <div className="space-y-1">
                                <Label className="text-xs">Subject Name *</Label>
                                <Input
                                  value={subject.name}
                                  onChange={(e) => handleSubjectChange(index, 'name', e.target.value)}
                                  placeholder="e.g., English"
                                  className="h-9"
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Code</Label>
                                <Input
                                  value={subject.code}
                                  onChange={(e) => handleSubjectChange(index, 'code', e.target.value)}
                                  placeholder="e.g., ENG"
                                  className="h-9"
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Full Marks *</Label>
                                <Input
                                  type="number"
                                  value={subject.fullMarks}
                                  onChange={(e) => handleSubjectChange(index, 'fullMarks', e.target.value)}
                                  className="h-9"
                                  min="0"
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Pass Marks *</Label>
                                <Input
                                  type="number"
                                  value={subject.passMarks}
                                  onChange={(e) => handleSubjectChange(index, 'passMarks', e.target.value)}
                                  className="h-9"
                                  min="0"
                                />
                              </div>
                            </div>
                            <Button
                              onClick={() => removeSubject(index)}
                              size="sm"
                              variant="ghost"
                              className="shrink-0 text-destructive hover:bg-destructive/10"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div className="flex items-center gap-2">
                              <Label className="text-xs w-28">Obtained Marks *</Label>
                              <Input
                                type="number"
                                value={subject.obtainedMarks}
                                onChange={(e) => handleSubjectChange(index, 'obtainedMarks', e.target.value)}
                                className="h-9 flex-1"
                                min="0"
                                max={subject.fullMarks}
                                disabled={subject.isGraded === false || subject.isAbsent === true}
                              />
                            </div>

                            <div className="flex items-center gap-2 text-xs">
                              <input
                                type="checkbox"
                                id={`ng-${index}`}
                                className="rounded border-muted"
                                checked={subject.isGraded === false}
                                onChange={(e) => {
                                  const updated = [...subjects];
                                  updated[index] = {
                                    ...updated[index],
                                    isGraded: !e.target.checked,
                                    isAbsent: false
                                  };
                                  setSubjects(updated);
                                }}
                              />
                              <label htmlFor={`ng-${index}`} className="text-muted-foreground cursor-pointer">
                                NG (Not Graded)
                              </label>
                            </div>

                            <div className="flex items-center gap-2 text-xs">
                              <input
                                type="checkbox"
                                id={`absent-${index}`}
                                className="rounded border-muted"
                                checked={subject.isAbsent === true}
                                onChange={(e) => {
                                  const updated = [...subjects];
                                  updated[index] = {
                                    ...updated[index],
                                    isAbsent: e.target.checked,
                                    isGraded: e.target.checked ? true : updated[index].isGraded
                                  };
                                  setSubjects(updated);
                                }}
                              />
                              <label htmlFor={`absent-${index}`} className="text-muted-foreground cursor-pointer">
                                AB (Absent)
                              </label>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Preview & Additional Info */}
                <div className="grid md:grid-cols-2 gap-6">
                  <Card className="border-0 shadow-lg">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-primary" />
                        Preview
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                        <span className="text-sm text-muted-foreground">Total Marks:</span>
                        <span className="font-semibold text-lg">{preview.totalMarks}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                        <span className="text-sm text-muted-foreground">Obtained:</span>
                        <span className="font-semibold text-lg">{preview.obtainedMarks}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-primary/10 rounded-lg">
                        <span className="text-sm text-primary">Percentage:</span>
                        <span className="font-semibold text-lg text-primary">{preview.percentage}%</span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-0 shadow-lg">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <ClipboardList className="w-5 h-5 text-primary" />
                        Additional Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2">
                        <Label className="text-xs">Teacher Comments</Label>
                        <Textarea
                          value={teacherComments}
                          onChange={(e) => setTeacherComments(e.target.value)}
                          placeholder="Optional remarks..."
                          rows={2}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label className="text-xs">Total Working Days</Label>
                          <Input
                            type="number"
                            value={totalWorkingDays}
                            onChange={(e) => setTotalWorkingDays(e.target.value)}
                            placeholder="200"
                            className="h-9"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Days Present</Label>
                          <Input
                            type="number"
                            value={daysPresent}
                            onChange={(e) => setDaysPresent(e.target.value)}
                            placeholder="195"
                            className="h-9"
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Actions */}
                <div className="flex gap-3 justify-end">
                  <Button
                    onClick={handlePublish}
                    disabled={isSaving || subjects.length === 0}
                    className="gap-2 h-11"
                    size="lg"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Publishing...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        Publish Result
                      </>
                    )}
                  </Button>
                </div>
              </>
            )}
          </TabsContent>

          {/* Bulk Upload Tab */}
          <TabsContent value="bulk" className="space-y-6">
            {/* Filters */}
            <Card className="border-0 shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Upload className="w-5 h-5 text-primary" />
                  Select Class & Exam for Bulk Upload
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {pageLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Shimmer className="h-10 w-full" />
                    <Shimmer className="h-10 w-full" />
                    <Shimmer className="h-10 w-full" />
                    <Shimmer className="h-10 w-full" />
                    <Shimmer className="h-10 w-full" />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Class *</Label>
                      <Select value={selectedClass} onValueChange={setSelectedClass}>
                        <SelectTrigger className="h-11">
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

                    {['9', '10', '11', '12'].includes(selectedClass) && (
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Stream</Label>
                        <Select value={selectedStream || 'all'} onValueChange={(v: any) => setSelectedStream(v === 'all' ? '' : v)}>
                          <SelectTrigger className="h-11">
                            <SelectValue placeholder="Select stream" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Streams</SelectItem>
                            <SelectItem value="General">General</SelectItem>
                            <SelectItem value="Technical">Technical</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Exam Type *</Label>
                      <Select value={examType} onValueChange={(v: any) => setExamType(v)}>
                        <SelectTrigger className="h-11">
                          <SelectValue placeholder="Select exam" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="First Term">First Term</SelectItem>
                          <SelectItem value="Second Term">Second Term</SelectItem>
                          <SelectItem value="Final">Final</SelectItem>
                          <SelectItem value="Mid Term">Mid Term</SelectItem>
                          <SelectItem value="Unit Test">Unit Test</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Academic Year *</Label>
                      <Input
                        value={academicYear}
                        onChange={(e) => setAcademicYear(e.target.value)}
                        placeholder="2081"
                        className="h-11"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Grading System</Label>
                      <Select value={gradingSystem} onValueChange={(v: any) => setGradingSystem(v)}>
                        <SelectTrigger className="h-11">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="nepal">Nepal (A+ to E)</SelectItem>
                          <SelectItem value="university">University (A+ to F)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Bulk Upload Component */}
            {selectedClass && examType && !pageLoading ? (
              <BulkResultUpload
                selectedClass={selectedClass}
                selectedStream={selectedStream}
                selectedSection={selectedSection}
                examType={examType}
                academicYear={academicYear}
                gradingSystem={gradingSystem}
                onUploadComplete={() => {
                  dispatch(fetchResults({ limit: 1000 }));
                  if (selectedClass && examType) {
                    dispatch(fetchResultStatistics({
                      class: selectedClass,
                      stream: selectedStream || undefined,
                      section: selectedSection || undefined,
                      examType,
                      academicYear,
                    }));
                  }
                  toast({
                    title: 'Success',
                    description: 'Results refreshed successfully',
                  });
                }}
              />
            ) : pageLoading ? (
              <Card className="border-0 shadow-lg">
                <CardContent className="py-12 text-center space-y-4">
                  <Shimmer className="w-12 h-12 rounded-full mx-auto" />
                  <Shimmer className="h-4 w-48 mx-auto" />
                  <Shimmer className="h-3 w-32 mx-auto" />
                </CardContent>
              </Card>
            ) : (
              <Card className="border-0 shadow-lg">
                <CardContent className="py-12 text-center">
                  <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Please select class and exam type to enable bulk upload
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* View Results Tab */}
          <TabsContent value="view" className="space-y-6">
            {/* Filters */}
            <Card className="border-0 shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Search className="w-5 h-5 text-primary" />
                  Select Class & Exam to View Results
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {pageLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Shimmer className="h-10 w-full" />
                    <Shimmer className="h-10 w-full" />
                    <Shimmer className="h-10 w-full" />
                    <Shimmer className="h-10 w-full" />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Class *</Label>
                      <Select value={selectedClass} onValueChange={setSelectedClass}>
                        <SelectTrigger className="h-11">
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

                    {['9', '10', '11', '12'].includes(selectedClass) && (
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Stream</Label>
                        <Select value={selectedStream || 'all'} onValueChange={(v: any) => setSelectedStream(v === 'all' ? '' : v)}>
                          <SelectTrigger className="h-11">
                            <SelectValue placeholder="Select stream" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Streams</SelectItem>
                            <SelectItem value="General">General</SelectItem>
                            <SelectItem value="Technical">Technical</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Exam Type *</Label>
                      <Select value={examType} onValueChange={(v: any) => setExamType(v)}>
                        <SelectTrigger className="h-11">
                          <SelectValue placeholder="Select exam" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="First Term">First Term</SelectItem>
                          <SelectItem value="Second Term">Second Term</SelectItem>
                          <SelectItem value="Final">Final</SelectItem>
                          <SelectItem value="Mid Term">Mid Term</SelectItem>
                          <SelectItem value="Unit Test">Unit Test</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Academic Year *</Label>
                      <Input
                        value={academicYear}
                        onChange={(e) => setAcademicYear(e.target.value)}
                        placeholder="2081"
                        className="h-11"
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Results Table */}
            <Card className="border-0 shadow-lg overflow-hidden">
              <CardHeader className="pb-3 border-b bg-muted/30">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-primary" />
                    Published Results
                  </CardTitle>
                  {selectedClass && examType && !pageLoading && (
                    <Button onClick={handleBulkPublish} size="sm" variant="outline" className="gap-2">
                      <Upload className="w-4 h-4" />
                      Bulk Publish All Drafts
                    </Button>
                  )}
                </div>
                <CardDescription>
                  {selectedClass && examType ? `Class ${selectedClass} - ${examType} - ${academicYear}` : 'Select filters above to view results'}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {pageLoading ? (
                  // Shimmer loading state for results table
                  <div className="p-4 space-y-3">
                    {/* Table header shimmer */}
                    <div className="flex gap-4 pb-3 border-b">
                      <Shimmer className="h-4 w-12" />
                      <Shimmer className="h-4 w-32" />
                      <Shimmer className="h-4 w-20" />
                      <Shimmer className="h-4 w-16" />
                      <Shimmer className="h-4 w-16" />
                      <Shimmer className="h-4 w-16" />
                      <Shimmer className="h-4 w-20" />
                      <Shimmer className="h-4 w-24" />
                    </div>
                    {/* Table rows shimmer */}
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="flex items-center gap-4 py-3">
                        <Shimmer className="h-4 w-12 rounded" />
                        <Shimmer className="h-4 w-32" />
                        <Shimmer className="h-4 w-20" />
                        <Shimmer className="h-4 w-16 rounded-full" />
                        <Shimmer className="h-4 w-16 rounded-full" />
                        <Shimmer className="h-4 w-16" />
                        <Shimmer className="h-4 w-20 rounded-full" />
                        <Shimmer className="h-4 w-24 rounded-full" />
                      </div>
                    ))}
                  </div>
                ) : selectedClass && examType ? (
                  <div className="overflow-x-auto">
                    {results.filter(
                      (r) =>
                        r.class === selectedClass &&
                        r.examType === examType &&
                        r.academicYear === academicYear &&
                        (!selectedStream || r.stream === selectedStream) &&
                        (!selectedSection || r.section === selectedSection)
                    ).length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow className="hover:bg-transparent">
                            <TableHead className="w-16">Rank</TableHead>
                            <TableHead>Student Name</TableHead>
                            <TableHead>Roll No</TableHead>
                            <TableHead className="text-center">GPA</TableHead>
                            <TableHead className="text-center">Grade</TableHead>
                            <TableHead className="text-center">%</TableHead>
                            <TableHead className="text-center">Status</TableHead>
                            <TableHead>Published</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {results
                            .filter(
                              (r) =>
                                r.class === selectedClass &&
                                r.examType === examType &&
                                r.academicYear === academicYear &&
                                (!selectedStream || r.stream === selectedStream) &&
                                (!selectedSection || r.section === selectedSection)
                            )
                            .sort((a, b) => (a.rank || 999) - (b.rank || 999))
                            .map((result) => (
                              <TableRow key={result.id} className="hover:bg-muted/50">
                                <TableCell className="font-medium">
                                  {result.rank ? (
                                    <Badge variant={result.rank <= 3 ? 'default' : 'secondary'}>
                                      #{result.rank}
                                    </Badge>
                                  ) : (
                                    '-'
                                  )}
                                </TableCell>
                                <TableCell className="font-medium">{result.studentName}</TableCell>
                                <TableCell>{result.rollNumber || '-'}</TableCell>
                                <TableCell className="text-center font-semibold">
                                  {result.gpa.toFixed(2)}
                                </TableCell>
                                <TableCell className="text-center">
                                  <Badge
                                    variant={
                                      result.overallGrade.startsWith('A')
                                        ? 'default'
                                        : result.overallGrade.startsWith('B')
                                          ? 'secondary'
                                          : 'outline'
                                    }
                                  >
                                    {result.overallGrade}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-center">
                                  {result.percentage.toFixed(1)}%
                                </TableCell>
                                <TableCell className="text-center">
                                  <Badge variant={result.passed ? 'default' : 'destructive'}>
                                    {result.passed ? 'Pass' : 'Fail'}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  {result.isPublished ? (
                                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                      <CheckCircle className="w-3 h-3 mr-1" />
                                      Published
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline">Draft</Badge>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <div className="p-8 text-center">
                        <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">
                          No results found for Class {selectedClass} - {examType}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <ClipboardList className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Please select class and exam type to view results
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Statistics Tab */}
          <TabsContent value="statistics" className="space-y-6">
            {/* Filters */}
            <Card className="border-0 shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  Select Class & Exam for Statistics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {pageLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Shimmer className="h-10 w-full" />
                    <Shimmer className="h-10 w-full" />
                    <Shimmer className="h-10 w-full" />
                    <Shimmer className="h-10 w-full" />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Class *</Label>
                      <Select value={selectedClass} onValueChange={setSelectedClass}>
                        <SelectTrigger className="h-11">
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

                    {['9', '10', '11', '12'].includes(selectedClass) && (
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Stream</Label>
                        <Select value={selectedStream || 'all'} onValueChange={(v: any) => setSelectedStream(v === 'all' ? '' : v)}>
                          <SelectTrigger className="h-11">
                            <SelectValue placeholder="Select stream" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Streams</SelectItem>
                            <SelectItem value="General">General</SelectItem>
                            <SelectItem value="Technical">Technical</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Exam Type *</Label>
                      <Select value={examType} onValueChange={(v: any) => setExamType(v)}>
                        <SelectTrigger className="h-11">
                          <SelectValue placeholder="Select exam" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="First Term">First Term</SelectItem>
                          <SelectItem value="Second Term">Second Term</SelectItem>
                          <SelectItem value="Final">Final</SelectItem>
                          <SelectItem value="Mid Term">Mid Term</SelectItem>
                          <SelectItem value="Unit Test">Unit Test</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Academic Year *</Label>
                      <Input
                        value={academicYear}
                        onChange={(e) => setAcademicYear(e.target.value)}
                        placeholder="2081"
                        className="h-11"
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {selectedClass && examType ? (
              <>
                {isLoadingStats || pageLoading ? (
                  // Shimmer loading state for statistics
                  <div className="space-y-6">
                    {/* Stats cards shimmer */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <Card key={i} className="border-0 shadow-lg">
                          <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                              <Shimmer className="w-12 h-12 rounded-lg" />
                              <div className="space-y-2">
                                <Shimmer className="h-3 w-24" />
                                <Shimmer className="h-6 w-16" />
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                    {/* Charts shimmer */}
                    <div className="grid md:grid-cols-2 gap-6">
                      <Card className="border-0 shadow-lg">
                        <CardHeader>
                          <Shimmer className="h-5 w-32" />
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <Shimmer className="h-3 w-full" />
                          <Shimmer className="h-3 w-full" />
                        </CardContent>
                      </Card>
                      <Card className="border-0 shadow-lg">
                        <CardHeader>
                          <Shimmer className="h-5 w-32" />
                        </CardHeader>
                        <CardContent className="space-y-3">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className="space-y-1">
                              <div className="flex justify-between">
                                <Shimmer className="h-3 w-16" />
                                <Shimmer className="h-3 w-24" />
                              </div>
                              <Shimmer className="h-2 w-full" />
                            </div>
                          ))}
                        </CardContent>
                      </Card>
                    </div>
                    {/* Toppers shimmer */}
                    <Card className="border-0 shadow-lg">
                      <CardHeader>
                        <Shimmer className="h-5 w-32" />
                      </CardHeader>
                      <CardContent>
                        <div className="grid md:grid-cols-3 gap-4">
                          {Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="p-4 rounded-lg border-2 border-muted bg-muted/20">
                              <div className="flex items-center gap-3 mb-2">
                                <Shimmer className="w-10 h-10 rounded-full" />
                                <div className="space-y-1">
                                  <Shimmer className="h-3 w-24" />
                                  <Shimmer className="h-2 w-16" />
                                </div>
                              </div>
                              <Shimmer className="h-px w-full my-2" />
                              <div className="flex justify-between">
                                <Shimmer className="h-3 w-12" />
                                <Shimmer className="h-3 w-12" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ) : statistics && statistics.totalStudents !== undefined ? (
                  <>
                    {statistics.totalStudents === 0 ? (
                      <Card className="border-0 shadow-lg">
                        <CardContent className="py-12 text-center">
                          <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                          <p className="text-muted-foreground mb-2">
                            No published results found for Class {selectedClass} - {examType}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Please publish some results first to see statistics.
                          </p>
                        </CardContent>
                      </Card>
                    ) : (
                      <>
                        {/* Overview Cards - Dashboard Style */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <Card className="border-0 shadow-lg">
                            <CardContent className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                                  <Users className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                  <p className="text-sm text-muted-foreground">Total Students</p>
                                  <p className="text-2xl font-bold">{statistics.totalStudents}</p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          <Card className="border-0 shadow-lg">
                            <CardContent className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                  <CheckCircle className="w-6 h-6 text-emerald-600" />
                                </div>
                                <div>
                                  <p className="text-sm text-muted-foreground">Passed</p>
                                  <p className="text-2xl font-bold text-emerald-600">
                                    {statistics.passedStudents}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {statistics.passPercentage.toFixed(1)}%
                                  </p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          <Card className="border-0 shadow-lg">
                            <CardContent className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                                  <TrendingUp className="w-6 h-6 text-amber-600" />
                                </div>
                                <div>
                                  <p className="text-sm text-muted-foreground">Average GPA</p>
                                  <p className="text-2xl font-bold">{statistics.avgGPA.toFixed(2)}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {statistics.avgPercentage.toFixed(1)}%
                                  </p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          <Card className="border-0 shadow-lg">
                            <CardContent className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
                                  <Award className="w-6 h-6 text-purple-600" />
                                </div>
                                <div>
                                  <p className="text-sm text-muted-foreground">Highest GPA</p>
                                  <p className="text-2xl font-bold text-purple-600">
                                    {statistics.highestGPA.toFixed(2)}
                                  </p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </div>

                        {/* Pass/Fail Chart & Grade Distribution */}
                        <div className="grid md:grid-cols-2 gap-6">
                          <Card className="border-0 shadow-lg">
                            <CardHeader className="pb-3">
                              <CardTitle className="text-lg">Pass/Fail Distribution</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              <div>
                                <div className="flex justify-between mb-2">
                                  <span className="text-sm">Passed Students</span>
                                  <span className="font-semibold text-emerald-600">
                                    {statistics.passedStudents} ({statistics.passPercentage.toFixed(1)}%)
                                  </span>
                                </div>
                                <Progress value={statistics.passPercentage} className="h-3" />
                              </div>
                              <div>
                                <div className="flex justify-between mb-2">
                                  <span className="text-sm">Failed Students</span>
                                  <span className="font-semibold text-red-600">
                                    {statistics.failedStudents} ({(100 - statistics.passPercentage).toFixed(1)}%)
                                  </span>
                                </div>
                                <Progress value={100 - statistics.passPercentage} className="h-3 [&>div]:bg-red-500" />
                              </div>
                            </CardContent>
                          </Card>

                          <Card className="border-0 shadow-lg">
                            <CardHeader className="pb-3">
                              <CardTitle className="text-lg">Grade Distribution</CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="space-y-3">
                                {Object.entries(statistics.gradeDistribution)
                                  .sort((a, b) => b[1] - a[1])
                                  .map(([grade, count]) => (
                                    <div key={grade}>
                                      <div className="flex justify-between mb-1">
                                        <span className="text-sm font-medium">Grade {grade}</span>
                                        <span className="text-sm text-muted-foreground">
                                          {count} students ({((count / statistics.totalStudents) * 100).toFixed(1)}%)
                                        </span>
                                      </div>
                                      <Progress value={(count / statistics.totalStudents) * 100} className="h-2" />
                                    </div>
                                  ))}
                              </div>
                            </CardContent>
                          </Card>
                        </div>

                        {/* Top Performers */}
                        <Card className="border-0 shadow-lg">
                          <CardHeader className="pb-3">
                            <CardTitle className="text-lg flex items-center gap-2">
                              <Award className="w-5 h-5 text-yellow-500" />
                              Top Performers
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="grid md:grid-cols-3 gap-4">
                              {statistics.toppers.map((topper, index) => (
                                <div
                                  key={topper.studentId}
                                  className={cn(
                                    "p-4 rounded-xl border-2",
                                    index === 0
                                      ? 'border-yellow-500 bg-yellow-50/50 dark:bg-yellow-950/20'
                                      : index === 1
                                        ? 'border-gray-400 bg-gray-50/50 dark:bg-gray-900/50'
                                        : 'border-orange-500 bg-orange-50/50 dark:bg-orange-950/20'
                                  )}
                                >
                                  <div className="flex items-center gap-3 mb-3">
                                    <div
                                      className={cn(
                                        "w-10 h-10 rounded-full flex items-center justify-center font-bold",
                                        index === 0
                                          ? 'bg-yellow-500 text-white'
                                          : index === 1
                                            ? 'bg-gray-400 text-white'
                                            : 'bg-orange-500 text-white'
                                      )}
                                    >
                                      #{topper.rank || index + 1}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="font-semibold truncate">{topper.studentName}</p>
                                      <p className="text-xs text-muted-foreground">ID: {topper.studentId}</p>
                                    </div>
                                  </div>
                                  <Separator className="my-2" />
                                  <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">GPA:</span>
                                    <span className="font-bold">{topper.gpa.toFixed(2)}</span>
                                  </div>
                                  <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Percentage:</span>
                                    <span className="font-bold">{topper.percentage.toFixed(1)}%</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      </>
                    )}
                  </>
                ) : (
                  <Card className="border-0 shadow-lg">
                    <CardContent className="py-12 text-center">
                      <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground mb-2">
                        No statistics available
                      </p>
                      <p className="text-sm text-muted-foreground">
                        No published results found. Publish some results to see statistics.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </>
            ) : (
              <Card className="border-0 shadow-lg">
                <CardContent className="py-12 text-center">
                  <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-2">
                    Please select class and exam type
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Select a class and exam type above to view statistics
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default AdminResults;