import { useEffect } from 'react';
import { PublicLayout } from '@/components/layouts';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Award, Users, BookOpen, Target, GraduationCap, Heart, Sparkles, Building, Mail, Phone, Briefcase, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppDispatch';
import { fetchTeachers } from '@/store/slices/teachersSlice';
import { Skeleton } from '@/components/ui/skeleton';

const values = [
  { icon: Target, title: 'Academic Excellence', description: 'We strive for the highest standards in education and learning outcomes.' },
  { icon: Heart, title: 'Character Building', description: 'Nurturing moral values, discipline, and ethical behavior in every student.' },
  { icon: Users, title: 'Inclusive Environment', description: 'Welcoming students from all backgrounds and fostering mutual respect.' },
  { icon: BookOpen, title: 'Holistic Development', description: 'Balancing academics with sports, arts, and extracurricular activities.' },
];

const milestones = [
  { year: '1989', label: 'AD (2046 BS)', title: 'School Founded', description: 'Established as a community-based public institution to provide accessible education to Bardagoriya-6, Baskoti, Kailali.' },
  { year: '2008', label: 'AD (2064 BS)', title: 'Secondary & Technical Education Approved', description: 'Received official approval from the National Examinations Board of Nepal to operate secondary level and technical education programs.' },
  { year: 'Ongoing', label: 'Initiative', title: 'Social Audits & Transparency', description: 'Conducting regular social audits to share academic, financial, and administrative performance with stakeholders, building trust and accountability.' },
  { year: 'Present', label: 'Recognition', title: 'Model School (Namuna Vidyalaya)', description: 'Officially selected as a Model School by the Sudurpashchim Provincial Government based on academic outcomes and management effectiveness.' },
];

const leadership = [
  { name: 'Chandrika Joshi', role: 'Principal', experience: 'Leading with dedication and vision', initials: 'CJ' },
  { name: 'Er. Dipak Bishwakarma', role: 'Technical Coordinator', experience: '8+ years in IT & Computer Science', initials: 'RS' },
  { name: 'Mr. Dhan Raj Joshi', role: 'Vice Principal', experience: 'Vice Principal', initials: 'RS' },
];

const stats = [
  { value: '15+', label: 'Years of Excellence', icon: Award },
  { value: '900+', label: 'Students', icon: Users },
  { value: '25+', label: 'Qualified Teachers', icon: GraduationCap },
  { value: '95%', label: 'SEE Pass Rate', icon: Sparkles },
];

