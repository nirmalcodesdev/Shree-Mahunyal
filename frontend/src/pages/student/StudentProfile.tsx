import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { StudentLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import { updateProfile } from '@/store/slices/authSlice';
import { useCompleteStudentProfile } from '@/hooks/useStudentData';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { User, Phone, Mail, MapPin, Calendar, GraduationCap, Users, Save, Loader2, Shield, Edit, KeyRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

const profileSchema = z.object({
  phone: z.string().min(10, 'Phone number must be at least 10 digits').max(15).optional().or(z.literal('')),
  address: z.string().max(200).optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

const StudentProfile = () => {
  const { user } = useAppSelector((state) => state.auth);
  const { profile, student, isLoading, error, refetch } = useCompleteStudentProfile() as any;
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Debug logs
  console.log('🔍 [StudentProfile] user:', user);
  console.log('🔍 [StudentProfile] profile:', profile);
  console.log('🔍 [StudentProfile] isLoading:', isLoading);
  console.log('🔍 [StudentProfile] error:', error);

  const { register, handleSubmit, formState: { errors: formErrors }, reset } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      phone: profile?.phone || '',
      address: profile?.address || '',
    },
  });

  // Update form when profile loads
  useEffect(() => {
    if (profile) {
      reset({
        phone: profile.phone || '',
        address: profile.address || '',
      });
    }
  }, [profile, reset]);

  const onSubmit = async (data: ProfileFormData) => {
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    dispatch(updateProfile(data));
    setIsSubmitting(false);
    toast({
      title: 'Profile Updated',
      description: 'Your profile has been updated successfully.',
    });
  };

  const getInitials = (name: string) => {
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  // Show loading state
  if (isLoading) {
    return (
      <StudentLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </StudentLayout>
    );
  }

  // Show error state
  if (error) {
    return (
      <StudentLayout>
        <ErrorDisplay error={error} onRetry={refetch} />
      </StudentLayout>
    );
  }

  const infoItems = [
    { icon: GraduationCap, label: 'Student ID', value: profile?.studentId || user?.studentId, color: 'text-primary' },
    { icon: GraduationCap, label: 'Class', value: profile?.class || user?.class, color: 'text-blue-600' },
    ...((profile?.stream || user?.stream) && ['9', '10', '11', '12'].includes(profile?.class || user?.class || '') ? [{ 
      icon: GraduationCap, 
      label: 'Stream', 
      value: (profile?.stream || user?.stream) === 'Technical' ? 'Technical (Computer Engineering)' : 'General', 
      color: (profile?.stream || user?.stream) === 'Technical' ? 'text-cyan-600' : 'text-blue-600' 
    }] : []),
    ...((profile?.section || user?.section) ? [{ icon: Users, label: 'Section', value: profile?.section || user?.section, color: 'text-indigo-600' }] : []),
    { icon: Calendar, label: 'Date of Birth', value: profile?.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : '-', color: 'text-purple-600' },
    { icon: Calendar, label: 'Enrolled', value: profile?.enrollmentDate ? new Date(profile.enrollmentDate).toLocaleDateString() : '-', color: 'text-emerald-600' },
    { icon: Users, label: 'Guardian', value: profile?.guardianName || '-', color: 'text-amber-600' },
    { icon: Phone, label: 'Guardian Phone', value: profile?.guardianPhone || '-', color: 'text-rose-600' },
  ];

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">My Profile</h1>
          <p className="text-muted-foreground">View and update your profile information</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <Card className="border-0 shadow-xl overflow-hidden">
            <div className="h-24 bg-gradient-to-br from-primary to-primary/80" />
            <CardContent className="p-6 -mt-12 text-center">
              <Avatar className="w-24 h-24 mx-auto border-4 border-background shadow-xl">
                <AvatarFallback className="text-2xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground font-bold">
                  {user?.name ? getInitials(user.name) : 'U'}
                </AvatarFallback>
              </Avatar>
              <h2 className="text-xl font-bold mt-4">{user?.name}</h2>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
              <Badge className="mt-2" variant="secondary">Active Student</Badge>
              
              {/* Change Password Button */}
              <Button 
                onClick={() => navigate('/student/change-password')}
                variant="outline"
                className="w-full mt-4 gap-2 border-primary/20 hover:bg-primary/5"
              >
                <KeyRound className="w-4 h-4" />
                Change Password
              </Button>
              
              <div className="mt-6 space-y-3 text-left">
                {infoItems.map((item, index) => (
                  <div 
                    key={item.label} 
                    className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className={cn('w-9 h-9 rounded-lg bg-background flex items-center justify-center shrink-0', item.color)}>
                      <item.icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                      <p className="font-medium text-sm truncate">{item.value || '-'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Edit Form */}
          <Card className="lg:col-span-2 border-0 shadow-xl overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-primary to-accent" />
            <CardHeader className="flex flex-row items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Edit className="w-5 h-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">Edit Profile</CardTitle>
                <p className="text-sm text-muted-foreground">Update your contact information</p>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" value={user?.name || ''} disabled className="bg-muted h-11" />
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Shield className="w-3 h-3" /> Contact admin to change
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" value={user?.email || ''} disabled className="bg-muted h-11" />
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Shield className="w-3 h-3" /> Cannot be changed
                    </p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      placeholder="+977-98XXXXXXXX"
                      {...register('phone')}
                      className={cn('h-11', formErrors.phone && 'border-destructive')}
                    />
                    {formErrors.phone && (
                      <p className="text-xs text-destructive">{formErrors.phone.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      placeholder="Your current address"
                      {...register('address')}
                      className={cn('h-11', formErrors.address && 'border-destructive')}
                    />
                    {formErrors.address && (
                      <p className="text-xs text-destructive">{formErrors.address.message}</p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t">
                  <Button type="submit" disabled={isSubmitting} className="gap-2 shadow-lg shadow-primary/25">
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" /> Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </StudentLayout>
  );
};

export default StudentProfile;
