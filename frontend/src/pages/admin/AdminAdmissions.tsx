import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/layouts';
import { ConfirmDialog } from '@/components/common';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import { fetchAdmissions, updateAdmissionAsync } from '@/store/slices/admissionsSlice';
import {
  UserPlus,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  Eye,
  FileText,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  School,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { AdmissionApplication } from '@/types';
import { cn } from '@/lib/utils';
import { Label } from 'recharts';

// Shimmer loading component - Same as AdminDashboard
const Shimmer = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse bg-muted/60 rounded", className)} />
);

const AdminAdmissions = () => {
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  // Get data from Redux store
  const { applications, isLoading } = useAppSelector((state) => state.admissions);

  const [selectedApp, setSelectedApp] = useState<AdmissionApplication | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isActionOpen, setIsActionOpen] = useState(false);
  const [actionType, setActionType] = useState<'accept' | 'reject'>('accept');
  const [remarks, setRemarks] = useState('');

  // Fetch admissions on component mount
  useEffect(() => {
    dispatch(fetchAdmissions({ limit: 100 }));
  }, [dispatch]);

  const stats = {
    total: applications.length,
    pending: applications.filter(a => a.status === 'pending').length,
    accepted: applications.filter(a => a.status === 'accepted').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
  };

  // Stats cards data
  const statsCards = [
    {
      title: 'Total Applications',
      value: stats.total,
      icon: Users,
      color: 'bg-primary/10 text-primary',
      trend: 'All Time'
    },
    {
      title: 'Pending Review',
      value: stats.pending,
      icon: Clock,
      color: 'bg-amber-500/10 text-amber-600',
      trend: 'Awaiting'
    },
    {
      title: 'Accepted',
      value: stats.accepted,
      icon: CheckCircle,
      color: 'bg-emerald-500/10 text-emerald-600',
      trend: 'Approved'
    },
    {
      title: 'Rejected',
      value: stats.rejected,
      icon: XCircle,
      color: 'bg-red-500/10 text-red-600',
      trend: 'Declined'
    }
  ];

  const handleAction = (app: AdmissionApplication, action: 'accept' | 'reject') => {
    setSelectedApp(app);
    setActionType(action);
    setRemarks('');
    setIsActionOpen(true);
  };

  const confirmAction = async () => {
    if (selectedApp) {
      try {
        await dispatch(updateAdmissionAsync({
          id: selectedApp.id,
          data: {
            status: actionType === 'accept' ? 'accepted' : 'rejected',
            reviewedBy: 'Admin',
            remarks: remarks || undefined,
          },
        })).unwrap();
        toast({
          title: actionType === 'accept' ? 'Application Accepted' : 'Application Rejected',
          description: `${selectedApp.applicantName}'s application has been ${actionType}ed.`,
        });
        setIsActionOpen(false);
        setSelectedApp(null);
      } catch (error: any) {
        toast({
          title: 'Error',
          description: typeof error === 'string' ? error : (error?.message || 'Failed to update application'),
          variant: 'destructive'
        });
      }
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <Badge variant="secondary" className="bg-amber-500/10 text-amber-600 border-0">Pending</Badge>;
      case 'accepted': return <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600 border-0">Accepted</Badge>;
      case 'rejected': return <Badge variant="destructive" className="bg-red-500/10 text-red-600 border-0 hover:bg-red-500/20">Rejected</Badge>;
      case 'waitlisted': return <Badge variant="outline" className="border-slate-300">Waitlisted</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header - Dashboard Style */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
              <GraduationCap className="w-7 h-7 text-primary" />
              Admissions Console
            </h1>
            <p className="text-muted-foreground mt-1 text-sm md:text-base">
              Manage admission applications and student enrollments
            </p>
          </div>
          <Card className="border-0 shadow-lg px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <School className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Seats Available</p>
                <p className="text-xl font-bold text-primary">42 / 60</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Stats - Dashboard Style with Shimmer */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {isLoading ? (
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

        {/* Applications List - Dashboard Style with Shimmer */}
        <Card className="border-0 shadow-lg overflow-hidden">
          <CardHeader className="border-b bg-muted/30 pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Applications
              {!isLoading && (
                <Badge variant="secondary" className="ml-2">{applications.length} Total</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              // Shimmer loading state for applications list
              <div className="divide-y">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 p-4">
                    <Shimmer className="w-12 h-12 rounded-full shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="flex gap-2">
                        <Shimmer className="h-5 w-20 rounded-full" />
                        <Shimmer className="h-5 w-16 rounded-full" />
                      </div>
                      <Shimmer className="h-4 w-48" />
                      <Shimmer className="h-3 w-32" />
                    </div>
                    <div className="flex gap-2">
                      <Shimmer className="h-8 w-20 rounded" />
                      <Shimmer className="h-8 w-20 rounded" />
                      <Shimmer className="h-8 w-20 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : applications.length === 0 ? (
              <div className="p-12 text-center">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No applications found</p>
              </div>
            ) : (
              <div className="divide-y">
                {applications.map((app, index) => (
                  <div
                    key={app.id}
                    className="flex flex-col md:flex-row md:items-center gap-4 p-4 hover:bg-muted/30 transition-colors"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <UserPlus className="w-6 h-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          {getStatusBadge(app.status)}
                          <Badge variant="outline" className="text-xs">Class {app.applyingForClass}</Badge>
                          {app.stream && <Badge variant="secondary" className="text-xs">{app.stream}</Badge>}
                        </div>
                        <p className="font-semibold truncate">{app.applicantName}</p>
                        <p className="text-sm text-muted-foreground truncate">{app.email}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Applied: {new Date(app.appliedAt).toLocaleDateString()}
                          {app.previousSchool && ` • From: ${app.previousSchool}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 ml-16 md:ml-0 shrink-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => { setSelectedApp(app); setIsViewOpen(true); }}
                        className="gap-1"
                      >
                        <Eye className="w-4 h-4" />
                        <span className="hidden md:inline">View</span>
                      </Button>
                      {app.status === 'pending' && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300 gap-1"
                            onClick={() => handleAction(app, 'accept')}
                          >
                            <CheckCircle className="w-4 h-4" />
                            <span className="hidden md:inline">Accept</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 gap-1"
                            onClick={() => handleAction(app, 'reject')}
                          >
                            <XCircle className="w-4 h-4" />
                            <span className="hidden md:inline">Reject</span>
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* View Application Modal - Complete Details */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-primary" />
              Application Details - {selectedApp?.applicantName}
            </DialogTitle>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              {selectedApp && getStatusBadge(selectedApp.status)}
              <Badge variant="outline">Class {selectedApp?.applyingForClass}</Badge>
              {selectedApp?.stream && <Badge variant="secondary">{selectedApp.stream} Stream</Badge>}
            </div>
          </DialogHeader>
          {selectedApp && (
            <div className="space-y-6">
              {/* Student Information */}
              <div className="p-4 bg-muted/30 rounded-xl">
                <h3 className="font-semibold text-primary mb-3 flex items-center gap-2">
                  <UserPlus className="w-4 h-4" />
                  Student Information
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Full Name</p>
                    <p className="font-medium">{selectedApp.applicantName}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Date of Birth</p>
                    <p className="font-medium">{new Date(selectedApp.dateOfBirth).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Gender</p>
                    <p className="font-medium capitalize">{selectedApp.gender || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Nationality</p>
                    <p className="font-medium">{selectedApp.nationality || 'Not specified'}</p>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="p-4 bg-muted/30 rounded-xl">
                <h3 className="font-semibold text-primary mb-3 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Contact Information
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Email</p>
                    <p className="font-medium">{selectedApp.email}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Phone</p>
                    <p className="font-medium">{selectedApp.phone}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-muted-foreground text-xs">Permanent Address</p>
                    <p className="font-medium">{selectedApp.permanentAddress || selectedApp.address}</p>
                  </div>
                  {selectedApp.temporaryAddress && (
                    <div className="col-span-2">
                      <p className="text-muted-foreground text-xs">Temporary Address</p>
                      <p className="font-medium">{selectedApp.temporaryAddress}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-muted-foreground text-xs">City</p>
                    <p className="font-medium">{selectedApp.city || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">District</p>
                    <p className="font-medium">{selectedApp.district || 'Not specified'}</p>
                  </div>
                </div>
              </div>

              {/* Guardian Information */}
              <div className="p-4 bg-muted/30 rounded-xl">
                <h3 className="font-semibold text-primary mb-3 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Guardian Information
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Guardian Name</p>
                    <p className="font-medium">{selectedApp.guardianName}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Guardian Phone</p>
                    <p className="font-medium">{selectedApp.guardianPhone}</p>
                  </div>
                  {selectedApp.guardianEmail && (
                    <div>
                      <p className="text-muted-foreground text-xs">Guardian Email</p>
                      <p className="font-medium">{selectedApp.guardianEmail}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-muted-foreground text-xs">Relation</p>
                    <p className="font-medium capitalize">{selectedApp.guardianRelation || 'Not specified'}</p>
                  </div>
                </div>
              </div>

              {/* Academic Information */}
              <div className="p-4 bg-muted/30 rounded-xl">
                <h3 className="font-semibold text-primary mb-3 flex items-center gap-2">
                  <School className="w-4 h-4" />
                  Academic Information
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Applying For</p>
                    <p className="font-medium">Class {selectedApp.applyingForClass}</p>
                  </div>
                  {selectedApp.stream && (
                    <div>
                      <p className="text-muted-foreground text-xs">Stream</p>
                      <p className="font-medium">{selectedApp.stream}</p>
                    </div>
                  )}
                  {selectedApp.previousSchool && (
                    <div>
                      <p className="text-muted-foreground text-xs">Previous School</p>
                      <p className="font-medium">{selectedApp.previousSchool}</p>
                    </div>
                  )}
                  {selectedApp.previousPercentage && (
                    <div>
                      <p className="text-muted-foreground text-xs">Previous Percentage</p>
                      <p className="font-medium">{selectedApp.previousPercentage}%</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Application Status */}
              <div className="p-4 bg-muted/30 rounded-xl">
                <h3 className="font-semibold text-primary mb-3 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  Application Status
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Applied On</p>
                    <p className="font-medium">{new Date(selectedApp.appliedAt || selectedApp.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Status</p>
                    <div className="mt-1">{getStatusBadge(selectedApp.status)}</div>
                  </div>
                  {selectedApp.reviewedAt && (
                    <>
                      <div>
                        <p className="text-muted-foreground text-xs">Reviewed On</p>
                        <p className="font-medium">{new Date(selectedApp.reviewedAt).toLocaleDateString()}</p>
                      </div>
                      {selectedApp.reviewedBy && (
                        <div>
                          <p className="text-muted-foreground text-xs">Reviewed By</p>
                          <p className="font-medium">{selectedApp.reviewedBy}</p>
                        </div>
                      )}
                    </>
                  )}
                  {selectedApp.remarks && (
                    <div className="col-span-2">
                      <p className="text-muted-foreground text-xs">Admin Remarks</p>
                      <p className="font-medium">{selectedApp.remarks}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsViewOpen(false)}>Close</Button>
            {selectedApp?.status === 'pending' && (
              <>
                <Button
                  className="bg-emerald-500 hover:bg-emerald-600 text-white gap-1"
                  onClick={() => {
                    setIsViewOpen(false);
                    handleAction(selectedApp, 'accept');
                  }}
                >
                  <CheckCircle className="w-4 h-4" />
                  Accept
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    setIsViewOpen(false);
                    handleAction(selectedApp, 'reject');
                  }}
                  className="gap-1"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Action Confirmation Modal */}
      <Dialog open={isActionOpen} onOpenChange={setIsActionOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {actionType === 'accept' ? (
                <CheckCircle className="w-5 h-5 text-emerald-500" />
              ) : (
                <XCircle className="w-5 h-5 text-red-500" />
              )}
              {actionType === 'accept' ? 'Accept' : 'Reject'} Application
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-muted/30 rounded-xl">
              <p className="text-sm text-muted-foreground mb-1">Applicant</p>
              <p className="font-semibold text-lg">{selectedApp?.applicantName}</p>
              <p className="text-sm text-muted-foreground">Class {selectedApp?.applyingForClass}</p>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Remarks (optional)</Label>
              <Textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Add any remarks..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsActionOpen(false)}>Cancel</Button>
            <Button
              variant={actionType === 'accept' ? 'default' : 'destructive'}
              onClick={confirmAction}
              className={actionType === 'accept' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}
            >
              {actionType === 'accept' ? 'Accept' : 'Reject'} Application
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminAdmissions;