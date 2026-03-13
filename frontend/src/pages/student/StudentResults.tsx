import { useState, useEffect } from 'react';
import { StudentLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Download, FileText, Award, TrendingUp, Target, Trophy, BookOpen } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import { fetchResults } from '@/store/slices/resultsSlice';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const StudentResults = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { results, isLoading } = useAppSelector((state) => state.results);
  const { toast } = useToast();
  const [selectedExam, setSelectedExam] = useState<string>('');

  // Fetch student results on mount
  // StudentResults.tsx
  useEffect(() => {
    if (user?.studentId) {
      dispatch(fetchResults({ studentId: user.studentId, isPublished: true }));
    }
  }, [dispatch, user?.studentId]);

  // Set initial selected exam to the latest one
  useEffect(() => {
    if (results.length > 0 && !selectedExam) {
      const latestResult = [...results]
        .sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime())[0];
      if (latestResult) {
        setSelectedExam(latestResult.examType);
      }
    } else if (results.length === 0 && !selectedExam) {
      setSelectedExam('First Term');
    }
  }, [results, selectedExam]);

  // Filter results for current student
  const studentResults = results;
  const currentResult = studentResults.find((r) => r.examType === selectedExam);

  const handleDownload = () => {
    toast({
      title: 'Download Started',
      description: 'Your marksheet is being prepared for download.',
    });
  };

  const getGradeColor = (grade: string) => {
    if (grade.startsWith('A')) return 'bg-success/10 text-success border-success/20';
    if (grade.startsWith('B')) return 'bg-primary/10 text-primary border-primary/20';
    if (grade.startsWith('C')) return 'bg-warning/10 text-warning border-warning/20';
    return 'bg-muted text-muted-foreground border-border';
  };

  const summaryStats = currentResult ? [
    { label: 'GPA', value: currentResult.gpa, icon: TrendingUp, color: 'from-success/20 to-success/5', iconColor: 'text-success' },
    { label: 'Percentage', value: `${currentResult.percentage.toFixed(1)}%`, icon: Target, color: 'from-primary/20 to-primary/5', iconColor: 'text-primary' },
    { label: 'Total Marks', value: `${currentResult.obtainedMarks}/${currentResult.totalMarks}`, icon: BookOpen, color: 'from-accent/20 to-accent/5', iconColor: 'text-accent-foreground' },
    { label: 'Class Rank', value: `#${currentResult.rank || '-'}`, icon: Trophy, color: 'from-warning/20 to-warning/5', iconColor: 'text-warning' },
  ] : [];

  // Loading state
  if (isLoading) {
    return (
      <StudentLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Exam Results</h1>
            <p className="text-muted-foreground mt-1">View your examination results</p>
          </div>
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading results...</p>
            </div>
          </div>
        </div>
      </StudentLayout>
    );
  }

  // Empty state
  if (studentResults.length === 0) {
    return (
      <StudentLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Exam Results</h1>
            <p className="text-muted-foreground mt-1">View your examination results</p>
          </div>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-12 text-center">
              <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Results Available</h3>
              <p className="text-muted-foreground">
                Your examination results will appear here once they are published.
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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold">My Results</h1>
            <p className="text-muted-foreground">View your examination results and marksheets</p>
          </div>
          <Select value={selectedExam} onValueChange={setSelectedExam}>
            <SelectTrigger className="w-48 h-11">
              <SelectValue placeholder="Select Exam" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="First Term">First Term</SelectItem>
              <SelectItem value="Second Term">Second Term</SelectItem>
              <SelectItem value="Mid Term">Mid Term</SelectItem>
              <SelectItem value="Final">Final Exam</SelectItem>
              <SelectItem value="Pre-Board">Pre-Board</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {!currentResult ? (
          <Card className="border-0 shadow-lg">
            <CardContent className="py-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-lg mb-2">No Results Available</h3>
              <p className="text-muted-foreground">
                Results for {selectedExam} examination have not been published yet.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {summaryStats.map((stat, index) => (
                <Card
                  key={stat.label}
                  className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in overflow-hidden"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <CardContent className="p-5">
                    <div className={cn(
                      'w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4',
                      stat.color
                    )}>
                      <stat.icon className={cn('w-6 h-6', stat.iconColor)} />
                    </div>
                    <div className="text-2xl lg:text-3xl font-bold">{stat.value}</div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Marksheet */}
            <Card className="border-0 shadow-xl overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-primary to-accent" />
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4">
                <div>
                  <CardTitle className="text-xl">{currentResult.examType} Examination</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    Academic Year {currentResult.academicYear} • Class {currentResult.class} • Section {currentResult.section}
                  </p>
                </div>
                <Button onClick={handleDownload} className="gap-2 shadow-lg shadow-primary/25">
                  <Download className="w-4 h-4" /> Download Marksheet
                </Button>
              </CardHeader>
              <CardContent>
                <div className="rounded-xl border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="font-bold">Subject</TableHead>
                        <TableHead className="text-center font-bold">Full Marks</TableHead>
                        <TableHead className="text-center font-bold">Pass Marks</TableHead>
                        <TableHead className="text-center font-bold">Obtained</TableHead>
                        <TableHead className="text-center font-bold">Grade</TableHead>
                        <TableHead className="text-center font-bold">GPA</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {currentResult.subjects.map((subject, index) => (
                        <TableRow
                          key={subject.name}
                          className="animate-fade-in"
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          <TableCell className="font-medium">{subject.name}</TableCell>
                          <TableCell className="text-center">{subject.fullMarks}</TableCell>
                          <TableCell className="text-center">{subject.passMarks}</TableCell>
                          <TableCell className="text-center font-bold text-lg">
                            {subject.obtainedMarks}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge className={cn('border', getGradeColor(subject.grade))}>
                              {subject.grade}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center font-medium">{subject.gradePoint}</TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="bg-primary/5 font-bold">
                        <TableCell className="text-lg">Total</TableCell>
                        <TableCell className="text-center text-lg">{currentResult.totalMarks}</TableCell>
                        <TableCell className="text-center">-</TableCell>
                        <TableCell className="text-center text-lg">{currentResult.obtainedMarks}</TableCell>
                        <TableCell colSpan={2} className="text-center">
                          <span className="text-lg">GPA: </span>
                          <span className="text-xl text-primary">{currentResult.gpa}</span>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>

                {currentResult.remarks && (
                  <div className="mt-6 p-5 rounded-xl bg-gradient-to-br from-success/10 to-success/5 border border-success/20 flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-success/20 flex items-center justify-center shrink-0">
                      <Award className="w-6 h-6 text-success" />
                    </div>
                    <div>
                      <p className="font-bold text-success mb-1">Teacher's Remarks</p>
                      <p className="text-muted-foreground">{currentResult.remarks}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </StudentLayout>
  );
};

export default StudentResults;
