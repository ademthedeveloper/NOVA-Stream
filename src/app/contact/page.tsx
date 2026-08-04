import { Mail, MessageCircle, Globe } from "lucide-react";
import { StaticShell } from "@/components/layout/static-shell";
import { SITE } from "@/lib/site";

export const metadata = {
  title: "Contact",
  description: `Get in touch with the ${SITE.fullName} team.`,
};

export default function ContactPage() {
  const channels = [
    { icon: Mail, label: "Email", value: "hello@novastream.example.com", href: "mailto:hello@novastream.example.com" },
    { icon: MessageCircle, label: "Support", value: "support@novastream.example.com", href: "mailto:support@novastream.example.com" },
    { icon: Globe, label: "Website", value: "novastream.example.com", href: "#" },
  ];

  return (
    <StaticShell title="Contact" subtitle="We'd love to hear from you — feedback, ideas, or just to say hi.">
      <div className="grid gap-3 sm:grid-cols-3">
        {channels.map((c) => (
          <a
            key={c.label}
            href={c.href}
            className="group rounded-2xl border border-line bg-card/40 p-5 transition-all hover:-translate-y-1 hover:border-white/20"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-white">
              <c.icon className="h-5 w-5" />
            </span>
            <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted">{c.label}</p>
            <p className="mt-1 text-sm font-medium text-foreground">{c.value}</p>
          </a>
        ))}
      </div>

      <p className="mt-6">
        Our team typically responds within 1–2 business days. For press or partnership
        inquiries, please use the email above with a clear subject line.
      </p>
    </StaticShell>
  );
}
