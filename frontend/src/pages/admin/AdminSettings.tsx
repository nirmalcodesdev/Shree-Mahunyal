import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Settings, Palette, Bell, Shield, Users, Save, Upload, GraduationCap, Loader2 } from 'lucide-react';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fetchSettings, updateSettings } from '@/store/slices/settingsSlice';
import { CLASSES } from '@/constants/classes';

const AdminSettings = () => {
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  const { settings, loading, saving } = useSelector((state: RootState) => state.settings);

  const [schoolName, setSchoolName] = useState('Shree Mahunyal Secondary School');
  const [schoolEmail, setSchoolEmail] = useState('info@sms.edu.np');
  const [schoolPhone, setSchoolPhone] = useState('+977-01-4567890');
  const [schoolAddress, setSchoolAddress] = useState('Kathmandu, Nepal');

  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    newAdmissions: true,
    resultPublished: true,
    systemUpdates: false,
  });

  // Admission settings state
  const [closedClasses, setClosedClasses] = useState<string[]>([]);
  const [closedStreams, setClosedStreams] = useState<{ class: string; streams: string[] }[]>([]);

  // Load settings on mount
  useEffect(() => {
    dispatch(fetchSettings());
  }, [dispatch]);

  // Update local state when settings are loaded
  useEffect(() => {
    if (settings) {
      setClosedClasses(settings.closedClasses || []);
      setClosedStreams(settings.closedStreams || []);
    }
  }, [settings]);

  const handleSaveGeneral = () => {
    toast({ title: 'Settings Saved', description: 'General settings have been updated.' });
  };

  const handleSaveNotifications = () => {
    toast({ title: 'Settings Saved', description: 'Notification preferences have been updated.' });
  };

  // Toggle class closure
  const toggleClassClosure = (cls: string) => {
    setClosedClasses(prev =>
      prev.includes(cls) ? prev.filter(c => c !== cls) : [...prev, cls]
    );
  };

  // Toggle stream for a specific class
  const toggleStreamClosure = (cls: string, stream: string) => {
    setClosedStreams(prev => {
      const existing = prev.find(cs => cs.class === cls);
      if (existing) {
        if (existing.streams.includes(stream)) {
          // Remove stream
          const newStreams = existing.streams.filter(s => s !== stream);
          if (newStreams.length === 0) {
            return prev.filter(cs => cs.class !== cls);
          }
          return prev.map(cs => cs.class === cls ? { ...cs, streams: newStreams } : cs);
        } else {
          // Add stream
          return prev.map(cs => cs.class === cls ? { ...cs, streams: [...cs.streams, stream] } : cs);
        }
      } else {
        return [...prev, { class: cls, streams: [stream] }];
      }
    });
  };

  // Save admission settings
  const handleSaveAdmissionSettings = async () => {
    try {
      await dispatch(updateSettings({
        closedClasses,
        closedStreams,
      })).unwrap();

      toast({
        title: 'Success',
        description: 'Admission settings have been updated successfully.'
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error || 'Failed to update admission settings.',
        variant: 'destructive'
      });
    }
  };

  const isStreamClosed = (cls: string, stream: string) => {
    return closedStreams.find(cs => cs.class === cls)?.streams.includes(stream) || false;
  };

  const STREAMS = ['General', 'Technical'];
  const PRIMARY_CLASSES = ['1', '2', '3', '4', '5', '6', '7', '8'];
  const STREAM_CLASSES = ['9', '10', '11', '12'];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">System Settings</h1>
          <p className="text-muted-foreground">Manage school settings and preferences</p>
        </div>

        <Tabs defaultValue="admissions">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-2 max-w-2xl h-auto">
            <TabsTrigger value="admissions" className="text-xs md:text-sm py-2">Admissions</TabsTrigger>
            <TabsTrigger value="notifications" className="text-xs md:text-sm py-2">Notifications</TabsTrigger>
          </TabsList>


          {/* Admissions Control */}
          <TabsContent value="admissions" className="space-y-6 mt-6">
            {loading ? (
              <Card>
                <CardContent className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <GraduationCap className="w-5 h-5" /> Admission Controls
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-2">
                    Configure class-specific admission settings and capacity limits
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-6">
                    {/* Close Specific Classes (1-8) */}
                    <div>
                      <Label className="text-base font-semibold">Close Admission for Classes 1-8</Label>
                      <p className="text-sm text-muted-foreground mb-3">
                        Prevent applications for selected primary classes (even if global admission is open)
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {PRIMARY_CLASSES.map((cls) => (
                          <Button
                            key={cls}
                            variant={closedClasses.includes(cls) ? "default" : "outline"}
                            size="sm"
                            onClick={() => toggleClassClosure(cls)}
                            className="min-w-[80px]"
                          >
                            Class {cls}
                          </Button>
                        ))}
                      </div>
                      {closedClasses.filter(c => PRIMARY_CLASSES.includes(c)).length > 0 && (
                        <p className="text-xs text-muted-foreground mt-2">
                          <strong>Closed:</strong> {closedClasses.filter(c => PRIMARY_CLASSES.includes(c)).map(c => `Class ${c}`).join(', ')}
                        </p>
                      )}
                    </div>

                    <Separator />

                    {/* Close Specific Classes & Streams (9-12) */}
                    <div>
                      <Label className="text-base font-semibold">Close Admission for Classes 9-12 (By Class & Stream)</Label>
                      <p className="text-sm text-muted-foreground mb-3">
                        Control class-level and stream-level (General/Technical) admission availability
                      </p>
                      <div className="space-y-3">
                        {STREAM_CLASSES.map((cls) => (
                          <div key={cls} className="border rounded-lg p-4 bg-muted/30">
                            <div className="flex items-center justify-between mb-3">
                              <span className="font-medium">Class {cls}</span>
                              <Button
                                variant={closedClasses.includes(cls) ? "default" : "outline"}
                                size="sm"
                                onClick={() => toggleClassClosure(cls)}
                                className="min-w-[120px]"
                              >
                                {closedClasses.includes(cls) ? "Closed" : "Open"}
                              </Button>
                            </div>
                            {!closedClasses.includes(cls) && (
                              <div className="flex items-center gap-2 pl-4 border-l-2 border-muted-foreground/20">
                                <span className="text-sm text-muted-foreground">Streams:</span>
                                <div className="flex gap-2">
                                  {STREAMS.map((stream) => (
                                    <Button
                                      key={stream}
                                      variant={isStreamClosed(cls, stream) ? "default" : "outline"}
                                      size="sm"
                                      onClick={() => toggleStreamClosure(cls, stream)}
                                      className="min-w-[90px]"
                                    >
                                      {stream}
                                    </Button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t">
                    <Button
                      onClick={handleSaveAdmissionSettings}
                      disabled={saving}
                      className="gap-2"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" /> Save Admission Settings
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Branding Settings */}
          <TabsContent value="branding" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Palette className="w-5 h-5" /> School Branding
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 rounded-xl bg-primary flex items-center justify-center">
                    <GraduationCap className="w-12 h-12 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="font-medium">School Logo</p>
                    <p className="text-sm text-muted-foreground mb-2">Recommended: 512x512px, PNG or SVG</p>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Upload className="w-4 h-4" /> Upload Logo
                    </Button>
                  </div>
                </div>
                <Separator />
                <div className="space-y-4">
                  <Label>Theme Accent Color</Label>
                  <div className="flex gap-3">
                    {['#1e3a5f', '#0f766e', '#7c3aed', '#dc2626', '#ea580c'].map((color) => (
                      <button
                        key={color}
                        className="w-10 h-10 rounded-lg border-2 border-transparent hover:border-foreground/20 transition-colors"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notification Settings */}
          <TabsContent value="notifications" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Bell className="w-5 h-5" /> Notification Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="font-medium">Email Alerts</p>
                    <p className="text-sm text-muted-foreground">Receive important alerts via email</p>
                  </div>
                  <Switch checked={notifications.emailAlerts} onCheckedChange={(v) => setNotifications({ ...notifications, emailAlerts: v })} />
                </div>
                <Separator />
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="font-medium">New Admission Alerts</p>
                    <p className="text-sm text-muted-foreground">Get notified when new applications arrive</p>
                  </div>
                  <Switch checked={notifications.newAdmissions} onCheckedChange={(v) => setNotifications({ ...notifications, newAdmissions: v })} />
                </div>
                <Separator />
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="font-medium">Result Published</p>
                    <p className="text-sm text-muted-foreground">Notify when results are published</p>
                  </div>
                  <Switch checked={notifications.resultPublished} onCheckedChange={(v) => setNotifications({ ...notifications, resultPublished: v })} />
                </div>
                <Separator />
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="font-medium">System Updates</p>
                    <p className="text-sm text-muted-foreground">Receive system maintenance notifications</p>
                  </div>
                  <Switch checked={notifications.systemUpdates} onCheckedChange={(v) => setNotifications({ ...notifications, systemUpdates: v })} />
                </div>
                <div className="flex justify-end pt-4">
                  <Button onClick={handleSaveNotifications} className="gap-2">
                    <Save className="w-4 h-4" /> Save Preferences
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* User Management */}
          <TabsContent value="users" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="w-5 h-5" /> User Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg border p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Shield className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">System Administrator</p>
                        <p className="text-sm text-muted-foreground">admin@sms.edu.np</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">Edit</Button>
                  </div>
                </div>
                <div className="rounded-lg border p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                        <Users className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">Exam Coordinator</p>
                        <p className="text-sm text-muted-foreground">exam@sms.edu.np</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">Edit</Button>
                  </div>
                </div>
                <Button variant="outline" className="w-full gap-2">
                  <Users className="w-4 h-4" /> Add New Admin User
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
