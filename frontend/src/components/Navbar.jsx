import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Stethoscope, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

export function CarePinLogo() {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 group">
      <svg
        viewBox="0 0 120 140"
        className="w-9 h-10 transition-transform duration-200 group-hover:-rotate-6"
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

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-40 bg-[#FFFBF2]/95 backdrop-blur-sm border-b-2 border-[#1A1A1A]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
        <CarePinLogo />

        <nav className="hidden md:flex items-center gap-6 text-sm font-bold text-[#4A4A4A]">
          <a href="/#how-it-works" className="hover:text-[#1A1A1A] transition-colors">
            How it works
          </a>
          <a href="/#doctors" className="hover:text-[#1A1A1A] transition-colors">
            Find Doctors
          </a>
          <a
            href={`${(import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api$/, '')}/api-docs`}
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#1A1A1A] transition-colors"
          >
            API Docs ↗
          </a>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border-2 border-[#1A1A1A] text-xs font-extrabold"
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
              <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard')}>
                Dashboard
              </Button>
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
      </div>
    </header>
  );
}
