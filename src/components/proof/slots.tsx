/**
 * PLACEHOLDER SLOTS. Each one renders nothing unless src/content/proof.ts holds
 * real, consented entries. There is no dashed preview outline: empty data must
 * not appear in the HTML, including on a production preview.
 *
 * ClientLogos, CaseStudies, Testimonials, Reviews, Counters, Video,
 * LeadMagnet, PartnerBlock, FounderPhoto, FounderBio, SocialLinks.
 */
import {
  PROOF,
  readyCases,
  readyCounters,
  readyLogos,
  readyReviews,
  readyTestimonials,
} from "@/content/proof";

export function ClientLogos() {
  const logos = readyLogos(PROOF.clientLogos);
  if (logos.length < 3) return null;
  return (
    <ul aria-label="Client logos">
      {logos.map((logo) => (
        <li key={logo.name}><img src={logo.src} alt={logo.name} /></li>
      ))}
    </ul>
  );
}

export function CaseStudies() {
  const studies = readyCases(PROOF.caseStudies);
  if (!studies.length) return null;
  return (
    <div>
      {studies.map((study) => (
        <article key={study.clientName}>
          <h3>{study.clientName}</h3>
          <p>Consent recorded {study.consentDate}. No causal claim.</p>
        </article>
      ))}
    </div>
  );
}

export function Testimonials() {
  const items = readyTestimonials(PROOF.testimonials);
  if (!items.length) return null;
  return (
    <div>
      {items.map((item) => (
        <blockquote key={`${item.name}-${item.date}`}>
          <p>{item.exactWords}</p>
          <footer>{item.name}, {item.date}</footer>
        </blockquote>
      ))}
    </div>
  );
}

export function Reviews() {
  const items = readyReviews(PROOF.reviews);
  if (!items.length) return null;
  return (
    <ul>
      {items.map((item) => (
        <li key={item.sourceUrl}><a href={item.sourceUrl}>{item.author}</a>: {item.text}</li>
      ))}
    </ul>
  );
}

export function Counters() {
  const counters = readyCounters(PROOF.counters);
  if (!counters) return null;
  return <p>Checks completed: {counters.checksCompleted}</p>;
}

export function VideoSlot() {
  const video = PROOF.video;
  if (!video?.src || !video.captions || !video.title) return null;
  return (
    <video controls preload="metadata" title={video.title}>
      <source src={video.src} />
      <track kind="captions" src={video.captions} srcLang="en-AU" label="English" default />
    </video>
  );
}

export function LeadMagnet() {
  const asset = PROOF.leadMagnet;
  if (!asset?.title || !asset.file || !asset.privacyNote) return null;
  return (
    <aside>
      <h2>{asset.title}</h2>
      <p>{asset.privacyNote}</p>
      <a href={asset.file}>{asset.title}</a>
    </aside>
  );
}

export function PartnerBlock() {
  if (!PROOF.partnerApproved) return null;
  return <aside><h2>Partner</h2></aside>;
}

/** Hidden until the owner supplies a photo. */
export function FounderPhoto() {
  const photo = PROOF.founderPhoto;
  if (!photo?.src || !photo.alt.trim()) return null;
  return <img src={photo.src} alt={photo.alt} />;
}

/** Hidden until the owner supplies a bio. */
export function FounderBio() {
  const bio = PROOF.founderBio?.trim();
  if (!bio) return null;
  return <p>{bio}</p>;
}

export function SocialLinks() {
  if (!PROOF.socialLinks.length) return null;
  return (
    <ul aria-label="Social links">
      {PROOF.socialLinks.map((link) => (
        <li key={link.href}><a href={link.href}>{link.label}</a></li>
      ))}
    </ul>
  );
}
