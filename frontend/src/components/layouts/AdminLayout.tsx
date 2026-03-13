import { ReactNode, useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  Bell,
  BookOpen,
  UserPlus,
  Settings,
  LogOut,
  KeyRound,
  ChevronDown,
  ChevronRight,
  Menu,
  GraduationCap,
  Home,
  ClipboardList,
  ArrowUpCircle,
  CreditCard,
  CalendarDays,
  Calendar,
  UserCog,
  BarChart3,
  X,
  Image,
  MessageSquare,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppDispatch';
import { logout } from '@/store/slices/authSlice';
import {
  fetchNotifications,
  fetchUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification
} from '@/store/slices/notificationsSlice';
import { useToast } from '@/hooks/use-toast';

interface AdminLayoutProps {
  children: ReactNode;
}

const navGroups = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Student Management',
    items: [
      { label: 'Students', href: '/admin/students', icon: Users },
      { label: 'Attendance', href: '/admin/attendance', icon: CalendarDays },
      // { label: 'Fee Management', href: '/admin/fees', icon: CreditCard },
      { label: 'Promotion', href: '/admin/promotion', icon: ArrowUpCircle },
    ],
  },
  {
    label: 'Academics',
    items: [
      { label: 'Results', href: '/admin/results', icon: ClipboardList },
      { label: 'Exam Schedules', href: '/admin/exam-schedules', icon: Calendar },
      { label: 'E-Library', href: '/admin/library', icon: BookOpen },
    ],
  },
  {
    label: 'Staff & Communication',
    items: [
      { label: 'Teachers', href: '/admin/teachers', icon: UserCog },
      { label: 'Notices', href: '/admin/notices', icon: Bell },
      { label: 'Admissions', href: '/admin/admissions', icon: UserPlus },
    ],
  },
  {
    label: 'Public Pages',
    items: [
      { label: 'Gallery', href: '/admin/gallery', icon: Image },
      { label: 'Events', href: '/admin/events', icon: Calendar },
      { label: 'Contact Messages', href: '/admin/contacts', icon: MessageSquare },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Reports', href: '/admin/reports', icon: BarChart3 },
      { label: 'Settings', href: '/admin/settings', icon: Settings },
    ],
  },
];

