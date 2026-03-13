import { PublicLayout } from '@/components/layouts';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AnimatedSection } from '@/components/ui/animated-section';
import { Link } from 'react-router-dom';
import {
  Laptop,
  BookOpen,
  Library,
  Clock,
  Users,
  Award,
  ArrowRight,
  CheckCircle,
  GraduationCap,
  Phone,
  Wrench,
  Calculator,
  Microscope
} from 'lucide-react';

const courses = [
  {
    title: 'Secondary Education (Grade 9-10)',
    description: 'Comprehensive secondary education program preparing students for the Secondary Education Examination (SEE). Approved for secondary level since 2008 AD (2064 BS).',
    icon: GraduationCap,
    duration: '2 Years',
    seats: '120 Students',
    eligibility: 'Completion of Grade 8 (Basic Education)',
    highlights: [
      'SEE preparation curriculum',
      'Science and Mathematics focus',
      'English and Nepali language',
      'Social studies and Health/PE',
      'Computer education included',
    ],
    color: 'from-primary to-primary/80',
  },
  {
    title: 'Technical Education (+2 Level)',
    description: 'Skill-oriented technical programs approved by the National Examinations Board of Nepal in 2008 AD (2064 BS). Combines academic learning with practical vocational skills.',
    icon: Wrench,
    duration: '2 Years',
    seats: '48 Students',
    eligibility: 'SEE Passed with minimum C grade in Math & Science',
    highlights: [
      'Computer Engineering basics',
      'Electrical/Electronics fundamentals',
      'Practical lab training',
      'Industry visit opportunities',
      'Job-ready skills development',
    ],
    color: 'from-orange-500 to-amber-500',
  },
  {
    title: 'Higher Secondary (+2) - Science',
    description: 'Two-year higher secondary program in Science stream, preparing students for further studies in medicine, engineering, and technical fields.',
    icon: Microscope,
    duration: '2 Years',
    seats: '40 Students',
    eligibility: 'SEE Passed with minimum B grade in Math & Science',
    highlights: [
      'Physics, Chemistry, Biology',
      'Advanced Mathematics',
      'English and Nepali',
      'Practical lab sessions',
      'University preparation focus',
    ],
    color: 'from-accent to-accent/80',
  },
  {
    title: 'Higher Secondary (+2) - Management',
    description: 'Two-year program focusing on business, accounting, and management studies for students interested in commerce and business careers.',
    icon: BookOpen,
    duration: '2 Years',
    seats: '60 Students',
    eligibility: 'SEE Passed with minimum C grade',
    highlights: [
      'Accounting and Economics',
      'Business Studies',
      'Marketing fundamentals',
      'Computer applications',
      'Entrepreneurship skills',
    ],
    color: 'from-primary to-accent',
  },
  {
    title: 'Higher Secondary (+2) - Education',
    description: 'Comprehensive program aimed at preparing future teachers with strong academic foundations and teaching methodologies for primary and secondary levels.',
    icon: Library,
    duration: '2 Years',
    seats: '40 Students',
    eligibility: 'SEE Passed with minimum D+ grade',
    highlights: [
      'Teaching methodology training',
      'Child psychology fundamentals',
      'Classroom management skills',
      'Practical teaching practice',
      'Educational leadership basics',
    ],
    color: 'from-emerald-500 to-teal-500',
  },
];

