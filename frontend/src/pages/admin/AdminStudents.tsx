import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AdminLayout } from '@/components/layouts';
import { DataTable, ConfirmDialog } from '@/components/common';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppDispatch';
import {
  fetchStudents,
  createStudent,
  updateStudentAsync,
  deleteStudentAsync,
  setFilters
} from '@/store/slices/studentsSlice';
import { Plus, Pencil, Trash2, Users, GraduationCap, UserCheck, Layers, UserPlus, KeyRound } from 'lucide-react';
import { Student } from '@/types';
import { cn } from '@/lib/utils';
import api from '@/utils/api';

const studentSchema = z.object({
  name: z.string().min(2, 'Name is required').max(100),
  email: z.string().email('Invalid email'),
  studentId: z.string().min(3, 'Student ID is required'),
  class: z.string().min(1, 'Class is required'),
  stream: z.enum(['General', 'Technical']).optional(),
  section: z.string().optional(),
  rollNumber: z.coerce.number().min(0, 'Roll number must be 0 or greater').optional(),
  phone: z.string().min(10, 'Valid phone required'),
  address: z.string().min(5, 'Address is required'),
  guardianName: z.string().min(2, 'Guardian name is required'),
  guardianPhone: z.string().min(10, 'Valid phone required'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
}).refine(
  (data) => {
    // Stream is required for classes 9-12
    const requiresStream = ['9', '10', '11', '12'].includes(data.class);
    if (requiresStream && !data.stream) {
      return false;
    }
    return true;
  },
  {
    message: 'Stream is required for classes 9-12',
    path: ['stream'],
  }
);

type StudentFormData = z.infer<typeof studentSchema>;

// Helper function to generate userId from email
const generateUserId = (email: string): string => {
  return email.split('@')[0] + '_' + Date.now();
};

const AdminStudents = () => {
  const dispatch = useAppDispatch();
  const { students, filters, isLoading, pagination } = useAppSelector((state) => state.students);
  const { toast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isRegisterDialogOpen, setIsRegisterDialogOpen] = useState(false);
  const [registeringStudent, setRegisteringStudent] = useState<Student | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);
  const [isResetPasswordDialogOpen, setIsResetPasswordDialogOpen] = useState(false);
  const [resettingStudent, setResettingStudent] = useState<Student | null>(null);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [resetPassword, setResetPassword] = useState<string | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [isReassigning, setIsReassigning] = useState(false);
  const [showReassignDialog, setShowReassignDialog] = useState(false);
  const [reassignParams, setReassignParams] = useState<{ class: string, section: string, stream: string }>({
    class: '',
    section: 'all',
    stream: 'all'
  });

  const { register, handleSubmit, reset, setValue, watch, getValues, formState: { errors } } = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema),
    mode: 'onChange',
  });

  // Watch the class and stream fields
  const watchClass = watch('class');
  const watchStream = watch('stream');

  // Fetch students on component mount and when filters change
  useEffect(() => {
    dispatch(fetchStudents({
      page: pagination.page,
      limit: pagination.limit,
      class: filters.class || undefined,
      section: filters.section || undefined,
      search: filters.search || undefined,
    }));
  }, [dispatch, filters, pagination.page]);

  // Sync form when editing student changes
  useEffect(() => {
    if (editingStudent && isModalOpen) {
      const formattedDate = editingStudent.dateOfBirth
        ? new Date(editingStudent.dateOfBirth).toISOString().split('T')[0]
        : '';

      reset({
        name: editingStudent.name,
        email: editingStudent.email,
        studentId: editingStudent.studentId,
        class: editingStudent.class,
        stream: editingStudent.stream || undefined,
        section: editingStudent.section || '',
        rollNumber: editingStudent.rollNumber,
        phone: editingStudent.phone,
        address: editingStudent.address,
        guardianName: editingStudent.guardianName,
        guardianPhone: editingStudent.guardianPhone,
        dateOfBirth: formattedDate,
      });
      setSelectedClass(editingStudent.class);
    }
  }, [editingStudent, isModalOpen, reset]);

  const filteredStudents = students.filter((s) => {
    const matchesClass = !filters.class || s.class === filters.class;
    const matchesStream = !filters.stream || s.stream === filters.stream;
    const matchesSection = !filters.section || s.section === filters.section;
    const matchesSearch = !filters.search ||
      s.name.toLowerCase().includes(filters.search.toLowerCase()) ||
      s.studentId.toLowerCase().includes(filters.search.toLowerCase());
    return matchesClass && matchesStream && matchesSection && matchesSearch;
  });

  const openAddModal = () => {
    setEditingStudent(null);
    setSelectedClass('');
    reset({
      name: '', email: '', studentId: '', class: '', stream: undefined, section: '',
      rollNumber: 0, phone: '', address: '', guardianName: '', guardianPhone: '', dateOfBirth: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setIsModalOpen(true);
  };

  const onSubmit = async (data: StudentFormData) => {
    try {
      // For classes 1-8, clear stream field
      const isHigherClass = ['9', '10', '11', '12'].includes(data.class);
      const finalStream = isHigherClass ? data.stream : undefined;

      if (editingStudent) {
        await dispatch(updateStudentAsync({
          id: editingStudent.id,
          data: {
            name: data.name,
            email: data.email,
            studentId: data.studentId,
            class: data.class,
            stream: finalStream,
            section: data.section || null,
            rollNumber: data.rollNumber,
            phone: data.phone,
            address: data.address,
            guardianName: data.guardianName,
            guardianPhone: data.guardianPhone,
            dateOfBirth: data.dateOfBirth,
          },
        })).unwrap();
        toast({ title: 'Student Updated', description: `${data.name} has been updated successfully.` });
      } else {
        // Generate userId from email for new students
        const userId = generateUserId(data.email);

        await dispatch(createStudent({
          userId, // Add userId field
          name: data.name,
          email: data.email,
          studentId: data.studentId,
          class: data.class,
          stream: finalStream,
          section: data.section || null,
          rollNumber: data.rollNumber,
          phone: data.phone,
          address: data.address,
          guardianName: data.guardianName,
          guardianPhone: data.guardianPhone,
          dateOfBirth: data.dateOfBirth,
          enrollmentDate: new Date().toISOString().split('T')[0],
          status: 'active',
        })).unwrap();
        toast({ title: 'Student Added', description: `${data.name} has been added successfully.` });
      }
      setIsModalOpen(false);
    } catch (error: any) {
      const errorMessage = error?.message || error || 'Failed to save student';
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive'
      });
    }
  };

  const handleDelete = async () => {
    if (deletingId) {
      try {
        await dispatch(deleteStudentAsync(deletingId)).unwrap();
        toast({ title: 'Student Deleted', description: 'Student has been removed successfully.' });
        setIsDeleteOpen(false);
        setDeletingId(null);
      } catch (error: any) {
        const errorMessage = error?.message || error || 'Failed to delete student';
        toast({
          title: 'Error',
          description: errorMessage,
          variant: 'destructive'
        });
      }
    }
  };

  const handleRegisterAccount = async () => {
    if (!registeringStudent) return;

    setIsRegistering(true);
    try {
      const response: any = await api.post(`/students/${registeringStudent.id}/register-account`);

      if (response.success) {
        setGeneratedPassword(response.data.password);
        toast({
          title: 'Account Created',
          description: `Student portal account created successfully. Password: ${response.data.password}`,
        });

        // Keep dialog open to show password
      } else {
        toast({
          title: 'Error',
          description: response.message || 'Failed to register account',
          variant: 'destructive',
        });
        setIsRegisterDialogOpen(false);
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'Failed to register account';
      toast({
        title: 'Error',
        description: errorMsg,
        variant: 'destructive',
      });
      setIsRegisterDialogOpen(false);
    } finally {
      setIsRegistering(false);
    }
  };

  const closeRegisterDialog = () => {
    setIsRegisterDialogOpen(false);
    setRegisteringStudent(null);
    setGeneratedPassword(null);
  };

  const handleResetPassword = async () => {
    if (!resettingStudent) return;

    setIsResettingPassword(true);
    try {
      const response: any = await api.post('/auth/admin-reset-password', {
        userId: resettingStudent.id,
      });

      if (response.success) {
        setResetPassword(response.data.password);
        toast({
          title: 'Password Reset',
          description: `Password reset successfully. New password: ${response.data.password}`,
        });
      } else {
        toast({
          title: 'Error',
          description: response.message || 'Failed to reset password',
          variant: 'destructive',
        });
        setIsResetPasswordDialogOpen(false);
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'Failed to reset password';
      toast({
        title: 'Error',
        description: errorMsg,
        variant: 'destructive',
      });
      setIsResetPasswordDialogOpen(false);
    } finally {
      setIsResettingPassword(false);
    }
  };

  const closeResetPasswordDialog = () => {
    setIsResetPasswordDialogOpen(false);
    setResettingStudent(null);
    setResetPassword(null);
  };

  const handleReassignRollNumbers = async () => {
    if (!reassignParams.class) {
      toast({
        title: 'Error',
        description: 'Please select a class',
        variant: 'destructive'
      });
      return;
    }

    setIsReassigning(true);
    try {
      const payload: any = { class: reassignParams.class };

      if (reassignParams.section !== 'all') {
        payload.section = reassignParams.section === 'nosection' ? null : reassignParams.section;
      }

      if (['9', '10', '11', '12'].includes(reassignParams.class) && reassignParams.stream !== 'all') {
        payload.stream = reassignParams.stream;
      }

      console.log('Sending reassign request with payload:', payload);

      const response: any = await api.post('/students/reassign-roll-numbers', payload);

      console.log('Reassign response:', response);

      if (response.success) {
        toast({
          description: `Roll numbers reassigned for ${response.data.studentsUpdated} students`,
        });
        setShowReassignDialog(false);
        dispatch(fetchStudents({
          page: pagination.page,
          limit: pagination.limit,
        }));
      } else {
        throw new Error(response.data?.message || 'Failed to reassign roll numbers');
      }
    } catch (error: any) {
      console.error('Reassign error:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Failed to reassign roll numbers. Please check if the route exists.';
      toast({
        title: 'Error',
        description: errorMsg,
        variant: 'destructive'
      });
    } finally {
      setIsReassigning(false);
    }
  };

  const columns = [
    { key: 'studentId' as const, header: 'ID', sortable: true },
    { key: 'name' as const, header: 'Name', sortable: true },
    {
      key: 'class' as const,
      header: 'Class',
      sortable: true,
      render: (student: Student) => {
        const isHigherClass = ['9', '10', '11', '12'].includes(student.class);
        return (
          <div className="flex items-center gap-2">
            <span className="font-medium">Class {student.class}</span>
            {isHigherClass && student.stream && (
              <Badge
                variant={student.stream === 'Technical' ? 'default' : 'secondary'}
                className="text-xs"
              >
                {student.stream}
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      key: 'section' as const,
      header: 'Section',
      render: (student: Student) => (
        student.section ? (
          <Badge variant="outline" className="text-xs">Section {student.section}</Badge>
        ) : (
          <span className="text-xs text-muted-foreground">No section</span>
        )
      ),
    },
    { key: 'rollNumber' as const, header: 'Roll No.' },
    { key: 'phone' as const, header: 'Phone' },
    {
      key: 'status' as const,
      header: 'Status',
      render: (student: Student) => (
        <Badge variant={student.status === 'active' ? 'default' : 'secondary'} className="capitalize">
          {student.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (student: Student) => (
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              setRegisteringStudent(student);
              setIsRegisterDialogOpen(true);
            }}
            title="Register Portal Account"
          >
            <UserPlus className="w-4 h-4 text-primary" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              setResettingStudent(student);
              setIsResetPasswordDialogOpen(true);
            }}
            title="Reset Password"
          >
            <KeyRound className="w-4 h-4 text-warning" />
          </Button>
          <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); openEditModal(student); }}>
            <Pencil className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setDeletingId(student.id); setIsDeleteOpen(true); }}>
            <Trash2 className="w-4 h-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Student Management</h1>
            <p className="text-muted-foreground">Manage all students in the system</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setShowReassignDialog(true)} variant="outline" className="gap-2">
              <GraduationCap className="w-4 h-4" /> Reassign Roll Numbers
            </Button>
            <Button onClick={openAddModal} className="gap-2">
              <Plus className="w-4 h-4" /> Add Student
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{students.length}</p>
                <p className="text-xs text-muted-foreground">Total Students</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                <UserCheck className="w-6 h-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-success">{students.filter(s => s.status === 'active').length}</p>
                <p className="text-xs text-muted-foreground">Active</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-accent-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{filteredStudents.length}</p>
                <p className="text-xs text-muted-foreground">Filtered Results</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                <Layers className="w-6 h-6 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{new Set(students.map(s => s.class)).size}</p>
                <p className="text-xs text-muted-foreground">Classes</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <Input
                placeholder="Search by name or ID..."
                value={filters.search}
                onChange={(e) => dispatch(setFilters({ search: e.target.value }))}
                className="md:w-64 h-11"
              />
              <Select value={filters.class || 'all'} onValueChange={(v) => dispatch(setFilters({ class: v === 'all' ? '' : v }))}>
                <SelectTrigger className="w-full md:w-36 h-11">
                  <SelectValue placeholder="Class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Classes</SelectItem>
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].map((c) => (
                    <SelectItem key={c} value={c}>Class {c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={filters.stream || 'all'}
                onValueChange={(v) => dispatch(setFilters({ stream: v === 'all' ? '' : v }))}
              >
                <SelectTrigger className="w-full md:w-40 h-11">
                  <SelectValue placeholder="Stream" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Streams</SelectItem>
                  <SelectItem value="General">General</SelectItem>
                  <SelectItem value="Technical">Technical</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={filters.section || 'all'}
                onValueChange={(v) => dispatch(setFilters({ section: v === 'all' ? '' : v === 'nosection' ? '' : v }))}
              >
                <SelectTrigger className="w-full md:w-36 h-11">
                  <SelectValue placeholder="Section" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sections</SelectItem>
                  <SelectItem value="nosection">No Section</SelectItem>
                  <SelectItem value="A">Section A</SelectItem>
                  <SelectItem value="B">Section B</SelectItem>
                  <SelectItem value="C">Section C</SelectItem>
                  <SelectItem value="D">Section D</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card className="border-0 shadow-lg overflow-hidden">
          <CardContent className="p-4">
            <DataTable
              data={filteredStudents}
              columns={columns}
              searchPlaceholder="Search students..."
              searchKeys={['name', 'studentId', 'email']}
            />
          </CardContent>
        </Card>
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingStudent ? 'Edit Student' : 'Add New Student'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Full Name *</Label>
                <Input {...register('name')} className={cn(errors.name && 'border-destructive')} />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Email *</Label>
                <Input type="email" {...register('email')} className={cn(errors.email && 'border-destructive')} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Student ID *</Label>
                <Input {...register('studentId')} className={cn(errors.studentId && 'border-destructive')} />
                {errors.studentId && <p className="text-xs text-destructive">{errors.studentId.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Date of Birth *</Label>
                <Input type="date" {...register('dateOfBirth')} className={cn(errors.dateOfBirth && 'border-destructive')} />
                {errors.dateOfBirth && <p className="text-xs text-destructive">{errors.dateOfBirth.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Class *</Label>
                <Select
                  onValueChange={(v) => {
                    setValue('class', v, { shouldValidate: true });
                    setSelectedClass(v);
                    // Clear stream if moving to class 1-8
                    if (!['9', '10', '11', '12'].includes(v)) {
                      setValue('stream', undefined, { shouldValidate: true });
                    }
                  }}
                  value={watch('class') || undefined}
                >
                  <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                  <SelectContent>
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].map((c) => <SelectItem key={c} value={c}>Class {c}</SelectItem>)}
                  </SelectContent>
                </Select>
                {errors.class && <p className="text-xs text-destructive">{errors.class.message}</p>}
              </div>
              {(['9', '10', '11', '12'].includes(watchClass || selectedClass)) && (
                <div className="space-y-2">
                  <Label>Stream *</Label>
                  <Select
                    onValueChange={(v) => setValue('stream', v as 'General' | 'Technical', { shouldValidate: true, shouldDirty: true })}
                    value={watchStream || undefined}
                  >
                    <SelectTrigger><SelectValue placeholder="Select stream" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="General">General</SelectItem>
                      <SelectItem value="Technical">Technical (Computer Engineering)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">Required for classes 9-12</p>
                  {errors.stream && <p className="text-xs text-destructive">{errors.stream.message}</p>}
                </div>
              )}
              <div className="space-y-2">
                <Label>Section (Optional)</Label>
                <Select
                  onValueChange={(v) => setValue('section', v === 'nosection' ? '' : v, { shouldValidate: true })}
                  value={watch('section') || 'nosection'}
                >
                  <SelectTrigger><SelectValue placeholder="No section" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nosection">No Section</SelectItem>
                    <SelectItem value="A">Section A</SelectItem>
                    <SelectItem value="B">Section B</SelectItem>
                    <SelectItem value="C">Section C</SelectItem>
                    <SelectItem value="D">Section D</SelectItem>
                  </SelectContent>
                </Select>
                {errors.section && <p className="text-xs text-destructive">{errors.section.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Roll Number (Auto-assigned if 0)</Label>
                <Input
                  type="number"
                  {...register('rollNumber')}
                  className={cn(errors.rollNumber && 'border-destructive')}
                  placeholder="0 for auto-assign"
                />
                <p className="text-xs text-muted-foreground">Leave as 0 to auto-assign based on name</p>
                {errors.rollNumber && <p className="text-xs text-destructive">{errors.rollNumber.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Phone *</Label>
                <Input {...register('phone')} className={cn(errors.phone && 'border-destructive')} />
                {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Address *</Label>
                <Input {...register('address')} className={cn(errors.address && 'border-destructive')} />
                {errors.address && <p className="text-xs text-destructive">{errors.address.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Guardian Name *</Label>
                <Input {...register('guardianName')} className={cn(errors.guardianName && 'border-destructive')} />
                {errors.guardianName && <p className="text-xs text-destructive">{errors.guardianName.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Guardian Phone *</Label>
                <Input {...register('guardianPhone')} className={cn(errors.guardianPhone && 'border-destructive')} />
                {errors.guardianPhone && <p className="text-xs text-destructive">{errors.guardianPhone.message}</p>}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="button" onClick={handleSubmit(onSubmit)}>{editingStudent ? 'Update' : 'Add'} Student</Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete Student"
        description="Are you sure you want to delete this student? This action cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={handleDelete}
      />

      {/* Reset Password Dialog */}
      <Dialog open={isResetPasswordDialogOpen} onOpenChange={setIsResetPasswordDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reset Student Password</DialogTitle>
          </DialogHeader>

          {!resetPassword ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                This will reset the password for:
              </p>

              {resettingStudent && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 space-y-2">
                  <p><strong>Name:</strong> {resettingStudent.name}</p>
                  <p><strong>Student ID:</strong> {resettingStudent.studentId}</p>
                  <p><strong>Email:</strong> {resettingStudent.email}</p>
                  <p><strong>Class:</strong> {resettingStudent.class}{resettingStudent.stream ? ` - ${resettingStudent.stream}` : ''}</p>
                </div>
              )}

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 space-y-2">
                <p className="text-sm font-medium text-yellow-900">What will happen:</p>
                <ul className="text-xs text-yellow-800 list-disc list-inside space-y-1">
                  <li>A new random secure password will be generated</li>
                  <li>The old password will be invalidated immediately</li>
                  <li>New password will be emailed to the student</li>
                  <li>Student can login with the new password</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm font-medium text-green-900 mb-2">✓ Password Reset Successfully!</p>
                <p className="text-xs text-green-700">New password has been sent to the student's email.</p>
              </div>

              <div className="bg-orange-50 border-2 border-orange-300 rounded-lg p-4 space-y-3">
                <p className="text-sm font-medium text-orange-900">New Password:</p>
                <div className="bg-white p-3 rounded border border-orange-200">
                  <p className="text-lg font-mono font-bold text-center text-orange-700 select-all">
                    {resetPassword}
                  </p>
                </div>
                <p className="text-xs text-orange-700">
                  ⚠️ <strong>Important:</strong> Save this password now. The student has also received it via email.
                </p>
              </div>

              {resettingStudent && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs space-y-1">
                  <p><strong>Email:</strong> {resettingStudent.email}</p>
                  <p><strong>New Password:</strong> {resetPassword}</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            {!resetPassword ? (
              <>
                <Button type="button" variant="outline" onClick={() => setIsResetPasswordDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleResetPassword}
                  disabled={isResettingPassword}
                  variant="destructive"
                  className="gap-2"
                >
                  {isResettingPassword ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Resetting...
                    </>
                  ) : (
                    <>
                      <KeyRound className="w-4 h-4" />
                      Reset Password
                    </>
                  )}
                </Button>
              </>
            ) : (
              <Button type="button" onClick={closeResetPasswordDialog} className="w-full">
                Close
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Register Account Dialog */}
      <Dialog open={isRegisterDialogOpen} onOpenChange={setIsRegisterDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Register Student Portal Account</DialogTitle>
          </DialogHeader>

          {!generatedPassword ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                This will create a student portal account for:
              </p>

              {registeringStudent && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
                  <p><strong>Name:</strong> {registeringStudent.name}</p>
                  <p><strong>Student ID:</strong> {registeringStudent.studentId}</p>
                  <p><strong>Email:</strong> {registeringStudent.email}</p>
                  <p><strong>Class:</strong> {registeringStudent.class}{registeringStudent.stream ? ` - ${registeringStudent.stream}` : ''}</p>
                </div>
              )}

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 space-y-2">
                <p className="text-sm font-medium text-yellow-900">What will happen:</p>
                <ul className="text-xs text-yellow-800 list-disc list-inside space-y-1">
                  <li>A random secure password will be generated</li>
                  <li>Login credentials will be emailed to the student</li>
                  <li>Student can login immediately to the portal</li>
                  <li>Student should change password on first login</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm font-medium text-green-900 mb-2">✓ Account Created Successfully!</p>
                <p className="text-xs text-green-700">Login credentials have been sent to the student's email.</p>
              </div>

              <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-4 space-y-3">
                <p className="text-sm font-medium text-blue-900">Generated Password:</p>
                <div className="bg-white p-3 rounded border border-blue-200">
                  <p className="text-lg font-mono font-bold text-center text-blue-700 select-all">
                    {generatedPassword}
                  </p>
                </div>
                <p className="text-xs text-blue-700">
                  ⚠️ <strong>Important:</strong> Save this password now. It won't be shown again. The student has also received it via email.
                </p>
              </div>

              {registeringStudent && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs space-y-1">
                  <p><strong>Email:</strong> {registeringStudent.email}</p>
                  <p><strong>Password:</strong> {generatedPassword}</p>
                  <p><strong>Portal URL:</strong> {window.location.origin}/login</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            {!generatedPassword ? (
              <>
                <Button type="button" variant="outline" onClick={() => setIsRegisterDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleRegisterAccount}
                  disabled={isRegistering}
                  className="gap-2"
                >
                  {isRegistering ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      Create Account & Send Email
                    </>
                  )}
                </Button>
              </>
            ) : (
              <Button type="button" onClick={closeRegisterDialog} className="w-full">
                Close
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reassign Roll Numbers Dialog */}
      <Dialog open={showReassignDialog} onOpenChange={setShowReassignDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reassign Roll Numbers</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              This will reassign roll numbers to all students in the selected class/section/stream based on alphabetical order of their names.
            </p>

            <div className="space-y-2">
              <Label>Class *</Label>
              <Select
                value={reassignParams.class}
                onValueChange={(v) => setReassignParams({ ...reassignParams, class: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select class" />
                </SelectTrigger>
                <SelectContent>
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].map((c) => (
                    <SelectItem key={c} value={c}>Class {c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {['9', '10', '11', '12'].includes(reassignParams.class) && (
              <div className="space-y-2">
                <Label>Stream</Label>
                <Select
                  value={reassignParams.stream}
                  onValueChange={(v) => setReassignParams({ ...reassignParams, stream: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All streams" />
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
              <Label>Section</Label>
              <Select
                value={reassignParams.section}
                onValueChange={(v) => setReassignParams({ ...reassignParams, section: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All sections" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sections</SelectItem>
                  <SelectItem value="nosection">No Section</SelectItem>
                  <SelectItem value="A">Section A</SelectItem>
                  <SelectItem value="B">Section B</SelectItem>
                  <SelectItem value="C">Section C</SelectItem>
                  <SelectItem value="D">Section D</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-xs text-yellow-800">
                <strong>Warning:</strong> This will update roll numbers for all matching students. This action cannot be undone.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setShowReassignDialog(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleReassignRollNumbers}
              disabled={!reassignParams.class || isReassigning}
            >
              {isReassigning ? 'Reassigning...' : 'Reassign Roll Numbers'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminStudents;