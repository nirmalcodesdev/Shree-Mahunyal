import { PublicLayout } from '@/components/layouts';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AnimatedSection } from '@/components/ui/animated-section';
import {
  Laptop,
  FlaskConical,
  Library,
  Dumbbell,
  Bus,
  Wifi,
  Shield,
  Utensils,
  Users,
  Building,
  CheckCircle,
  BookOpen,
  Stethoscope,
  Droplets,
  Award
} from 'lucide-react';

const facilities = [
  {
    title: 'Computer Laboratory',
    description: 'Established in 2064 BS (2008 AD) alongside technical education approval. Equipped for practical computer education and technical training programs.',
    icon: Laptop,
    features: ['20+ Computers', 'Internet Access', 'Technical Education Support', 'Programming Lab'],
    color: 'from-primary/20 to-primary/10',
  },
  {
    title: 'Science Laboratory',
    description: 'Practical lab facilities for Physics, Chemistry, and Biology supporting secondary level curriculum and hands-on learning.',
    icon: FlaskConical,
    features: ['Practical Equipment', 'Safety Standards', 'Demo Capabilities', 'Grade 9-10 Support'],
    color: 'from-destructive/20 to-destructive/10',
  },
  {
    title: 'Library & Reading Room',
    description: 'Growing collection of textbooks, reference materials, and reading resources supporting student research and study needs.',
    icon: Library,
    features: ['Textbook Collection', 'Reference Books', 'Reading Space', 'Study Area'],
    color: 'from-accent/20 to-accent/10',
  },
  {
    title: 'Sports Ground',
    description: 'Open playground for football, volleyball, and athletics promoting physical education and extracurricular activities.',
    icon: Dumbbell,
    features: ['Football Field', 'Volleyball Court', 'Athletics Space', 'Outdoor Activities'],
    color: 'from-primary/20 to-primary/10',
  },
  {
    title: 'Classroom Blocks',
    description: 'Multiple classroom blocks accommodating Grade 1 through Grade 12 with ongoing infrastructure upgrades as part of Model School development.',
    icon: Building,
    features: ['Grade 1-12 Rooms', 'Spacious Layout', 'Natural Lighting', 'Ventilation'],
    color: 'from-secondary to-secondary/50',
  },
  {
    title: 'Drinking Water & Sanitation',
    description: 'Clean drinking water facilities and sanitation infrastructure ensuring student health and hygiene standards.',
    icon: Droplets,
    features: ['Clean Water', 'Toilet Facilities', 'Hand Washing', 'Hygiene Support'],
    color: 'from-primary/20 to-primary/10',
  },
  {
    title: 'School Administration',
    description: 'Administrative office supporting transparent governance, social audits, and community engagement as part of Model School accountability.',
    icon: Shield,
    features: ['Admin Office', 'Record Keeping', 'Transparency', 'Community Access'],
    color: 'from-muted to-muted/50',
  },
  {
    title: 'Mid-day Meal Space',
    description: 'Designated area for mid-day meal program serving nutritious food to support student health and concentration.',
    icon: Utensils,
    features: ['Meal Service', 'Clean Environment', 'Seating Area', 'Nutrition Focus'],
    color: 'from-accent/20 to-accent/10',
  },
  {
    title: 'Teacher Facilities',
    description: 'Staff room and teacher support facilities for 35+ qualified teachers dedicated to quality education delivery.',
    icon: Users,
    features: ['Staff Room', 'Meeting Space', 'Resource Access', 'Planning Area'],
    color: 'from-primary/20 to-primary/10',
  },
];

const stats = [
  { value: '20+', label: 'Computers', icon: Laptop },
  { value: '2000+', label: 'Library Books', icon: Library },
  { value: '12+', label: 'Classrooms', icon: Building },
  { value: '35+', label: 'Teachers', icon: Users },
];

