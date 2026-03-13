import { useEffect } from 'react';
import { PublicLayout } from '@/components/layouts';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Users, Mail, GraduationCap, Briefcase, Award } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/hooks/useAppDispatch';
import { fetchFaculty } from '@/store/slices/facultySlice.new';
import { cn } from '@/lib/utils';

const FacultyPage = () => {
  const dispatch = useAppDispatch();
  const { faculty, isLoading } = useAppSelector((state) => state.faculty);

  // Fetch faculty on mount
  useEffect(() => {
    dispatch(fetchFaculty({}));
  }, [dispatch]);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };

  const getDepartmentColor = (department: string) => {
    const colors: Record<string, string> = {
      'Administration': 'bg-primary text-primary-foreground',
      'Science': 'bg-destructive/15 text-destructive border border-destructive/20',
      'Mathematics': 'bg-accent/15 text-accent-foreground border border-accent/20',
      'Nepali': 'bg-secondary text-secondary-foreground',
      'English': 'bg-muted text-muted-foreground border border-border',
      'Computer': 'bg-primary/15 text-primary border border-primary/20',
      'Social Studies': 'bg-muted text-foreground border border-border',
      'HPE': 'bg-destructive/15 text-destructive border border-destructive/20',
    };
    return colors[department] || 'bg-muted text-muted-foreground';
  };

  // Separate principal and vice principal from other faculty
  const leadership = faculty.filter(f =>
    f.designation === 'Principal' || f.designation === 'Vice Principal'
  );
  const teachers = faculty.filter(f =>
    f.designation !== 'Principal' && f.designation !== 'Vice Principal'
  );

  const stats = [
    { value: '35+', label: 'Qualified Teachers', icon: Users },
    { value: '15+', label: 'Years Avg. Experience', icon: Briefcase },
    { value: '100%', label: 'Trained Staff', icon: Award },
    { value: '1:15', label: 'Teacher-Student Ratio', icon: GraduationCap },
  ];

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/5 via-background to-accent/5 py-12 md:py-20 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-10 left-10 w-32 h-32 md:w-64 md:h-64 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-40 h-40 md:w-80 md:h-80 bg-accent/10 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 relative">
          <div className="text-center max-w-3xl mx-auto">
            <div className="w-14 h-14 md:w-20 md:h-20 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/25 animate-fade-in">
              <Users className="w-7 h-7 md:w-10 md:h-10 text-primary-foreground" />
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 animate-fade-in">Our Faculty</h1>
            <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto animate-fade-in">
              Meet our dedicated team of educators who are committed to nurturing
              young minds and building future leaders.
            </p>
          </div>
        </div>
      </section>

      {/* Leadership Section */}
      <section className="py-12 md:py-20 bg-gradient-to-b from-secondary/30 to-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10 md:mb-14">
            <Badge variant="outline" className="mb-4">Leadership Team</Badge>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold">School Leadership</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto">
            {leadership.map((member, index) => (
              <Card
                key={member.id}
                className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="h-1.5 bg-gradient-to-r from-primary to-accent" />
                <CardContent className="p-6 md:p-8">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 md:gap-6 text-center sm:text-left">
                    <Avatar className="w-24 h-24 md:w-28 md:h-28 border-4 border-primary/20 group-hover:scale-105 transition-transform shrink-0">
                      <AvatarFallback className="text-2xl md:text-3xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
                        {getInitials(member.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <h3 className="text-lg md:text-xl font-bold mb-1">{member.name}</h3>
                      <p className="text-primary font-semibold mb-3">{member.designation}</p>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center justify-center sm:justify-start gap-2">
                          <GraduationCap className="w-4 h-4 text-primary/70" />
                          {member.qualification}
                        </div>
                        <div className="flex items-center justify-center sm:justify-start gap-2">
                          <Briefcase className="w-4 h-4 text-primary/70" />
                          {member.experience}
                        </div>
                        <div className="flex items-center justify-center sm:justify-start gap-2">
                          <Mail className="w-4 h-4 text-primary/70" />
                          <span className="text-xs">{member.email}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Teachers Section */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10 md:mb-14">
            <Badge variant="outline" className="mb-4">Our Educators</Badge>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">Teaching Staff</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Highly qualified and experienced teachers dedicated to student success.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {teachers.map((member, index) => (
              <Card
                key={member.id}
                className="hover:shadow-lg transition-all duration-300 border-0 bg-card/80 group animate-fade-in"
                style={{ animationDelay: `${Math.min(index * 50, 400)}ms` }}
              >
                <CardContent className="p-5 md:p-6 text-center">
                  <Avatar className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 border-2 border-primary/20 group-hover:scale-105 transition-transform">
                    <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10 text-primary text-lg md:text-xl font-semibold">
                      {getInitials(member.name)}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="font-bold text-sm md:text-base mb-1">{member.name}</h3>
                  <p className="text-sm text-primary font-medium mb-2">{member.designation}</p>
                  <Badge className={cn('mb-3 text-xs', getDepartmentColor(member.department))}>
                    {member.department}
                  </Badge>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>{member.qualification}</p>
                    <p>{member.experience}</p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1 justify-center">
                    {member.subjects.slice(0, 3).map((subject, i) => (
                      <Badge key={i} variant="outline" className="text-xs px-2 py-0.5">
                        {subject}
                      </Badge>
                    ))}
                    {member.subjects.length > 3 && (
                      <Badge variant="outline" className="text-xs px-2 py-0.5">
                        +{member.subjects.length - 3}
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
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

export default FacultyPage;
