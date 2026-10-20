import React from 'react';
import { Briefcase, ShieldCheck, Database, Layers } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
                <Briefcase className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                Career<span className="text-indigo-400">Track</span>
              </span>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm max-w-md leading-relaxed">
              Enterprise Full-Stack Recruitment & Job Application Management Platform built for the Full Stack Web Development / MERN Stack Major Engineering Program.
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-500 pt-2">
              <span className="inline-flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                React 18 + Vite
              </span>
              <span className="inline-flex items-center gap-1">
                <Database className="w-3.5 h-3.5 text-emerald-400" />
                MongoDB Atlas + Express
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                Argon2/Bcrypt Security
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">
              Job Seekers
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <a href="#search" className="hover:text-white transition-colors">
                  Search Open Positions
                </a>
              </li>
              <li>
                <span className="text-slate-500">Direct Application (No Signup Required)</span>
              </li>
              <li>
                <span className="text-slate-500">Instant Application Confirmation</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">
              Recruitment Team
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <a href="/admin/login" className="hover:text-white transition-colors">
                  Administrator Login
                </a>
              </li>
              <li>
                <span className="text-slate-500">Real-time Pipeline Analytics</span>
              </li>
              <li>
                <span className="text-slate-500">Applicant Notes & CSV Export</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} CareerTrack System. Certified Major Project Submission.</p>
          <div className="flex items-center gap-4">
            <span>RFC 4180 CSV Export</span>
            <span>•</span>
            <span>6-Stage Pipeline</span>
            <span>•</span>
            <span>REST API</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
