import type { ChartConfig } from "@/components/ui/chart";

export interface App1Member {
  name: string;
  initials: string;
  role: string;
  avatar: string;
}

export interface App1Project {
  id: string;
  name: string;
  description: string;
  status: "In progress" | "In review" | "Planning";
  progress: number;
  dueDate: string;
  team: App1Member[];
}

export interface App1ActivityEntry {
  id: string;
  person: App1Member;
  action: string;
  time: string;
}

export const app1User: App1Member = {
  name: "Aarav Mehta",
  initials: "AM",
  role: "Store Operations Lead",
  avatar:
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80",
};

const TEAM_MEMBERS = {
  aarav: app1User,
  priya: {
    name: "Priya Nair",
    initials: "PN",
    role: "Product Designer",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80",
  },
  rohan: {
    name: "Rohan Verma",
    initials: "RV",
    role: "Backend Engineer",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80",
  },
  ananya: {
    name: "Ananya Kapoor",
    initials: "AK",
    role: "QA Specialist",
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=160&q=80",
  },
} satisfies Record<string, App1Member>;

export const app1Chart = [
  { week: "W1", opened: 34, completed: 28 },
  { week: "W2", opened: 42, completed: 35 },
  { week: "W3", opened: 38, completed: 40 },
  { week: "W4", opened: 46, completed: 39 },
  { week: "W5", opened: 41, completed: 44 },
  { week: "W6", opened: 52, completed: 48 },
  { week: "W7", opened: 49, completed: 51 },
  { week: "W8", opened: 44, completed: 47 },
];

export const app1ChartConfig = {
  opened: {
    label: "Opened",
    theme: {
      light: "#71717A",
      dark: "#A1A1AA",
    },
  },
  completed: {
    label: "Completed",
    theme: {
      light: "#18181B",
      dark: "#FAFAFA",
    },
  },
} satisfies ChartConfig;

export const app1Projects: App1Project[] = [
  {
    id: "proj-gst-export",
    name: "GST Return Export Pipeline",
    description:
      "Automated GSTR-1 HSN summary generation with validation checks before CSV download.",
    status: "In progress",
    progress: 72,
    dueDate: "Jan 14",
    team: [TEAM_MEMBERS.aarav, TEAM_MEMBERS.rohan, TEAM_MEMBERS.ananya],
  },
  {
    id: "proj-khata-reminders",
    name: "Khata WhatsApp Reminders",
    description:
      "One-tap due-balance reminder templates with embedded store UPI QR payment links.",
    status: "In review",
    progress: 88,
    dueDate: "Jan 06",
    team: [TEAM_MEMBERS.priya, TEAM_MEMBERS.aarav],
  },
  {
    id: "proj-barcode-batch",
    name: "Barcode & Batch Label Printer",
    description:
      "Bulk thermal label sheets for 58mm and 80mm printers with expiry date encoding.",
    status: "Planning",
    progress: 34,
    dueDate: "Jan 28",
    team: [TEAM_MEMBERS.rohan, TEAM_MEMBERS.priya, TEAM_MEMBERS.ananya],
  },
];

export const app1Activity: App1ActivityEntry[] = [
  {
    id: "act-1",
    person: TEAM_MEMBERS.priya,
    action: "moved Khata WhatsApp Reminders into review",
    time: "18 min ago",
  },
  {
    id: "act-2",
    person: TEAM_MEMBERS.rohan,
    action: "shipped batch SKU lookup indexing for inventory sync",
    time: "2 hours ago",
  },
  {
    id: "act-3",
    person: TEAM_MEMBERS.ananya,
    action: "verified thermal receipt margins across 58mm and 80mm presets",
    time: "5 hours ago",
  },
  {
    id: "act-4",
    person: TEAM_MEMBERS.aarav,
    action: "shared the Q1 counter rollout checklist with store leads",
    time: "Yesterday",
  },
];