const CoursesPage = () => {
  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary via-primary to-primary/90 py-16 md:py-24 text-primary-foreground overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary-foreground/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary-foreground/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 relative">
          <div className="text-center max-w-3xl mx-auto">
            <AnimatedSection animation="fade-down">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-primary-foreground/10 flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
                <GraduationCap className="w-8 h-8 md:w-10 md:h-10" />
              </div>
            </AnimatedSection>
            <AnimatedSection animation="fade-up" delay={100}>
              <Badge variant="secondary" className="mb-4">Bardagoriya-6, Baskoti, Kailali</Badge>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 md:mb-6">
                Academic Programs
              </h1>
            </AnimatedSection>
            <AnimatedSection animation="fade-up" delay={200}>
              <p className="text-base md:text-lg text-primary-foreground/80 max-w-2xl mx-auto leading-relaxed">
                Offering secondary education and higher secondary (+2) programs including
                technical education streams approved by the National Examinations Board of Nepal since 2008 AD (2064 BS).
              </p>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Technical Education Notice */}
      <section className="py-8 md:py-12 bg-gradient-to-r from-orange-50 to-amber-50 border-y border-orange-100">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6 text-center md:text-left">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center shadow-lg">
              <Award className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-lg md:text-xl font-bold text-orange-900 mb-1">
                Technical Education Programs
              </h3>
              <p className="text-orange-800 max-w-3xl text-sm md:text-base">
                Approved by the National Examinations Board of Nepal in 2008 AD (2064 BS).
                Our technical education combines academic learning with practical vocational skills
                for students seeking skill-oriented career paths.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <AnimatedSection animation="fade-up" className="text-center mb-12">
            <Badge variant="outline" className="mb-4">Programs Offered</Badge>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">Our Courses</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Comprehensive academic programs from secondary level through higher secondary (+2),
              including technical education streams.
            </p>
          </AnimatedSection>

          <div className="space-y-8 lg:space-y-12">
            {courses.map((course, index) => (
              <AnimatedSection key={course.title} animation="fade-up" delay={index * 150}>
                <Card className="border-0 shadow-xl overflow-hidden hover:shadow-2xl transition-shadow duration-300">
                  <div className={`h-2 bg-gradient-to-r ${course.color}`} />
                  <div className="grid lg:grid-cols-3 gap-0">
                    {/* Course Info */}
                    <div className="lg:col-span-2 p-6 lg:p-8">
                      <div className="flex flex-wrap items-center gap-3 mb-4">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${course.color} flex items-center justify-center`}>
                          <course.icon className="w-6 h-6 text-primary-foreground" />
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="secondary" className="gap-1">
                            <Clock className="w-3 h-3" />
                            {course.duration}
                          </Badge>
                          <Badge variant="outline" className="gap-1">
                            <Users className="w-3 h-3" />
                            {course.seats}
                          </Badge>
                        </div>
                      </div>

                      <h2 className="text-xl lg:text-2xl font-bold mb-3">{course.title}</h2>
                      <p className="text-muted-foreground leading-relaxed mb-4">{course.description}</p>

                      <div className="bg-muted/50 rounded-lg p-4 mb-6">
                        <p className="text-sm">
                          <span className="font-semibold text-foreground flex items-center gap-2 mb-1">
                            <Award className="w-4 h-4 text-primary" />
                            Eligibility
                          </span>
                          <span className="text-muted-foreground">{course.eligibility}</span>
                        </p>
                      </div>

                      <Link to="/admissions/apply">
                        <Button className="gap-2 shadow-lg shadow-primary/25">
                          Apply Now <ArrowRight className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>

                    {/* Highlights */}
                    <div className="bg-gradient-to-br from-secondary/50 to-muted/30 p-6 lg:p-8 border-t lg:border-t-0 lg:border-l border-border">
                      <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-primary" />
                        Program Highlights
                      </h3>
                      <ul className="space-y-3">
                        {course.highlights.map((highlight, i) => (
                          <li key={i} className="flex items-start gap-3 text-sm">
                            <CheckCircle className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                            <span>{highlight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Card>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-br from-secondary/30 to-background">
        <div className="container mx-auto px-4">
          <AnimatedSection animation="zoom-in">
            <Card className="border-0 shadow-xl overflow-hidden max-w-4xl mx-auto">
              <div className="h-2 bg-gradient-to-r from-primary via-accent to-primary" />
              <CardContent className="p-8 lg:p-12 text-center">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
                  <Phone className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-2xl lg:text-3xl font-bold mb-4">
                  Ready to Start Your Journey?
                </h2>
                <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
                  Have questions about our programs? Contact us for more information
                  or visit our campus in Bardagoriya-6, Baskoti, Kailali.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link to="/admissions/apply">
                    <Button size="lg" className="gap-2 shadow-lg shadow-primary/25 w-full sm:w-auto">
                      Apply for Admission <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Link to="/contact">
                    <Button size="lg" variant="outline" className="gap-2 w-full sm:w-auto">
                      Contact Us
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>
        </div>
      </section>
    </PublicLayout>
  );
};

export default CoursesPage;