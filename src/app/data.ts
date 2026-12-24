export type ServiceCategory = "preventive" | "restorative" | "comfort";

export interface WillowService {
  id: string;
  name: string;
  shortName: string;
  category: ServiceCategory;
  categoryLabel: string;
  minutes: number;
  summary: string;
  details: string;
  visitNotes: [string, string];
  featuredOnHome?: boolean;
}

export interface WillowFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface StudioPrinciple {
  id: string;
  title: string;
  description: string;
}

export interface VisitStep {
  step: string;
  title: string;
  description: string;
}

export const WILLOW_SERVICES: readonly WillowService[] = [
  {
    id: "checkup-cleaning",
    name: "Routine checkup & cleaning",
    shortName: "Checkup & cleaning",
    category: "preventive",
    categoryLabel: "Preventive care",
    minutes: 60,
    summary:
      "Thorough routine exam, gentle hygiene care, and straightforward preventive conversation.",
    details:
      "Designed for returning and seasonal visits. We set aside a full hour for a visual exam, careful plaque removal, polish, and an unhurried look at daily habits that keep teeth comfortable between appointments.",
    visitNotes: [
      "Full 60-minute reservation with built-in buffer time",
      "Plain-language summary of what we observe",
    ],
    featuredOnHome: true,
  },
  {
    id: "new-guest-consultation",
    name: "New guest consultation",
    shortName: "New guest visit",
    category: "preventive",
    categoryLabel: "Preventive care",
    minutes: 75,
    summary:
      "An unhurried first visit focused on listening, comfort preferences, and clear planning.",
    details:
      "Before any care begins, we sit down together to talk through your comfort preferences, past dental experiences, and priorities. Includes a comprehensive baseline exam and a written roadmap you can review at home.",
    visitNotes: [
      "Conversation first in a quiet consultation seating area",
      "Written options shared before you decide on next steps",
    ],
    featuredOnHome: true,
  },
  {
    id: "periodontal-maintenance",
    name: "Gum health maintenance",
    shortName: "Gum maintenance",
    category: "preventive",
    categoryLabel: "Preventive care",
    minutes: 60,
    summary:
      "Ongoing supportive hygiene visits paced gently for sensitive gums.",
    details:
      "Focused maintenance appointments for guests who benefit from steadier seasonal support. We check gum comfort carefully, adjust water temperature and pacing, and review simple at-home care routines.",
    visitNotes: [
      "Warm water rinse and adjustable chair positioning",
      "Clear cadence recommendations tailored to your schedule",
    ],
  },
  {
    id: "restorative-fillings",
    name: "Tooth-colored fillings & repairs",
    shortName: "Restorative care",
    category: "restorative",
    categoryLabel: "Restorative care",
    minutes: 60,
    summary:
      "Conservative, natural-looking repairs for worn or chipped enamel.",
    details:
      "When a tooth needs reinforcement, we walk through visual photos together and match shade carefully under natural daylight. Appointments include time for pauses whenever you want a breather.",
    visitNotes: [
      "Step-by-step explanation before each stage starts",
      "Daylight shade matching for a subtle, cohesive finish",
    ],
    featuredOnHome: true,
  },
  {
    id: "protective-crowns",
    name: "Crowns & protective restorations",
    shortName: "Protective crowns",
    category: "restorative",
    categoryLabel: "Restorative care",
    minutes: 90,
    summary:
      "Thoughtfully fitted ceramic restorations planned across clear, predictable visits.",
    details:
      "Built for teeth that need broader structural coverage. We review materials, timeline, and fit checks upfront so there are no surprises between preparation and final placement.",
    visitNotes: [
      "Digital impressions with minimal chairside discomfort",
      "Clear two-visit schedule mapped out in advance",
    ],
  },
  {
    id: "cosmetic-consultation",
    name: "Gentle cosmetic consultation",
    shortName: "Cosmetic consult",
    category: "comfort",
    categoryLabel: "Comfort & cosmetic",
    minutes: 45,
    summary:
      "Low-pressure conversation about whitening options and subtle enamel refinement.",
    details:
      "An open planning session for guests curious about brightening or minor symmetry adjustments. We discuss realistic expectations, sensitivity considerations, and conservative approaches—with zero obligation to proceed.",
    visitNotes: [
      "No pressure to book treatment the same day",
      "Focus on natural shade harmony and enamel preservation",
    ],
    featuredOnHome: true,
  },
  {
    id: "custom-nightguard",
    name: "Custom nightguard fitting",
    shortName: "Nightguard fitting",
    category: "comfort",
    categoryLabel: "Comfort & cosmetic",
    minutes: 45,
    summary:
      "Slim, custom-fitted overnight guards designed for jaw ease and tooth protection.",
    details:
      "For guests who notice morning jaw tension or overnight clenching. We take a precise digital scan and check bite balance carefully at pickup so the guard sits comfortably without bulk.",
    visitNotes: [
      "Quick digital scan with no messy putty trays",
      "Dedicated follow-up check for fit and comfort",
    ],
  },
];

