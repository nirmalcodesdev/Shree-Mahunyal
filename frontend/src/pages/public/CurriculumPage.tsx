import { PublicLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { AnimatedSection } from '@/components/ui/animated-section';
import { BookOpen, FlaskConical, Calculator, Globe, Palette, Dumbbell, Monitor, Music, GraduationCap, Trophy, Users, CheckCircle, Award, Wrench, Cpu } from 'lucide-react';
import { cn } from '@/lib/utils';

const subjects = {
  compulsory: [
    { name: 'English', description: 'Grammar, literature, and communication skills', icon: BookOpen },
    { name: 'Nepali', description: 'National language, grammar, and literature', icon: BookOpen },
    { name: 'Mathematics', description: 'Algebra, geometry, and arithmetic', icon: Calculator },
    { name: 'Science', description: 'Physics, chemistry, and biology', icon: FlaskConical },
    { name: 'Social Studies', description: 'History, geography, civics, and economics', icon: Globe },
    { name: 'Health & PE', description: 'Health education and physical training', icon: Dumbbell },
  ],
  optional: [
    { name: 'Optional Mathematics', description: 'Advanced mathematical concepts', icon: Calculator },
    { name: 'Computer Science', description: 'Programming and digital literacy', icon: Monitor },
    { name: 'Accountancy', description: 'Basic accounting principles', icon: BookOpen },
  ],
  technical: [
    { name: 'Computer Engineering', description: 'Hardware, software, and networking fundamentals', icon: Cpu },
    { name: 'Electrical Engineering', description: 'Basic electrical systems and circuits', icon: Wrench },
    { name: 'Civil Engineering', description: 'Construction and building technology basics', icon: Wrench },
  ],
};

const extracurricular = [
  { name: 'Sports', icon: Trophy, activities: ['Football', 'Volleyball', 'Athletics', 'Table Tennis', 'Badminton'] },
  { name: 'Arts & Culture', icon: Music, activities: ['Dance', 'Music', 'Drama', 'Fine Arts', 'Debate'] },
  { name: 'Clubs', icon: Users, activities: ['Science Club', 'Eco Club', 'Literary Club', 'Red Cross', 'Scouts'] },
];

const classes = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];

