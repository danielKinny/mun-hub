"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "@/app/context/sessionContext";

import {
  HomeModernIcon,
  DocumentIcon,
  GlobeAltIcon,
  BookOpenIcon,
  BoltIcon,
  PencilSquareIcon,
  WrenchIcon,
  IdentificationIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";

type Role = 'delegate' | 'chair' | 'admin';

type CustomNavProps = {
  activeLink?: string;
  className?: string;
  role?: Role;
};

const navItems: { id: string; href: string; label: string; Icon: typeof HomeModernIcon; roles?: Role[] }[] = [
  { id: 'home', href: '/home', label: 'Home', Icon: HomeModernIcon },
  { id: 'committee-overview', href: '/committee-overview', label: 'Committee Overview', Icon: GlobeAltIcon },
  { id: 'chair-tool', href: '/chair', label: 'Chair Tool', Icon: IdentificationIcon, roles: ['chair'] },
  { id: 'admin', href: '/admin', label: 'Admin Tool', Icon: WrenchIcon, roles: ['admin'] },
  { id: 'speechrepo', href: '/speechrepo', label: 'Speech Repo', Icon: DocumentIcon, roles: ['delegate', 'chair'] },
  { id: 'glossary', href: '/glossary', label: 'MUN Glossary', Icon: BookOpenIcon, roles: ['delegate', 'chair'] },
  { id: 'resolutions', href: '/resolutions', label: 'Resolutions', Icon: PencilSquareIcon, roles: ['delegate', 'chair'] },
  { id: 'live-updates', href: '/live-updates', label: 'Live Updates', Icon: BoltIcon },
];

const itemClass = "flex items-center w-full p-2 rounded-lg text-lg lg:text-sm xl:text-base 2xl:text-xl cursor-pointer";

const CustomNavComponent = ({ activeLink, className, role = 'delegate' }: CustomNavProps = {}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { logout } = useSession();

  useEffect(() => {
    if (menuOpen) {
      document.body.classList.add('mobile-menu-open');
    } else {
      document.body.classList.remove('mobile-menu-open');
    }
    return () => {
      document.body.classList.remove('mobile-menu-open');
    };
  }, [menuOpen]);

  return (
    <nav className={`w-full p-2 text-white border-b border-gray-700 bg-black ${className || ''} ${menuOpen ? 'menu-open' : ''}`}>
      <div className="flex items-center justify-between lg:hidden">
        <span className="text-xl font-bold flex items-center">
          <HomeModernIcon className="w-6 h-6 mr-2" />MUN Hub
        </span>
        <button
          className="p-2 rounded cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white click-effect"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
          </svg>
        </button>
      </div>
      <ul
        className={`${menuOpen ? 'flex' : 'hidden'} lg:flex flex-col lg:flex-row justify-center items-center gap-2 lg:gap-1 xl:gap-3 w-full whitespace-nowrap font-semibold
          bg-gray-900 lg:bg-transparent p-4 lg:p-0 rounded-lg lg:rounded-none z-50 absolute lg:static left-0 right-0 top-15`}
      >
        {navItems
          .filter(({ roles }) => !roles || roles.includes(role))
          .map(({ id, href, label, Icon }) => (
            <li key={id} className="click-effect w-full lg:w-auto">
              <Link
                href={href}
                className={`${itemClass} ${activeLink === id ? 'bg-white text-black' : 'hover:bg-white hover:text-black'}`}
                aria-current={activeLink === id ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <Icon className="w-5 h-5 mr-1" /> {label}
              </Link>
            </li>
          ))}
        <li className="click-effect w-full lg:w-auto">
          <button
            type="button"
            className={`${itemClass} bg-red-500 hover:bg-red-600 text-white transition-colors`}
            onClick={() => {
              setMenuOpen(false);
              logout();
            }}
          >
            <UserCircleIcon className="w-5 h-5 mr-1" /> Logout
          </button>
        </li>
      </ul>
    </nav>
  );
};

export const CustomNav = React.memo(CustomNavComponent);

export const AdminNav = React.memo((props: Omit<CustomNavProps, 'role'>) => 
  <CustomNavComponent {...props} role='admin' />
);