export const HOME_FEATURED_SERVICES = WILLOW_SERVICES.filter(
  (service) => service.featuredOnHome,
);

export const STUDIO_PRINCIPLES: readonly StudioPrinciple[] = [
  {
    id: "single-guest-pace",
    title: "Scheduled one guest at a time",
    description:
      "Generous spacing between visits keeps the studio uncrowded and leaves unhurried time for questions before we start.",
  },
  {
    id: "clear-conversations",
    title: "Plain-language visit plans",
    description:
      "We share straightforward explanations and written next steps so every decision feels informed and entirely yours.",
  },
  {
    id: "sensory-ease",
    title: "Daylight rooms, lower noise",
    description:
      "Natural timber, warm textiles, and soft acoustics replace harsh glare and clinical rush from the moment you sit down.",
  },
];

export const VISIT_RHYTHM_STEPS: readonly VisitStep[] = [
  {
    step: "01",
    title: "Settle in & share your pace",
    description:
      "Start with a brief conversation about what feels comfortable for you—whether you prefer detailed step-by-step updates or a quieter visit.",
  },
  {
    step: "02",
    title: "Unhurried care, clear pauses",
    description:
      "We explain what comes next before each step and check in regularly, keeping treatment rooms bright, steady, and comfortable.",
  },
  {
    step: "03",
    title: "Leave with a simple written note",
    description:
      "Every appointment concludes with a straightforward summary of what we covered and any suggested timing for your next visit.",
  },
];

export const HOME_FAQS: readonly WillowFaqItem[] = [
  {
    id: "first-visit",
    question: "What happens during a first visit at Willow Dental?",
    answer:
      "Your first appointment begins with a relaxed conversation before any exam starts. We ask about your comfort preferences, take time to look at baseline dental records together, and share a clear written plan you can consider at your own pace.",
  },
  {
    id: "appointment-length",
    question: "How long are appointments usually reserved for?",
    answer:
      "Most routine checkups and cleanings are booked for 60 minutes, while new guest consultations reserve 75 minutes. That extra breathing room ensures you never feel hurried through questions or next-step decisions.",
  },
  {
    id: "quiet-visits",
    question: "Can I ask for a quieter appointment or extra pauses?",
    answer:
      "At the start of your visit, you can ask for less conversation or agree on a hand signal for a pause. The demo booking form does not collect preferences.",
  },
  {
    id: "studio-hours",
    question: "Which days are appointments typically scheduled?",
    answer:
      "In this concept schedule, Willow Dental offers weekday appointments Monday through Friday between 8:00 AM and 5:00 PM (America/Chicago), with morning and afternoon windows to suit work and neighborhood routines.",
  },
  {
    id: "simulated-request",
    question: "What happens when I book a demo visit?",
    answer:
      "This fictional clinic stores your sample visit locally. Keep the private link to change or cancel it. Email stays in a local preview and no real appointment is made.",
  },
];

export const SERVICES_FAQS: readonly WillowFaqItem[] = [
  {
    id: "same-day-decisions",
    question: "Do I have to decide on follow-up care during a consultation?",
    answer:
      "Never. Consultations are designed for clarity first. We provide a written overview of options and approximate appointment lengths so you can decide comfortably afterward.",
  },
  {
    id: "combining-visits",
    question: "Can a new guest consultation include a routine cleaning?",
    answer:
      "In many cases, yes—depending on what feels most comfortable during your first visit. We always confirm pacing together before beginning hygiene care.",
  },
  {
    id: "demo-scope",
    question: "Why are fees and clinical guarantees not listed on this page?",
    answer:
      "Because Willow Dental is a fictional concept showcase, this site intentionally avoids invented pricing, clinical outcome claims, or fabricated practice credentials.",
  },
];
