// Separate editable data store for Core Organizers (Row 1) & Committees (Row 2).
// Swap `photo` with an image URL (e.g., "/images/organizers/director.webp") whenever portraits are ready;
// circular avatar placeholders render `initials` automatically when `photo` is null.

export const CORE_ORGANIZERS = [
  {
    role: "Director",
    name: "Rev. Fr. Dr. Saji Jose CMI",
    subtitle: "Christ College, Vizhinjam",
    initials: "SJ",
    photo: null,
    accent: "purple",
  },
  {
    role: "Manager",
    name: "Rev. Fr. Joseph Varghese",
    subtitle: "College Management",
    initials: "JV",
    photo: null,
    accent: "gold",
  },
  {
    role: "Principal",
    name: "Dr. Thomas Mathew",
    subtitle: "Chief Patron",
    initials: "TM",
    photo: null,
    accent: "purple",
  },
  {
    role: "Faculty Coordinator",
    name: "Prof. Deepa Krishnan",
    subtitle: "Overall Fest Convener",
    initials: "DK",
    photo: null,
    accent: "gold",
  },
  {
    role: "Faculty Coordinator",
    name: "Prof. Arjun Nair",
    subtitle: "Technical & Logistics Lead",
    initials: "AN",
    photo: null,
    accent: "purple",
  },
  {
    role: "Faculty Coordinator",
    name: "Prof. Meera Susan",
    subtitle: "Cultural & Arts Lead",
    initials: "MS",
    photo: null,
    accent: "gold",
  },
];

export const FEST_COMMITTEES = [
  {
    committee: "Technical Committee",
    faculty: "Prof. Anand Kumar",
    roleNote: "18 Student Leads",
    initials: "TC",
    photo: null,
  },
  {
    committee: "Cultural Committee",
    faculty: "Prof. Lakshmi Menon",
    roleNote: "22 Student Leads",
    initials: "CC",
    photo: null,
  },
  {
    committee: "Arts & Creativity",
    faculty: "Prof. Divya Raj",
    roleNote: "14 Student Leads",
    initials: "AC",
    photo: null,
  },
  {
    committee: "Sports & Esports",
    faculty: "Prof. Vishnu Prasad",
    roleNote: "16 Student Leads",
    initials: "SC",
    photo: null,
  },
  {
    committee: "Workshops & Talks",
    faculty: "Prof. Nimisha Paul",
    roleNote: "12 Student Leads",
    initials: "WC",
    photo: null,
  },
  {
    committee: "Web Design Club",
    faculty: "Prof. Rahul Dev",
    roleNote: "Christ College Vizhinjam",
    initials: "WD",
    photo: null,
  },
];