const AboutPage = () => {
  const dispatch = useAppDispatch();
  const { teachers, isLoading } = useAppSelector((state) => state.teachers);

  useEffect(() => {
    dispatch(fetchTeachers({ limit: 100, status: 'active' }));
  }, [dispatch]);

  // Filter only active teachers
  const activeTeachers = teachers.filter(t => t.status === 'active');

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
            <Badge variant="secondary" className="mb-4 animate-fade-in">Bardagoriya - 06, Baskoti (Kailali)</Badge>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 md:mb-6 animate-fade-in">Shree Mahunyal Secondary School</h1>
            <p className="text-base md:text-lg text-primary-foreground/80 max-w-2xl mx-auto animate-fade-in leading-relaxed">
              Established in 1989 AD (2046 BS), our school is committed to providing accessible, quality education
              to the rural community. A Model School (Namuna Vidyalaya) recognized by the Sudurpashchim Provincial Government.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            <Card className="border-0 shadow-lg overflow-hidden animate-fade-in group">
              <div className="h-1.5 bg-gradient-to-r from-primary to-primary/60" />
              <CardContent className="p-6 md:p-8">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Target className="w-7 h-7 text-primary" />
                </div>
                <h2 className="text-xl md:text-2xl font-bold mb-4">Our Mission</h2>
                <p className="text-muted-foreground leading-relaxed">
                  To provide accessible and quality education to the rural community of Bardagoriya-6, Baskoti, Kailali,
                  improving literacy and academic opportunities for children from economically and socially diverse backgrounds.
                  We are committed to skill-oriented technical education and inclusive learning environments.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg overflow-hidden animate-fade-in group" style={{ animationDelay: '100ms' }}>
              <div className="h-1.5 bg-gradient-to-r from-accent to-accent/60" />
              <CardContent className="p-6 md:p-8">
                <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <GraduationCap className="w-7 h-7 text-accent-foreground" />
                </div>
                <h2 className="text-xl md:text-2xl font-bold mb-4">Our Vision</h2>
                <p className="text-muted-foreground leading-relaxed">
                  To be a leading Model School (Namuna Vidyalaya) in the Sudurpashchim Province, recognized for academic excellence,
                  transparent governance, and quality infrastructure. We envision shaping future leaders through
                  community service and inclusive secondary education.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Model School Badge */}
      <section className="py-8 md:py-12 bg-gradient-to-r from-amber-50 to-orange-50 border-y border-amber-100">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6 text-center md:text-left">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg">
              <CheckCircle className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="text-xl md:text-2xl font-bold text-amber-900 mb-1">
                Recognized as Model School (Namuna Vidyalaya)
              </h3>
              <p className="text-amber-800 max-w-2xl">
                Officially selected by the Sudurpashchim Provincial Government for academic excellence,
                effective management, and infrastructure potential.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 md:py-24 bg-gradient-to-b from-secondary/30 to-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 md:mb-16">
            <Badge variant="outline" className="mb-4">What We Stand For</Badge>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">Our Core Values</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              The principles that guide everything we do at Shree Mahunyal Secondary School.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <Card
                key={value.title}
                className="text-center border-0 shadow-lg hover:shadow-xl transition-all duration-300 group animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-6 md:p-8">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                    <value.icon className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg mb-3">{value.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* History Timeline */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 md:mb-16">
            <Badge variant="outline" className="mb-4">Our History</Badge>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">Our Journey</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              From humble beginnings in 1989 to becoming a recognized Model School in Sudurpashchim Province.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="relative">
              {/* Timeline Line */}
              <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-primary/50 to-border md:-translate-x-px" />

              {milestones.map((milestone, index) => (
                <div
                  key={milestone.title}
                  className={cn(
                    "relative flex items-start gap-4 md:gap-8 mb-8 last:mb-0 animate-fade-in",
                    index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
                  )}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  {/* Year Badge */}
                  <div className={cn(
                    "hidden md:flex flex-col items-center justify-center w-[calc(50%-2rem)] shrink-0",
                    index % 2 === 0 ? "text-right" : "text-left"
                  )}>
                    <div className={cn(
                      "inline-flex flex-col",
                      index % 2 === 0 ? "items-end" : "items-start"
                    )}>
                      <span className="text-3xl lg:text-4xl font-bold text-primary">{milestone.year}</span>
                      <span className="text-sm text-muted-foreground">{milestone.label}</span>
                    </div>
                  </div>

                  {/* Circle Marker */}
                  <div className="absolute left-6 md:left-1/2 w-4 h-4 rounded-full bg-primary border-4 border-background shadow-lg -translate-x-1/2 mt-1 z-10" />

                  {/* Content Card */}
                  <div className="ml-12 md:ml-0 md:w-[calc(50%-2rem)]">
                    <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
                      <CardContent className="p-4 md:p-6">
                        <div className="md:hidden flex items-center gap-2 mb-2">
                          <span className="text-xl font-bold text-primary">{milestone.year}</span>
                          <span className="text-xs text-muted-foreground">{milestone.label}</span>
                        </div>
                        <h3 className="font-bold text-base md:text-lg mb-1">{milestone.title}</h3>
                        <p className="text-sm text-muted-foreground">{milestone.description}</p>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Governance & Transparency */}
      <section className="py-16 md:py-24 bg-gradient-to-b from-secondary/30 to-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <Badge variant="outline" className="mb-4">Governance</Badge>
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">Transparency & Accountability</h2>
            </div>

            <Card className="border-0 shadow-lg overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-primary to-accent" />
              <CardContent className="p-6 md:p-8">
                <div className="flex flex-col md:flex-row gap-6 items-start">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Building className="w-7 h-7 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-3">Social Audits</h3>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      As part of our commitment to strengthening governance and transparency, Shree Mahunyal Secondary School
                      regularly conducts social audits. We publicly share our academic, financial, and administrative
                      performance with stakeholders, including parents, teachers, and local authorities.
                    </p>
                    <p className="text-muted-foreground leading-relaxed">
                      This practice has helped build trust and accountability within the community, ensuring that
                      our school remains a transparent institution dedicated to serving the public interest.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 md:mb-16">
            <Badge variant="outline" className="mb-4">Our Team</Badge>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">School Leadership</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Meet the dedicated leaders guiding our school towards excellence.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
            {leadership.map((person, index) => (
              <Card
                key={person.name}
                className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="h-1.5 bg-gradient-to-r from-primary to-accent" />
                <CardContent className="p-6 md:p-8 text-center">
                  <Avatar className="w-20 h-20 md:w-24 md:h-24 mx-auto mb-4 border-4 border-primary/20 group-hover:scale-105 transition-transform">
                    <AvatarFallback className="text-xl md:text-2xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
                      {person.initials}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="font-bold text-lg md:text-xl mb-1">{person.name}</h3>
                  <p className="text-primary font-medium mb-2">{person.role}</p>
                  <p className="text-sm text-muted-foreground">{person.experience}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Our Teachers */}
      <section className="py-16 md:py-24 bg-gradient-to-b from-secondary/30 to-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 md:mb-16">
            <Badge variant="outline" className="mb-4">Our Faculty</Badge>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">Meet Our Teachers</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Dedicated educators committed to nurturing excellence and inspiring young minds.
            </p>
          </div>

          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <Card key={i} className="border-0 shadow-lg">
                  <CardContent className="p-6">
                    <Skeleton className="w-24 h-24 rounded-full mx-auto mb-4" />
                    <Skeleton className="h-6 w-3/4 mx-auto mb-2" />
                    <Skeleton className="h-4 w-1/2 mx-auto mb-4" />
                    <Skeleton className="h-3 w-full mb-2" />
                    <Skeleton className="h-3 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : activeTeachers.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {activeTeachers.map((teacher, index) => (
                <Card
                  key={teacher.id}
                  className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="h-1 bg-gradient-to-r from-primary via-accent to-primary" />
                  <CardContent className="p-6 text-center">
                    <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary/10 group-hover:scale-105 transition-transform">
                      {teacher.avatar ? (
                        <AvatarImage src={teacher.avatar} alt={teacher.name} />
                      ) : null}
                      <AvatarFallback className="text-xl bg-gradient-to-br from-primary/20 to-accent/20 text-primary font-bold">
                        {teacher.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>

                    <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors">
                      {teacher.name}
                    </h3>

                    <div className="flex items-center justify-center gap-1.5 mb-3">
                      <Briefcase className="w-3.5 h-3.5 text-primary" />
                      <p className="text-sm text-primary font-medium">{teacher.designation}</p>
                    </div>

                    {teacher.department && (
                      <Badge variant="secondary" className="mb-3">
                        {teacher.department}
                      </Badge>
                    )}

                    <div className="space-y-2 pt-3 border-t">
                      {teacher.subjects && teacher.subjects.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 justify-center">
                          {teacher.subjects.slice(0, 3).map((subject, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {subject}
                            </Badge>
                          ))}
                          {teacher.subjects.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{teacher.subjects.length - 3}
                            </Badge>
                          )}
                        </div>
                      )}

                      {teacher.qualification && (
                        <p className="text-xs text-muted-foreground">
                          🎓 {teacher.qualification}
                        </p>
                      )}

                      {teacher.experience && (
                        <p className="text-xs text-muted-foreground">
                          📅 {teacher.experience} experience
                        </p>
                      )}
                    </div>

                    <div className="mt-4 pt-4 border-t space-y-1.5">
                      {teacher.email && (
                        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors">
                          <Mail className="w-3.5 h-3.5" />
                          <span className="truncate">{teacher.email}</span>
                        </div>
                      )}
                      {teacher.phone && (
                        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors">
                          <Phone className="w-3.5 h-3.5" />
                          <span>{teacher.phone}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-0 shadow-lg max-w-md mx-auto">
              <CardContent className="p-12 text-center">
                <Users className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
                <p className="text-muted-foreground">No teachers available at the moment.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-primary via-primary to-primary/90 text-primary-foreground relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary-foreground/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/4 w-64 h-64 bg-primary-foreground/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 relative">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className="text-center animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-primary-foreground/10 flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-7 h-7 md:w-8 md:h-8" />
                </div>
                <div className="text-3xl md:text-4xl lg:text-5xl font-bold mb-2">{stat.value}</div>
                <p className="text-sm md:text-base text-primary-foreground/80">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default AboutPage;