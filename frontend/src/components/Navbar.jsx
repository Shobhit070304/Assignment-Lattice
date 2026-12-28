import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Stethoscope, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

export function CarePinLogo() {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 group shrink-0">
      <svg
        viewBox="0 0 120 140"
        className="w-8 h-9 transition-transform duration-200 group-hover:-rotate-6"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M60 132C48 113 14 83 14 53a46 46 0 0 1 92 0c0 30-34 60-46 79Z"
          fill="#0D9488"
          stroke="#1A1A1A"
          strokeWidth="4"
        />
        <circle cx="60" cy="54" r="30" fill="#FFFBF2" stroke="#1A1A1A" strokeWidth="3.5" />
        <path
          d="M55 39h10v10h10v10H65v10H55V59H45V49h10V39Z"
          fill="#FF6B6B"
          stroke="#1A1A1A"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display text-2xl font-extrabold tracking-tight text-[#1A1A1A]">
        carepin<span className="text-[#0D9488]">.</span>
      </span>
    </Link>
  );
}

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleLogout() {
    logout();
    setMobileOpen(false);
    navigate('/');
  }

  const navLinkClass = ({ isActive }) =>
    `text-sm font-bold transition-colors ${
      isActive ? 'text-[#0D9488]' : 'text-[#4A4A4A] hover:text-[#1A1A1A]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#FFFBF2]/95 backdrop-blur-sm border-b-2 border-[#1A1A1A]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <CarePinLogo />

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/doctors" className={navLinkClass}>
            Doctors
          </NavLink>
          {user && (
            <NavLink to="/dashboard" className={navLinkClass}>
              Dashboard
            </NavLink>
          )}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border-[1.5px] border-[#1A1A1A] text-xs font-extrabold"
              >
                {user.role === 'DOCTOR' ? (
                  <Stethoscope className="w-3.5 h-3.5 text-[#0D9488]" />
                ) : (
                  <User className="w-3.5 h-3.5 text-[#0D9488]" />
                )}
                <span>{user.name}</span>
                <Badge tone={user.role} className="!px-2 !py-0.5 !text-[10px]">
                  {user.role}
                </Badge>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout} title="Sign out">
                <LogOut className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <>
              <Link to="/auth?mode=login">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link to="/auth?mode=register">
                <Button variant="primary" size="sm">
                  Get Started
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-xl border-[1.5px] border-[#1A1A1A] bg-white cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t-[1.5px] border-[#1A1A1A] bg-[#FFF6E8] px-4 py-4 space-y-3">
          <div className="flex flex-col gap-2">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/doctors" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Doctors
            </NavLink>
            {user && (
              <NavLink
                to="/dashboard"
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                Dashboard
              </NavLink>
            )}
          </div>

          <div className="pt-3 border-t border-[#1A1A1A]/15 flex items-center justify-between gap-2">
            {user ? (
              <>
                <span className="text-xs font-extrabold text-[#1A1A1A]">
                  {user.name} ({user.role})
                </span>
                <Button variant="secondary" size="sm" onClick={handleLogout}>
                  <LogOut className="w-4 h-4" /> Sign out
                </Button>
              </>
            ) : (
              <div className="flex gap-2 w-full">
                <Link to="/auth?mode=login" className="flex-1" onClick={() => setMobileOpen(false)}>
                  <Button variant="secondary" size="sm" className="w-full">
                    Log in
                  </Button>
                </Link>
                <Link
                  to="/auth?mode=register"
                  className="flex-1"
                  onClick={() => setMobileOpen(false)}
                >
                  <Button variant="primary" size="sm" className="w-full">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
