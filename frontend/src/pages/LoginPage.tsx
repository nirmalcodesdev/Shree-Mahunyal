import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  GraduationCap, Eye, EyeOff, ArrowLeft, Shield, BookOpen, Bell,
  FileText, Users, CheckCircle, Lock, Mail, AlertCircle, XCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppDispatch';
import { loginAsync, clearError } from '@/store/slices/authSlice';
import { cn } from '@/lib/utils';

// Demo credentials for testing
const demoCredentials = {
  student: { email: 'aarav.sharma@student.sms.edu.np', password: 'student123' },
  admin: { email: 'admin@sms.edu.np', password: 'admin123' },
};

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const studentFeatures = [
  { icon: FileText, title: 'View Results', description: 'Access your exam results and progress' },
  { icon: BookOpen, title: 'E-Library', description: 'Download study materials' },
  { icon: Bell, title: 'Notices', description: 'School announcements' },
  { icon: CheckCircle, title: 'Attendance', description: 'Track attendance records' },
];

const adminFeatures = [
  { icon: Users, title: 'Student Management', description: 'Manage student records' },
  { icon: FileText, title: 'Results & Reports', description: 'Publish exam results' },
  { icon: Bell, title: 'Notice Board', description: 'Manage school notices' },
  { icon: Shield, title: 'Full Control', description: 'Complete admin access' },
];

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { isLoading, error, isAuthenticated, user } = useAppSelector((state) => state.auth);
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState<'student' | 'admin'>('student');
  const [localError, setLocalError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  // Watch form fields
  const watchedEmail = watch('email');
  const watchedPassword = watch('password');

  // Clear errors when user starts typing
  useEffect(() => {
    if (watchedEmail || watchedPassword) {
      if (error) {
        dispatch(clearError());
      }
      if (localError) {
        setLocalError(null);
      }
    }
  }, [watchedEmail, watchedPassword]);

  // Clear errors when tab changes
  useEffect(() => {
    dispatch(clearError());
    setLocalError(null);
  }, [activeTab, dispatch]);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      const from = (location.state as any)?.from?.pathname;
      const redirectPath = user.role === 'admin' ? '/admin' : '/student';
      navigate(from || redirectPath, { replace: true });
    }
  }, [isAuthenticated, user, navigate, location]);

  const onSubmit = async (data: LoginFormData) => {
    // Clear all errors before attempting login
    dispatch(clearError());
    setLocalError(null);

    try {
      const result = await dispatch(loginAsync({
        email: data.email,
        password: data.password
      })).unwrap();

      // If we get here, login was successful
      // Navigation will happen in useEffect
    } catch (err: any) {
      // Handle the error
      const errorMessage = err?.message || err || 'Login failed. Please check your credentials.';
      setLocalError(errorMessage);
      console.error('Login error:', err);
    }
  };

  const fillDemoCredentials = (type: 'student' | 'admin') => {
    dispatch(clearError());
    setLocalError(null);
    const creds = type === 'admin' ? demoCredentials.admin : demoCredentials.student;
    setValue('email', creds.email);
    setValue('password', creds.password);
  };

  // Determine which error to display
  const displayError = localError || error;

  const getErrorIcon = () => {
    if (displayError?.toLowerCase().includes('network') || displayError?.toLowerCase().includes('connect')) {
      return <AlertCircle className="w-5 h-5" />;
    }
    return <XCircle className="w-5 h-5" />;
  };

  const getErrorTitle = () => {
    const role = activeTab === 'admin' ? 'Administrator' : 'Student';

    if (displayError?.toLowerCase().includes('network')) {
      return 'Connection Error';
    }
    if (displayError?.toLowerCase().includes('invalid') ||
      displayError?.toLowerCase().includes('credentials') ||
      displayError?.toLowerCase().includes('incorrect')) {
      return `${role} Login Failed`;
    }
    if (displayError?.toLowerCase().includes('authentication') ||
      displayError?.toLowerCase().includes('unauthorized')) {
      return `${role} Authentication Failed`;
    }
    return `${role} Login Error`;
  };

  const getErrorMessage = () => {
    if (!displayError) return '';

    // Remove any role prefix if it exists
    const cleanedError = displayError.replace(/^\[(Admin|Student)\]\s*/, '');

    // Provide user-friendly messages
    if (cleanedError.toLowerCase().includes('invalid') ||
      cleanedError.toLowerCase().includes('credentials') ||
      cleanedError.toLowerCase().includes('incorrect')) {
      if (activeTab === 'admin') {
        return 'Invalid administrator credentials. Please check your email and password.';
      }
      return 'Invalid student credentials. Please check your email and password.';
    }

    if (cleanedError.toLowerCase().includes('network') ||
      cleanedError.toLowerCase().includes('connect')) {
      return 'Unable to connect to the server. Please check your internet connection and try again.';
    }

    return cleanedError;
  };

  const features = activeTab === 'admin' ? adminFeatures : studentFeatures;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left Panel - Branding & Info */}
      <div className={cn(
        "lg:w-[55%] relative overflow-hidden transition-all duration-500",
        activeTab === 'admin'
          ? "bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900"
          : "bg-gradient-to-br from-primary via-primary to-primary/90"
      )}>
        {/* Decorative Background */}
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full blur-3xl opacity-20 bg-background" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full blur-3xl opacity-10 bg-background" />
          <div className="absolute inset-0 opacity-5" style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
            backgroundSize: '40px 40px'
          }} />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col h-full p-6 lg:p-12 text-primary-foreground">
          {/* School Header */}
          <div className="flex items-center gap-4 mb-8 lg:mb-12">
            <div className="w-14 h-14 lg:w-16 lg:h-16 rounded-full bg-primary-foreground/20 backdrop-blur-sm flex items-center justify-center">
              <GraduationCap className="w-8 h-8 lg:w-9 lg:h-9" />
            </div>
            <div>
              <h1 className="text-lg lg:text-xl font-bold">Shree Mahunyal Secondary School</h1>
              <p className="text-sm text-primary-foreground/70">Bardagoriya - 06, Baskoti (Kailali)</p>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 flex flex-col justify-center">
            <div className={cn(
              "w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl mb-6 transition-colors duration-500",
              activeTab === 'admin' ? "bg-primary-foreground/10 backdrop-blur-sm" : "bg-primary-foreground/20"
            )}>
              {activeTab === 'admin' ? <Shield className="w-8 h-8" /> : <GraduationCap className="w-8 h-8" />}
            </div>

            <h2 className="text-3xl lg:text-4xl font-bold leading-tight mb-4">
              {activeTab === 'admin' ? 'Administrator Portal' : 'Student Portal'}
            </h2>
            <p className="text-primary-foreground/70 leading-relaxed max-w-lg mb-10 hidden lg:block">
              {activeTab === 'admin'
                ? 'Manage students, results, notices, and school operations with complete administrative control.'
                : 'Access your dashboard, view results, download study materials, and stay connected with school updates.'}
            </p>

            {/* Features Grid */}
            <div className="hidden lg:grid grid-cols-2 gap-4 max-w-lg">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className={cn(
                    "p-4 rounded-xl backdrop-blur-sm transition-all duration-300",
                    activeTab === 'admin'
                      ? "bg-primary-foreground/5 hover:bg-primary-foreground/10 border border-primary-foreground/10"
                      : "bg-primary-foreground/10 hover:bg-primary-foreground/15"
                  )}
                >
                  <feature.icon className="w-6 h-6 mb-3 text-primary-foreground/90" />
                  <h3 className="font-semibold text-sm mb-1">{feature.title}</h3>
                  <p className="text-xs text-primary-foreground/60 leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="hidden lg:block pt-8 border-t border-primary-foreground/20">
            <p className="text-sm text-primary-foreground/60">
              © {new Date().getFullYear()} Shree Mahunyal Secondary School. All rights reserved.
            </p>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex flex-col bg-background">
        {/* Header */}
        <div className="p-4 lg:p-6 flex items-center justify-between border-b border-border">
          <Link
            to="/"
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Website
          </Link>
        </div>

        {/* Form Section */}
        <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
          <div className="w-full max-w-md">
            {/* Mobile School Info */}
            <div className="lg:hidden flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-sm font-bold">SMS Nepal</h1>
                <p className="text-xs text-muted-foreground">Login Portal</p>
              </div>
            </div>

            <Card className="border-0 shadow-none lg:border lg:shadow-xl bg-transparent lg:bg-card">
              <CardHeader className="p-0 lg:p-6 pb-0 lg:pb-6">
                <div className="text-center">
                  <h2 className="text-2xl lg:text-3xl font-bold mb-2">Welcome Back</h2>
                  <p className="text-muted-foreground">Sign in to continue to your portal</p>
                </div>
              </CardHeader>

              <CardContent className="p-0 lg:p-6 pt-6 lg:pt-0">
                {/* Tab Selector */}
                <Tabs
                  value={activeTab}
                  onValueChange={(v) => setActiveTab(v as 'student' | 'admin')}
                  className="mb-6"
                >
                  <TabsList className="grid grid-cols-2 h-14 p-1.5 bg-muted w-full">
                    <TabsTrigger
                      value="student"
                      className="gap-2 h-full data-[state=active]:shadow-md data-[state=active]:bg-card rounded-lg font-medium"
                    >
                      <GraduationCap className="w-4 h-4" />
                      Student
                    </TabsTrigger>
                    <TabsTrigger
                      value="admin"
                      className="gap-2 h-full data-[state=active]:shadow-md data-[state=active]:bg-card rounded-lg font-medium"
                    >
                      <Shield className="w-4 h-4" />
                      Admin
                    </TabsTrigger>
                  </TabsList>
                </Tabs>

                {/* Login Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email"
                        {...register('email')}
                        className={cn(
                          'h-12 pl-11 bg-muted/50 border-border focus:bg-background',
                          errors.email && 'border-destructive focus-visible:ring-destructive'
                        )}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-xs text-destructive">{errors.email.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                      <Link
                        to="/forgot-password"
                        className="text-xs text-primary hover:underline transition-colors"
                      >
                        Forgot Password?
                      </Link>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter your password"
                        {...register('password')}
                        className={cn(
                          'h-12 pl-11 pr-11 bg-muted/50 border-border focus:bg-background',
                          errors.password && 'border-destructive focus-visible:ring-destructive'
                        )}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-xs text-destructive">{errors.password.message}</p>
                    )}
                  </div>

                  {/* Error Display */}
                  {displayError && (
                    <div
                      className={cn(
                        "p-4 rounded-xl border-2 animate-in fade-in-50 slide-in-from-top-2 duration-300",
                        activeTab === 'admin'
                          ? "bg-destructive/10 border-destructive/30 text-destructive"
                          : "bg-destructive/10 border-destructive/30 text-destructive"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div className={cn(
                          "flex-shrink-0 mt-0.5 p-2 rounded-lg",
                          activeTab === 'admin'
                            ? "bg-destructive/20"
                            : "bg-destructive/20"
                        )}>
                          {getErrorIcon()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-base mb-1.5">{getErrorTitle()}</p>
                          <p className={cn(
                            "text-sm leading-relaxed",
                            activeTab === 'admin' ? "text-destructive/90" : "text-destructive/90"
                          )}>
                            {getErrorMessage()}
                          </p>

                          {activeTab === 'admin' && (displayError.toLowerCase().includes('invalid') || displayError.toLowerCase().includes('credentials')) && (
                            <p className="text-xs mt-2 opacity-75">
                              Only authorized administrators can access this portal
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            dispatch(clearError());
                            setLocalError(null);
                          }}
                          className={cn(
                            "flex-shrink-0 hover:opacity-100 transition-opacity",
                            activeTab === 'admin' ? "text-red-400/70" : "text-destructive/70"
                          )}
                          aria-label="Dismiss error"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  )}

                  <Button
                    type="submit"
                    className={cn(
                      "w-full h-12 text-sm font-semibold transition-all",
                      activeTab === 'admin' && "bg-slate-900 hover:bg-slate-800"
                    )}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                        Signing in...
                      </div>
                    ) : (
                      `Sign In as ${activeTab === 'admin' ? 'Administrator' : 'Student'}`
                    )}
                  </Button>
                </form>

                {/* Demo Credentials */}


                {
                  activeTab == "admin" && (
                    <div className="mt-8">
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-border" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                          <span className="bg-background lg:bg-card px-3 text-muted-foreground font-medium">Demo Access</span>
                        </div>
                      </div>

                      <div className="mt-4 p-4 rounded-xl bg-muted/50 border border-border">
                        <p className="text-xs text-muted-foreground text-center mb-3">
                          Try the {activeTab} portal with demo credentials
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full h-10 text-sm font-medium"
                          onClick={() => fillDemoCredentials(activeTab)}
                        >
                          Fill Demo {activeTab === 'admin' ? 'Admin' : ''} Credentials
                        </Button>
                        <p className="mt-3 text-center text-xs text-muted-foreground">
                          {activeTab === 'admin' ? 'admin@sms.edu.np' : ''}
                        </p>
                      </div>


                    </div>
                  )
                }
              </CardContent>
            </Card>

            {/* Mobile Footer */}
            <p className="lg:hidden text-center text-xs text-muted-foreground mt-8">
              © {new Date().getFullYear()} Shree Mahunyal Secondary School
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;