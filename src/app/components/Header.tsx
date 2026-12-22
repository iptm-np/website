import { Link, useLocation } from 'react-router';
import { ChevronDown, Mail, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useContent } from '../contexts/ContentContext';
import { SiInstagram, SiFacebook, SiYoutube, SiTiktok, SiX } from 'react-icons/si';
import { FaLinkedin } from "react-icons/fa";
import logoNoBgImage from '../../imports/iptm-logo-nobg.png';

export function Header() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [trainingMenuOpen, setTrainingMenuOpen] = useState(false);
  const [aboutMenuOpen, setAboutMenuOpen] = useState(false);
  const { contactInfo } = useContent();

  const isAboutActive =
    location.pathname === '/about' ||
    location.pathname.startsWith('/team') ||
    location.pathname.startsWith('/about/resource-persons');
  const isActive = (path: string) =>
    path === '/training/all'
      ? location.pathname.startsWith('/training')
      : path === '/about'
        ? isAboutActive
        : location.pathname === path;
  const isAdmin = location.pathname.startsWith('/admin');

  if (isAdmin) {
    return null; // Don't show main header in admin area
  }

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/about', label: 'About Us' },
    { path: '/company-profile', label: 'Company Profile' },
    { path: '/portfolio', label: 'Portfolio' },
    { path: '/consulting', label: 'Consulting' },
    { path: '/training/all', label: 'Training' },
    { path: '/events-workshops', label: 'Events & Workshops' },
    { path: '/gallery', label: 'Gallery' },
    { path: '/contact', label: 'Contact Us' },
  ];

  const trainingLinks = [
    { path: '/training/all', label: 'All Training' },
    { path: '/training/upcoming', label: 'Upcoming Training' },
    { path: '/training/ongoing', label: 'Ongoing Training' },
    { path: '/training/completed', label: 'Completed Training' },
    { path: '/training/international', label: 'International Training' },
  ];

  const aboutLinks = [
    { path: '/team', label: 'Our Team' },
    { path: '/about/resource-persons', label: 'Resource Persons' },
  ];

  const isTrainingPageActive = (path: string) =>
    location.pathname === path ||
    (path === '/training/all' && location.pathname === '/training');

  const socialLinks = [
    { label: 'Instagram', href: contactInfo?.instagram, icon: SiInstagram },
    { label: 'Facebook', href: contactInfo?.facebook, icon: SiFacebook },
    { label: 'YouTube', href: contactInfo?.youtube, icon: SiYoutube },
    { label: 'TikTok', href: contactInfo?.tiktok, icon: SiTiktok },
    { label: 'X', href: contactInfo?.x, icon: SiX },
    { label: 'LinkedIn', href: contactInfo?.linkedin, icon: FaLinkedin },
  ].filter((social) => social.href?.trim());

  const externalUrl = (url: string) =>
    /^https?:\/\//i.test(url) ? url : `https://${url}`;

  return (
    <header className="bg-brand-600 shadow-sm sticky top-0 z-50">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div className="flex justify-between items-center py-3">
      
      <Link to="/" className="flex items-center">
        <img
          src={contactInfo?.logoUrl || logoNoBgImage}
          alt={`${contactInfo?.companyName || "IPTM Nepal"} Logo`}
          className="h-16 w-auto object-contain"
        />
      </Link>

      {/* Desktop Navigation */}
      <nav className="hidden md:flex space-x-8">
        {navLinks.map((link) => (
          link.path === '/about' ? (
            <div
              key={link.path}
              className="relative flex items-center"
              onMouseEnter={() => setAboutMenuOpen(true)}
              onMouseLeave={() => setAboutMenuOpen(false)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setAboutMenuOpen(false);
              }}
            >
              <Link
                to={link.path}
                className={`text-sm font-medium transition-colors ${
                  isActive(link.path) ? 'text-white' : 'text-white/90 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
              <button
                type="button"
                aria-label="Toggle About Us submenu"
                aria-haspopup="true"
                aria-expanded={aboutMenuOpen}
                onClick={() => setAboutMenuOpen((open) => !open)}
                className="ml-1 text-white/90 hover:text-white"
              >
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    aboutMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {aboutMenuOpen && (
                <div className="absolute left-0 top-full z-50 w-56 pt-2">
                  <div className="overflow-hidden rounded-md bg-white py-1 shadow-lg ring-1 ring-black/10">
                    {aboutLinks.map((aboutLink) => (
                      <Link
                        key={aboutLink.path}
                        to={aboutLink.path}
                        aria-current={
                          location.pathname === aboutLink.path ||
                          (aboutLink.path === '/team' && location.pathname.startsWith('/team'))
                            ? 'page'
                            : undefined
                        }
                        onClick={() => setAboutMenuOpen(false)}
                        className={`block px-4 py-2.5 text-sm transition-colors ${
                          location.pathname === aboutLink.path ||
                          (aboutLink.path === '/team' && location.pathname.startsWith('/team'))
                            ? 'bg-brand-50 font-semibold text-brand-700'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-brand-700'
                        }`}
                      >
                        {aboutLink.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : link.path === '/training/all' ? (
            <div
              key={link.path}
              className="relative"
              onMouseEnter={() => setTrainingMenuOpen(true)}
              onMouseLeave={() => setTrainingMenuOpen(false)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setTrainingMenuOpen(false);
              }}
            >
              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={trainingMenuOpen}
                onClick={() => setTrainingMenuOpen(true)}
                className={`flex items-center gap-1 text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? 'text-white'
                    : 'text-white/90 hover:text-white'
                }`}
              >
                {link.label}
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    trainingMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {trainingMenuOpen && (
                <div className="absolute left-0 top-full z-50 w-56 pt-2">
                  <div className="overflow-hidden rounded-md bg-white py-1 shadow-lg ring-1 ring-black/10">
                    {trainingLinks.map((trainingLink) => (
                      <Link
                        key={trainingLink.path}
                        to={trainingLink.path}
                        aria-current={
                          isTrainingPageActive(trainingLink.path)
                            ? 'page'
                            : undefined
                        }
                        onClick={() => setTrainingMenuOpen(false)}
                        className={`block px-4 py-2.5 text-sm transition-colors ${
                          isTrainingPageActive(trainingLink.path)
                            ? 'bg-brand-50 font-semibold text-brand-700'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-brand-700'
                        }`}
                      >
                        {trainingLink.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              key={link.path}
              to={link.path}
              className={`text-sm font-medium transition-colors ${
                isActive(link.path)
                  ? 'text-white'
                  : 'text-white/90 hover:text-white'
              }`}
            >
              {link.label}
            </Link>
          )
        ))}
      </nav>

      {(contactInfo?.email || socialLinks.length > 0) && (
        <div className="hidden md:flex items-center gap-3 text-white">
          {contactInfo?.email && (
            <a
              href={`mailto:${contactInfo.email}`}
              aria-label="Email us"
              title="Email us"
              className="hover:text-white/70 transition-colors"
            >
              <Mail className="h-4 w-4" />
            </a>
          )}

          {socialLinks.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={externalUrl(href)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className="hover:text-white/70 transition-colors"
            >
              <Icon fontSize="small" />
            </a>
          ))}
        </div>
      )}

      {/* Mobile Menu Button */}
      <button
        className="md:hidden text-white"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        {mobileMenuOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <Menu className="h-6 w-6" />
        )}
      </button>
    </div>

    {/* Mobile Navigation */}
    {mobileMenuOpen && (
      <div className="md:hidden pb-4">
        <nav className="flex flex-col space-y-4">
          {navLinks.map((link) => (
            link.path === '/about' ? (
              <div key={link.path}>
                <div className="flex items-center justify-between">
                  <Link
                    to={link.path}
                    className={`text-sm font-medium ${
                      isActive(link.path) ? 'text-white' : 'text-white/90'
                    }`}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setAboutMenuOpen(false);
                    }}
                  >
                    {link.label}
                  </Link>
                  <button
                    type="button"
                    aria-label="Toggle About Us submenu"
                    aria-haspopup="true"
                    aria-expanded={aboutMenuOpen}
                    onClick={() => setAboutMenuOpen((open) => !open)}
                    className="p-1 text-white/90"
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        aboutMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>
                {aboutMenuOpen && (
                  <div className="mt-3 flex flex-col gap-3 border-l border-white/30 pl-4">
                    {aboutLinks.map((aboutLink) => (
                      <Link
                        key={aboutLink.path}
                        to={aboutLink.path}
                        aria-current={
                          location.pathname === aboutLink.path ||
                          (aboutLink.path === '/team' && location.pathname.startsWith('/team'))
                            ? 'page'
                            : undefined
                        }
                        className={`text-sm ${
                          location.pathname === aboutLink.path ||
                          (aboutLink.path === '/team' && location.pathname.startsWith('/team'))
                            ? 'font-semibold text-white'
                            : 'text-white/80 hover:text-white'
                        }`}
                        onClick={() => {
                          setMobileMenuOpen(false);
                          setAboutMenuOpen(false);
                        }}
                      >
                        {aboutLink.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : link.path === '/training/all' ? (
              <div key={link.path}>
                <button
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={trainingMenuOpen}
                  onClick={() => setTrainingMenuOpen((open) => !open)}
                  className={`flex w-full items-center justify-between text-left text-sm font-medium ${
                    isActive(link.path)
                      ? 'text-white'
                      : 'text-white/90'
                  }`}
                >
                  {link.label}
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      trainingMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {trainingMenuOpen && (
                  <div className="mt-3 flex flex-col gap-3 border-l border-white/30 pl-4">
                    {trainingLinks.map((trainingLink) => (
                      <Link
                        key={trainingLink.path}
                        to={trainingLink.path}
                        aria-current={
                          isTrainingPageActive(trainingLink.path)
                            ? 'page'
                            : undefined
                        }
                        className={`text-sm ${
                          isTrainingPageActive(trainingLink.path)
                            ? 'font-semibold text-white'
                            : 'text-white/80 hover:text-white'
                        }`}
                        onClick={() => {
                          setMobileMenuOpen(false);
                          setTrainingMenuOpen(false);
                        }}
                      >
                        {trainingLink.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium ${
                  isActive(link.path)
                    ? 'text-white'
                    : 'text-white/90'
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            )
          ))}
        </nav>

        {(contactInfo?.email || socialLinks.length > 0) && (
          <div className="flex items-center gap-4 border-t border-white/30 mt-4 pt-4 text-white">
            {contactInfo?.email && (
              <a
                href={`mailto:${contactInfo.email}`}
                aria-label="Email us"
                title="Email us"
                className="hover:text-white/70 transition-colors"
              >
                <Mail className="h-4 w-4" />
              </a>
            )}

            {socialLinks.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={externalUrl(href)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className="hover:text-white/70 transition-colors"
              >
                <Icon fontSize="small" />
              </a>
            ))}
          </div>
        )}
      </div>
    )}
  </div>
</header>
  );
}
