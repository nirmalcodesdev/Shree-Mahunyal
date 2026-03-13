import { useState, useEffect, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppDispatch';
import { fetchStudents, updateStudentAsync } from '@/store/slices/studentsSlice';
import { AdminLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import {
  ArrowUpCircle,
  GraduationCap,
  Users,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Info,
  School,
  UserCheck,
  BookOpen,
  ChevronRight,
  Filter,
  Search,
  X
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Student } from '@/types';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';

const classes = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
const sections = ['A', 'B', 'C', 'D'];
const streams: Array<'General' | 'Technical'> = ['General', 'Technical'];

// Shimmer loading component - Same as AdminDashboard
const Shimmer = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse bg-muted/60 rounded", className)} />
);

const AdminPromotion = () => {
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const { students, isLoading } = useAppSelector((state) => state.students);

  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStream, setSelectedStream] = useState<'General' | 'Technical' | 'allstreams'>('allstreams');
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [promotionAction, setPromotionAction] = useState<'promote' | 'retain' | 'graduate'>('promote');
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [targetSection, setTargetSection] = useState('nosection');
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch students on mount
  useEffect(() => {
    dispatch(fetchStudents({ limit: 1000 }));
  }, [dispatch]);

  // Reset selections when class changes
  useEffect(() => {
    setSelectedStudents([]);
    setSelectedStream('allstreams');
  }, [selectedClass]);

  const filteredStudents = students.filter(s => {
    const matchesClass = s.class === selectedClass;
    const matchesStream = selectedStream === 'allstreams' || s.stream === selectedStream;
    const matchesStatus = s.status === 'active';
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.studentId.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesClass && matchesStream && matchesStatus && matchesSearch;
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedStudents(filteredStudents.map(s => s.id));
    } else {
      setSelectedStudents([]);
    }
  };

  const handleSelectStudent = (studentId: string, checked: boolean) => {
    if (checked) {
      setSelectedStudents([...selectedStudents, studentId]);
    } else {
      setSelectedStudents(selectedStudents.filter(id => id !== studentId));
    }
  };

  const getNextClass = (currentClass: string): string | null => {
    const currentIndex = classes.indexOf(currentClass);
    if (currentIndex === -1 || currentIndex === classes.length - 1) return null;
    return classes[currentIndex + 1];
  };

  const getStudentsByClass = useCallback((cls: string) => {
    return students.filter(s => s.class === cls && s.status === 'active').length;
  }, [students]);

  const getGraduatedCount = useCallback(() => {
    return students.filter(s => s.status === 'graduated').length;
  }, [students]);

  const handlePromotion = async () => {
    setIsProcessing(true);
    try {
      const updatePromises = selectedStudents.map(async (studentId) => {
        const student = students.find(s => s.id === studentId);
        if (!student) return;

        let updateData: any = {};

        switch (promotionAction) {
          case 'promote':
            const nextClass = getNextClass(student.class);
            if (nextClass) {
              updateData = {
                class: nextClass,
                stream: student.stream,
                section: targetSection === 'nosection' ? null : targetSection,
              };
            } else {
              updateData = { status: 'graduated' };
            }
            break;
          case 'retain':
            updateData = {
              section: targetSection === 'nosection' ? null : targetSection,
            };
            break;
          case 'graduate':
            updateData = { status: 'graduated' };
            break;
          default:
            return;
        }

        await dispatch(updateStudentAsync({
          id: student.id,
          data: updateData,
        })).unwrap();
      });

      await Promise.all(updatePromises);

      const actionLabel = promotionAction === 'promote' ? 'promoted' :
        promotionAction === 'retain' ? 'retained' : 'graduated';

      toast({
        title: 'Success',
        description: `${selectedStudents.length} student(s) ${actionLabel} successfully.`,
      });

      setSelectedStudents([]);
      setShowConfirmDialog(false);

      // Refresh data
      dispatch(fetchStudents({ limit: 1000 }));
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error || 'Failed to process promotion',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const statsCards = [
    {
      title: 'Total Students',
      value: students.filter(s => s.status === 'active').length,
      icon: Users,
      color: 'bg-primary/10 text-primary',
      trend: 'Active'
    },
    {
      title: 'Graduated',
      value: getGraduatedCount(),
      icon: GraduationCap,
      color: 'bg-emerald-500/10 text-emerald-600',
      trend: 'Alumni'
    },
    {
      title: 'Classes',
      value: '12',
      icon: School,
      color: 'bg-amber-500/10 text-amber-600',
      trend: 'Levels'
    }
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Student Promotion</h1>
            <p className="text-muted-foreground mt-1 text-sm md:text-base">
              Manage class transitions, promotions, and graduations
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => dispatch(fetchStudents({ limit: 1000 }))}
            disabled={isLoading}
            className="gap-2"
          >
            <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
            Refresh
          </Button>
        </div>

        {/* Info Alert - Dashboard Style */}
        <Alert className="border-0 shadow-md bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertTitle className="text-blue-800 dark:text-blue-300">About Student Promotion</AlertTitle>
          <AlertDescription className="text-blue-700/80 dark:text-blue-400/80 text-sm">
            Manage student class transitions efficiently. Class 12 students will be marked as graduated.
            All historical records including results and library history are preserved automatically.
          </AlertDescription>
        </Alert>

        {/* Overview Stats - Dashboard Style with Shimmer */}
        <div className="grid grid-cols-3 gap-3 md:gap-4">
          {isLoading ? (
            // Shimmer loading state for stats cards
            Array.from({ length: 3 }).map((_, i) => (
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

        {/* Class Distribution - Dashboard Style with Shimmer */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-base md:text-lg">Students by Class</CardTitle>
            <CardDescription className="text-xs md:text-sm">Active students distribution across all classes</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              // Shimmer loading state for class distribution
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-2 md:gap-3">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="p-3 md:p-4 rounded-xl border-2 border-transparent bg-muted/50">
                    <Shimmer className="h-7 w-8 mx-auto mb-1" />
                    <Shimmer className="h-3 w-12 mx-auto" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-2 md:gap-3">
                {classes.map((cls, index) => {
                  const count = getStudentsByClass(cls);
                  const isSelected = selectedClass === cls;

                  return (
                    <button
                      key={cls}
                      onClick={() => setSelectedClass(isSelected ? '' : cls)}
                      className={cn(
                        "relative p-3 md:p-4 rounded-xl border-2 transition-all text-center hover:shadow-md",
                        isSelected
                          ? "border-primary bg-primary/5 shadow-md"
                          : "border-transparent bg-muted/50 hover:bg-muted",
                        count === 0 && "opacity-50"
                      )}
                      style={{ animationDelay: `${index * 30}ms` }}
                    >
                      <div className="text-lg md:text-xl font-bold text-foreground">{count}</div>
                      <div className="text-[10px] md:text-xs text-muted-foreground mt-0.5">Class {cls}</div>
                      {isSelected && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                          <CheckCircle className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Main Interface */}
        <div className="grid lg:grid-cols-3 gap-4 md:gap-6">
          {/* Student Selection Panel with Shimmer */}
          <Card className="lg:col-span-2 border-0 shadow-lg">
            <CardHeader className="space-y-4 pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle className="text-base md:text-lg">Select Students</CardTitle>
                  <CardDescription className="text-xs md:text-sm">
                    {selectedClass ? `Class ${selectedClass} students` : 'Choose a class to begin'}
                  </CardDescription>
                </div>

                {selectedClass && !isLoading && (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search students..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 w-full sm:w-48 h-9 text-sm"
                      />
                    </div>
                    {['9', '10', '11', '12'].includes(selectedClass) && (
                      <Select value={selectedStream} onValueChange={(v) => setSelectedStream(v as any)}>
                        <SelectTrigger className="w-full sm:w-36 h-9 text-sm">
                          <Filter className="mr-2 h-3.5 w-3.5" />
                          <SelectValue placeholder="All Streams" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="allstreams">All Streams</SelectItem>
                          <SelectItem value="General">General</SelectItem>
                          <SelectItem value="Technical">Technical</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                )}
              </div>

              {selectedClass && !isLoading && filteredStudents.length > 0 && (
                <div className="flex flex-wrap items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="selectAll"
                      checked={selectedStudents.length === filteredStudents.length && filteredStudents.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                    <label htmlFor="selectAll" className="text-sm font-medium cursor-pointer">
                      Select All
                    </label>
                  </div>
                  <Separator orientation="vertical" className="h-4" />
                  <span className="text-xs text-muted-foreground">
                    {selectedStudents.length} of {filteredStudents.length} selected
                  </span>
                  {selectedStudents.length > 0 && (
                    <Badge variant="secondary" className="ml-auto">
                      {selectedStudents.length} selected
                    </Badge>
                  )}
                </div>
              )}
            </CardHeader>

            <CardContent className="pt-0">
              {isLoading ? (
                // Shimmer loading state for student table
                <div className="space-y-3">
                  {/* Table header shimmer */}
                  <div className="flex gap-4 pb-3 border-b">
                    <Shimmer className="h-4 w-8" />
                    <Shimmer className="h-4 w-24" />
                    <Shimmer className="h-4 w-32" />
                    <Shimmer className="h-4 w-20" />
                    <Shimmer className="h-4 w-16" />
                    <Shimmer className="h-4 w-16" />
                  </div>
                  {/* Table rows shimmer */}
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 py-3">
                      <Shimmer className="h-4 w-8 rounded" />
                      <Shimmer className="h-4 w-24" />
                      <Shimmer className="h-4 w-32" />
                      <Shimmer className="h-4 w-20" />
                      <Shimmer className="h-4 w-16" />
                      <Shimmer className="h-4 w-16" />
                    </div>
                  ))}
                </div>
              ) : !selectedClass ? (
                <div className="text-center py-12 text-muted-foreground">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <School className="w-8 h-8 opacity-50" />
                  </div>
                  <p className="text-sm font-medium mb-1">No Class Selected</p>
                  <p className="text-xs">Click on a class card above to view students</p>
                </div>
              ) : filteredStudents.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8 opacity-50" />
                  </div>
                  <p className="text-sm font-medium mb-1">No Students Found</p>
                  <p className="text-xs">
                    {searchQuery ? 'Try adjusting your search' : 'No active students in this class'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="w-12"></TableHead>
                        <TableHead className="min-w-[100px] text-xs">Student ID</TableHead>
                        <TableHead className="min-w-[120px] text-xs">Name</TableHead>
                        {['9', '10', '11', '12'].includes(selectedClass) && (
                          <TableHead className="text-xs">Stream</TableHead>
                        )}
                        <TableHead className="text-xs">Section</TableHead>
                        <TableHead className="text-xs">Roll No.</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredStudents.map((student) => (
                        <TableRow
                          key={student.id}
                          className={cn(
                            "cursor-pointer transition-colors",
                            selectedStudents.includes(student.id) && "bg-primary/5"
                          )}
                          onClick={() => handleSelectStudent(student.id, !selectedStudents.includes(student.id))}
                        >
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <Checkbox
                              checked={selectedStudents.includes(student.id)}
                              onCheckedChange={(checked) => handleSelectStudent(student.id, checked as boolean)}
                            />
                          </TableCell>
                          <TableCell className="font-mono text-xs md:text-sm">
                            {student.studentId}
                          </TableCell>
                          <TableCell className="text-sm font-medium">{student.name}</TableCell>
                          {['9', '10', '11', '12'].includes(selectedClass) && (
                            <TableCell>
                              <Badge
                                variant={student.stream === 'Technical' ? 'default' : 'secondary'}
                                className={cn(
                                  "text-[10px]",
                                  student.stream === 'Technical'
                                    ? "bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 border-0"
                                    : "bg-slate-500/10 text-slate-700 hover:bg-slate-500/20 border-0"
                                )}
                              >
                                {student.stream || 'General'}
                              </Badge>
                            </TableCell>
                          )}
                          <TableCell>
                            {student.section ? (
                              <Badge variant="outline" className="text-[10px]">
                                {student.section}
                              </Badge>
                            ) : (
                              <span className="text-xs text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell className="text-xs md:text-sm">{student.rollNumber}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action Panel - Dashboard Style */}
          <Card className="border-0 shadow-lg h-fit">
            <CardHeader className="pb-4">
              <CardTitle className="text-base md:text-lg flex items-center gap-2">
                <ArrowUpCircle className="w-5 h-5 text-primary" />
                Promotion Actions
              </CardTitle>
              <CardDescription className="text-xs md:text-sm">
                Choose action for selected students
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Action Selection */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Action Type
                </label>
                <div className="space-y-2">
                  <Button
                    variant={promotionAction === 'promote' ? 'default' : 'outline'}
                    className={cn(
                      "w-full justify-start gap-3 h-auto py-3 transition-all",
                      promotionAction === 'promote' && "shadow-md"
                    )}
                    onClick={() => setPromotionAction('promote')}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center",
                      promotionAction === 'promote' ? "bg-white/20" : "bg-primary/10"
                    )}>
                      <ArrowUpCircle className={cn("w-4 h-4", promotionAction === 'promote' ? "text-white" : "text-primary")} />
                    </div>
                    <div className="text-left">
                      <div className="font-medium text-sm">Promote</div>
                      <div className="text-[10px] opacity-80">Move to next class</div>
                    </div>
                  </Button>

                  <Button
                    variant={promotionAction === 'retain' ? 'default' : 'outline'}
                    className={cn(
                      "w-full justify-start gap-3 h-auto py-3 transition-all",
                      promotionAction === 'retain' && "shadow-md"
                    )}
                    onClick={() => setPromotionAction('retain')}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center",
                      promotionAction === 'retain' ? "bg-white/20" : "bg-amber-500/10"
                    )}>
                      <RefreshCw className={cn("w-4 h-4", promotionAction === 'retain' ? "text-white" : "text-amber-600")} />
                    </div>
                    <div className="text-left">
                      <div className="font-medium text-sm">Retain</div>
                      <div className="text-[10px] opacity-80">Stay in same class</div>
                    </div>
                  </Button>

                  {selectedClass === '12' && (
                    <Button
                      variant={promotionAction === 'graduate' ? 'default' : 'outline'}
                      className={cn(
                        "w-full justify-start gap-3 h-auto py-3 transition-all",
                        promotionAction === 'graduate' && "shadow-md"
                      )}
                      onClick={() => setPromotionAction('graduate')}
                    >
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center",
                        promotionAction === 'graduate' ? "bg-white/20" : "bg-emerald-500/10"
                      )}>
                        <GraduationCap className={cn("w-4 h-4", promotionAction === 'graduate' ? "text-white" : "text-emerald-600")} />
                      </div>
                      <div className="text-left">
                        <div className="font-medium text-sm">Graduate</div>
                        <div className="text-[10px] opacity-80">Mark as completed</div>
                      </div>
                    </Button>
                  )}
                </div>
              </div>

              {/* Target Section */}
              {(promotionAction === 'promote' || promotionAction === 'retain') && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Target Section
                  </label>
                  <Select value={targetSection} onValueChange={setTargetSection}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select section" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nosection">No Section (Clear)</SelectItem>
                      {sections.map(sec => (
                        <SelectItem key={sec} value={sec}>Section {sec}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Summary Alert */}
              {selectedClass && selectedStudents.length > 0 && (
                <Alert className={cn(
                  "border-0",
                  promotionAction === 'promote' && "bg-blue-50 dark:bg-blue-950/30",
                  promotionAction === 'retain' && "bg-amber-50 dark:bg-amber-950/30",
                  promotionAction === 'graduate' && "bg-emerald-50 dark:bg-emerald-950/30"
                )}>
                  <AlertTriangle className={cn("h-4 w-4",
                    promotionAction === 'promote' && "text-blue-600",
                    promotionAction === 'retain' && "text-amber-600",
                    promotionAction === 'graduate' && "text-emerald-600"
                  )} />
                  <AlertDescription className="text-xs">
                    <span className="font-semibold">{selectedStudents.length} student(s)</span> will be{' '}
                    {promotionAction === 'promote'
                      ? (selectedClass === '12' ? 'graduated' : `promoted to Class ${getNextClass(selectedClass)}`)
                      : promotionAction === 'retain'
                        ? 'retained'
                        : 'marked as graduated'}
                    {targetSection !== 'nosection' && promotionAction !== 'graduate' && (
                      <span> in Section {targetSection}</span>
                    )}
                  </AlertDescription>
                </Alert>
              )}

              {/* Action Button */}
              <Button
                className="w-full h-11 text-sm font-medium shadow-lg hover:shadow-xl transition-all"
                disabled={selectedStudents.length === 0 || isProcessing || !selectedClass}
                onClick={() => setShowConfirmDialog(true)}
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <UserCheck className="mr-2 h-4 w-4" />
                    {promotionAction === 'promote' ? 'Promote' : promotionAction === 'retain' ? 'Retain' : 'Graduate'}{' '}
                    {selectedStudents.length > 0 && `(${selectedStudents.length})`}
                  </>
                )}
              </Button>

              {!selectedClass && (
                <p className="text-xs text-center text-muted-foreground">
                  Select a class to enable actions
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Graduated Students - Dashboard Style with Shimmer */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-base md:text-lg flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-emerald-600" />
                Graduated Students
              </CardTitle>
              <CardDescription className="text-xs md:text-sm">
                Students who have completed their studies
              </CardDescription>
            </div>
            {isLoading ? (
              <Shimmer className="h-6 w-16 rounded-full" />
            ) : (
              <Badge variant="secondary" className="text-xs">
                {getGraduatedCount()} Total
              </Badge>
            )}
          </CardHeader>
          <CardContent>
            {isLoading ? (
              // Shimmer loading state for graduated students
              <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 md:p-4 rounded-xl border border-emerald-500/20 bg-emerald-50/50">
                    <Shimmer className="w-10 h-10 rounded-full shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Shimmer className="h-4 w-24" />
                      <Shimmer className="h-3 w-20" />
                    </div>
                  </div>
                ))}
              </div>
            ) : students.filter(s => s.status === 'graduated').length > 0 ? (
              <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                {students
                  .filter(s => s.status === 'graduated')
                  .slice(0, 8)
                  .map((student, index) => (
                    <div
                      key={student.id}
                      className="flex items-center gap-3 p-3 md:p-4 rounded-xl border border-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-950/20 hover:shadow-md transition-all"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
                        <GraduationCap className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{student.name}</p>
                        <p className="text-xs text-muted-foreground font-mono">{student.studentId}</p>
                      </div>
                    </div>
                  ))}
                {students.filter(s => s.status === 'graduated').length > 8 && (
                  <div className="flex items-center justify-center p-4 rounded-xl border border-dashed">
                    <span className="text-xs text-muted-foreground">
                      +{students.filter(s => s.status === 'graduated').length - 8} more
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <GraduationCap className="w-8 h-8 opacity-50" />
                </div>
                <p className="text-sm font-medium">No Graduated Students</p>
                <p className="text-xs mt-1">Graduated students will appear here</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Confirmation Dialog - Enhanced */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="border-0 shadow-2xl max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              {promotionAction === 'promote' ? (
                <ArrowUpCircle className="w-6 h-6 text-primary" />
              ) : promotionAction === 'retain' ? (
                <RefreshCw className="w-6 h-6 text-amber-500" />
              ) : (
                <GraduationCap className="w-6 h-6 text-emerald-500" />
              )}
              Confirm {promotionAction === 'promote' ? 'Promotion' : promotionAction === 'retain' ? 'Retention' : 'Graduation'}
            </DialogTitle>
            <DialogDescription className="text-sm">
              Please review the details before proceeding
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <div className={cn(
              "flex items-start gap-4 p-4 rounded-xl border",
              promotionAction === 'promote' && "bg-blue-50 border-blue-200 dark:bg-blue-950/30 dark:border-blue-800",
              promotionAction === 'retain' && "bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800",
              promotionAction === 'graduate' && "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800"
            )}>
              <div className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center shrink-0",
                promotionAction === 'promote' && "bg-blue-500 text-white",
                promotionAction === 'retain' && "bg-amber-500 text-white",
                promotionAction === 'graduate' && "bg-emerald-500 text-white"
              )}>
                {promotionAction === 'promote' ? (
                  <ArrowUpCircle className="w-6 h-6" />
                ) : promotionAction === 'retain' ? (
                  <RefreshCw className="w-6 h-6" />
                ) : (
                  <GraduationCap className="w-6 h-6" />
                )}
              </div>
              <div>
                <p className="font-semibold text-lg">{selectedStudents.length} Student(s)</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {promotionAction === 'promote' && selectedClass !== '12'
                    ? `Moving from Class ${selectedClass} to Class ${getNextClass(selectedClass)}`
                    : promotionAction === 'promote' && selectedClass === '12'
                      ? 'Will be marked as graduated'
                      : promotionAction === 'retain'
                        ? `Staying in Class ${selectedClass}`
                        : 'Will be marked as graduated'
                  }
                  {targetSection !== 'nosection' && promotionAction !== 'graduate' && (
                    <span className="block mt-1 font-medium text-foreground">
                      Section: {targetSection}
                    </span>
                  )}
                </p>
                {['9', '10', '11', '12'].includes(selectedClass) && promotionAction !== 'graduate' && (
                  <p className="text-xs text-muted-foreground mt-2">
                    <Info className="w-3 h-3 inline mr-1" />
                    Student streams will be maintained
                  </p>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
              disabled={isProcessing}
              className="w-full sm:w-auto"
            >
              <XCircle className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button
              onClick={handlePromotion}
              disabled={isProcessing}
              className={cn(
                "w-full sm:w-auto",
                promotionAction === 'retain' && "bg-amber-500 hover:bg-amber-600",
                promotionAction === 'graduate' && "bg-emerald-500 hover:bg-emerald-600"
              )}
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Confirm
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminPromotion;