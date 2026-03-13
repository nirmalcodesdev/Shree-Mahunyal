import { useState, useEffect } from 'react';
import { StudentLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import { fetchAssignments } from '@/store/slices/assignmentsSlice';
import { 
  ClipboardList, Calendar, Clock, User, BookOpen, 
  AlertCircle, CheckCircle, Upload, FileText
} from 'lucide-react';
import { cn } from '@/lib/utils';

const StudentAssignments = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { assignments, isLoading } = useAppSelector((state) => state.assignments);

  // Fetch assignments on mount
  useEffect(() => {
    if (user?.class && user?.section) {
      dispatch(fetchAssignments({ class: user.class, section: user.section }));
    }
  }, [dispatch, user?.class, user?.section]);
  const [activeTab, setActiveTab] = useState('all');
  
  // Filter assignments for current student's class
  const classAssignments = assignments.filter(
    assignment => assignment.class === user?.class && assignment.section === user?.section
  );
  
  const activeAssignments = classAssignments.filter(a => a.status === 'active');
  const overdueAssignments = classAssignments.filter(a => a.status === 'overdue');
  const completedAssignments = classAssignments.filter(a => a.status === 'completed');

  const getFilteredAssignments = () => {
    switch (activeTab) {
      case 'active': return activeAssignments;
      case 'overdue': return overdueAssignments;
      case 'completed': return completedAssignments;
      default: return classAssignments;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return 'bg-primary/10 text-primary border-primary/20';
      case 'overdue': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'completed': return 'bg-success/10 text-success border-success/20';
      default: return '';
    }
  };

  const getDaysRemaining = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Assignments</h1>
          <p className="text-muted-foreground mt-1">View and track your homework and assignments</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <ClipboardList className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{classAssignments.length}</p>
                  <p className="text-xs text-muted-foreground">Total</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-warning" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{activeAssignments.length}</p>
                  <p className="text-xs text-muted-foreground">Pending</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-destructive" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{overdueAssignments.length}</p>
                  <p className="text-xs text-muted-foreground">Overdue</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{completedAssignments.length}</p>
                  <p className="text-xs text-muted-foreground">Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-4 h-12">
            <TabsTrigger value="all" className="gap-2">
              All
              <Badge variant="secondary" className="ml-1">{classAssignments.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="active" className="gap-2">
              Active
              <Badge variant="secondary" className="ml-1">{activeAssignments.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="overdue" className="gap-2">
              Overdue
              <Badge variant="secondary" className="ml-1">{overdueAssignments.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="completed" className="gap-2">
              Done
              <Badge variant="secondary" className="ml-1">{completedAssignments.length}</Badge>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Assignments List */}
        <div className="space-y-4">
          {getFilteredAssignments().length === 0 ? (
            <Card className="border-0 shadow-lg">
              <CardContent className="p-8 text-center">
                <ClipboardList className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No assignments found</p>
              </CardContent>
            </Card>
          ) : (
            getFilteredAssignments().map((assignment, index) => {
              const daysRemaining = getDaysRemaining(assignment.dueDate);
              
              return (
                <Card 
                  key={assignment.id} 
                  className="border-0 shadow-lg hover:shadow-xl transition-all animate-fade-in overflow-hidden"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className={cn(
                    "h-1",
                    assignment.status === 'active' ? "bg-primary" :
                    assignment.status === 'overdue' ? "bg-destructive" : "bg-success"
                  )} />
                  <CardContent className="p-5 md:p-6">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          <Badge className={cn("border", getStatusBadge(assignment.status))}>
                            {assignment.status.charAt(0).toUpperCase() + assignment.status.slice(1)}
                          </Badge>
                          <Badge variant="outline">{assignment.subject}</Badge>
                          {assignment.maxMarks && (
                            <Badge variant="secondary">{assignment.maxMarks} marks</Badge>
                          )}
                        </div>
                        
                        <h3 className="text-lg font-semibold mb-2">{assignment.title}</h3>
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                          {assignment.description}
                        </p>
                        
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <User className="w-4 h-4" />
                            {assignment.teacherName}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-4 h-4" />
                            Assigned: {new Date(assignment.assignedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                          <span className={cn(
                            "flex items-center gap-1.5 font-medium",
                            daysRemaining < 0 ? "text-destructive" :
                            daysRemaining <= 2 ? "text-warning" : "text-muted-foreground"
                          )}>
                            <Clock className="w-4 h-4" />
                            Due: {new Date(assignment.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            {daysRemaining > 0 && ` (${daysRemaining} days left)`}
                            {daysRemaining === 0 && ' (Due today!)'}
                            {daysRemaining < 0 && ` (${Math.abs(daysRemaining)} days overdue)`}
                          </span>
                        </div>
                      </div>
                      
                      {assignment.status !== 'completed' && (
                        <div className="flex gap-2 md:flex-col">
                          <Button variant="outline" size="sm" className="gap-2">
                            <FileText className="w-4 h-4" />
                            View Details
                          </Button>
                          <Button size="sm" className="gap-2">
                            <Upload className="w-4 h-4" />
                            Submit
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </StudentLayout>
  );
};

export default StudentAssignments;