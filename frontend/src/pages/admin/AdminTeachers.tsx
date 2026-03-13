import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AdminLayout } from '@/components/layouts';
import { ConfirmDialog } from '@/components/common';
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
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import {
  UserCog, Search, Plus, Mail, Phone,
  GraduationCap, Building, Pencil, Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { fetchTeachers, createTeacher, updateTeacherAsync, deleteTeacherAsync } from '@/store/slices/teachersSlice';
import { Teacher } from '@/types';

const teacherSchema = z.object({
  name: z.string().min(2, 'Name is required').max(100),
  email: z.string().email('Invalid email'),
  employeeId: z.string().min(3, 'Employee ID is required'),
  phone: z.string().min(10, 'Valid phone required'),
  address: z.string().min(5, 'Address is required'),
  department: z.string().min(2, 'Department is required'),
  designation: z.string().min(2, 'Designation is required'),
  qualification: z.string().min(2, 'Qualification is required'),
  experience: z.string().min(1, 'Experience is required'),
  dateOfJoining: z.string().min(1, 'Date of joining is required'),
  subjects: z.string().min(1, 'At least one subject is required'),
  classes: z.string().min(1, 'At least one class is required'),
});

type TeacherFormData = z.infer<typeof teacherSchema>;

// Shimmer loading component
const Shimmer = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse bg-muted/60 rounded", className)} />
);