const FacilitiesPage = () => {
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
                <Building className="w-8 h-8 md:w-10 md:h-10" />
              </div>
            </AnimatedSection>
            <AnimatedSection animation="fade-up" delay={100}>
              <Badge variant="secondary" className="mb-4">Bardagoriya-6, Baskoti, Kailali</Badge>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 md:mb-6">
                School Facilities
              </h1>
            </AnimatedSection>
            <AnimatedSection animation="fade-up" delay={200}>
              <p className="text-base md:text-lg text-primary-foreground/80 max-w-2xl mx-auto leading-relaxed">
                Infrastructure supporting quality education for 900+ students from basic to secondary level.
                Continuously improving facilities as part of our commitment to accessible education.
              </p>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Model School Infrastructure Note */}
      <section className="py-8 md:py-12 bg-gradient-to-r from-emerald-50 to-teal-50 border-y border-emerald-100">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6 text-center md:text-left">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg">
              <Award className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-lg md:text-xl font-bold text-emerald-900 mb-1">
                Infrastructure Development
              </h3>
              <p className="text-emerald-800 max-w-3xl text-sm md:text-base">
                As part of long-term development plans following our growth from 1989, we continue upgrading
                physical infrastructure, teaching facilities, and learning environments to serve our rural community better.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Facilities Grid */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <AnimatedSection animation="fade-up" className="text-center mb-12 md:mb-16">
            <Badge variant="outline" className="mb-4">Our Infrastructure</Badge>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">
              Learning Environment
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Practical facilities designed to support academic excellence and holistic development
              for students from diverse economic backgrounds.
            </p>
          </AnimatedSection>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {facilities.map((facility, index) => (
              <AnimatedSection key={facility.title} animation="fade-up" delay={index * 80}>
                <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 group h-full overflow-hidden">
                  <div className="h-1.5 bg-gradient-to-r from-primary to-accent" />
                  <CardContent className="p-6 lg:p-8">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${facility.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                      <facility.icon className="w-7 h-7 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">{facility.title}</h3>
                    <p className="text-muted-foreground mb-4 leading-relaxed text-sm">
                      {facility.description}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {facility.features.map((feature) => (
                        <Badge key={feature} variant="secondary" className="text-xs flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          {feature}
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

      {/* Transparency Section */}
      <section className="py-16 md:py-24 bg-gradient-to-b from-secondary/30 to-background">
        <div className="container mx-auto px-4">
          <AnimatedSection animation="fade-up" className="text-center mb-12">
            <Badge variant="outline" className="mb-4">Governance</Badge>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">Transparency & Accountability</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We maintain transparent operations and regularly conduct social audits to share our
              academic, financial, and administrative performance with the community.
            </p>
          </AnimatedSection>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-4xl mx-auto">
            <Card className="border-0 shadow-lg text-center">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-bold mb-2">Academic Performance</h3>
                <p className="text-sm text-muted-foreground">Regular publication of SEE results and academic achievements</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg text-center">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-6 h-6 text-accent-foreground" />
                </div>
                <h3 className="font-bold mb-2">Administrative Transparency</h3>
                <p className="text-sm text-muted-foreground">Open records of school operations and management decisions</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg text-center">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-bold mb-2">Community Engagement</h3>
                <p className="text-sm text-muted-foreground">Regular meetings with parents and local stakeholders</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-primary via-primary to-primary/90 text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary-foreground/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/4 w-64 h-64 bg-primary-foreground/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 relative">
          <AnimatedSection animation="fade-up" className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">By The Numbers</h2>
            <p className="text-primary-foreground/70">Our facilities at a glance</p>
          </AnimatedSection>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {stats.map((stat, index) => (
              <AnimatedSection key={stat.label} animation="zoom-in" delay={index * 100}>
                <div className="text-center">
                  <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-primary-foreground/10 flex items-center justify-center mx-auto mb-4">
                    <stat.icon className="w-7 h-7 md:w-8 md:h-8" />
                  </div>
                  <div className="text-3xl md:text-4xl lg:text-5xl font-bold mb-2">{stat.value}</div>
                  <p className="text-sm md:text-base text-primary-foreground/80">{stat.label}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default FacilitiesPage;