import { Disc, Github, Instagram, Mail, Phone, Sparkles, Youtube } from "lucide-react";
import { FEST_CONFIG } from "../utils/festConfig";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#060810] pt-16 pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/50 bg-cyan-500/10">
                <Sparkles className="h-5 w-5 text-cyan-300" />
              </div>
              <div>
                <h3 className="font-display text-lg font-extrabold text-white">
                  {FEST_CONFIG.festName}
                </h3>
                <p className="font-mono text-[11px] tracking-widest text-cyan-400 uppercase">
                  {FEST_CONFIG.collegeName}
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              Flagship inter-collegiate technology, cybersecurity, robotics, and esports
              festival. Built to push every competitor to the next level.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {[
                { icon: Instagram, label: "Instagram", href: "https://instagram.com" },
                { icon: Youtube, label: "YouTube", href: "https://youtube.com" },
                { icon: Disc, label: "Discord", href: "https://discord.com" },
                { icon: Github, label: "GitHub", href: "https://github.com" },
              ].map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:border-cyan-400/60 hover:text-cyan-300"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h4 className="font-display text-sm font-bold tracking-wider text-white uppercase">
              Command Desk
            </h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-cyan-400" />
                <a href={`mailto:${FEST_CONFIG.contact.email}`} className="hover:text-cyan-300">
                  {FEST_CONFIG.contact.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-purple-400" />
                <span>{FEST_CONFIG.contact.phone}</span>
              </li>
              <li className="text-xs font-mono text-slate-500">
                Discord Arena: {FEST_CONFIG.contact.discord}
              </li>
            </ul>
          </div>

          {/* Organizing Committee */}
          <div className="lg:col-span-2">
            <h4 className="mb-4 font-display text-sm font-bold tracking-wider text-white uppercase">
              Organizing Committee
            </h4>
            <div className="grid gap-3 sm:grid-cols-2">
              {FEST_CONFIG.committee.map((member) => (
                <div
                  key={member.name}
                  className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
                >
                  <p className="font-mono text-[11px] text-cyan-400 uppercase">{member.role}</p>
                  <p className="font-semibold text-white">{member.name}</p>
                  <p className="text-xs text-slate-400">{member.dept}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © 2026 {FEST_CONFIG.festName} — {FEST_CONFIG.collegeName}. All rights reserved.
          </p>
          <p className="font-mono tracking-wider text-slate-400">
            STATUS: <span className="text-emerald-400">ARENA SERVERS ONLINE</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
