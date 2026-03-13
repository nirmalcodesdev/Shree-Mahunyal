import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  CreditCard, Search, Download, CheckCircle, 
  Clock, AlertTriangle, IndianRupee, TrendingUp
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fetchFeePayments } from '@/store/slices/feesSlice';

const AdminFees = () => {
  const dispatch = useAppDispatch();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [classFilter, setClassFilter] = useState('all');
  const [streamFilter, setStreamFilter] = useState('all');

  // Get data from Redux store
  const { payments, isLoading } = useAppSelector((state) => state.fees);

  // Fetch fee payments on component mount
  useEffect(() => {
    dispatch(fetchFeePayments({ limit: 500 }));
  }, [dispatch]);

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = payment.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.studentId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || payment.status === statusFilter;
    const matchesClass = classFilter === 'all' || payment.class === classFilter;
    const matchesStream = streamFilter === 'all' || payment.stream === streamFilter;
    return matchesSearch && matchesStatus && matchesClass && matchesStream;
  });

  // Calculate totals
  const totalAmount = payments.reduce((sum, f) => sum + f.amount, 0);
  const collectedAmount = payments.reduce((sum, f) => sum + f.paidAmount, 0);
  const pendingAmount = payments.reduce((sum, f) => sum + f.dueAmount, 0);
  const overdueCount = payments.filter(f => f.status === 'overdue').length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-success/10 text-success border-success/20';
      case 'partial': return 'bg-warning/10 text-warning border-warning/20';
      case 'pending': return 'bg-info/10 text-info border-info/20';
      case 'overdue': return 'bg-destructive/10 text-destructive border-destructive/20';
      default: return '';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return <CheckCircle className="w-4 h-4 text-success" />;
      case 'partial': return <Clock className="w-4 h-4 text-warning" />;
      case 'pending': return <Clock className="w-4 h-4 text-info" />;
      case 'overdue': return <AlertTriangle className="w-4 h-4 text-destructive" />;
      default: return null;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-4 md:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl md:text-2xl lg:text-3xl font-bold">Fee Management</h1>
            <p className="text-muted-foreground mt-1 text-sm">Track and manage student fee payments</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </Button>
            <Button size="sm" className="gap-2">
              <CreditCard className="w-4 h-4" />
              <span className="hidden sm:inline">Record Payment</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          <Card className="border-0 shadow-lg">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-xs md:text-sm text-muted-foreground truncate">Total Fee</p>
                  <p className="text-lg md:text-2xl font-bold">रू {(totalAmount / 1000).toFixed(0)}K</p>
                </div>
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-info/10 flex items-center justify-center shrink-0">
                  <IndianRupee className="w-4 h-4 md:w-5 md:h-5 text-info" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-xs md:text-sm text-muted-foreground truncate">Collected</p>
                  <p className="text-lg md:text-2xl font-bold text-success">रू {(collectedAmount / 1000).toFixed(0)}K</p>
                </div>
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-success/10 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4 h-4 md:w-5 md:h-5 text-success" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-xs md:text-sm text-muted-foreground truncate">Pending</p>
                  <p className="text-lg md:text-2xl font-bold text-warning">रू {(pendingAmount / 1000).toFixed(0)}K</p>
                </div>
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-warning/10 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 md:w-5 md:h-5 text-warning" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-xs md:text-sm text-muted-foreground truncate">Overdue</p>
                  <p className="text-lg md:text-2xl font-bold text-destructive">{overdueCount}</p>
                </div>
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-destructive/10 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4 md:w-5 md:h-5 text-destructive" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-3 md:p-4">
            <div className="flex flex-col gap-3 md:flex-row md:gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full md:w-32">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="partial">Partial</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={classFilter} onValueChange={setClassFilter}>
                  <SelectTrigger className="w-full md:w-32">
                    <SelectValue placeholder="Class" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Classes</SelectItem>
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].map(c => (
                      <SelectItem key={c} value={c}>Class {c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Fee Records */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="border-b p-3 md:p-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base md:text-lg">Fee Records</CardTitle>
              <Badge variant="secondary" className="text-xs">{filteredPayments.length} records</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {filteredPayments.length === 0 ? (
              <div className="p-8 text-center">
                <CreditCard className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No fee records found</p>
              </div>
            ) : (
              <div className="divide-y">
                {filteredPayments.map((payment, index) => (
                  <div 
                    key={payment.id}
                    className="p-3 md:p-5 hover:bg-muted/30 transition-colors animate-fade-in"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
                      <div className="flex items-start gap-3 md:gap-4">
                        <div className={cn(
                          "w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center shrink-0",
                          payment.status === 'paid' ? "bg-success/10" :
                          payment.status === 'partial' ? "bg-warning/10" :
                          payment.status === 'overdue' ? "bg-destructive/10" : "bg-info/10"
                        )}>
                          {getStatusIcon(payment.status)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h3 className="font-semibold text-sm md:text-base truncate">{payment.studentName}</h3>
                            <Badge variant="outline" className="text-[10px] md:text-xs">{payment.studentId}</Badge>
                          </div>
                          <p className="text-xs md:text-sm text-muted-foreground">
                            Class {payment.class}-{payment.section} • {payment.feeType}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 mt-2">
                            <Badge className={cn("border text-[10px] md:text-xs", getStatusBadge(payment.status))}>
                              {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                            </Badge>
                            <span className="text-[10px] md:text-xs text-muted-foreground">
                              Due: {new Date(payment.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between md:flex-col md:items-end gap-2 pl-11 md:pl-0">
                        <div className="md:text-right">
                          <p className="text-[10px] md:text-xs text-muted-foreground">Amount</p>
                          <p className="text-base md:text-xl font-bold">रू {payment.amount.toLocaleString()}</p>
                        </div>
                        {payment.dueAmount > 0 && (
                          <p className="text-xs md:text-sm text-warning">
                            Due: रू {payment.dueAmount.toLocaleString()}
                          </p>
                        )}
                        <Button variant="outline" size="sm" className="text-xs h-8">
                          {payment.status === 'paid' ? 'Receipt' : 'Record'}
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminFees;