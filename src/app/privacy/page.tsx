import { StaticShell, SH } from "@/components/layout/static-shell";
import { SITE } from "@/lib/site";

export const metadata = {
  title: "Privacy Policy",
  description: `How ${SITE.fullName} handles your data.`,
};

export default function PrivacyPage() {
  return (
    <StaticShell title="Privacy Policy" subtitle={`Last updated ${new Date().getFullYear()}.`}>
      <p>
        Your privacy matters to us. This policy explains what information {SITE.fullName}
        collects and how it is used.
      </p>

      <SH>Information we store locally</SH>
      <p>
        Your watchlist, favorites, and continue-watching history are stored entirely in
        your browser&apos;s local storage. This data never leaves your device and is not
        sent to any server. Clearing your browser data will remove it.
      </p>

      <SH>Third-party services</SH>
      <p>
        Title metadata and artwork are fetched from TMDb. Video playback is provided
        through third-party streaming embeds. These services may set their own cookies
        or collect data according to their respective privacy policies.
      </p>

      <SH>Analytics</SH>
      <p>
        We do not run analytics or advertising trackers on {SITE.name}. Browsing is kept
        as private as possible.
      </p>

      <SH>Contact</SH>
      <p>
        Questions about this policy? Reach out anytime at{" "}
        <a href="mailto:privacy@novastream.example.com" className="text-foreground underline underline-offset-2">
          privacy@novastream.example.com
        </a>
        .
      </p>
    </StaticShell>
  );
}
