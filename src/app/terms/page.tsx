import { StaticShell, SH } from "@/components/layout/static-shell";
import { SITE } from "@/lib/site";

export const metadata = {
  title: "Terms of Service",
  description: `The terms governing use of ${SITE.fullName}.`,
};

export default function TermsPage() {
  return (
    <StaticShell title="Terms of Service" subtitle={`Last updated ${new Date().getFullYear()}.`}>
      <p>
        By using {SITE.fullName}, you agree to these terms. Please read them carefully.
      </p>

      <SH>Use of the service</SH>
      <p>
        {SITE.name} is provided for personal, non-commercial entertainment. You agree to
        use the service lawfully and not to misuse, reverse-engineer, or disrupt it.
      </p>

      <SH>Content &amp; availability</SH>
      <p>
        We do not host any video content ourselves. Metadata is provided by TMDb and
        playback by third-party embeds. Availability of specific titles may change at any
        time and is outside our control.
      </p>

      <SH>Intellectual property</SH>
      <p>
        All trademarks, artwork, and titles belong to their respective owners. {SITE.name}
        is a demo showcase and claims no ownership over third-party content.
      </p>

      <SH>Limitation of liability</SH>
      <p>
        The service is provided &quot;as is&quot; without warranties of any kind. We are
        not liable for any damages arising from the use of {SITE.name}.
      </p>
    </StaticShell>
  );
}
