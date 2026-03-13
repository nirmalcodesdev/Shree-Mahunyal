import { Link } from 'react-router-dom';
import { PublicLayout } from '@/components/layouts';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AnimatedSection } from '@/components/ui/animated-section';
import {
  GraduationCap,
  BookOpen,
  Bell,
  Users,
  Trophy,
  ArrowRight,
  Clock,
  ChevronRight,
  Star,
  CheckCircle2,
  Play,
  Award,
  Sparkles,
  MapPin,
  Quote,
  Building,
  Shield,
  Heart,
  Laptop,
  FlaskConical,
  Dumbbell,
  Library,
  Bus,
  Camera,
} from 'lucide-react';
import heroImage from '@/assets/school-hero.jpg';
import { useAppSelector } from '@/hooks/useAppDispatch';
import { cn } from '@/lib/utils';

const stats = [
  { value: '900+', label: 'Students', icon: Users },
  { value: '25+', label: 'Expert Teachers', icon: GraduationCap },
  { value: '15+', label: 'Years Experience', icon: Award },
  { value: '95%', label: 'Success Rate', icon: Trophy },
];

const courses = [
  {
    title: 'Diploma in Computer Engineering',
    description: 'A three-year diploma program designed to provide students with knowledge and skills in software, hardware, networking, and modern computing systems.',
    icon: Laptop,
    duration: '3 Years',
  },
  {
    title: 'Diploma in Education',
    description: 'A comprehensive program aimed at preparing skilled teachers with strong academic and teaching abilities.',
    icon: BookOpen,
    duration: '2 Years',
  },
  {
    title: 'Humanities',
    description: 'A two-year program that develops critical thinking, communication, and understanding of social, cultural, and historical issues.',
    icon: Library,
    duration: '2 Years',
  },
];

const whyChooseUs = [
  { title: 'Experienced Faculty', description: 'Highly qualified and dedicated teachers committed to student success', icon: GraduationCap },
  { title: 'Modern Infrastructure', description: 'Well-equipped classrooms, labs, and learning facilities', icon: Building },
  { title: 'Safe Environment', description: 'Secure campus with focus on student well-being', icon: Shield },
  { title: 'Holistic Development', description: 'Balance of academics, sports, and co-curricular activities', icon: Heart },
];

const facilities = [
  { title: 'Computer Lab', icon: Laptop },
  { title: 'Science Lab', icon: FlaskConical },
  { title: 'Library', icon: Library },
  { title: 'Sports Ground', icon: Dumbbell },
  { title: 'Smart Classes', icon: Camera },
];

const testimonials = [
  {
    name: 'Ram Bahadur Thapa',
    role: 'Parent',
    content: 'The school has transformed my child\'s learning experience. The teachers are dedicated and the environment is perfect for education.',
    avatar: 'RT',
  },
  {
    name: 'Sita Sharma',
    role: 'Alumni - 2079 Batch',
    content: 'MSS gave me a strong foundation for my career. The practical learning approach and supportive faculty made all the difference.',
    avatar: 'SS',
  },
  {
    name: 'Hari Prasad Joshi',
    role: 'Parent',
    content: 'Excellent school with focus on both academics and character building. Highly recommend for quality education in the region.',
    avatar: 'HJ',
  },
];

const quickLinks = [
  { label: 'Student Portal', href: '/login', icon: Users, description: 'Access dashboard' },
  { label: 'Notice Board', href: '/notices', icon: Bell, description: 'Announcements' },
  { label: 'Admissions', href: '/admissions', icon: GraduationCap, description: 'Apply now' },
];

