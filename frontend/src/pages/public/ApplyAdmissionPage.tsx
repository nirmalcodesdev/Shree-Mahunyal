import { useEffect, useState } from 'react';
import { PublicLayout } from '@/components/layouts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Upload,
  User,
  Phone,
  Users,
  GraduationCap,
  FileText,
  Send,
  Calendar,
  MapPin,
  Mail,
  School,
  Shield,
  Clock,
  HelpCircle,
  Sparkles,
  AlertCircle,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatedSection } from '@/components/ui/animated-section';
import { cn } from '@/lib/utils';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { createAdmission } from '@/store/slices/admissionsSlice';
import { PHONE_NUMBER } from '@/constants';

const applySchema = z.object({
  // Student Information
  applicantName: z.string().min(3, 'Name must be at least 3 characters').max(100),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['male', 'female', 'other'], { required_error: 'Please select gender' }),
  nationality: z.string().min(2, 'Nationality is required'),

  // Academic Information
  applyingForClass: z.string().min(1, 'Please select a class'),
  stream: z.enum(['General', 'Technical']).optional(),

  // Contact Information
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits').max(15),
  permanentAddress: z.string().min(5, 'Permanent address must be at least 5 characters').max(200),
  temporaryAddress: z.string().max(200).optional(),
  city: z.string().min(2, 'City is required'),
  district: z.string().min(2, 'District is required'),
  province: z.string().min(2, 'Province is required'),

  // Guardian Information
  guardianName: z.string().min(3, 'Guardian name must be at least 3 characters').max(100),
  guardianPhone: z.string().min(10, 'Guardian phone must be at least 10 digits').max(15),
  guardianEmail: z.string().email('Invalid email').optional().or(z.literal('')),
  guardianRelation: z.enum(['father', 'mother', 'grandfather', 'grandmother', 'uncle', 'aunt', 'brother', 'sister', 'other'], { required_error: 'Please select relation' }),
  guardianOccupation: z.string().min(2, 'Guardian occupation is required'),
  guardianAddress: z.string().max(200).optional(),

  // Emergency Contact
  emergencyContactName: z.string().max(100).optional(),
  emergencyContactPhone: z.string().max(15).optional(),
  emergencyContactRelation: z.string().max(50).optional(),

  previousSchool: z.string().max(100).optional(),
  previousClass: z.string().max(50).optional(),
  previousPercentage: z.string().optional(),
  hasTransferCertificate: z.boolean().optional(),

  // Additional Information
  medicalConditions: z.string().max(500).optional(),
  specialNeeds: z.string().max(500).optional(),
  extracurricularInterests: z.string().max(500).optional(),

  // Terms
  agreeTerms: z.boolean().refine(val => val === true, 'You must agree to terms and conditions'),
}).refine(
  (data) => {
    // Stream is required for classes 9-12
    const requiresStream = ['9', '10', '11', '12'].includes(data.applyingForClass);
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

type ApplyFormData = z.infer<typeof applySchema>;

// Class structure matching AdminStudents.tsx - Classes 1 to 12
const classes = [
  { value: '1', label: 'Class 1' },
  { value: '2', label: 'Class 2' },
  { value: '3', label: 'Class 3' },
  { value: '4', label: 'Class 4' },
  { value: '5', label: 'Class 5' },
  { value: '6', label: 'Class 6' },
  { value: '7', label: 'Class 7' },
  { value: '8', label: 'Class 8' },
  { value: '9', label: 'Class 9' },
  { value: '10', label: 'Class 10' },
  { value: '11', label: 'Class 11' },
  { value: '12', label: 'Class 12' },
];

const steps = [
  { id: 1, title: 'Student Info', icon: User, description: 'Personal details' },
  { id: 2, title: 'Contact', icon: Phone, description: 'Address & contact' },
  { id: 3, title: 'Guardian', icon: Users, description: 'Parent/Guardian info' },
  { id: 4, title: 'Academic', icon: GraduationCap, description: 'Education background' },
  { id: 5, title: 'Additional', icon: FileText, description: 'Medical & interests' },
  { id: 6, title: 'Review', icon: CheckCircle, description: 'Confirm & submit' },
];

const ApplyAdmissionPage = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [admissionsOpen, setAdmissionsOpen] = useState(true);
  const [admissionMessage, setAdmissionMessage] = useState('');
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [closedClasses, setClosedClasses] = useState<string[]>([]);
  const [closedStreams, setClosedStreams] = useState<Array<{ class: string; streams: string[] }>>([]);
  const [classCapacity, setClassCapacity] = useState<Array<{ class: string; capacity: number; currentCount: number }>>([]);

  // Message state for inline notifications
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Check admission status on mount
  useEffect(() => {
    const checkAdmissionStatus = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}/settings/public`);
        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setAdmissionsOpen(data.data.admissionsOpen);
            setAdmissionMessage(data.data.admissionMessage || 'Admissions are currently closed. Please check back later.');
            setClosedClasses(data.data.closedClasses || []);
            setClosedStreams(data.data.closedStreams || []);
            setClassCapacity(data.data.classCapacity || []);
          }
        }
      } catch (error) {
        console.error('Error checking admission status:', error);
        // Default to open if check fails
        setAdmissionsOpen(true);
      } finally {
        setCheckingStatus(false);
      }
    };

    checkAdmissionStatus();
  }, []);

  const form = useForm<ApplyFormData>({
    resolver: zodResolver(applySchema),
    defaultValues: {
      // Student Information
      applicantName: '',
      dateOfBirth: '',
      gender: undefined,
      nationality: 'Nepali',

      // Academic Information
      applyingForClass: '',
      stream: undefined,

      // Contact Information
      email: '',
      phone: '',
      permanentAddress: '',
      temporaryAddress: '',
      city: '',
      district: '',
      province: '',

      // Guardian Information
      guardianName: '',
      guardianPhone: '',
      guardianEmail: '',
      guardianRelation: undefined,
      guardianOccupation: '',
      guardianAddress: '',

      // Emergency Contact
      emergencyContactName: '',
      emergencyContactPhone: '',
      emergencyContactRelation: '',

      previousSchool: '',
      previousClass: '',
      previousPercentage: '',
      hasTransferCertificate: false,

      // Additional Information
      medicalConditions: '',
      specialNeeds: '',
      extracurricularInterests: '',

      // Terms
      agreeTerms: false,
    },
  });

  const watchedValues = form.watch();

  const validateStep = async (step: number) => {
    let fieldsToValidate: (keyof ApplyFormData)[] = [];

    switch (step) {
      case 1:
        fieldsToValidate = ['applicantName', 'dateOfBirth', 'gender', 'nationality', 'applyingForClass'];
        // Add stream validation for classes 9-12
        if (['9', '10', '11', '12'].includes(form.getValues('applyingForClass'))) {
          fieldsToValidate.push('stream');
        }
        break;
      case 2:
        fieldsToValidate = ['email', 'phone', 'permanentAddress', 'city', 'district', 'province'];
        break;
      case 3:
        fieldsToValidate = ['guardianName', 'guardianPhone', 'guardianRelation', 'guardianOccupation'];
        break;
      case 4:
        // Academic fields are optional
        return true;
      case 5:
        // Additional fields are optional
        return true;
      case 6:
        fieldsToValidate = ['agreeTerms'];
        break;
    }

    const result = await form.trigger(fieldsToValidate);
    return result;
  };

  const nextStep = async () => {
    const isValid = await validateStep(currentStep);
    if (isValid && currentStep < 6) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const onSubmit = async (data: ApplyFormData) => {
    setIsSubmitting(true);
    setSubmitMessage(null); // Clear previous messages

    try {
      // Prepare admission data
      const admissionData = {
        // Student Information
        applicantName: data.applicantName,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
        nationality: data.nationality,

        // Contact Information
        email: data.email,
        phone: data.phone,
        permanentAddress: data.permanentAddress,
        temporaryAddress: data.temporaryAddress || undefined,
        city: data.city,
        district: data.district,
        province: data.province,

        // Guardian Information
        guardianName: data.guardianName,
        guardianPhone: data.guardianPhone,
        guardianEmail: data.guardianEmail || undefined,
        guardianRelation: data.guardianRelation,
        guardianOccupation: data.guardianOccupation,
        guardianAddress: data.guardianAddress || undefined,

        // Emergency Contact
        emergencyContactName: data.emergencyContactName || undefined,
        emergencyContactPhone: data.emergencyContactPhone || undefined,
        emergencyContactRelation: data.emergencyContactRelation || undefined,

        // Academic Information
        applyingForClass: data.applyingForClass,
        stream: data.stream || undefined,
        previousSchool: data.previousSchool || undefined,
        previousClass: data.previousClass || undefined,
        previousPercentage: data.previousPercentage ? parseFloat(data.previousPercentage) : undefined,
        hasTransferCertificate: data.hasTransferCertificate || false,

        // Additional Information
        medicalConditions: data.medicalConditions || undefined,
        specialNeeds: data.specialNeeds || undefined,
        extracurricularInterests: data.extracurricularInterests || undefined,
      };

      // Submit to backend
      await dispatch(createAdmission(admissionData)).unwrap();

      setSubmitMessage({
        type: 'success',
        message: 'Application submitted successfully! Please check your email for confirmation.'
      });

      // Delay transition to success page for user to read the message
      setTimeout(() => setIsSubmitted(true), 2000);
    } catch (error: any) {
      console.error('Application submission error:', error);
      setSubmitMessage({
        type: 'error',
        message: typeof error === 'string' ? error : (error?.message || 'Failed to submit application. Please try again.')
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <PublicLayout>
        <div className="min-h-[70vh] flex items-center justify-center py-16 bg-gradient-to-b from-secondary/30 to-background">
          <AnimatedSection animation="zoom-in">
            <Card className="max-w-lg w-full mx-4 border-0 shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-primary to-primary/80 p-8 text-center">
                <div className="w-20 h-20 rounded-full bg-background/20 flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                  <CheckCircle className="w-10 h-10 text-background" />
                </div>
                <h2 className="text-2xl font-bold text-primary-foreground mb-2">Application Submitted!</h2>
                <p className="text-primary-foreground/80 text-sm">
                  Your admission application has been received
                </p>
              </div>
              <CardContent className="p-8 text-center">
                <div className="bg-secondary/50 rounded-xl p-4 mb-6">
                  <p className="text-xs text-muted-foreground mb-1">Application Reference Number</p>
                  <p className="font-mono text-xl font-bold text-primary">
                    SMS-{new Date().getFullYear()}-XXXXXX
                  </p>
                </div>

                {/* Email Confirmation Alert */}
                <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-6">
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 shrink-0" />
                    <div className="text-left flex-1">
                      <p className="font-semibold text-sm text-green-900 dark:text-green-100 mb-1">
                        Confirmation Email Sent
                      </p>
                      <p className="text-xs text-green-700 dark:text-green-300">
                        A confirmation email has been sent to your registered email address. Please check your inbox (and spam folder) for application details.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 text-left mb-8">
                  <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 border border-border">
                    <Clock className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold text-sm mb-1">Application Review Process</p>
                      <p className="text-xs text-muted-foreground">
                        Your application will be reviewed within 5-7 working days. We will send you an email notification once the review is completed with the admission decision.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 border border-border">
                    <Phone className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold text-sm mb-1">We'll Contact You</p>
                      <p className="text-xs text-muted-foreground">
                        Our admission team will contact you on your provided phone number for any additional information or document verification if required.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 border border-border">
                    <FileText className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold text-sm mb-1">Required Documents</p>
                      <p className="text-xs text-muted-foreground">
                        Please keep the following documents ready: Birth certificate, previous grade marksheets, transfer certificate, and recent passport-size photographs. Bring these when called for verification.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
                    <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold text-sm text-blue-900 dark:text-blue-100 mb-1">
                        Status Update via Email
                      </p>
                      <p className="text-xs text-blue-700 dark:text-blue-300">
                        You will receive an email notification with the admission decision (Accepted/Rejected) along with next steps and further instructions once the review is completed.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Link to="/" className="flex-1">
                    <Button variant="outline" className="w-full">Go to Homepage</Button>
                  </Link>
                  <Link to="/admissions" className="flex-1">
                    <Button className="w-full">View Admission Info</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      {/* Header */}
      <section className="bg-gradient-to-br from-primary via-primary to-primary/90 py-10 lg:py-14 text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary-foreground/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary-foreground/5 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 relative">
          <Link to="/admissions" className="inline-flex items-center gap-2 text-sm text-primary-foreground/70 hover:text-primary-foreground mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Admissions
          </Link>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-accent-foreground" />
            </div>
            <div>
              <Badge className="bg-background/20 text-primary-foreground border-0 mb-1">
                <Sparkles className="w-3 h-3 mr-1" />
                Academic Year 2082 B.S.
              </Badge>
              <h1 className="text-2xl lg:text-3xl font-bold">Admission Application Form</h1>
            </div>
          </div>
          <p className="text-primary-foreground/70 max-w-2xl text-sm lg:text-base">
            Complete all required fields to submit your admission application. You can save your progress and return later.
          </p>
        </div>
      </section>

      {/* Progress Steps */}
      <section className="sticky top-0 z-30 bg-card/95 backdrop-blur-lg border-b border-border py-4 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <button
                  onClick={() => currentStep > step.id && setCurrentStep(step.id)}
                  disabled={currentStep < step.id}
                  className={cn(
                    "flex flex-col items-center transition-all",
                    currentStep >= step.id ? "cursor-pointer" : "cursor-not-allowed opacity-50"
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center transition-all duration-300 border-2",
                    currentStep === step.id
                      ? "bg-primary text-primary-foreground border-primary scale-110 shadow-lg shadow-primary/30"
                      : currentStep > step.id
                        ? "bg-primary/10 text-primary border-primary"
                        : "bg-muted text-muted-foreground border-muted-foreground/30"
                  )}>
                    {currentStep > step.id ? (
                      <CheckCircle className="w-5 h-5 lg:w-6 lg:h-6" />
                    ) : (
                      <step.icon className="w-4 h-4 lg:w-5 lg:h-5" />
                    )}
                  </div>
                  <span className={cn(
                    "text-[10px] lg:text-xs font-medium mt-1.5 hidden sm:block",
                    currentStep === step.id ? "text-primary" : "text-muted-foreground"
                  )}>
                    {step.title}
                  </span>
                </button>
                {index < steps.length - 1 && (
                  <div className={cn(
                    "w-8 sm:w-12 lg:w-20 h-0.5 mx-1 sm:mx-2 transition-colors duration-300",
                    currentStep > step.id ? "bg-primary" : "bg-muted-foreground/30"
                  )} />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section className="py-8 lg:py-12 bg-secondary/30 min-h-[60vh]">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">

            {/* Admission Closed Message */}
            {!checkingStatus && !admissionsOpen && (
              <AnimatedSection animation="fade-up">
                <Card className="border-0 shadow-xl mb-6 overflow-hidden">
                  <div className="bg-gradient-to-r from-destructive/10 via-destructive/5 to-transparent p-6 border-l-4 border-destructive">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
                        <AlertCircle className="w-6 h-6 text-destructive" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-foreground mb-2">Admissions Currently Closed</h3>
                        <p className="text-muted-foreground mb-4">
                          {admissionMessage}
                        </p>
                        <div className="flex flex-wrap gap-3">
                          <Link to="/admissions">
                            <Button variant="outline" size="sm">
                              View Admission Info
                            </Button>
                          </Link>
                          <Link to="/contact">
                            <Button variant="outline" size="sm">
                              Contact Us
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </AnimatedSection>
            )}

            {/* Submit Success/Error Message */}
            {submitMessage && (
              <AnimatedSection animation="fade-up">
                <Card className={cn(
                  "border-0 shadow-xl mb-6 overflow-hidden",
                  submitMessage.type === 'success' ? 'border-l-4 border-l-green-500' : 'border-l-4 border-l-destructive'
                )}>
                  <div className={cn(
                    "p-6",
                    submitMessage.type === 'success'
                      ? 'bg-gradient-to-r from-green-500/10 via-green-500/5 to-transparent'
                      : 'bg-gradient-to-r from-destructive/10 via-destructive/5 to-transparent'
                  )}>
                    <div className="flex items-start gap-4">
                      <div className={cn(
                        "w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0",
                        submitMessage.type === 'success' ? 'bg-green-500/10' : 'bg-destructive/10'
                      )}>
                        {submitMessage.type === 'success' ? (
                          <CheckCircle className="w-6 h-6 text-green-600" />
                        ) : (
                          <AlertCircle className="w-6 h-6 text-destructive" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className={cn(
                          "text-lg font-semibold mb-2",
                          submitMessage.type === 'success' ? 'text-green-700 dark:text-green-400' : 'text-destructive'
                        )}>
                          {submitMessage.type === 'success' ? 'Application Submitted Successfully!' : 'Submission Failed'}
                        </h3>
                        <p className="text-muted-foreground">
                          {submitMessage.message}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSubmitMessage(null)}
                        className="flex-shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              </AnimatedSection>
            )}

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>

                {/* Step 1: Student Information */}
                {currentStep === 1 && (
                  <AnimatedSection animation="fade-up">
                    <Card className="border-0 shadow-xl">
                      <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent border-b border-border/50">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <User className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">Student Information</CardTitle>
                            <CardDescription>Enter the student's personal details</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-6 space-y-6">
                        <FormField
                          control={form.control}
                          name="applicantName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-semibold">Full Name (as per Birth Certificate) *</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Enter student's full name"
                                  className="h-12 text-base"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="grid sm:grid-cols-2 gap-6">
                          <FormField
                            control={form.control}
                            name="dateOfBirth"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm font-semibold">Date of Birth *</FormLabel>
                                <FormControl>
                                  <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                    <Input type="date" className="h-12 pl-11" {...field} />
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="gender"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm font-semibold">Gender *</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger className="h-12">
                                      <SelectValue placeholder="Select gender" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="male">Male</SelectItem>
                                    <SelectItem value="female">Female</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <FormField
                          control={form.control}
                          name="applyingForClass"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-semibold">Applying for Class/Grade *</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="h-12">
                                    <SelectValue placeholder="Select class" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {classes.map(cls => {
                                    const isClosed = closedClasses.includes(cls.value);
                                    const capacity = classCapacity.find(c => c.class === cls.value);
                                    const isFull = capacity && capacity.currentCount >= capacity.capacity;
                                    const availableSeats = capacity ? capacity.capacity - (capacity.currentCount || 0) : null;

                                    return (
                                      <SelectItem
                                        key={cls.value}
                                        value={cls.value}
                                        disabled={isClosed || !!isFull}
                                      >
                                        {cls.label}
                                        {isClosed && ' (Closed)'}
                                        {isFull && ' (Full)'}
                                        {!isClosed && !isFull && availableSeats !== null && availableSeats < 10 && ` (${availableSeats} seats left)`}
                                      </SelectItem>
                                    );
                                  })}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="nationality"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-semibold">Nationality *</FormLabel>
                              <FormControl>
                                <Input className="h-12" placeholder="e.g., Nepali" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* Stream Selection - Only for Classes 9-12 */}
                        {(['9', '10', '11', '12'].includes(watchedValues.applyingForClass)) && (
                          <FormField
                            control={form.control}
                            name="stream"
                            render={({ field }) => {
                              const selectedClass = watchedValues.applyingForClass;
                              const streamSettings = closedStreams.find(s => s.class === selectedClass);
                              const closedStreamsForClass = streamSettings?.streams || [];

                              return (
                                <FormItem>
                                  <FormLabel className="text-sm font-semibold">Stream *</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger className="h-12">
                                        <SelectValue placeholder="Select stream" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem
                                        value="General"
                                        disabled={closedStreamsForClass.includes('General')}
                                      >
                                        General{closedStreamsForClass.includes('General') ? ' (Closed)' : ''}
                                      </SelectItem>
                                      <SelectItem
                                        value="Technical"
                                        disabled={closedStreamsForClass.includes('Technical')}
                                      >
                                        Technical (Computer Engineering){closedStreamsForClass.includes('Technical') ? ' (Closed)' : ''}
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormDescription className="text-xs">
                                    Required for classes 9-12. Technical stream includes computer engineering basics.
                                  </FormDescription>
                                  <FormMessage />
                                </FormItem>
                              );
                            }}
                          />
                        )}
                      </CardContent>
                    </Card>
                  </AnimatedSection>
                )}

                {/* Step 2: Contact Information */}
                {currentStep === 2 && (
                  <AnimatedSection animation="fade-up">
                    <Card className="border-0 shadow-xl">
                      <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent border-b border-border/50">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Phone className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">Contact Information</CardTitle>
                            <CardDescription>How can we reach you?</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-6 space-y-6">
                        <div className="grid sm:grid-cols-2 gap-6">
                          <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm font-semibold">Email Address *</FormLabel>
                                <FormControl>
                                  <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                    <Input
                                      type="email"
                                      placeholder="email@example.com"
                                      className="h-12 pl-11"
                                      {...field}
                                    />
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="phone"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm font-semibold">Phone Number *</FormLabel>
                                <FormControl>
                                  <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                    <Input
                                      type="tel"
                                      placeholder="98XXXXXXXX"
                                      className="h-12 pl-11"
                                      {...field}
                                    />
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <FormField
                          control={form.control}
                          name="permanentAddress"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-semibold">Permanent Address *</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
                                  <Textarea
                                    placeholder="Ward No., Tole/Street, Municipality/VDC"
                                    className="pl-11 min-h-[80px]"
                                    {...field}
                                  />
                                </div>
                              </FormControl>
                              <FormDescription className="text-xs">Full permanent address with ward number</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="temporaryAddress"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-semibold">Temporary Address</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="If different from permanent address (Optional)"
                                  className="min-h-[80px]"
                                  {...field}
                                />
                              </FormControl>
                              <FormDescription className="text-xs">Leave blank if same as permanent address</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="grid sm:grid-cols-3 gap-6">
                          <FormField
                            control={form.control}
                            name="city"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm font-semibold">City *</FormLabel>
                                <FormControl>
                                  <Input className="h-12" placeholder="e.g., Dhangadhi" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="district"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm font-semibold">District *</FormLabel>
                                <FormControl>
                                  <Input className="h-12" placeholder="e.g., Kailali" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="province"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm font-semibold">Province *</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger className="h-12">
                                      <SelectValue placeholder="Select province" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="Koshi Province">Koshi Province</SelectItem>
                                    <SelectItem value="Madhesh Province">Madhesh Province</SelectItem>
                                    <SelectItem value="Bagmati Province">Bagmati Province</SelectItem>
                                    <SelectItem value="Gandaki Province">Gandaki Province</SelectItem>
                                    <SelectItem value="Lumbini Province">Lumbini Province</SelectItem>
                                    <SelectItem value="Karnali Province">Karnali Province</SelectItem>
                                    <SelectItem value="Sudurpashchim Province">Sudurpashchim Province</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </AnimatedSection>
                )}

                {/* Step 3: Guardian Information */}
                {currentStep === 3 && (
                  <AnimatedSection animation="fade-up">
                    <Card className="border-0 shadow-xl">
                      <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent border-b border-border/50">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Users className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">Guardian Information</CardTitle>
                            <CardDescription>Parent or legal guardian details</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-6 space-y-6">
                        <FormField
                          control={form.control}
                          name="guardianName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-semibold">Guardian's Full Name *</FormLabel>
                              <FormControl>
                                <Input
                                  className="h-12"
                                  placeholder="Enter guardian's full name"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="grid sm:grid-cols-2 gap-6">
                          <FormField
                            control={form.control}
                            name="guardianPhone"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm font-semibold">Guardian's Phone *</FormLabel>
                                <FormControl>
                                  <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                    <Input
                                      type="tel"
                                      placeholder="98XXXXXXXX"
                                      className="h-12 pl-11"
                                      {...field}
                                    />
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="guardianEmail"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm font-semibold">Guardian's Email</FormLabel>
                                <FormControl>
                                  <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                    <Input
                                      type="email"
                                      placeholder="guardian@example.com (Optional)"
                                      className="h-12 pl-11"
                                      {...field}
                                    />
                                  </div>
                                </FormControl>
                                <FormDescription className="text-xs">Optional field</FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="grid sm:grid-cols-2 gap-6">
                          <FormField
                            control={form.control}
                            name="guardianRelation"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm font-semibold">Relation to Student *</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger className="h-12">
                                      <SelectValue placeholder="Select relation" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="father">Father</SelectItem>
                                    <SelectItem value="mother">Mother</SelectItem>
                                    <SelectItem value="grandfather">Grandfather</SelectItem>
                                    <SelectItem value="grandmother">Grandmother</SelectItem>
                                    <SelectItem value="uncle">Uncle</SelectItem>
                                    <SelectItem value="aunt">Aunt</SelectItem>
                                    <SelectItem value="brother">Brother</SelectItem>
                                    <SelectItem value="sister">Sister</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="guardianOccupation"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm font-semibold">Guardian's Occupation *</FormLabel>
                                <FormControl>
                                  <Input className="h-12" placeholder="e.g., Teacher, Business" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <FormField
                          control={form.control}
                          name="guardianAddress"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-semibold">Guardian's Address</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="If different from student's address (Optional)"
                                  className="min-h-[60px]"
                                  {...field}
                                />
                              </FormControl>
                              <FormDescription className="text-xs">Leave blank if same as student's permanent address</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <Separator className="my-6" />

                        <div className="space-y-4">
                          <div className="flex items-center gap-2">
                            <Shield className="w-5 h-5 text-primary" />
                            <h4 className="text-sm font-semibold text-foreground">Emergency Contact (Secondary)</h4>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Provide an alternate contact person in case guardian is unreachable
                          </p>

                          <div className="grid sm:grid-cols-2 gap-6">
                            <FormField
                              control={form.control}
                              name="emergencyContactName"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-sm font-semibold">Contact Name</FormLabel>
                                  <FormControl>
                                    <Input
                                      className="h-12"
                                      placeholder="Full name (Optional)"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name="emergencyContactPhone"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-sm font-semibold">Contact Phone</FormLabel>
                                  <FormControl>
                                    <div className="relative">
                                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                      <Input
                                        type="tel"
                                        placeholder="98XXXXXXXX (Optional)"
                                        className="h-12 pl-11"
                                        {...field}
                                      />
                                    </div>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <FormField
                            control={form.control}
                            name="emergencyContactRelation"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm font-semibold">Relation to Student</FormLabel>
                                <FormControl>
                                  <Input
                                    className="h-12"
                                    placeholder="e.g., Uncle, Aunt, Neighbor (Optional)"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </AnimatedSection>
                )}

                {/* Step 4: Previous Education */}
                {currentStep === 4 && (
                  <AnimatedSection animation="fade-up">
                    <Card className="border-0 shadow-xl">
                      <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent border-b border-border/50">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <School className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">Previous Education</CardTitle>
                            <CardDescription>Details about previous schooling (if any)</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-6 space-y-6">
                        <div className="grid sm:grid-cols-2 gap-6">
                          <FormField
                            control={form.control}
                            name="previousSchool"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm font-semibold">Previous School Name</FormLabel>
                                <FormControl>
                                  <Input className="h-12" placeholder="Enter school name" {...field} />
                                </FormControl>
                                <FormDescription>Leave blank if not applicable</FormDescription>
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="previousClass"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm font-semibold">Last Class Completed</FormLabel>
                                <FormControl>
                                  <Input className="h-12" placeholder="e.g., Class 5" {...field} />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </div>

                        <FormField
                          control={form.control}
                          name="remarks"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-semibold">Additional Information</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Any special requirements, medical conditions, or other information you'd like us to know..."
                                  className="min-h-[120px]"
                                  {...field}
                                />
                              </FormControl>
                              <FormDescription>Maximum 500 characters</FormDescription>
                            </FormItem>
                          )}
                        />

                        {/* Documents Notice */}
                        <div className="rounded-xl border-2 border-dashed border-accent/50 bg-accent/5 p-6">
                          <div className="flex gap-4">
                            <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
                              <Upload className="w-6 h-6 text-accent" />
                            </div>
                            <div>
                              <h4 className="font-semibold mb-2">Required Documents</h4>
                              <p className="text-sm text-muted-foreground mb-3">
                                Please bring the following documents when visiting the school:
                              </p>
                              <ul className="text-sm text-muted-foreground space-y-1.5">
                                <li className="flex items-center gap-2">
                                  <CheckCircle className="w-4 h-4 text-primary" />
                                  Birth Certificate (Original + Photocopy)
                                </li>
                                <li className="flex items-center gap-2">
                                  <CheckCircle className="w-4 h-4 text-primary" />
                                  Previous School Leaving Certificate
                                </li>
                                <li className="flex items-center gap-2">
                                  <CheckCircle className="w-4 h-4 text-primary" />
                                  Character Certificate
                                </li>
                                <li className="flex items-center gap-2">
                                  <CheckCircle className="w-4 h-4 text-primary" />
                                  Academic Transcripts/Marksheet
                                </li>
                                <li className="flex items-center gap-2">
                                  <CheckCircle className="w-4 h-4 text-primary" />
                                  4 Passport-size Photographs
                                </li>
                                <li className="flex items-center gap-2">
                                  <CheckCircle className="w-4 h-4 text-primary" />
                                  Guardian's Citizenship Copy
                                </li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </AnimatedSection>
                )}

                {/* Step 5: Review & Submit */}
                {currentStep === 5 && (
                  <AnimatedSection animation="fade-up">
                    <Card className="border-0 shadow-xl mb-6">
                      <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent border-b border-border/50">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <FileText className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">Review Application</CardTitle>
                            <CardDescription>Please review your information before submitting</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-6">
                        {/* Student Info Summary */}
                        <div className="mb-6">
                          <div className="flex items-center gap-2 mb-3">
                            <User className="w-4 h-4 text-primary" />
                            <h4 className="font-semibold text-sm">Student Information</h4>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="ml-auto h-7 text-xs"
                              onClick={() => setCurrentStep(1)}
                            >
                              Edit
                            </Button>
                          </div>
                          <div className="bg-muted/50 rounded-lg p-4 grid sm:grid-cols-2 gap-3 text-sm">
                            <div>
                              <span className="text-muted-foreground">Full Name:</span>
                              <p className="font-medium">{watchedValues.applicantName || '-'}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Date of Birth:</span>
                              <p className="font-medium">{watchedValues.dateOfBirth || '-'}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Gender:</span>
                              <p className="font-medium capitalize">{watchedValues.gender || '-'}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Applying For:</span>
                              <p className="font-medium">{classes.find(c => c.value === watchedValues.applyingForClass)?.label || '-'}</p>
                            </div>
                          </div>
                        </div>

                        <Separator className="my-6" />

                        {/* Contact Info Summary */}
                        <div className="mb-6">
                          <div className="flex items-center gap-2 mb-3">
                            <Phone className="w-4 h-4 text-primary" />
                            <h4 className="font-semibold text-sm">Contact Information</h4>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="ml-auto h-7 text-xs"
                              onClick={() => setCurrentStep(2)}
                            >
                              Edit
                            </Button>
                          </div>
                          <div className="bg-muted/50 rounded-lg p-4 grid sm:grid-cols-2 gap-3 text-sm">
                            <div>
                              <span className="text-muted-foreground">Email:</span>
                              <p className="font-medium">{watchedValues.email || '-'}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Phone:</span>
                              <p className="font-medium">{watchedValues.phone || '-'}</p>
                            </div>
                            <div className="sm:col-span-2">
                              <span className="text-muted-foreground">Address:</span>
                              <p className="font-medium">{watchedValues.address || '-'}, {watchedValues.district || ''}</p>
                            </div>
                          </div>
                        </div>

                        <Separator className="my-6" />

                        {/* Guardian Info Summary */}
                        <div className="mb-6">
                          <div className="flex items-center gap-2 mb-3">
                            <Users className="w-4 h-4 text-primary" />
                            <h4 className="font-semibold text-sm">Guardian Information</h4>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="ml-auto h-7 text-xs"
                              onClick={() => setCurrentStep(3)}
                            >
                              Edit
                            </Button>
                          </div>
                          <div className="bg-muted/50 rounded-lg p-4 grid sm:grid-cols-2 gap-3 text-sm">
                            <div>
                              <span className="text-muted-foreground">Guardian Name:</span>
                              <p className="font-medium">{watchedValues.guardianName || '-'}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Phone:</span>
                              <p className="font-medium">{watchedValues.guardianPhone || '-'}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Relation:</span>
                              <p className="font-medium capitalize">{watchedValues.guardianRelation || '-'}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Occupation:</span>
                              <p className="font-medium">{watchedValues.guardianOccupation || 'Not specified'}</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Terms & Submit */}
                    <Card className="border-0 shadow-xl">
                      <CardContent className="p-6 space-y-6">
                        <div className="rounded-xl bg-primary/5 border border-primary/20 p-4">
                          <div className="flex gap-3">
                            <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                            <div className="text-sm">
                              <p className="font-semibold text-primary mb-1">Data Privacy</p>
                              <p className="text-muted-foreground">
                                Your information is secure and will only be used for admission purposes.
                              </p>
                            </div>
                          </div>
                        </div>

                        <FormField
                          control={form.control}
                          name="agreeTerms"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-lg border p-4">
                              <FormControl>
                                <Checkbox
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                  className="mt-0.5"
                                />
                              </FormControl>
                              <div className="space-y-1 leading-none">
                                <FormLabel className="font-medium">
                                  I agree to the terms and conditions *
                                </FormLabel>
                                <FormDescription className="text-xs">
                                  By submitting this application, I confirm that all the information provided is accurate
                                  and complete. I understand that any false information may result in rejection of the application.
                                </FormDescription>
                                <FormMessage />
                              </div>
                            </FormItem>
                          )}
                        />
                      </CardContent>
                    </Card>
                  </AnimatedSection>
                )}

                {/* Navigation Buttons */}
                <div className="flex items-center justify-between mt-8 pt-6 border-t border-border/50">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={currentStep === 1 ? () => navigate('/admissions') : prevStep}
                    disabled={isSubmitting}
                    className="gap-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    {currentStep === 1 ? 'Cancel' : 'Previous'}
                  </Button>

                  {currentStep < 5 ? (
                    <Button
                      type="button"
                      onClick={nextStep}
                      className="gap-2 min-w-[140px]"
                    >
                      Next Step
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="gap-2 min-w-[180px] bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/30"
                    >
                      {isSubmitting ? (
                        <>
                          <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Submit Application
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </form>
            </Form>

            {/* Help Card */}
            <Card className="mt-8 border-0 shadow-lg bg-muted/50">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <HelpCircle className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-sm">Need Help?</h4>
                  <p className="text-xs text-muted-foreground">
                    Contact us at <a href={`tel:${PHONE_NUMBER}`} className="text-primary font-medium">{PHONE_NUMBER}</a> or visit our office
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default ApplyAdmissionPage;
