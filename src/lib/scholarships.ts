export interface Scholarship {
  id: string;
  name: string;
  provider: string;
  level: string;
  income: number;
  marks: number;
  category: string;
  documents: string[];
  url: string;
}

export const SCHOLARSHIPS: Scholarship[] = [
  {
    id: "SCH-001",
    name: "National Scholarship Programme",
    provider: "Government of India",
    level: "Undergraduate",
    income: 450000,
    marks: 80,
    category: "All",
    documents: ["Aadhaar", "Income Certificate", "Marksheets", "Bank Proof", "Photo"],
    url: "https://scholarships.gov.in",
  },
  {
    id: "SCH-002",
    name: "Top Class Education Scheme",
    provider: "Government of India",
    level: "Undergraduate",
    income: 800000,
    marks: 60,
    category: "SC",
    documents: ["Aadhaar", "Caste Certificate", "Income Certificate", "Marksheets", "Bank Proof"],
    url: "https://scholarships.gov.in",
  },
  {
    id: "SCH-003",
    name: "AICTE Pragati Scholarship",
    provider: "AICTE",
    level: "Undergraduate",
    income: 800000,
    marks: 0,
    category: "All",
    documents: ["Aadhaar", "Income Certificate", "Admission Proof", "Marksheets", "Bank Proof"],
    url: "https://www.aicte-india.org",
  },
  {
    id: "SCH-004",
    name: "Postgraduate Scholarship",
    provider: "Government of India",
    level: "Postgraduate",
    income: 600000,
    marks: 55,
    category: "All",
    documents: ["Aadhaar", "Income Certificate", "Graduation Marksheets", "Admission Proof"],
    url: "https://scholarships.gov.in",
  },
];

export function getScholarship(id: string | null): Scholarship | null {
  if (!id) return null;
  return SCHOLARSHIPS.find((s) => s.id === id) ?? null;
}

export function checkEligibility(
  student: { level: string; income: number; marks: number; category: string },
  scholarship: Scholarship
): string[] {
  const reasons: string[] = [];
  if (student.level !== scholarship.level) {
    reasons.push("Education level does not match.");
  }
  if (student.income > scholarship.income) {
    reasons.push("Family income exceeds the illustrative limit.");
  }
  if (student.marks < scholarship.marks) {
    reasons.push("Marks are below the illustrative minimum.");
  }
  if (scholarship.category !== "All" && student.category !== scholarship.category) {
    reasons.push("Category requirement does not match.");
  }
  return reasons;
}

export function generateDraft(
  student: {
    name: string;
    email: string;
    level: string;
    course: string;
    college: string;
    category: string;
    income: number;
    marks: number;
    achievements: string;
    goal: string;
  },
  scholarship: Scholarship
): string {
  const achievements = student.achievements.trim() || "[Add your genuine achievements here]";
  const goal = student.goal.trim() || "[Add your career goal here]";

  return `To,
The Scholarship Selection Committee
${scholarship.provider}

Subject: Application for ${scholarship.name}

Respected Sir/Madam,

I am ${student.name}, currently pursuing
${student.course} at ${student.college}.

I am writing to express my interest in applying
for the ${scholarship.name}.

My academic percentage is ${student.marks}%.

My annual family income is Rs. ${student.income}.

My category is ${student.category}.

My achievements and activities:

${achievements}

My career goal:

${goal}

I request you to kindly consider my application
for the scholarship.

I assure you that the information provided
in this application is accurate to the best
of my knowledge.

Thank you for your consideration.

Yours faithfully,

${student.name}
${student.email}

------------------------------------------------

IMPORTANT:
This is an AI-assisted draft. Review every statement
and replace all placeholders before submission.
Do not include unverified achievements.
`;
}

const DOC_KEYWORDS: Record<string, string[]> = {
  Aadhaar: ["aadhaar", "aadhar", "uidai", "आधार"],
  PAN: ["permanent account number", "income tax department"],
  "Caste Certificate": ["caste certificate", "scheduled caste", "जाति प्रमाण"],
  "Income Certificate": ["income certificate", "annual income", "आय प्रमाण"],
  Marksheets: ["marksheet", "marks statement", "grade sheet", "अंक पत्र", "graduation marksheets"],
  "Admission Proof": ["admission letter", "bonafide", "enrollment", "admission proof"],
  "Bank Proof": ["passbook", "ifsc", "bank account"],
  Photo: ["photograph", "photo"],
};

export function identifyDocument(text: string, filename: string): string {
  const content = (text + " " + filename).toLowerCase();
  for (const [doc, words] of Object.entries(DOC_KEYWORDS)) {
    if (words.some((w) => content.includes(w))) return doc;
  }
  return "Unidentified";
}
