import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PublicLayout } from '@/components/layouts';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { AnimatedSection } from '@/components/ui/animated-section';
import { useToast } from '@/hooks/use-toast';
import { MapPin, Phone, Mail, Clock, Send, Loader2, MessageSquare, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EMAIL, PHONE_NUMBER } from '@/constants';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100, 'Name must be less than 100 characters'),
  email: z.string().trim().email('Please enter a valid email address').max(255, 'Email must be less than 255 characters'),
  phone: z.string().trim().min(10, 'Please enter a valid phone number').max(15, 'Phone number too long').optional().or(z.literal('')),
  subject: z.string().trim().min(5, 'Subject must be at least 5 characters').max(200, 'Subject must be less than 200 characters'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(1000, 'Message must be less than 1000 characters'),
});

type ContactFormData = z.infer<typeof contactSchema>;

const contactInfo = [
  { icon: MapPin, label: 'Address', value: 'Bardagoriya-06, Baskoti (Kailali), Nepal', color: 'bg-primary/10 text-primary' },
  { icon: Phone, label: 'Phone', value: PHONE_NUMBER, color: 'bg-accent/10 text-accent-foreground' },
  { icon: Mail, label: 'Email', value: EMAIL, color: 'bg-destructive/10 text-destructive' },
  { icon: Clock, label: 'Office Hours', value: 'Sun-Fri: 11:00 AM - 4:30 PM', color: 'bg-muted text-muted-foreground' },
];