const AdminTeachers = () => {
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const { teachers } = useAppSelector((state) => state.teachers);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<TeacherFormData>({
    resolver: zodResolver(teacherSchema),
  });

  // Fetch teachers on component mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await dispatch(fetchTeachers({ limit: 100 }));
      setTimeout(() => setIsLoading(false), 300);
    };
    loadData();
  }, [dispatch]);

  const departments = [...new Set(teachers.map(t => t.department))];

  const filteredTeachers = teachers.filter(teacher => {
    const matchesSearch = teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacher.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = departmentFilter === 'all' || teacher.department === departmentFilter;
    return matchesSearch && matchesDept;
  });

  const openAddModal = () => {
    setEditingTeacher(null);
    reset({
      name: '', email: '', employeeId: '', phone: '', address: '',
      department: '', designation: '', qualification: '', experience: '',
      dateOfJoining: '', subjects: '', classes: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    reset({
      name: teacher.name,
      email: teacher.email,
      employeeId: teacher.employeeId,
      phone: teacher.phone,
      address: teacher.address,
      department: teacher.department,
      designation: teacher.designation,
      qualification: teacher.qualification,
      experience: teacher.experience,
      dateOfJoining: teacher.dateOfJoining,
      subjects: teacher.subjects.join(', '),
      classes: teacher.classes.join(', '),
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (data: TeacherFormData) => {
    try {
      const teacherData = {
        ...data,
        subjects: data.subjects.split(',').map(s => s.trim()).filter(s => s),
        classes: data.classes.split(',').map(c => c.trim()).filter(c => c),
        status: 'active',
      };

      if (editingTeacher) {
        await dispatch(updateTeacherAsync({
          id: editingTeacher.id,
          data: teacherData,
        })).unwrap();
        toast({ title: 'Teacher Updated', description: `${data.name} has been updated successfully.` });
      } else {
        await dispatch(createTeacher(teacherData)).unwrap();
        toast({ title: 'Teacher Added', description: `${data.name} has been added successfully.` });
      }
      setIsModalOpen(false);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error || 'Failed to save teacher',
        variant: 'destructive'
      });
    }
  };

  const handleDelete = async () => {
    if (deletingId) {
      try {
        await dispatch(deleteTeacherAsync(deletingId)).unwrap();
        toast({ title: 'Teacher Deleted', description: 'Teacher has been removed successfully.' });
        setIsDeleteOpen(false);
        setDeletingId(null);
      } catch (error: any) {
        toast({
          title: 'Error',
          description: error || 'Failed to delete teacher',
          variant: 'destructive'
        });
      }
    }
  };

  const getDesignationColor = (designation: string) => {
    switch (designation) {
      case 'Principal': return 'bg-accent text-accent-foreground';
      case 'Vice Principal': return 'bg-primary/10 text-primary';
      case 'Senior Teacher': return 'bg-info/10 text-info';
      case 'Teacher': return 'bg-success/10 text-success';
      case 'Assistant Teacher': return 'bg-warning/10 text-warning';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  // Stats
  const totalTeachers = teachers.length;
  const activeTeachers = teachers.filter(t => t.status === 'active').length;
  const departmentCount = departments.length;

  // Shimmer card for teacher loading
  const ShimmerTeacherCard = () => (
    <Card className="border-0 shadow-lg overflow-hidden">
      <CardContent className="p-4 md:p-5 space-y-4">
        <div className="flex items-start gap-3 md:gap-4">
          <Shimmer className="w-12 h-12 md:w-14 md:h-14 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1 flex-1">
                <Shimmer className="h-5 w-32" />
                <Shimmer className="h-4 w-20" />
              </div>
              <div className="flex gap-1">
                <Shimmer className="h-7 w-7 md:h-8 md:w-8 rounded" />
                <Shimmer className="h-7 w-7 md:h-8 md:w-8 rounded" />
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <Shimmer className="h-4 w-full" />
          <Shimmer className="h-4 w-3/4" />
          <Shimmer className="h-4 w-1/2" />
        </div>
        <Shimmer className="h-px w-full" />
        <div className="space-y-2">
          <Shimmer className="h-3 w-16" />
          <div className="flex gap-1">
            <Shimmer className="h-5 w-16" />
            <Shimmer className="h-5 w-16" />
            <Shimmer className="h-5 w-12" />
          </div>
        </div>
        <div className="flex justify-between">
          <Shimmer className="h-3 w-24" />
          <Shimmer className="h-3 w-16" />
        </div>
      </CardContent>
    </Card>
  );

  return (
    <AdminLayout>
      <div className="space-y-4 md:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl md:text-2xl lg:text-3xl font-bold">Teacher Management</h1>
            <p className="text-muted-foreground mt-1 text-sm">Manage teaching staff and their assignments</p>
          </div>
          <Button onClick={openAddModal} className="gap-2">
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Teacher</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>

        {/* Stats with shimmer */}
        <div className="grid grid-cols-3 gap-3 md:gap-4">
          {isLoading ? (
            // Shimmer stats
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="border-0 shadow-lg">
                <CardContent className="p-3 md:p-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <Shimmer className="h-3 w-12" />
                      <Shimmer className="h-6 w-8" />
                    </div>
                    <Shimmer className="w-8 h-8 md:w-10 md:h-10 rounded-xl shrink-0" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <>
              <Card className="border-0 shadow-lg">
                <CardContent className="p-3 md:p-4">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0">
                      <p className="text-xs md:text-sm text-muted-foreground truncate">Total</p>
                      <p className="text-lg md:text-2xl font-bold">{totalTeachers}</p>
                    </div>
                    <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <UserCog className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-lg">
                <CardContent className="p-3 md:p-4">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0">
                      <p className="text-xs md:text-sm text-muted-foreground truncate">Active</p>
                      <p className="text-lg md:text-2xl font-bold text-success">{activeTeachers}</p>
                    </div>
                    <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-success/10 flex items-center justify-center shrink-0">
                      <GraduationCap className="w-4 h-4 md:w-5 md:h-5 text-success" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-lg">
                <CardContent className="p-3 md:p-4">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0">
                      <p className="text-xs md:text-sm text-muted-foreground truncate">Depts</p>
                      <p className="text-lg md:text-2xl font-bold">{departmentCount}</p>
                    </div>
                    <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-info/10 flex items-center justify-center shrink-0">
                      <Building className="w-4 h-4 md:w-5 md:h-5 text-info" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Filters with shimmer */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-3 md:p-4">
            {isLoading ? (
              <div className="flex flex-col gap-3 md:flex-row md:gap-4">
                <Shimmer className="h-10 flex-1" />
                <Shimmer className="h-10 w-full md:w-48" />
              </div>
            ) : (
              <div className="flex flex-col gap-3 md:flex-row md:gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    {departments.map(dept => (
                      <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Teachers Grid with shimmer */}
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4">
          {isLoading ? (
            // Shimmer teacher cards
            Array.from({ length: 6 }).map((_, i) => (
              <ShimmerTeacherCard key={i} />
            ))
          ) : (
            filteredTeachers.map((teacher, index) => (
              <Card
                key={teacher.id}
                className="border-0 shadow-lg hover:shadow-xl transition-all animate-fade-in overflow-hidden"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardContent className="p-4 md:p-5">
                  <div className="flex items-start gap-3 md:gap-4">
                    <Avatar className="w-12 h-12 md:w-14 md:h-14 border-2 border-primary/20 shrink-0">
                      <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground font-semibold text-sm md:text-base">
                        {getInitials(teacher.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-sm md:text-base truncate">{teacher.name}</h3>
                          <Badge className={cn("mt-1 text-[10px] md:text-xs", getDesignationColor(teacher.designation))}>
                            {teacher.designation}
                          </Badge>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 md:h-8 md:w-8"
                            onClick={(e) => { e.stopPropagation(); openEditModal(teacher); }}
                          >
                            <Pencil className="w-3 h-3 md:w-4 md:h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 md:h-8 md:w-8 text-destructive"
                            onClick={(e) => { e.stopPropagation(); setDeletingId(teacher.id); setIsDeleteOpen(true); }}
                          >
                            <Trash2 className="w-3 h-3 md:w-4 md:h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 md:mt-4 space-y-1.5 md:space-y-2 text-xs md:text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Building className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
                      <span className="truncate">{teacher.department}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
                      <span className="truncate">{teacher.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
                      <span>{teacher.phone}</span>
                    </div>
                  </div>

                  <div className="mt-3 md:mt-4 pt-3 md:pt-4 border-t">
                    <p className="text-[10px] md:text-xs text-muted-foreground mb-1.5 md:mb-2">Subjects</p>
                    <div className="flex flex-wrap gap-1 md:gap-1.5">
                      {teacher.subjects.slice(0, 3).map(subject => (
                        <Badge key={subject} variant="secondary" className="text-[10px] md:text-xs">
                          {subject}
                        </Badge>
                      ))}
                      {teacher.subjects.length > 3 && (
                        <Badge variant="secondary" className="text-[10px] md:text-xs">
                          +{teacher.subjects.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="mt-2 md:mt-3 flex items-center justify-between text-[10px] md:text-xs text-muted-foreground">
                    <span className="truncate">{teacher.qualification}</span>
                    <span className="shrink-0">{teacher.experience}</span>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {!isLoading && filteredTeachers.length === 0 && (
          <Card className="border-0 shadow-lg">
            <CardContent className="p-8 text-center">
              <UserCog className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No teachers found</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingTeacher ? 'Edit Teacher' : 'Add New Teacher'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                <Label>Employee ID *</Label>
                <Input {...register('employeeId')} className={cn(errors.employeeId && 'border-destructive')} />
                {errors.employeeId && <p className="text-xs text-destructive">{errors.employeeId.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Phone *</Label>
                <Input {...register('phone')} className={cn(errors.phone && 'border-destructive')} />
                {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Department *</Label>
                <Input {...register('department')} placeholder="e.g., Mathematics" className={cn(errors.department && 'border-destructive')} />
                {errors.department && <p className="text-xs text-destructive">{errors.department.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Designation *</Label>
                <Select onValueChange={(v) => setValue('designation', v)} defaultValue={editingTeacher?.designation}>
                  <SelectTrigger><SelectValue placeholder="Select designation" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Principal">Principal</SelectItem>
                    <SelectItem value="Vice Principal">Vice Principal</SelectItem>
                    <SelectItem value="Senior Teacher">Senior Teacher</SelectItem>
                    <SelectItem value="Teacher">Teacher</SelectItem>
                    <SelectItem value="Assistant Teacher">Assistant Teacher</SelectItem>
                  </SelectContent>
                </Select>
                {errors.designation && <p className="text-xs text-destructive">{errors.designation.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Qualification *</Label>
                <Input {...register('qualification')} placeholder="e.g., M.Ed, B.Ed" className={cn(errors.qualification && 'border-destructive')} />
                {errors.qualification && <p className="text-xs text-destructive">{errors.qualification.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Experience *</Label>
                <Input {...register('experience')} placeholder="e.g., 5 years" className={cn(errors.experience && 'border-destructive')} />
                {errors.experience && <p className="text-xs text-destructive">{errors.experience.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Date of Joining *</Label>
                <Input type="date" {...register('dateOfJoining')} className={cn(errors.dateOfJoining && 'border-destructive')} />
                {errors.dateOfJoining && <p className="text-xs text-destructive">{errors.dateOfJoining.message}</p>}
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Address *</Label>
                <Input {...register('address')} className={cn(errors.address && 'border-destructive')} />
                {errors.address && <p className="text-xs text-destructive">{errors.address.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Subjects * (comma-separated)</Label>
                <Input {...register('subjects')} placeholder="e.g., Mathematics, Physics" className={cn(errors.subjects && 'border-destructive')} />
                {errors.subjects && <p className="text-xs text-destructive">{errors.subjects.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Classes * (comma-separated)</Label>
                <Input {...register('classes')} placeholder="e.g., 9, 10" className={cn(errors.classes && 'border-destructive')} />
                {errors.classes && <p className="text-xs text-destructive">{errors.classes.message}</p>}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isLoading}>{editingTeacher ? 'Update' : 'Add'} Teacher</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete Teacher"
        description="Are you sure you want to delete this teacher? This action cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </AdminLayout>
  );
};

export default AdminTeachers;