const CurriculumPage = () => {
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
                <BookOpen className="w-8 h-8 md:w-10 md:h-10" />
              </div>
            </AnimatedSection>
            <AnimatedSection animation="fade-up" delay={100}>
              <Badge variant="secondary" className="mb-4">National Curriculum + Technical Education</Badge>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 md:mb-6">
                Our Curriculum
              </h1>
            </AnimatedSection>
            <AnimatedSection animation="fade-up" delay={200}>
              <p className="text-base md:text-lg text-primary-foreground/80 max-w-2xl mx-auto leading-relaxed">
                Comprehensive curriculum combining national education standards with skill-oriented technical programs.
                Approved by the National Examinations Board of Nepal for secondary and technical education since 2008 AD (2064 BS).
              </p>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Model School Badge */}
      <section className="py-8 md:py-12 bg-gradient-to-r from-amber-50 to-orange-50 border-y border-amber-100">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6 text-center md:text-left">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg">
              <Award className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="text-xl md:text-2xl font-bold text-amber-900 mb-1">
                Model School (Namuna Vidyalaya) - Skill-Oriented Education
              </h3>
              <p className="text-amber-800 max-w-3xl">
                Recognized by Sudurpashchim Provincial Government for academic excellence and technical education programs.
                Offering both general secondary education and vocational technical streams.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <AnimatedSection animation="fade-up" className="text-center mb-12 md:mb-16">
            <Badge variant="outline" className="mb-4">What We Teach</Badge>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">Subjects Offered</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We follow the national curriculum prescribed by the Curriculum Development Centre (CDC)
              with additional technical education programs approved by the National Examinations Board of Nepal.
            </p>
          </AnimatedSection>

          <Tabs defaultValue="compulsory" className="max-w-5xl mx-auto">
            <TabsList className="grid w-full grid-cols-3 mb-8 h-14">
              <TabsTrigger value="compulsory" className="gap-2 h-full">
                <BookOpen className="w-4 h-4" />
                Compulsory
              </TabsTrigger>
              <TabsTrigger value="optional" className="gap-2 h-full">
                <GraduationCap className="w-4 h-4" />
                Optional
              </TabsTrigger>
              <TabsTrigger value="technical" className="gap-2 h-full">
                <Cpu className="w-4 h-4" />
                Technical
              </TabsTrigger>
            </TabsList>

            <TabsContent value="compulsory" className="mt-0">
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {subjects.compulsory.map((subject, index) => (
                  <AnimatedSection key={subject.name} animation="fade-up" delay={index * 80}>
                    <Card className="border-0 shadow-md hover:shadow-xl transition-all duration-300 group h-full overflow-hidden">
                      <div className="h-1 bg-gradient-to-r from-primary to-primary/60" />
                      <CardContent className="p-5 md:p-6 flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                          <subject.icon className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-bold text-base md:text-lg mb-1">{subject.name}</h3>
                          <p className="text-sm text-muted-foreground">{subject.description}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </AnimatedSection>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="optional" className="mt-0">
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {subjects.optional.map((subject, index) => (
                  <AnimatedSection key={subject.name} animation="fade-up" delay={index * 80}>
                    <Card className="border-0 shadow-md hover:shadow-xl transition-all duration-300 group h-full overflow-hidden">
                      <div className="h-1 bg-gradient-to-r from-accent to-accent/60" />
                      <CardContent className="p-5 md:p-6 flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                          <subject.icon className="w-6 h-6 text-accent-foreground" />
                        </div>
                        <div>
                          <h3 className="font-bold text-base md:text-lg mb-1">{subject.name}</h3>
                          <p className="text-sm text-muted-foreground">{subject.description}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </AnimatedSection>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="technical" className="mt-0">
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {subjects.technical.map((subject, index) => (
                  <AnimatedSection key={subject.name} animation="fade-up" delay={index * 80}>
                    <Card className="border-0 shadow-md hover:shadow-xl transition-all duration-300 group h-full overflow-hidden">
                      <div className="h-1 bg-gradient-to-r from-orange-500 to-amber-500" />
                      <CardContent className="p-5 md:p-6 flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-100 to-amber-100 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                          <subject.icon className="w-6 h-6 text-orange-600" />
                        </div>
                        <div>
                          <h3 className="font-bold text-base md:text-lg mb-1">{subject.name}</h3>
                          <p className="text-sm text-muted-foreground">{subject.description}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </AnimatedSection>
                ))}
              </div>
              <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-sm text-amber-800 text-center">
                  <strong>Technical Education Programs:</strong> Approved by National Examinations Board of Nepal in 2008 AD (2064 BS).
                  Available for students in secondary and higher secondary levels (Grade 9-12).
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Classes Offered */}
      <section className="py-16 md:py-24 bg-gradient-to-b from-secondary/30 to-background">
        <div className="container mx-auto px-4 text-center">
          <AnimatedSection animation="fade-up">
            <Badge variant="outline" className="mb-4">Grade Levels</Badge>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-8">Classes Offered</h2>
          </AnimatedSection>
          <AnimatedSection animation="fade-up" delay={200}>
            <div className="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto mb-8">
              {classes.map((cls, index) => (
                <Badge
                  key={cls}
                  variant="secondary"
                  className="text-sm md:text-base px-4 md:px-6 py-2 md:py-3 hover:bg-primary hover:text-primary-foreground transition-colors cursor-default"
                >
                  {cls}
                </Badge>
              ))}
            </div>
            <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto">
              Offering complete basic and secondary education from Grade 1 through Grade 10,
              with higher secondary (Grade 11-12) including technical education streams.
              Each section maintains optimal student-teacher ratios for quality learning.
            </p>
          </AnimatedSection>
        </div>
      </section>

      {/* Extracurricular */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <AnimatedSection animation="fade-up" className="text-center mb-12 md:mb-16">
            <Badge variant="outline" className="mb-4">Beyond Academics</Badge>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">Extracurricular Activities</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We believe in holistic development through diverse activities, balancing academics with sports, arts, and skill-building.
            </p>
          </AnimatedSection>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {extracurricular.map((category, index) => (
              <AnimatedSection key={category.name} animation="fade-up" delay={index * 100}>
                <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group h-full">
                  <div className="h-1.5 bg-gradient-to-r from-primary to-accent" />
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <category.icon className="w-6 h-6 text-primary" />
                      </div>
                      <CardTitle className="text-lg md:text-xl">{category.name}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {category.activities.map((activity) => (
                        <Badge key={activity} variant="outline" className="text-xs md:text-sm">
                          {activity}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Examination System */}
      <section className="py-16 md:py-24 bg-gradient-to-b from-secondary/30 to-background">
        <div className="container mx-auto px-4">
          <AnimatedSection animation="fade-up" className="text-center mb-12 md:mb-16">
            <Badge variant="outline" className="mb-4">Assessment</Badge>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">Examination System</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Following national assessment standards with internal evaluations and board examinations for secondary levels.
            </p>
          </AnimatedSection>

          <div className="grid md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto">
            <AnimatedSection animation="fade-right">
              <Card className="border-0 shadow-lg overflow-hidden h-full">
                <div className="h-1.5 bg-gradient-to-r from-primary to-primary/60" />
                <CardHeader>
                  <CardTitle className="text-lg md:text-xl flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-primary" />
                    Internal Assessments
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {['Unit Tests (Monthly)', 'First Terminal Examination', 'Second Terminal Examination', 'Pre-Board Examinations (Grade 10 & 12)'].map((item, index) => (
                    <div key={index} className="flex items-center gap-3 text-sm text-muted-foreground">
                      <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                      {item}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </AnimatedSection>

            <AnimatedSection animation="fade-left" delay={100}>
              <Card className="border-0 shadow-lg overflow-hidden h-full">
                <div className="h-1.5 bg-gradient-to-r from-accent to-accent/60" />
                <CardHeader>
                  <CardTitle className="text-lg md:text-xl flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-accent-foreground" />
                    National Examinations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    'SEE (Secondary Education Examination) - Grade 10',
                    'Technical Education Examinations - Grade 10 & 12',
                    'National Examinations Board (NEB) - Grade 12'
                  ].map((item, index) => (
                    <div key={index} className="flex items-center gap-3 text-sm text-muted-foreground">
                      <CheckCircle className="w-4 h-4 text-accent-foreground shrink-0" />
                      {item}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </AnimatedSection>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default CurriculumPage;