export const AdminLayout = ({ children }: AdminLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const { user } = useAppSelector((state) => state.auth);
  const { notifications, unreadCount } = useAppSelector((state) => state.notifications);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<string[]>(['Overview', 'Student Management', 'Academics', 'Staff & Communication', 'Public Pages', 'System']);

  // Fetch notifications and unread count on mount and periodically
  useEffect(() => {
    dispatch(fetchNotifications({ limit: 10 }));
    dispatch(fetchUnreadCount());

    // Poll for new notifications every 30 seconds
    const interval = setInterval(() => {
      dispatch(fetchUnreadCount());
    }, 30000);

    return () => clearInterval(interval);
  }, [dispatch]);

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) =>
      prev.includes(label) ? prev.filter((g) => g !== label) : [...prev, label]
    );
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const handleNotificationClick = (notification: any) => {
    // Mark as read
    if (!notification.read) {
      dispatch(markNotificationAsRead(notification.id)).then(() => {
        // Refresh unread count after marking as read
        dispatch(fetchUnreadCount());
      });
    }
    // Navigate to link if provided
    if (notification.link) {
      navigate(notification.link);
    }
  };

  const handleMarkAllRead = () => {
    if (unreadCount === 0) return;

    dispatch(markAllNotificationsAsRead()).then(() => {
      dispatch(fetchUnreadCount());
      toast({
        title: "✅ All notifications marked as read",
        description: `${unreadCount} notification${unreadCount > 1 ? 's' : ''} marked as read`,
      });
    });
  };

  const handleDeleteNotification = (e: React.MouseEvent, notificationId: string) => {
    e.stopPropagation();
    dispatch(deleteNotification(notificationId)).then(() => {
      dispatch(fetchUnreadCount());
      dispatch(fetchNotifications({ limit: 10 }));
      toast({
        title: "🗑️ Notification deleted",
        description: "The notification has been removed",
      });
    });
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return '✅';
      case 'warning':
        return '⚠️';
      case 'error':
        return '❌';
      default:
        return '📢';
    }
  };

  const formatNotificationTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Get current page info
  const currentPage = navGroups.flatMap(g => g.items).find(item => item.href === location.pathname);

  return (
    <div className="min-h-screen flex bg-muted/30 overflow-x-hidden">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-foreground/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-50 h-screen bg-card border-r border-border transition-all duration-300 flex flex-col',
          'w-72 lg:w-72',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo Header */}
        <div className="h-20 flex items-center justify-between px-4 border-b border-border shrink-0 bg-primary">
          <Link to="/admin" className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary-foreground/20 flex items-center justify-center shrink-0">
              <GraduationCap className="w-7 h-7 text-primary-foreground" />
            </div>
            <div>
              <span className="text-sm font-bold text-primary-foreground block">Admin Portal</span>
              <span className="text-xs text-primary-foreground/70">SMS Nepal</span>
            </div>
          </Link>
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-primary-foreground/10"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5 text-primary-foreground" />
          </button>
        </div>

        {/* User Info Card */}
        <div className="p-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border">
            <Avatar className="w-10 h-10 border-2 border-primary/20">
              <AvatarFallback className="bg-primary text-primary-foreground text-sm font-semibold">
                {user?.name ? getInitials(user.name) : 'A'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground capitalize">{user?.role} Access</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-2">
          {navGroups.map((group) => (
            <Collapsible
              key={group.label}
              open={openGroups.includes(group.label)}
              onOpenChange={() => toggleGroup(group.label)}
            >
              <CollapsibleTrigger className="flex items-center justify-between w-full px-3 py-2 text-xs font-bold text-muted-foreground uppercase tracking-wider hover:text-foreground rounded-lg hover:bg-muted/50 transition-colors">
                {group.label}
                <ChevronDown
                  className={cn(
                    'w-4 h-4 transition-transform',
                    openGroups.includes(group.label) ? '' : '-rotate-90'
                  )}
                />
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-1 mt-1">
                {group.items.map((item) => {
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                        isActive
                          ? 'bg-primary text-primary-foreground shadow-md'
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                      )}
                    >
                      <item.icon className="w-5 h-5 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </CollapsibleContent>
            </Collapsible>
          ))}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-border shrink-0 space-y-1 bg-muted/30">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <Home className="w-5 h-5 shrink-0" />
            <span>Back to Website</span>
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors w-full"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:ml-72 min-w-0 overflow-x-hidden">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 bg-card border-b border-border">
          <div className="flex items-center justify-between h-16 px-4 lg:px-6">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="w-5 h-5" />
              </Button>

              {/* Page Title */}
              <div className="hidden sm:block">
                <h1 className="text-lg font-bold text-foreground">
                  {currentPage?.label || 'Dashboard'}
                </h1>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Link to="/admin" className="hover:text-foreground transition-colors">Admin</Link>
                  <ChevronRight className="w-3 h-3" />
                  <span className="text-foreground">{currentPage?.label || 'Dashboard'}</span>
                </div>
              </div>

              {/* Mobile page title */}
              <div className="sm:hidden">
                <h1 className="text-lg font-bold">
                  {currentPage?.label || 'Dashboard'}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 lg:gap-3">
              {/* Notifications */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative group gap-2 px-3">
                    <div className="relative">
                      <Bell className={cn(
                        "w-5 h-5 transition-all",
                        unreadCount > 0 && "animate-pulse"
                      )} />
                      {unreadCount > 0 && (
                        <Badge className={cn(
                          "absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-[10px] font-bold",
                          "bg-destructive text-destructive-foreground border-2 border-background",
                          "animate-bounce shadow-lg",
                          "group-hover:scale-110 transition-transform"
                        )}>
                          {unreadCount > 99 ? '99+' : unreadCount}
                        </Badge>
                      )}
                    </div>
                    <div className="hidden lg:flex flex-col items-start">
                      <span className="text-xs font-medium leading-none">Notifications</span>
                      {unreadCount > 0 ? (
                        <span className="text-[10px] text-muted-foreground leading-none mt-0.5">
                          {unreadCount} new
                        </span>
                      ) : (
                        <span className="text-[10px] text-muted-foreground leading-none mt-0.5">
                          No new
                        </span>
                      )}
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-96 max-h-[500px] overflow-y-auto">
                  <DropdownMenuLabel className="flex flex-col gap-2 sticky top-0 bg-background z-10 pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4" />
                        <span>Notifications</span>
                      </div>
                      {unreadCount > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs h-auto py-1 px-2 hover:bg-primary/10"
                          onClick={handleMarkAllRead}
                        >
                          Mark all read
                        </Button>
                      )}
                    </div>
                    {notifications.length > 0 && (
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <span className="font-medium">{notifications.length}</span>
                          <span>Total</span>
                        </div>
                        <div className="w-px h-3 bg-border" />
                        {unreadCount > 0 ? (
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-primary" />
                            <span className="font-medium text-primary">{unreadCount}</span>
                            <span>Unread</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-success">
                            <span>✓</span>
                            <span>All caught up!</span>
                          </div>
                        )}
                      </div>
                    )}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center">
                      <Bell className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                      <p className="text-sm font-medium text-muted-foreground">No notifications</p>
                      <p className="text-xs text-muted-foreground/70 mt-1">You're all caught up!</p>
                    </div>
                  ) : (
                    <>
                      {notifications.map((notification) => (
                        <DropdownMenuItem
                          key={notification.id}
                          className={cn(
                            "flex flex-col items-start gap-2 p-3 cursor-pointer transition-all duration-200 group relative",
                            !notification.read
                              ? "bg-primary/5 hover:bg-primary/10 border-l-2 border-primary"
                              : "hover:bg-muted/50 border-l-2 border-transparent opacity-70 hover:opacity-100"
                          )}
                          onClick={() => handleNotificationClick(notification)}
                        >
                          <div className="flex items-start justify-between w-full gap-2">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                              <span className={cn(
                                "text-lg shrink-0 mt-0.5 transition-transform group-hover:scale-110",
                                !notification.read && "animate-pulse"
                              )}>
                                {getNotificationIcon(notification.type)}
                              </span>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  {!notification.read && (
                                    <span className="w-2 h-2 rounded-full bg-primary shrink-0 animate-pulse" />
                                  )}
                                  <span className={cn(
                                    "text-sm line-clamp-1",
                                    !notification.read ? "font-semibold" : "font-medium"
                                  )}>
                                    {notification.title}
                                  </span>
                                  {!notification.read && (
                                    <Badge variant="default" className="h-4 px-1.5 text-[10px] ml-auto">
                                      NEW
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground line-clamp-2 mb-1">
                                  {notification.message}
                                </p>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-muted-foreground/70">
                                    {formatNotificationTime(notification.createdAt)}
                                  </span>
                                  {notification.read && (
                                    <span className="text-xs text-success flex items-center gap-1">
                                      <span className="w-1 h-1 rounded-full bg-success" />
                                      Read
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 shrink-0 opacity-0 group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive transition-opacity"
                              onClick={(e) => handleDeleteNotification(e, notification.id)}
                              title="Delete notification"
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          </div>
                        </DropdownMenuItem>
                      ))}
                      {notifications.length >= 10 && (
                        <>
                          <DropdownMenuSeparator />
                          <div className="p-2 text-center">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-xs w-full"
                              onClick={() => navigate('/admin/notifications')}
                            >
                              View all notifications
                            </Button>
                          </div>
                        </>
                      )}
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2 px-2">
                    <Avatar className="w-8 h-8 border-2 border-primary/20">
                      <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                        {user?.name ? getInitials(user.name) : 'A'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="hidden lg:block text-left">
                      <p className="text-sm font-medium">{user?.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
                    </div>
                    <ChevronDown className="w-4 h-4 hidden lg:block" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div>
                      <p className="font-medium">{user?.name}</p>
                      <p className="text-xs text-muted-foreground">{user?.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/admin/settings" className="flex items-center gap-2 cursor-pointer">
                      <Settings className="w-4 h-4" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/admin/change-password" className="flex items-center gap-2 cursor-pointer">
                      <KeyRound className="w-4 h-4" />
                      Change Password
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive cursor-pointer">
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6 xl:p-8 min-w-0 overflow-x-hidden">{children}</main>

        {/* Footer */}
        <footer className="border-t border-border bg-card py-4 px-4 lg:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
            <p>© {new Date().getFullYear()} Shree Mahunyal Secondary School. All rights reserved.</p>
            <p>Admin Portal v1.0</p>
          </div>
        </footer>
      </div>
    </div>
  );
};