const HomePage = () => {
  const { notices } = useAppSelector((state) => state.notices);
  const { events } = useAppSelector((state) => state.events);
  const latestNotices = notices.filter(n => n.isPublished).slice(0, 4);
  const upcomingEvents = events.slice(0, 3);

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative min-h-[500px] sm:min-h-[550px] lg:min-h-[700px] flex items-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Shree Mahunyal Secondary School Campus"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground via-foreground/95 to-foreground/60" />
        </div>

        <div className="container mx-auto px-4 relative z-10 py-12 sm:py-16 lg:py-24">
          <div className="max-w-3xl">
            {/* Badge */}
            <AnimatedSection animation="fade-down" delay={0}>
              <div className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold mb-4 sm:mb-6 shadow-lg">
                <Sparkles className="w-3 h-3 sm:w-4 sm:h-4" />
                Admissions Open for 2083 B.S.
              </div>
            </AnimatedSection>

            {/* Heading */}
            <AnimatedSection animation="fade-up" delay={100}>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-background mb-3 sm:mb-4 leading-tight">
                Welcome to
                <span className="block text-accent mt-1 sm:mt-2">Shree Mahunyal Secondary School</span>
              </h1>
            </AnimatedSection>

            {/* Subtitle */}
            <AnimatedSection animation="fade-up" delay={200}>
              <p className="text-base sm:text-lg lg:text-xl text-background/70 mb-3 sm:mb-4 font-medium">
                Bardagoriya - 06, Baskoti (Kailali)
              </p>
            </AnimatedSection>

            {/* Description */}
            <AnimatedSection animation="fade-up" delay={300}>
              <p className="text-sm sm:text-base lg:text-lg text-background/80 mb-6 sm:mb-8 leading-relaxed max-w-2xl">
                Where learning begins with joy and dreams take flight. We are committed to providing quality education,
                discipline, and overall personality development for every student.
              </p>
            </AnimatedSection>

            {/* CTAs */}
            <AnimatedSection animation="fade-up" delay={400}>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6 sm:mb-10">
                <Link to="/admissions/apply" className="w-full sm:w-auto">
                  <Button size="lg" className="gap-2 font-semibold text-sm sm:text-base px-6 sm:px-8 h-12 sm:h-14 shadow-xl shadow-primary/30 w-full sm:w-auto">
                    Apply for Admission
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </Button>
                </Link>
                <Link to="/about" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="outline"
                    className="gap-2 font-semibold text-sm sm:text-base px-6 sm:px-8 h-12 sm:h-14 border-2 border-background bg-background/10 text-background hover:bg-background hover:text-foreground w-full sm:w-auto"
                  >
                    <Play className="w-4 h-4 sm:w-5 sm:h-5" />
                    Learn More
                  </Button>
                </Link>
              </div>
            </AnimatedSection>

            {/* Features */}
            <AnimatedSection animation="fade-up" delay={500}>
              <div className="flex flex-wrap gap-2 sm:gap-3">
                {['Modern Smart Classrooms', 'Science & Computer Labs', 'Sports Facilities'].map((feature) => (
                  <span
                    key={feature}
                    className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-background/80 bg-background/10 backdrop-blur-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-full"
                  >
                    <CheckCircle2 className="w-3 h-3 sm:w-4 sm:h-4 text-accent" />
                    {feature}
                  </span>
                ))}
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Quick Links Bar */}
      <section className="bg-primary py-3 sm:py-4 lg:py-0 lg:-mt-1 relative z-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4">
            {quickLinks.map((link, index) => (
              <Link
                key={link.label}
                to={link.href}
                className={cn(
                  "flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-3 sm:py-4 lg:py-5 text-primary-foreground hover:bg-primary-foreground/10 transition-all duration-300 hover:scale-[1.02]",
                  index !== 0 && "border-l border-primary-foreground/20"
                )}
              >
                <link.icon className="w-5 h-5 sm:w-6 sm:h-6 text-accent shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-xs sm:text-sm truncate">{link.label}</p>
                  <p className="text-[10px] sm:text-xs text-primary-foreground/70 truncate hidden sm:block">{link.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {stats.map((stat, index) => (
              <AnimatedSection key={stat.label} animation="zoom-in" delay={index * 100}>
                <Card className="border-0 shadow-lg bg-card text-center h-full hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                  <CardContent className="p-4 sm:p-6 lg:p-8">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                      <stat.icon className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 text-primary" />
                    </div>
                    <div className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary mb-1">{stat.value}</div>
                    <p className="text-xs sm:text-sm text-muted-foreground font-medium">{stat.label}</p>
                  </CardContent>
                </Card>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-12 sm:py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 items-center">
            <AnimatedSection animation="fade-right">
              <Badge variant="outline" className="mb-4">About Our School</Badge>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6">
                Building <span className="text-primary">Bright Futures</span> Since Decades
              </h2>
              <p className="text-muted-foreground mb-4 sm:mb-6 leading-relaxed text-sm sm:text-base">
                Shree Mahunyal Secondary School is committed to education, discipline, and overall personality
                development. Our goal is to provide students with a modern educational environment, co-curricular
                opportunities, and a safe learning atmosphere.
              </p>
              <p className="text-muted-foreground mb-6 sm:mb-8 leading-relaxed text-sm sm:text-base">
                We believe in nurturing not just academic excellence but also character, creativity, and
                critical thinking skills that prepare students for the challenges of tomorrow.
              </p>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8">
                {['Quality Education', 'Expert Faculty', 'Modern Labs', 'Safe Campus'].map((item, index) => (
                  <div key={item} className="flex items-center gap-2 sm:gap-3">
                    <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-primary shrink-0" />
                    <span className="text-xs sm:text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
              <Link to="/about">
                <Button className="gap-2 font-semibold text-sm sm:text-base">
                  Read More About Us
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </AnimatedSection>
            <AnimatedSection animation="fade-left" delay={200}>
              <div className="relative">
                <img
                  src={heroImage}
                  alt="School Campus"
                  className="rounded-2xl shadow-2xl w-full"
                />
                <div className="absolute -bottom-4 -left-4 sm:-bottom-6 sm:-left-6 bg-primary text-primary-foreground p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-xl">
                  <div className="text-2xl sm:text-4xl font-bold">25+</div>
                  <p className="text-xs sm:text-sm text-primary-foreground/80">Years of Excellence</p>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Principal's Message */}
      <section className="py-12 sm:py-16 lg:py-24 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <AnimatedSection animation="fade-up">
              <div className="text-center mb-8 sm:mb-10">
                <Badge variant="outline" className="mb-4">Message</Badge>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold">From the <span className="text-primary">Principal's Desk</span></h2>
              </div>
            </AnimatedSection>
            <AnimatedSection animation="zoom-in" delay={200}>
              <Card className="border-0 shadow-xl hover:shadow-2xl transition-shadow duration-500">
                <CardContent className="p-6 sm:p-8 lg:p-12">
                  <div className="flex flex-col lg:flex-row gap-6 sm:gap-8 items-center lg:items-start">
                    <div className="w-24 h-24 sm:w-32 sm:h-32 lg:w-40 lg:h-40 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <GraduationCap className="w-12 h-12 sm:w-16 sm:h-16 text-primary" />
                    </div>
                    <div>
                      <Quote className="w-8 h-8 sm:w-10 sm:h-10 text-primary/20 mb-3 sm:mb-4" />
                      <p className="text-muted-foreground leading-relaxed mb-4 sm:mb-6 text-base sm:text-lg italic">
                        "Education is the most powerful weapon which you can use to change the world. At Shree Mahunyal
                        Secondary School, we are committed to providing quality education that transforms lives and
                        builds a brighter future for our community. Our dedicated faculty, modern facilities, and
                        nurturing environment create the perfect setting for holistic development."
                      </p>
                      <div>
                        <h4 className="font-bold text-base sm:text-lg">Chandrika Joshi</h4>
                        <p className="text-muted-foreground text-sm sm:text-base">Principal, Shree Mahunyal Secondary School</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section className="py-12 sm:py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <AnimatedSection animation="fade-up">
            <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
              <Badge variant="outline" className="mb-4">Our Programs</Badge>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4">
                Academic <span className="text-primary">Courses</span>
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base lg:text-lg">
                We offer comprehensive programs designed to prepare students for success in their chosen fields.
              </p>
            </div>
          </AnimatedSection>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {courses.map((course, index) => (
              <AnimatedSection key={course.title} animation="fade-up" delay={index * 150}>
                <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 group h-full hover:-translate-y-2">
                  <CardContent className="p-5 sm:p-6 lg:p-8">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-xl sm:rounded-2xl bg-primary/10 flex items-center justify-center mb-4 sm:mb-6 group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300">
                      <course.icon className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-primary" />
                    </div>
                    <Badge variant="secondary" className="mb-2 sm:mb-3 text-xs">{course.duration}</Badge>
                    <h3 className="text-lg sm:text-xl font-bold mb-2 sm:mb-3">{course.title}</h3>
                    <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">{course.description}</p>
                  </CardContent>
                </Card>
              </AnimatedSection>
            ))}
          </div>

          <AnimatedSection animation="fade-up" delay={450}>
            <div className="text-center mt-8 sm:mt-10">
              <Link to="/academics">
                <Button variant="outline" className="gap-2 font-semibold text-sm sm:text-base">
                  View All Programs
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-12 sm:py-16 lg:py-24 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <AnimatedSection animation="fade-up">
            <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4">
                Why Choose <span className="text-accent">Our School</span>?
              </h2>
              <p className="text-primary-foreground/80 text-sm sm:text-base lg:text-lg">
                Discover what makes Shree Mahunyal Secondary School the right choice for your child's education.
              </p>
            </div>
          </AnimatedSection>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {whyChooseUs.map((item, index) => (
              <AnimatedSection key={item.title} animation="zoom-in" delay={index * 100}>
                <div className="text-center p-4 sm:p-6 hover:bg-primary-foreground/5 rounded-2xl transition-all duration-300">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-full bg-primary-foreground/10 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <item.icon className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-accent" />
                  </div>
                  <h3 className="text-sm sm:text-base lg:text-lg font-bold mb-1 sm:mb-2">{item.title}</h3>
                  <p className="text-primary-foreground/70 text-xs sm:text-sm">{item.description}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities */}
      <section className="py-12 sm:py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <AnimatedSection animation="fade-up">
            <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
              <Badge variant="outline" className="mb-4">Our Infrastructure</Badge>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4">
                World-Class <span className="text-primary">Facilities</span>
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base lg:text-lg">
                Modern infrastructure designed to enhance the learning experience.
              </p>
            </div>
          </AnimatedSection>

          <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {facilities.map((facility, index) => (
              <AnimatedSection key={facility.title} animation="zoom-in" delay={index * 80}>
                <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 text-center group hover:-translate-y-1">
                  <CardContent className="p-3 sm:p-4 lg:p-6">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2 sm:mb-3 group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300">
                      <facility.icon className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 text-primary" />
                    </div>
                    <h3 className="font-semibold text-xs sm:text-sm">{facility.title}</h3>
                  </CardContent>
                </Card>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Notice & Events Section */}
      <section className="py-12 sm:py-16 lg:py-24 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-5 gap-6 sm:gap-8 lg:gap-12">
            {/* Notices */}
            <div className="lg:col-span-3">
              <AnimatedSection animation="fade-right">
                <div className="flex items-center justify-between mb-6 sm:mb-8">
                  <div>
                    <Badge variant="outline" className="mb-2">Stay Updated</Badge>
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold">Latest Notices</h2>
                  </div>
                  <Link to="/notices">
                    <Button variant="ghost" className="gap-1 sm:gap-2 text-primary font-medium text-sm sm:text-base">
                      View All <ChevronRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </AnimatedSection>

              <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                {latestNotices.map((notice, index) => (
                  <AnimatedSection key={notice.id} animation="fade-up" delay={index * 100}>
                    <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer overflow-hidden h-full hover:-translate-y-1">
                      <CardContent className="p-0">
                        <div className="flex h-full">
                          <div className={cn(
                            'w-1 sm:w-1.5 shrink-0',
                            notice.priority === 'urgent' ? 'bg-destructive' : 'bg-primary'
                          )} />
                          <div className="p-4 sm:p-5 flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              {notice.priority === 'urgent' && (
                                <Badge variant="destructive" className="text-[10px] sm:text-xs">Urgent</Badge>
                              )}
                              <span className="text-[10px] sm:text-xs text-muted-foreground">
                                {new Date(notice.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              </span>
                            </div>
                            <h3 className="font-semibold line-clamp-2 group-hover:text-primary transition-colors mb-2 text-sm sm:text-base">
                              {notice.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">{notice.content}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </AnimatedSection>
                ))}
              </div>
            </div>

            {/* Events */}
            <div className="lg:col-span-2">
              <AnimatedSection animation="fade-left">
                <div className="flex items-center justify-between mb-6 sm:mb-8">
                  <div>
                    <Badge variant="outline" className="mb-2">Mark Your Calendar</Badge>
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold">Upcoming Events</h2>
                  </div>
                  <Link to="/events">
                    <Button variant="ghost" className="gap-1 sm:gap-2 text-primary font-medium text-sm sm:text-base">
                      View All <ChevronRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </AnimatedSection>

              <div className="space-y-3 sm:space-y-4">
                {upcomingEvents.map((event, index) => (
                  <AnimatedSection key={event.id} animation="fade-up" delay={index * 100}>
                    <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer hover:-translate-y-1">
                      <CardContent className="p-4 sm:p-5 flex items-center gap-3 sm:gap-4">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-lg sm:rounded-xl bg-primary flex flex-col items-center justify-center shrink-0 text-primary-foreground">
                          <span className="text-[10px] sm:text-xs font-bold uppercase">
                            {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
                          </span>
                          <span className="text-lg sm:text-xl lg:text-2xl font-bold">
                            {new Date(event.date).getDate()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <Badge variant="secondary" className="text-[10px] sm:text-xs mb-1 sm:mb-1.5 capitalize">{event.type}</Badge>
                          <h3 className="font-semibold line-clamp-1 group-hover:text-primary transition-colors text-sm sm:text-base">{event.title}</h3>
                          <div className="flex items-center gap-2 sm:gap-3 mt-1 sm:mt-1.5 text-[10px] sm:text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> {event.time}
                            </span>
                            <span className="flex items-center gap-1 truncate">
                              <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" /> {event.location}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </AnimatedSection>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-12 sm:py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <AnimatedSection animation="fade-up">
            <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
              <Badge variant="outline" className="mb-4">Testimonials</Badge>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4">
                What People <span className="text-primary">Say About Us</span>
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base lg:text-lg">
                Hear from our parents, students, and alumni about their experiences.
              </p>
            </div>
          </AnimatedSection>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {testimonials.map((testimonial, index) => (
              <AnimatedSection key={testimonial.name} animation="fade-up" delay={index * 150}>
                <Card className="border-0 shadow-lg h-full hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                  <CardContent className="p-5 sm:p-6 lg:p-8">
                    <div className="flex items-center gap-1 mb-3 sm:mb-4">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} className="w-3 h-3 sm:w-4 sm:h-4 fill-accent text-accent" />
                      ))}
                    </div>
                    <p className="text-muted-foreground leading-relaxed mb-4 sm:mb-6 italic text-sm sm:text-base">
                      "{testimonial.content}"
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm sm:text-base">
                        {testimonial.avatar}
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm sm:text-base">{testimonial.name}</h4>
                        <p className="text-xs sm:text-sm text-muted-foreground">{testimonial.role}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 sm:py-16 lg:py-24 bg-gradient-to-br from-primary via-primary to-primary/90 text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-[300px] sm:w-[400px] lg:w-[600px] h-[300px] sm:h-[400px] lg:h-[600px] bg-primary-foreground/5 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 left-0 w-[200px] sm:w-[300px] lg:w-[400px] h-[200px] sm:h-[300px] lg:h-[400px] bg-primary-foreground/5 rounded-full blur-[100px]" />
        </div>

        <div className="container mx-auto px-4 text-center relative">
          <AnimatedSection animation="zoom-in">
            <div className="max-w-3xl mx-auto">
              <Badge variant="secondary" className="mb-4 sm:mb-6">Admissions 2083 B.S.</Badge>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6">
                Start Your Journey Towards
                <span className="block mt-2">Academic Excellence</span>
              </h2>
              <p className="text-sm sm:text-base lg:text-lg text-primary-foreground/80 mb-8 sm:mb-10 max-w-2xl mx-auto leading-relaxed">
                Applications are now open for the academic year 2083 B.S.
                Give your child the gift of quality education and holistic development.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
                <Link to="/admissions/apply" className="w-full sm:w-auto">
                  <Button size="lg" variant="secondary" className="gap-2 font-semibold text-sm sm:text-base px-6 sm:px-8 h-12 sm:h-14 w-full sm:w-auto shadow-xl">
                    Apply for Admission <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </Button>
                </Link>
                <Link to="/contact" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="outline"
                    className="gap-2 font-semibold text-sm sm:text-base px-6 sm:px-8 h-12 sm:h-14 w-full sm:w-auto border-2 border-primary-foreground bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground hover:text-primary"
                  >
                    Contact Us
                  </Button>
                </Link>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-12 sm:py-16 lg:py-24 bg-secondary/30">
        <div className="container mx-auto px-4">
          <AnimatedSection animation="fade-up">
            <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
              <Badge variant="outline" className="mb-4">Find Us</Badge>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4">
                Our <span className="text-primary">Location</span>
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base">
                Bardagoriya Rural Municipality-06, Baskoti (Kailali), Nepal
              </p>
            </div>
          </AnimatedSection>
          <AnimatedSection animation="zoom-in" delay={200}>
            <Card className="border-0 shadow-xl overflow-hidden">
              <div className="aspect-[21/9] sm:aspect-[21/7] bg-muted relative">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3515.1234567890123!2d81.0324886!3d28.6499848!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39a2116175967945%3A0xe60c9b0479d291e2!2sShree%20Mahunyal%20Secondary%20School!5e0!3m2!1sen!2snp!4v1700000000000"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Shree Mahunyal Secondary School Location"
                  className="absolute inset-0 w-full h-full"
                />
              </div>
            </Card>
          </AnimatedSection>
        </div>
      </section>
    </PublicLayout>
  );
};

export default HomePage;
