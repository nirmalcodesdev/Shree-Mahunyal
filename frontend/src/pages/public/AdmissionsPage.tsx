import { PublicLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, FileText, Calendar, Users, ArrowRight, GraduationCap, Clock, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

const requirements = [
  'Completed application form',
  'Birth certificate (original and photocopy)',
  'Previous school academic transcripts (if applicable)',
  'Transfer certificate from previous school (for Class 2 and above)',
  'Character certificate from previous school (for secondary level)',
  'Recent passport-size photographs (2-4 copies)',
  'Guardian\'s citizenship copy',
];

const steps = [
  { step: 1, title: 'Submit Application', description: 'Fill out the admission form online or collect from school office during Baisakh.', icon: FileText },
  { step: 2, title: 'Document Verification', description: 'Submit required documents for verification at the school office.', icon: CheckCircle },
  { step: 3, title: 'Interview (if required)', description: 'Attend informal interview with parents/guardians for secondary levels.', icon: Users },
  { step: 4, title: 'Admission Confirmation', description: 'Complete fee payment and receive admission letter.', icon: GraduationCap },
];

const fees = [
  { class: 'Class 1-5 (Primary)', admission: 'Free', monthly: 'Free', color: 'from-success/20 to-success/10' },
  { class: 'Class 6-8 (Lower Secondary)', admission: 'Free', monthly: 'Free', color: 'from-accent/20 to-accent/10' },
  { class: 'Class 9-10 (Secondary)', admission: 'Free', monthly: 'Free', color: 'from-primary/20 to-primary/10' },
  { class: 'Class 11-12 (Higher Secondary)', admission: 'As per NEB norms', monthly: 'As per NEB norms', color: 'from-warning/20 to-warning/10' },
];

const keyDates = [
  { icon: Calendar, title: 'Application Period', date: 'Baisakh 1-15, 2083', color: 'bg-primary/10 text-primary' },
  { icon: FileText, title: 'Document Verification', date: 'Baisakh 10-20, 2083', color: 'bg-accent/10 text-accent-foreground' },
  { icon: Users, title: 'Classes Begin', date: 'Baisakh 1, 2083', color: 'bg-destructive/10 text-destructive' },
];

const AdmissionsPage = () => {
  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary via-primary to-primary/90 py-16 md:py-24 text-primary-foreground overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary-foreground/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary-foreground/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 relative">
          <div className="text-center max-w-3xl mx-auto">
            <Badge className="mb-6 bg-accent text-accent-foreground px-4 py-1.5 text-sm animate-fade-in">
              <Star className="w-3.5 h-3.5 mr-1.5" />
              Admissions Open for 2083 B.S.
            </Badge>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 md:mb-6 animate-fade-in">Join Our School Family</h1>
            <p className="text-base md:text-lg text-primary-foreground/80 max-w-2xl mx-auto mb-8 animate-fade-in leading-relaxed">
              Begin your journey towards academic excellence and holistic development
              at Shree Mahunyal Secondary School. Free education for all students
              from Class 1 to 10 as per government policy.
            </p>
            <Link to="/admissions/apply">
              <Button size="lg" variant="secondary" className="gap-2 font-medium animate-fade-in">
                Apply Now <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Key Dates */}
      <section className="py-8 md:py-12 -mt-8 md:-mt-12 relative z-10">
        <div className="container mx-auto px-4">
          <div className="grid sm:grid-cols-3 gap-4">
            {keyDates.map((item, index) => (
              <Card
                key={item.title}
                className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-4 md:p-6 flex items-center gap-4">
                  <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center shrink-0', item.color)}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-sm md:text-base">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.date}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Admission Process */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 md:mb-16">
            <Badge variant="outline" className="mb-4">How To Apply</Badge>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">Admission Process</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Follow these simple steps to join our school family. Admissions are conducted
              fairly without entrance examinations as per Ministry of Education directives.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="relative">
              {/* Timeline Line */}
              <div className="absolute left-6 md:left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-primary/50 to-border" />

              {steps.map((item, index) => (
                <div
                  key={item.step}
                  className="relative flex gap-4 md:gap-6 mb-6 last:mb-0 animate-fade-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  {/* Step Number */}
                  <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground flex items-center justify-center font-bold text-lg md:text-xl shrink-0 shadow-lg shadow-primary/25 z-10">
                    {item.step}
                  </div>

                  {/* Content */}
                  <Card className="flex-1 border-0 shadow-md hover:shadow-lg transition-all duration-300">
                    <CardContent className="p-4 md:p-6 flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <item.icon className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-bold text-base md:text-lg mb-1">{item.title}</h3>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Requirements */}
      <section className="py-16 md:py-24 bg-gradient-to-b from-secondary/30 to-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 md:mb-16">
            <Badge variant="outline" className="mb-4">Checklist</Badge>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">Required Documents</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Please ensure you have all required documents before applying.
              No child will be denied admission for lack of documents - these can be submitted later.
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            <Card className="border-0 shadow-xl overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-primary to-accent" />
              <CardContent className="p-6 md:p-8">
                <div className="space-y-4">
                  {requirements.map((req, index) => (
                    <div
                      key={req}
                      className="flex items-start gap-4 animate-fade-in"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                        <CheckCircle className="w-4 h-4 text-primary" />
                      </div>
                      <span className="text-sm md:text-base">{req}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-6 p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    <strong>Note:</strong> As per government policy, no child shall be denied admission
                    in the absence of a Transfer Certificate up to Grade 8. Birth certificate or
                    alternative age proof documents are acceptable.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Fee Structure */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 md:mb-16">
            <Badge variant="outline" className="mb-4">Fee Information</Badge>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">Fee Structure</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              As a government/community school, education is free for basic and secondary levels
              as per Nepal's Right to Free and Compulsory Education policy.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {fees.map((item, index) => (
              <Card
                key={item.class}
                className={cn(
                  'border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br',
                  item.color
                )}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-6">
                  <h3 className="font-bold text-sm mb-2">{item.class}</h3>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Admission Fee</p>
                      <p className="font-semibold text-lg">{item.admission}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Monthly Fee</p>
                      <p className="font-semibold text-lg">{item.monthly}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-primary via-primary to-primary/90 text-primary-foreground relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary-foreground/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/4 w-64 h-64 bg-primary-foreground/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 text-center relative">
          <Badge variant="secondary" className="mb-6">Start Your Journey</Badge>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 md:mb-6">Ready to Apply?</h2>
          <p className="text-primary-foreground/80 max-w-xl mx-auto mb-8 text-sm md:text-base leading-relaxed">
            Take the first step towards a bright future. Contact us for any queries
            or visit our school for a campus tour. Admissions are conducted fairly
            and transparently without discrimination.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/admissions/apply">
              <Button size="lg" variant="secondary" className="gap-2 font-medium w-full sm:w-auto">
                Apply Online <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/contact">
              <Button size="lg" variant="outline" className="gap-2 bg-transparent font-medium border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 w-full sm:w-auto">
                Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default AdmissionsPage;