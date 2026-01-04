"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Home,
  BookOpen,
  Calendar,
  CreditCard,
  UserCheck,
  User,
  Bell,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Key,
  Settings,
  Compass,
  HelpCircle,
} from "lucide-react";

const sidebarItems = [
  { icon: Home, label: "Dashboard", href: "/student-portal" },
  { icon: BookOpen, label: "My Classes", href: "/student-portal/classes" },
  { icon: Compass, label: "Explore Classes", href: "/student-portal/explore" },
  { icon: Calendar, label: "Schedule", href: "/student-portal/schedule" },
  { icon: UserCheck, label: "Attendance", href: "/student-portal/attendance" },
  { icon: CreditCard, label: "Payments", href: "/student-portal/payments" },
  { icon: User, label: "Profile", href: "/student-portal/profile" },
  { icon: HelpCircle, label: "Help & Support", href: "/student-portal/support" },
];

interface UserData {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

interface StudentLayoutProps {
  children: React.ReactNode;
  title?: string;
  currentPath: string;
}

interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export default function StudentLayout({ children, title, currentPath }: StudentLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [user, setUser] = useState<UserData | null>(null);
  const router = useRouter();

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        setUser(JSON.parse(userData));
      } catch {
        setUser(null);
      }
    }

    // Fetch notifications from API
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const response = await fetch("http://localhost:5000/api/notifications?limit=5", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setNotifications(data.notifications || []);
          setUnreadCount(data.unreadCount || 0);
        }
      } catch (error) {
        console.error("Error fetching notifications:", error);
      }
    };

    fetchNotifications();
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest("#user-dropdown-container")) {
        setUserMenuOpen(false);
      }
      if (!target.closest("#notifications-container")) {
        setNotificationsOpen(false);
      }
    };
    
    if (userMenuOpen || notificationsOpen) {
      document.addEventListener("click", handleClickOutside);
      return () => document.removeEventListener("click", handleClickOutside);
    }
  }, [userMenuOpen, notificationsOpen]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/auth/login");
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-background-card border-r border-white/5 transform transition-transform duration-300 lg:translate-x-0 lg:static ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <Link href="/student-portal" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">
                <span className="text-white font-bold text-lg">न</span>
              </div>
              <div>
                <span className="text-lg font-serif block">
                  <span className="text-white">Nritya</span>{" "}
                  <span className="text-blue-400">Hop</span>
                </span>
                <span className="text-xs text-white/40">Student Portal</span>
              </div>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 hover:bg-white/5 rounded-lg"
            >
              <X size={20} className="text-white/60" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {sidebarItems.map((item, index) => {
              const isActive = currentPath === item.href || 
                (item.href !== "/student-portal" && currentPath.startsWith(item.href));
              return (
                <Link
                  key={index}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive
                      ? "bg-blue-500/10 text-blue-400"
                      : "text-white/60 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <item.icon size={20} />
                  <span className="text-sm font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="bg-background-card border-b border-white/5 sticky top-0 z-30">
          <div className="flex items-center justify-between px-6 h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 hover:bg-white/5 rounded-lg"
              >
                <Menu size={20} className="text-white/60" />
              </button>
              {title && (
                <h1 className="text-lg font-medium text-white">{title}</h1>
              )}
            </div>
            
            {/* Right side - Notifications & User */}
            <div className="flex items-center gap-3">
              {/* Notifications */}
              <div id="notifications-container" className="relative">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setNotificationsOpen(!notificationsOpen);
                    setUserMenuOpen(false);
                  }}
                  className="relative p-2 hover:bg-white/5 rounded-lg"
                >
                  <Bell size={20} className="text-white/60" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center font-medium">
                      {unreadCount}
                    </span>
                  )}
                </button>
                
                {/* Notifications Dropdown */}
                {notificationsOpen && (
                  <div className="absolute right-0 top-full mt-2 w-80 bg-background-card border border-white/10 rounded-xl shadow-xl overflow-hidden z-50">
                    {/* Header */}
                    <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                      <h3 className="text-white font-medium">Notifications</h3>
                      {unreadCount > 0 && (
                        <button 
                          onClick={async () => {
                            try {
                              const token = localStorage.getItem("token");
                              await fetch("http://localhost:5000/api/notifications/read-all", {
                                method: "PATCH",
                                headers: { Authorization: `Bearer ${token}` },
                              });
                              setNotifications(notifications.map(n => ({ ...n, read: true })));
                              setUnreadCount(0);
                            } catch (error) {
                              console.error("Error marking all as read:", error);
                            }
                          }}
                          className="text-primary-400 text-xs hover:underline"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>
                    
                    {/* Notifications List */}
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-8 text-center text-white/40">
                          No notifications
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div 
                            key={notif.id} 
                            className={`px-4 py-3 border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors ${
                              !notif.read ? "bg-primary-400/5" : ""
                            }`}
                            onClick={async () => {
                              if (!notif.read) {
                                try {
                                  const token = localStorage.getItem("token");
                                  await fetch(`http://localhost:5000/api/notifications/${notif.id}/read`, {
                                    method: "PATCH",
                                    headers: { Authorization: `Bearer ${token}` },
                                  });
                                  setNotifications(notifications.map(n => 
                                    n.id === notif.id ? { ...n, read: true } : n
                                  ));
                                  setUnreadCount(prev => Math.max(0, prev - 1));
                                } catch (error) {
                                  console.error("Error marking as read:", error);
                                }
                              }
                            }}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                                !notif.read ? "bg-primary-400" : "bg-transparent"
                              }`} />
                              <div className="flex-1 min-w-0">
                                <p className="text-white text-sm font-medium">{notif.title}</p>
                                <p className="text-white/60 text-xs mt-0.5 line-clamp-2">{notif.message}</p>
                                <p className="text-white/40 text-xs mt-1">{notif.time}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    
                    {/* Footer */}
                    <div className="px-4 py-3 border-t border-white/10">
                      <button className="w-full text-center text-primary-400 text-sm hover:underline">
                        View all notifications
                      </button>
                    </div>
                  </div>
                )}
              </div>
              
              {/* User Dropdown */}
              <div id="user-dropdown-container" className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setUserMenuOpen(!userMenuOpen);
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 hover:bg-white/5 rounded-xl transition-all"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                    <span className="text-white font-medium text-sm">
                      {user?.firstName?.[0] || "S"}
                    </span>
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-white text-sm font-medium">
                      {user?.firstName || "Student"}
                    </p>
                    <p className="text-white/40 text-xs">Student</p>
                  </div>
                  <ChevronDown size={16} className={`text-white/40 transition-transform ${userMenuOpen ? "rotate-180" : ""}`} />
                </button>
                
                {/* Dropdown Menu */}
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-background-card border border-white/10 rounded-xl shadow-xl overflow-hidden z-50">
                    {/* User Info */}
                    <div className="px-4 py-3 border-b border-white/10">
                      <p className="text-white font-medium">{user?.firstName} {user?.lastName}</p>
                      <p className="text-white/50 text-sm truncate">{user?.email}</p>
                    </div>
                    
                    {/* Menu Items */}
                    <div className="py-2">
                      <Link
                        href="/student-portal/profile"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <User size={18} />
                        <span className="text-sm">My Profile</span>
                      </Link>
                      <Link
                        href="/student-portal/change-password"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <Key size={18} />
                        <span className="text-sm">Change Password</span>
                      </Link>
                      <Link
                        href="/student-portal/profile?tab=settings"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <Settings size={18} />
                        <span className="text-sm">Settings</span>
                      </Link>
                    </div>
                    
                    {/* Logout */}
                    <div className="border-t border-white/10 py-2">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        <LogOut size={18} />
                        <span className="text-sm">Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
