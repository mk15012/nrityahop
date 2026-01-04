"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Phone, LogIn, LogOut, User, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/classes", label: "Classes" },
  { href: "/special-services", label: "Special Services" },
  { href: "/gallery", label: "Gallery" },
  { href: "/schedule", label: "Schedule" },
  { href: "/contact", label: "Contact" },
];

interface UserData {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  profileImage: string | null;
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [user, setUser] = useState<UserData | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Check for logged in user
  useEffect(() => {
    const checkAuth = () => {
      const userData = localStorage.getItem("user");
      if (userData) {
        try {
          setUser(JSON.parse(userData));
        } catch {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    };
    
    checkAuth();
    // Listen for storage changes (login/logout in other tabs)
    window.addEventListener("storage", checkAuth);
    return () => window.removeEventListener("storage", checkAuth);
  }, [pathname]); // Re-check when pathname changes

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setShowUserMenu(false);
    if (showUserMenu) {
      document.addEventListener("click", handleClickOutside);
      return () => document.removeEventListener("click", handleClickOutside);
    }
  }, [showUserMenu]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setShowUserMenu(false);
    router.push("/");
  };

  const getDashboardLink = () => {
    if (!user) return "/";
    switch (user.role.toUpperCase()) {
      case "ADMIN":
        return "/admin";
      case "INSTRUCTOR":
        return "/instructor-portal";
      case "STUDENT":
        return "/student-portal";
      default:
        return "/";
    }
  };

  // Check if we're on a dashboard/portal page
  const isDashboardPage = pathname.startsWith("/admin") || 
                          pathname.startsWith("/student-portal") || 
                          pathname.startsWith("/instructor-portal");

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled
          ? "bg-background/95 backdrop-blur-md shadow-lg shadow-black/10"
          : "bg-transparent"
      )}
    >
      <nav className="w-full px-6 md:px-10 lg:px-16 xl:px-20">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <Image
              src="/images/logo.png"
              alt="Nritya Hop Logo"
              width={50}
              height={50}
              className="rounded-full"
            />
            <div className="flex flex-col">
              <span className="text-lg font-serif leading-tight">
                <span className="text-white">Nritya</span>{" "}
                <span className="text-primary-400">Hop</span>
              </span>
              <span className="text-[9px] text-white/50 tracking-[0.2em] uppercase">
                Dance Studio
              </span>
            </div>
          </Link>

          {/* Desktop Navigation - Centered (hidden on dashboard pages) */}
          {!isDashboardPage && (
            <div className="hidden lg:flex items-center gap-6 xl:gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "text-sm transition-colors",
                    isActive(link.href)
                      ? "text-primary-400"
                      : "text-white/70 hover:text-white"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          )}

          {/* Right side - Phone, Login/User & CTA */}
          <div className="hidden lg:flex items-center gap-5 shrink-0">
            {!isDashboardPage && (
              <a
                href="tel:+917977580785"
                className="flex items-center gap-2 text-sm text-white/70 hover:text-white transition-colors"
              >
                <Phone size={15} />
                <span>+91 7977580785</span>
              </a>
            )}
            
            {user ? (
              /* Logged In - User Menu */
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowUserMenu(!showUserMenu);
                  }}
                  className="flex items-center gap-2 text-sm text-white/70 hover:text-white transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-primary-400/20 flex items-center justify-center">
                    <User size={16} className="text-primary-400" />
                  </div>
                  <span>{user.firstName}</span>
                  <ChevronDown size={14} className={cn("transition-transform", showUserMenu && "rotate-180")} />
                </button>
                
                {/* Dropdown Menu */}
                {showUserMenu && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-background-card border border-white/10 rounded-xl shadow-xl overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-white/10">
                      <p className="text-white font-medium text-sm">{user.firstName} {user.lastName}</p>
                      <p className="text-white/50 text-xs">{user.role}</p>
                    </div>
                    <Link
                      href={getDashboardLink()}
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-2 px-4 py-3 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <User size={16} />
                      Dashboard
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Not Logged In - Login Link */
              <Link
                href="/auth/login"
                className="flex items-center gap-1.5 text-sm text-white/70 hover:text-primary-400 transition-colors"
              >
                <LogIn size={15} />
                <span>Login</span>
              </Link>
            )}
            
            {/* Book a Class - Primary CTA (hidden on dashboard pages) */}
            {!isDashboardPage && (
              <Link
                href="/contact"
                className="px-5 py-2 bg-primary-400 text-background text-sm font-semibold rounded-lg hover:bg-primary-300 transition-all"
              >
                Book a Class
              </Link>
            )}
          </div>

          {/* Mobile Menu Button (hidden on dashboard pages) */}
          {!isDashboardPage && (
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden p-2 text-white"
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          )}
        </div>

        {/* Mobile Navigation (hidden on dashboard pages - use sidebar instead) */}
        {!isDashboardPage && (
          <div
            className={cn(
              "lg:hidden overflow-hidden transition-all duration-300",
              isOpen ? "max-h-[600px] pb-6" : "max-h-0"
            )}
          >
            <div className="flex flex-col gap-3 pt-4 border-t border-white/10">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "py-2 transition-colors",
                    isActive(link.href)
                      ? "text-primary-400"
                      : "text-white/70 hover:text-white"
                  )}
                >
                  {link.label}
                </Link>
              ))}
              
              {/* Divider */}
              <div className="h-px bg-white/10 my-2" />
              
              <a
                href="tel:+917977580785"
                className="flex items-center gap-2 text-white/70 py-2"
              >
                <Phone size={16} />
                <span>+91 7977580785</span>
              </a>
            
              {/* Auth & CTA */}
              <div className="flex gap-3 mt-2">
              {user ? (
                <>
                  <Link
                    href={getDashboardLink()}
                    onClick={() => setIsOpen(false)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-white/20 text-white rounded-lg hover:bg-white/5 transition-all"
                  >
                    <User size={18} />
                    Dashboard
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsOpen(false);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition-all"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-white/20 text-white rounded-lg hover:bg-white/5 transition-all"
                  >
                    <LogIn size={18} />
                    Login
                  </Link>
                  <Link
                    href="/contact"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-primary-400 text-background font-semibold rounded-lg hover:bg-primary-300 transition-all"
                  >
                    Book a Class
                  </Link>
                </>
              )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}

