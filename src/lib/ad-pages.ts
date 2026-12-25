import { z } from "zod";

export type CommercialAdService = "cctv" | "access";

export const AD_PAGES = {
  cctv: {
    path: "/commercial-cctv",
    name: "Commercial CCTV",
    service: "CCTV & Video Surveillance",
    title: "Commercial CCTV Systems & Installation | Fortega",
    description: "Plan a commercial security camera system with Fortega. New installations, existing-system upgrades, remote viewing and video storage. Request a site assessment.",
    eyebrow: "Commercial security camera systems",
    heading: "Commercial CCTV.",
    highlight: "See what matters to your business.",
    intro: "A new camera system or an upgrade to what you have. Get a surveillance plan built around your building, your blind spots and the footage you need.",
    bullets: ["Camera placement designed around your site", "Remote viewing and recording options", "Existing equipment reviewed before replacement"],
    formTitle: "Get your CCTV quote",
    formIntro: "Tell us about your site. We’ll help you plan the right camera system.",
    detailLabel: "What would you like your cameras to cover?",
    detailPlaceholder: "Entrances, loading areas, parking, existing cameras or a new installation…",
    sectionTitle: "A camera system built for your property.",
    sectionIntro: "Start with the areas you need to see, then choose the equipment and recording setup to suit them.",
    cards: [
      { title: "Cover the right areas", text: "Review entrances, workspaces and outdoor areas. Camera position, lighting and sightlines all influence what your footage can show." },
      { title: "View and review video", text: "Discuss remote access, video management and recording retention. Features depend on the platform, equipment and connectivity selected." },
      { title: "Upgrade with a plan", text: "Have existing cameras or a recorder? We’ll review compatibility, coverage and cabling before recommending what to keep or change." },
    ],
    questions: [
      { q: "Can you assess our existing cameras?", a: "Yes. Share the camera and recorder details you have. We can review your setup and discuss which equipment may be reusable; compatibility needs to be checked." },
      { q: "Can we view our cameras remotely?", a: "Remote viewing can be included with a suitable system and internet connection. We’ll discuss who needs access and the appropriate permissions." },
      { q: "What information helps with a site assessment?", a: "Your location, building type, areas of concern and details of any existing system are a useful start. Drawings or layouts can also support a remote assessment." },
    ],
    finalHeading: "Let’s plan your camera system.",
    finalText: "Tell us what you need to see. Start with a site-specific assessment, not a one-size-fits-all camera package.",
  },
  access: {
    path: "/commercial-access-control",
    name: "Access Control",
    service: "Access Control Systems",
    title: "Commercial Access Control Systems | Fortega",
    description: "Plan access control for your business with Fortega. Card and mobile credentials, door access schedules and existing-system upgrades. Request a site assessment.",
    eyebrow: "Commercial access control systems",
    heading: "Control who comes in.",
    highlight: "Keep your business moving.",
    intro: "Manage entry without relying on a growing collection of keys. Plan door access, credentials and schedules around the way your people and property work.",
    bullets: ["Card, fob and mobile credential options", "Access permissions and door schedules", "Existing doors and hardware assessed first"],
    formTitle: "Get your access control quote",
    formIntro: "Tell us about your doors and users. We’ll help you plan the right access system.",
    detailLabel: "What would you like to control?",
    detailPlaceholder: "Number of doors, staff or tenant access, existing readers, cards or mobile access…",
    sectionTitle: "The right access. For the right people.",
    sectionIntro: "One entry or multiple buildings: start with the doors, users and access rules your property needs.",
    cards: [
      { title: "Manage credentials", text: "Discuss cards, fobs or mobile credentials. Choose a suitable platform for issuing, changing and removing access when people join or leave." },
      { title: "Set access rules", text: "Plan which doors people can use and when. Access schedules and event records depend on the system and hardware selected." },
      { title: "Work with your building", text: "Review your readers, locks, wiring and door operation. Hardware compatibility and safe exit requirements shape the installation plan." },
    ],
    questions: [
      { q: "Can we keep our existing readers or cards?", a: "Possibly. Reuse depends on reader protocols, credentials, wiring and the new platform. We’ll assess compatibility before recommending a replacement." },
      { q: "Can we use phones instead of cards?", a: "Mobile credentials are an option on suitable platforms. Device compatibility, user requirements and credential management need to be reviewed." },
      { q: "What information helps with a site assessment?", a: "Tell us your location, property type, the doors you want to control and who needs access. Existing hardware details and drawings can help us assess the project remotely." },
    ],
    finalHeading: "Let’s plan better access.",
    finalText: "Tell us about your doors, your people and your current setup. Get a recommendation shaped around your property.",
  },
} as const;

export const commercialAdEnquirySchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100),
  email: z.string().trim().email("Enter a valid email address.").max(255),
  phone: z.string().trim().min(7, "Enter your phone number.").max(30),
  location: z.string().trim().min(2, "Enter your city and province.").max(120),
  notes: z.string().trim().max(800, "Use 800 characters or fewer."),
});

export function commercialAdContactData(service: CommercialAdService, data: z.infer<typeof commercialAdEnquirySchema>) {
  const page = AD_PAGES[service];
  return {
    name: data.name,
    email: data.email,
    phone: data.phone,
    service: page.service,
    message: `${page.name} enquiry from ${page.path}.\nLocation: ${data.location}${data.notes ? `\nProject details: ${data.notes}` : ""}`,
  };
}