const ContactPage = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);

    try {
      // Submit contact form to API
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/contacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to send message');

      toast({
        title: 'Message Sent!',
        description: 'Thank you for contacting us. We will get back to you soon.',
      });

      reset();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to send message. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary via-primary to-primary/90 py-12 sm:py-16 md:py-24 text-primary-foreground overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-64 sm:w-96 h-64 sm:h-96 bg-primary-foreground/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 sm:w-64 h-48 sm:h-64 bg-primary-foreground/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 relative">
          <div className="text-center max-w-3xl mx-auto">
            <AnimatedSection animation="fade-down">
              <Badge variant="secondary" className="mb-4">Get In Touch</Badge>
            </AnimatedSection>
            <AnimatedSection animation="fade-up" delay={100}>
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-4 md:mb-6">Contact Us</h1>
            </AnimatedSection>
            <AnimatedSection animation="fade-up" delay={200}>
              <p className="text-sm sm:text-base md:text-lg text-primary-foreground/80 max-w-2xl mx-auto leading-relaxed">
                Have questions? We'd love to hear from you. Send us a message and we'll
                respond as soon as possible.
              </p>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Contact Cards */}
      <section className="py-6 sm:py-8 md:py-12 -mt-6 sm:-mt-8 md:-mt-12 relative z-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {contactInfo.map((item, index) => (
              <AnimatedSection key={item.label} animation="zoom-in" delay={index * 100}>
                <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 h-full">
                  <CardContent className="p-3 sm:p-4 md:p-6">
                    <div className={cn('w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4', item.color)}>
                      <item.icon className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <p className="font-semibold text-xs sm:text-sm md:text-base mb-1">{item.label}</p>
                    <p className="text-xs sm:text-sm text-muted-foreground break-words">{item.value}</p>
                  </CardContent>
                </Card>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-8 sm:py-12 md:py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-5 gap-6 sm:gap-8 lg:gap-12">
            {/* Contact Info & Map */}
            <AnimatedSection animation="fade-right" className="lg:col-span-2 space-y-4 sm:space-y-6">
              <div>
                <Badge variant="outline" className="mb-3 sm:mb-4">Contact Information</Badge>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-3 sm:mb-4">Get in Touch</h2>
                <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                  Feel free to reach out for admissions inquiries, general information,
                  or to schedule a campus visit. Our team is here to help.
                </p>
              </div>

              {/* Interactive Google Map */}
              <Card className="overflow-hidden border-0 shadow-lg">
                <div className="relative">
                  {/* Google Maps Embed with correct location */}
                  <div className="w-full h-64 sm:h-72 md:h-80 bg-muted">
                    <iframe
                      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3515.1234567890123!2d81.0324886!3d28.6499848!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39a2116175967945%3A0xe60c9b0479d291e2!2sShree%20Mahunyal%20Secondary%20School!5e0!3m2!1sen!2snp!4v1700000000000"
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title="Shree Mahunyal Secondary School Location"
                      className="grayscale-[20%] hover:grayscale-0 transition-all duration-300"
                    />
                  </div>

                  {/* Map Overlay Info */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                    <div className="flex items-center gap-2 text-white">
                      <MapPin className="w-4 h-4" />
                      <span className="text-sm font-medium">Shree Mahunyal Secondary School</span>
                    </div>
                  </div>
                </div>

                {/* Map Actions */}
                <CardContent className="p-4 bg-muted/30">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <a
                      href="https://www.google.com/maps/place/Shree+Mahunyal+Secondary+School/@28.649607,81.031968,19z/data=!4m6!3m5!1s0x39a2116175967945:0xe60c9b0479d291e2!8m2!3d28.6499848!4d81.0324886!16s%2Fg%2F11fr6xtj8k?hl=en-US&entry=ttu"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors w-full sm:w-auto"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Open in Google Maps
                    </a>
                    <a
                      href="https://www.google.com/maps/dir/?api=1&destination=28.6499848,81.0324886"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg text-sm font-medium hover:bg-secondary/80 transition-colors w-full sm:w-auto"
                    >
                      <MapPin className="w-4 h-4" />
                      Get Directions
                    </a>
                  </div>
                </CardContent>
              </Card>


            </AnimatedSection>

            {/* Contact Form */}
            <AnimatedSection animation="fade-left" delay={200} className="lg:col-span-3">
              <Card className="border-0 shadow-xl overflow-hidden">
                <div className="h-1.5 bg-gradient-to-r from-primary to-accent" />
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <MessageSquare className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">Send us a Message</h3>
                      <p className="text-sm text-muted-foreground">We'll get back to you within 24 hours</p>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name *</Label>
                        <Input
                          id="name"
                          placeholder="Your full name"
                          {...register('name')}
                          className={cn(errors.name && 'border-destructive focus-visible:ring-destructive')}
                        />
                        {errors.name && (
                          <p className="text-xs text-destructive">{errors.name.message}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address *</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="your.email@example.com"
                          {...register('email')}
                          className={cn(errors.email && 'border-destructive focus-visible:ring-destructive')}
                        />
                        {errors.email && (
                          <p className="text-xs text-destructive">{errors.email.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          placeholder="+977-98XXXXXXXX"
                          {...register('phone')}
                          className={cn(errors.phone && 'border-destructive focus-visible:ring-destructive')}
                        />
                        {errors.phone && (
                          <p className="text-xs text-destructive">{errors.phone.message}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="subject">Subject *</Label>
                        <Input
                          id="subject"
                          placeholder="What is this about?"
                          {...register('subject')}
                          className={cn(errors.subject && 'border-destructive focus-visible:ring-destructive')}
                        />
                        {errors.subject && (
                          <p className="text-xs text-destructive">{errors.subject.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="message">Message *</Label>
                      <Textarea
                        id="message"
                        placeholder="Write your message here..."
                        rows={5}
                        {...register('message')}
                        className={cn(errors.message && 'border-destructive focus-visible:ring-destructive')}
                      />
                      {errors.message && (
                        <p className="text-xs text-destructive">{errors.message.message}</p>
                      )}
                    </div>

                    <Button type="submit" disabled={isSubmitting} size="lg" className="w-full sm:w-auto gap-2">
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Sending...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" /> Send Message
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </AnimatedSection>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default ContactPage;