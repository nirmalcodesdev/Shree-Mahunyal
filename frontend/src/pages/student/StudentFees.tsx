import { useEffect } from 'react';
import { StudentLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import { fetchFeePayments } from '@/store/slices/feesSlice';
import { 
  CreditCard, CheckCircle, Clock, AlertTriangle, 
  Download, Receipt, IndianRupee, Calendar
} from 'lucide-react';
import { cn } from '@/lib/utils';

const StudentFees = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { payments, isLoading } = useAppSelector((state) => state.fees);

  // Fetch fee payments on mount
  useEffect(() => {
    if (user?.studentId) {
      dispatch(fetchFeePayments({ studentId: user.studentId }));
    }
  }, [dispatch, user?.studentId]);
  
  // Filter fees for current student
  const studentFees = payments.filter(fee => fee.studentId === user?.studentId);
  
  // Calculate totals
  const totalAmount = studentFees.reduce((sum, fee) => sum + fee.amount, 0);
  const paidAmount = studentFees.reduce((sum, fee) => sum + fee.paidAmount, 0);
  const dueAmount = studentFees.reduce((sum, fee) => sum + fee.dueAmount, 0);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return <CheckCircle className="w-4 h-4 text-success" />;
      case 'partial': return <Clock className="w-4 h-4 text-warning" />;
      case 'pending': return <Clock className="w-4 h-4 text-primary" />;
      case 'overdue': return <AlertTriangle className="w-4 h-4 text-destructive" />;
      default: return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-success/10 text-success border-success/20';
      case 'partial': return 'bg-warning/10 text-warning border-warning/20';
      case 'pending': return 'bg-primary/10 text-primary border-primary/20';
      case 'overdue': return 'bg-destructive/10 text-destructive border-destructive/20';
      default: return '';
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <StudentLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Fee Payment Status</h1>
            <p className="text-muted-foreground mt-1">View and track your fee payments</p>
          </div>
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading fee records...</p>
            </div>
          </div>
        </div>
      </StudentLayout>
    );
  }

  // Empty state
  if (studentFees.length === 0) {
    return (
      <StudentLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Fee Payment Status</h1>
            <p className="text-muted-foreground mt-1">View and track your fee payments</p>
          </div>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-12 text-center">
              <CreditCard className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Fee Records Available</h3>
              <p className="text-muted-foreground">
                Your fee payment records will appear here once they are created.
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
          <h1 className="text-2xl md:text-3xl font-bold">Fee Payment Status</h1>
          <p className="text-muted-foreground mt-1">View and track your fee payments</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-primary-foreground/70 text-sm">Total Fee</p>
                  <p className="text-3xl font-bold mt-1">रू {totalAmount.toLocaleString()}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-primary-foreground/20 flex items-center justify-center">
                  <IndianRupee className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Paid Amount</p>
                  <p className="text-3xl font-bold text-success mt-1">रू {paidAmount.toLocaleString()}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-success" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Due Amount</p>
                  <p className="text-3xl font-bold text-warning mt-1">रू {dueAmount.toLocaleString()}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-warning" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Fee Details */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-primary" />
                </div>
                <CardTitle>Payment History</CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {studentFees.length === 0 ? (
              <div className="p-8 text-center">
                <Receipt className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No fee records found</p>
              </div>
            ) : (
              <div className="divide-y">
                {studentFees.map((fee, index) => (
                  <div 
                    key={fee.id} 
                    className="p-4 md:p-6 hover:bg-muted/30 transition-colors animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                          fee.status === 'paid' ? "bg-success/10" : 
                          fee.status === 'partial' ? "bg-warning/10" :
                          fee.status === 'overdue' ? "bg-destructive/10" : "bg-primary/10"
                        )}>
                          {getStatusIcon(fee.status)}
                        </div>
                        <div>
                          <h3 className="font-semibold">{fee.feeType}</h3>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <Badge className={cn("border", getStatusColor(fee.status))}>
                              {fee.status.charAt(0).toUpperCase() + fee.status.slice(1)}
                            </Badge>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Due: {new Date(fee.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                          </div>
                          {fee.receiptNumber && (
                            <p className="text-xs text-muted-foreground mt-2">
                              Receipt: {fee.receiptNumber}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex flex-col md:items-end gap-2 pl-14 md:pl-0">
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Amount</p>
                          <p className="text-xl font-bold">रू {fee.amount.toLocaleString()}</p>
                        </div>
                        {fee.status === 'paid' && fee.receiptNumber && (
                          <Button variant="outline" size="sm" className="gap-2">
                            <Download className="w-3 h-3" />
                            Receipt
                          </Button>
                        )}
                      </div>
                    </div>
                    
                    {(fee.status === 'partial' || fee.dueAmount > 0) && (
                      <div className="mt-4 ml-14 p-3 rounded-lg bg-muted/50">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Paid: रू {fee.paidAmount.toLocaleString()}</span>
                          <span className="text-warning font-medium">Due: रू {fee.dueAmount.toLocaleString()}</span>
                        </div>
                        <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-success rounded-full transition-all"
                            style={{ width: `${(fee.paidAmount / fee.amount) * 100}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="border-0 shadow-lg bg-muted/30">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Receipt className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Payment Information</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  For fee payment queries, please contact the school accounts office or visit during office hours (10 AM - 4 PM).
                  Payment can be made via cash, bank transfer, or online banking.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
};

export default StudentFees;