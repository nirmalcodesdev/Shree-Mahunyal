import { PublicLayout } from '@/components/layouts';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AnimatedSection } from '@/components/ui/animated-section';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Users,
  Building2,
  GraduationCap,
  ArrowRight,
  Laptop,
  Library,
  Award,
  Target
} from 'lucide-react';

const academicLinks = [
  {
    title: 'Curriculum',
    description: 'Explore our comprehensive curriculum following the national standards with focus on practical learning.',
    icon: BookOpen,
    href: '/academics/curriculum',
    color: 'from-primary to-primary/80',
  },
  {
    title: 'Courses & Programs',
    description: 'Diploma in Computer Engineering, Education, and Humanities programs designed for career success.',
    icon: Laptop,
    href: '/academics/courses',
    color: 'from-accent to-accent/80',
  },
  // {
  //   title: 'Faculty',
  //   description: 'Meet our dedicated team of qualified and experienced educators committed to student success.',
  //   icon: Users,
  //   href: '/academics/faculty',
  //   color: 'from-primary to-accent',
  // },
  {
    title: 'Facilities',
    description: 'Modern infrastructure including computer labs, science labs, library, and sports facilities.',
    icon: Building2,
    href: '/academics/facilities',
    color: 'from-accent to-primary',
  },
];

const stats = [
  { value: '500+', label: 'Students', icon: Users },
  { value: '50+', label: 'Teachers', icon: GraduationCap },
  { value: '3', label: 'Programs', icon: Laptop },
  { value: '5000+', label: 'Library Books', icon: Library },
];

const AcademicsPage = () => {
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
              <Badge variant="secondary" className="mb-4">Academics</Badge>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 md:mb-6">
                Academic Excellence
              </h1>
            </AnimatedSection>
            <AnimatedSection animation="fade-up" delay={200}>
              <p className="text-base md:text-lg text-primary-foreground/80 max-w-2xl mx-auto leading-relaxed">
                Discover our comprehensive academic programs, dedicated faculty,
                and world-class facilities designed for holistic student development.
              </p>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Academic Links */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <AnimatedSection animation="fade-up" className="text-center mb-12 md:mb-16">
            <Badge variant="outline" className="mb-4">Explore</Badge>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">
              Academic Resources
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Explore our academic offerings and learn more about what makes our school special.
            </p>
          </AnimatedSection>

          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            {academicLinks.map((link, index) => (
              <AnimatedSection key={link.title} animation="fade-up" delay={index * 100}>
                <Link to={link.href}>
                  <Card className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer overflow-hidden">
                    <div className={`h-1.5 bg-gradient-to-r ${link.color}`} />
                    <CardContent className="p-6 lg:p-8">
                      <div className="flex items-start gap-4">
                        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${link.color} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                          <link.icon className="w-7 h-7 text-primary-foreground" />
                        </div>
                        <div className="flex-1">
                          <h2 className="text-xl lg:text-2xl font-bold mb-2 group-hover:text-primary transition-colors">
                            {link.title}
                          </h2>
                          <p className="text-muted-foreground leading-relaxed mb-4">
                            {link.description}
                          </p>
                          <span className="inline-flex items-center gap-2 text-primary font-medium">
                            Learn More <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-b from-secondary/30 to-background">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-center max-w-5xl mx-auto">
            <AnimatedSection animation="fade-right">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                <Target className="w-7 h-7 text-primary" />
              </div>
              <h2 className="text-2xl md:text-3xl font-bold mb-4">Our Academic Mission</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                We are committed to providing quality education that nurtures intellectual growth,
                character development, and practical skills. Our curriculum is designed to prepare
                students for higher education and successful careers.
              </p>
              <Link to="/about">
                <Button variant="outline" className="gap-2">
                  Learn About Us <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </AnimatedSection>

            <AnimatedSection animation="fade-left" delay={200}>
              <Card className="border-0 shadow-xl overflow-hidden">
                <div className="h-1.5 bg-gradient-to-r from-primary to-accent" />
                <CardContent className="p-6 lg:p-8">
                  <div className="flex items-center gap-3 mb-4">
                    <Award className="w-6 h-6 text-primary" />
                    <h3 className="font-bold text-lg">Why Choose Our Academics?</h3>
                  </div>
                  <ul className="space-y-3">
                    {[
                      'National curriculum with practical focus',
                      'Experienced and dedicated faculty',
                      'Modern teaching methodologies',
                      'Regular assessments and feedback',
                      'Career counseling and guidance'
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                        <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                          <div className="w-2 h-2 rounded-full bg-primary" />
                        </div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-primary via-primary to-primary/90 text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary-foreground/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/4 w-64 h-64 bg-primary-foreground/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 relative">
          <AnimatedSection animation="fade-up" className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">By The Numbers</h2>
            <p className="text-primary-foreground/70">Our academic strength at a glance</p>
          </AnimatedSection>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <AnimatedSection key={stat.label} animation="zoom-in" delay={index * 100}>
                <div className="text-center">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-primary-foreground/10 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <stat.icon className="w-6 h-6 sm:w-7 sm:h-7" />
                  </div>
                  <div className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-1">{stat.value}</div>
                  <p className="text-sm text-primary-foreground/80">{stat.label}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default AcademicsPage;
