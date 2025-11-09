"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import MobileMenu from "./MobileMenu";
import { FaRegCircleUser } from "react-icons/fa6";
import { useUserStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { IoDocumentTextOutline, IoSettingsOutline } from "react-icons/io5";
import { GrFavorite } from "react-icons/gr";
import { GoHistory } from "react-icons/go";
import { HiOutlineMapPin } from "react-icons/hi2";
import { FiHelpCircle } from "react-icons/fi";
import { LuChartSpline } from "react-icons/lu";
import { PiSignOut } from "react-icons/pi";
import AuthModal from "@/components/auth/AuthModal";

function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => setIsAuthModalOpen(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { role, isAuthenticated, driver, rider, logout } = useUserStore();
  // Get profile picture URL based on role
  const profilePictureUrl = role === 'driver' && driver?.profile_picture_url
    ? driver.profile_picture_url
    : null; // Rider profile picture can be added later if needed

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleLogout = async () => {
    try {
      // Call logout API
      await fetch("/api/auth/logout", {
        method: "POST",
      });

      // Clear client-side Supabase session
      await supabase.auth.signOut();

      // Clear local state
      logout();

      // Redirect to home
      router.push("/");
      setIsDropdownOpen(false);
    } catch (error) {
      console.error("Logout failed:", error);
      // Still clear local state and redirect
      logout();
      router.push("/");
    }
  };

  const driverMenuItems = [
    { label: "Profile Settings", href: "/driver/profile", icon: IoSettingsOutline },
    { label: "Trip Log", href: "/driver/trip-log", icon: IoDocumentTextOutline },
    { label: "Favorites", href: "/driver/favorites", icon: GrFavorite },
    { label: "Earnings & Boosts", href: "/earning-boosting", icon: LuChartSpline },
    { label: "Cities", href: "/cities", icon: HiOutlineMapPin },
    { label: "Help Center", href: "/help", icon: FiHelpCircle },
  ];

  const riderMenuItems = [
    { label: "Profile Settings", href: "/rider/profile", icon: IoSettingsOutline },
    { label: "Posts", href: "/rider/rider-post", icon: IoDocumentTextOutline },
    { label: "Favorites", href: "/rider/favorites", icon: GrFavorite },
    { label: "History", href: "/rider/history", icon: GoHistory },
    { label: "Cities", href: "/cities", icon: HiOutlineMapPin },
    { label: "Help Center", href: "/help", icon: FiHelpCircle },
  ];

  // Helper function to capitalize first letter
  const capitalizeFirst = (str: string | null | undefined): string => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  // Get user info for dropdown header
  const userName = role === 'driver' && driver
    ? `${capitalizeFirst(driver.first_name)} ${capitalizeFirst(driver.last_name)}`.trim()
    : rider
    ? `${capitalizeFirst(rider.firstName)} ${capitalizeFirst(rider.lastName)}`
    : 'User';

  const userEmail = role === 'driver' && driver?.email
    ? driver.email
    : rider?.email || '';

  const menuItems = role === 'driver' ? driverMenuItems : riderMenuItems;

  return (
    <header className="sticky top-0 left-0 right-0 z-50 bg-white">
      <div className="container-premium py-4">
        <nav className="flex justify-between items-center h-full">
          <Link
            href={"/"}
            className="w-[158px] h-[48px] flex-shrink-0 hover:opacity-80 duration-200"
          >
            <Image
              src={"/logo.svg"}
              alt="logo"
              height={0}
              width={0}
              sizes="100vw"
              className="w-full h-full object-cover mix-blend-multiply"
            />
          </Link>

          <div className="flex items-center gap-4">
            {/* Account Section */}
            {isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex flex-col gap-1 items-center cursor-pointer hover:opacity-80 transition-opacity duration-200"
                >
                  {profilePictureUrl ? (
                    <Image
                      src={profilePictureUrl}
                      alt="Profile"
                      width={0}
                      height={0}
                      sizes="100vw"
                      className="w-10 h-10 rounded-full object-cover border border-gray-200"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                      <span className="text-sm font-medium text-text-primary">
                        {role === 'driver' && driver
                          ? `${driver.first_name?.[0] || ''}${driver.last_name?.[0] || ''}`.toUpperCase()
                          : rider
                          ? `${rider.firstName[0]}${rider.lastName[0]}`.toUpperCase()
                          : 'U'}
                      </span>
                    </div>
                  )}
                  <span className="text-xs text-text-label2">
                    Profile
                  </span>
                </button>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-[fadeInUp_0.3s_ease-out]">
                    {/* User Info Section */}
                    <div className="px-4 py-4 bg-white border-b border-gray-100 animate-[fadeInUp_0.2s_ease-out]">
                      <div className="flex items-center gap-3">
                        {profilePictureUrl ? (
                          <Image
                            src={profilePictureUrl}
                            alt="Profile"
                            width={0}
                            height={0}
                            sizes="100vw"
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center flex-shrink-0">
                            <span className="text-lg font-semibold text-white">
                              {role === 'driver' && driver
                                ? `${driver.first_name?.[0] || ''}${driver.last_name?.[0] || ''}`.toUpperCase()
                                : rider
                                ? `${rider.firstName[0]}${rider.lastName[0]}`.toUpperCase()
                                : 'U'}
                            </span>
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-semibold text-gray-900 truncate">
                              {userName}
                            </h3>
                          </div>
                          {userEmail && (
                            <p className="text-xs text-gray-500 truncate mt-0.5">
                              {userEmail}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Menu Items */}
                    <div className="py-2">
                      {menuItems.map((item, index) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setIsDropdownOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-900 hover:bg-gray-50 transition-all duration-200 ease-in-out transform hover:translate-x-1"
                            style={{
                              animation: isDropdownOpen ? `fadeInUp 0.3s ease-out ${index * 0.05}s both` : 'none'
                            }}
                          >
                            <Icon className="w-5 h-5 text-gray-600 flex-shrink-0 transition-transform duration-200 group-hover:scale-110" />
                            <span>{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>

                    {/* Separator */}
                    <div className="border-t border-gray-100 transition-opacity duration-200"></div>

                    {/* Sign Out */}
                    <div className="py-2">
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-all duration-200 ease-in-out transform hover:translate-x-1"
                        style={{
                          animation: isDropdownOpen ? `fadeInUp 0.3s ease-out ${menuItems.length * 0.05 + 0.1}s both` : 'none'
                        }}
                      >
                        <PiSignOut className="w-5 h-5 flex-shrink-0 transition-transform duration-200 hover:scale-110" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={openAuthModal}
                className="flex flex-col items-center cursor-pointer hover:opacity-80 transition-opacity duration-200"
              >
                <FaRegCircleUser className="w-6 h-6 text-text-primary" />
              </button>
            )}

            {/* Hamburger Menu - Hidden when authenticated */}
            {!isAuthenticated && (
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="cursor-pointer hover:opacity-80 transition-opacity duration-200"
              >
                <div className="w-6 h-6 flex flex-col justify-center space-y-1">
                  <div className="w-full h-0.5 bg-text-primary"></div>
                  <div className="w-full h-0.5 bg-text-primary"></div>
                  <div className="w-full h-0.5 bg-text-primary"></div>
                </div>
              </button>
            )}
          </div>
        </nav>
      </div>

      {/* Mobile Menu - Only show when not authenticated */}
      {!isAuthenticated && (
        <MobileMenu
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
          onLoginClick={() => {
            setIsMobileMenuOpen(false);
            openAuthModal();
          }}
        />
      )}

      <AuthModal isOpen={isAuthModalOpen} onClose={closeAuthModal} />
    </header>
  );
}

export default Header;
