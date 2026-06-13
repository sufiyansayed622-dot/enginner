// Mock Supabase implementation for local development without database credentials.
import type { Candidate, Job, EmailTemplate, CandidateEvent } from "../types";

const SEED_TEMPLATES: EmailTemplate[] = [
  {
    id: "11111111-1111-1111-1111-111111111111",
    name: "Electrical — UAE Opening",
    subject: "A UAE Electrical Engineering role matched to your profile",
    body: "Hi {{name}},\n\nWe reviewed your profile and a UAE-based Electrical Engineering role looks like a strong match.\n\nIf you are still open to relocating, please complete this short form so we can move forward:\n{{form_link}}\n\nBest,\nUAE Talent Team\n\nReply STOP to unsubscribe.",
    created_at: new Date().toISOString()
  },
  {
    id: "22222222-2222-2222-2222-222222222222",
    name: "Real Estate — UAE Opening",
    subject: "A UAE Real Estate role matched to your profile",
    body: "Hi {{name}},\n\nA UAE-based Real Estate opportunity aligns with your experience.\n\nComplete this form to proceed:\n{{form_link}}\n\nBest,\nUAE Talent Team\n\nReply STOP to unsubscribe.",
    created_at: new Date().toISOString()
  }
];

const SEED_JOBS: Job[] = [
  {
    id: "aaaaaaa1-0000-0000-0000-000000000001",
    title: "Senior Electrical Engineer — Dubai",
    field: "electrical",
    min_experience: 5,
    location_pref: "Dubai",
    requirements: { skills: ["power systems", "AutoCAD"], license: "preferred" },
    email_template_id: "11111111-1111-1111-1111-111111111111",
    created_at: new Date().toISOString()
  },
  {
    id: "aaaaaaa2-0000-0000-0000-000000000002",
    title: "Real Estate Development Manager — Abu Dhabi",
    field: "real_estate",
    min_experience: 4,
    location_pref: "Abu Dhabi",
    requirements: { skills: ["project delivery", "RERA knowledge"] },
    email_template_id: "22222222-2222-2222-2222-222222222222",
    created_at: new Date().toISOString()
  }
];

const SEED_CANDIDATES: Candidate[] = [
  {
    id: "c1111111-1111-1111-1111-111111111111",
    full_name: "Rahul Sharma",
    email: "rahul.sharma@example.in",
    whatsapp: "+919812345601",
    field: "electrical",
    years_experience: 7,
    current_location: "Pune, MH",
    current_role: "Electrical Design Engineer",
    willing_to_relocate: true,
    availability_timeline: "immediate",
    resume_url: null,
    source_channel: "linkedin",
    status: "applied",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 86400000).toISOString()
  },
  {
    id: "c2222222-2222-2222-2222-222222222222",
    full_name: "Priya Nair",
    email: "priya.nair@example.in",
    whatsapp: "+919812345602",
    field: "electrical",
    years_experience: 4,
    current_location: "Kochi, KL",
    current_role: "Power Systems Engineer",
    willing_to_relocate: true,
    availability_timeline: "1 month",
    resume_url: null,
    source_channel: "referral",
    status: "contacted",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 6 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 6 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 6 * 86400000).toISOString()
  },
  {
    id: "c3333333-3333-3333-3333-333333333333",
    full_name: "Aman Verma",
    email: "aman.verma@example.in",
    whatsapp: "+919812345603",
    field: "electrical",
    years_experience: 9,
    current_location: "Delhi, DL",
    current_role: "Senior Electrical Engineer",
    willing_to_relocate: true,
    availability_timeline: "immediate",
    resume_url: null,
    source_channel: "linkedin",
    status: "screening",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 9 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 9 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 9 * 86400000).toISOString()
  },
  {
    id: "c4444444-4444-4444-4444-444444444444",
    full_name: "Sneha Iyer",
    email: "sneha.iyer@example.in",
    whatsapp: "+919812345604",
    field: "electrical",
    years_experience: 2,
    current_location: "Chennai, TN",
    current_role: "Graduate Engineer",
    willing_to_relocate: false,
    availability_timeline: "3 months",
    resume_url: null,
    source_channel: "direct",
    status: "applied",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 1 * 86400000).toISOString()
  },
  {
    id: "c5555555-5555-5555-5555-555555555555",
    full_name: "Vikram Singh",
    email: "vikram.singh@example.in",
    whatsapp: "+919812345605",
    field: "electrical",
    years_experience: 12,
    current_location: "Gurugram, HR",
    current_role: "Lead Electrical Engineer",
    willing_to_relocate: true,
    availability_timeline: "2 months",
    resume_url: null,
    source_channel: "linkedin",
    status: "shortlisted",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 14 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 14 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 14 * 86400000).toISOString()
  },
  {
    id: "c6666666-6666-6666-6666-666666666666",
    full_name: "Ananya Das",
    email: "ananya.das@example.in",
    whatsapp: "+919812345606",
    field: "electrical",
    years_experience: 6,
    current_location: "Kolkata, WB",
    current_role: "Substation Engineer",
    willing_to_relocate: true,
    availability_timeline: "1 month",
    resume_url: null,
    source_channel: "referral",
    status: "applied",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 3 * 86400000).toISOString()
  },
  {
    id: "c7777777-7777-7777-7777-777777777777",
    full_name: "Karthik Reddy",
    email: "karthik.reddy@example.in",
    whatsapp: "+919812345607",
    field: "electrical",
    years_experience: 5,
    current_location: "Hyderabad, TS",
    current_role: "Electrical Project Engineer",
    willing_to_relocate: true,
    availability_timeline: "immediate",
    resume_url: null,
    source_channel: "linkedin",
    status: "contacted",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 5 * 86400000).toISOString()
  },
  {
    id: "c8888888-8888-8888-8888-888888888888",
    full_name: "Meera Joshi",
    email: "meera.joshi@example.in",
    whatsapp: "+919812345608",
    field: "electrical",
    years_experience: 3,
    current_location: "Ahmedabad, GJ",
    current_role: "Control Systems Engineer",
    willing_to_relocate: true,
    availability_timeline: "2 months",
    resume_url: null,
    source_channel: "direct",
    status: "applied",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 4 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 4 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 4 * 86400000).toISOString()
  },
  {
    id: "c9999999-9999-9999-9999-999999999999",
    full_name: "Rohit Malhotra",
    email: "rohit.malhotra@example.in",
    whatsapp: "+919812345609",
    field: "electrical",
    years_experience: 8,
    current_location: "Mumbai, MH",
    current_role: "MEP Engineer",
    willing_to_relocate: true,
    availability_timeline: "immediate",
    resume_url: null,
    source_channel: "linkedin",
    status: "screening",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 11 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 11 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 11 * 86400000).toISOString()
  },
  {
    id: "caaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
    full_name: "Divya Menon",
    email: "divya.menon@example.in",
    whatsapp: "+919812345610",
    field: "electrical",
    years_experience: 1,
    current_location: "Bengaluru, KA",
    current_role: "Junior Electrical Engineer",
    willing_to_relocate: false,
    availability_timeline: "6 months",
    resume_url: null,
    source_channel: "direct",
    status: "rejected",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 20 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 20 * 86400000).toISOString()
  },
  {
    id: "cbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    full_name: "Arjun Kapoor",
    email: "arjun.kapoor@example.in",
    whatsapp: "+919812345611",
    field: "real_estate",
    years_experience: 6,
    current_location: "Mumbai, MH",
    current_role: "Real Estate Project Manager",
    willing_to_relocate: true,
    availability_timeline: "immediate",
    resume_url: null,
    source_channel: "linkedin",
    status: "applied",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 86400000).toISOString()
  },
  {
    id: "cccccccc-cccc-cccc-cccc-cccccccccccc",
    full_name: "Neha Gupta",
    email: "neha.gupta@example.in",
    whatsapp: "+919812345612",
    field: "real_estate",
    years_experience: 4,
    current_location: "Noida, UP",
    current_role: "Property Consultant",
    willing_to_relocate: true,
    availability_timeline: "1 month",
    resume_url: null,
    source_channel: "referral",
    status: "contacted",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 7 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 7 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 7 * 86400000).toISOString()
  },
  {
    id: "cddddddd-dddd-dddd-dddd-dddddddddddd",
    full_name: "Sanjay Patel",
    email: "sanjay.patel@example.in",
    whatsapp: "+919812345613",
    field: "real_estate",
    years_experience: 10,
    current_location: "Surat, GJ",
    current_role: "Development Manager",
    willing_to_relocate: true,
    availability_timeline: "2 months",
    resume_url: null,
    source_channel: "linkedin",
    status: "shortlisted",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 16 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 16 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 16 * 86400000).toISOString()
  },
  {
    id: "ceeeeeee-eeee-eeee-eeee-eeeeeeeeeeee",
    full_name: "Pooja Rao",
    email: "pooja.rao@example.in",
    whatsapp: "+919812345614",
    field: "real_estate",
    years_experience: 3,
    current_location: "Bengaluru, KA",
    current_role: "Sales & Leasing Executive",
    willing_to_relocate: true,
    availability_timeline: "immediate",
    resume_url: null,
    source_channel: "direct",
    status: "applied",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 1 * 86400000).toISOString()
  },
  {
    id: "cfffffff-ffff-ffff-ffff-ffffffffffff",
    full_name: "Imran Khan",
    email: "imran.khan@example.in",
    whatsapp: "+919812345615",
    field: "real_estate",
    years_experience: 7,
    current_location: "Lucknow, UP",
    current_role: "Commercial Real Estate Lead",
    willing_to_relocate: true,
    availability_timeline: "1 month",
    resume_url: null,
    source_channel: "linkedin",
    status: "screening",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 8 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 8 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 8 * 86400000).toISOString()
  },
  {
    id: "c1212121-1212-1212-1212-121212121212",
    full_name: "Kavya Pillai",
    email: "kavya.pillai@example.in",
    whatsapp: "+919812345616",
    field: "real_estate",
    years_experience: 2,
    current_location: "Thiruvananthapuram, KL",
    current_role: "Realty Analyst",
    willing_to_relocate: false,
    availability_timeline: "3 months",
    resume_url: null,
    source_channel: "direct",
    status: "applied",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 3 * 86400000).toISOString()
  },
  {
    id: "c1313131-1313-1313-1313-131313131313",
    full_name: "Deepak Yadav",
    email: "deepak.yadav@example.in",
    whatsapp: "+919812345617",
    field: "real_estate",
    years_experience: 5,
    current_location: "Jaipur, RJ",
    current_role: "Site Acquisition Manager",
    willing_to_relocate: true,
    availability_timeline: "immediate",
    resume_url: null,
    source_channel: "referral",
    status: "contacted",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 6 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 6 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 6 * 86400000).toISOString()
  },
  {
    id: "c1414141-1414-1414-1414-141414141414",
    full_name: "Ritika Bose",
    email: "ritika.bose@example.in",
    whatsapp: "+919812345618",
    field: "real_estate",
    years_experience: 9,
    current_location: "Kolkata, WB",
    current_role: "Head of Leasing",
    willing_to_relocate: true,
    availability_timeline: "2 months",
    resume_url: null,
    source_channel: "linkedin",
    status: "applied",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 5 * 86400000).toISOString()
  },
  {
    id: "c1515151-1515-1515-1515-151515151515",
    full_name: "Manish Agarwal",
    email: "manish.agarwal@example.in",
    whatsapp: "+919812345619",
    field: "real_estate",
    years_experience: 4,
    current_location: "Indore, MP",
    current_role: "Real Estate Marketing Mgr",
    willing_to_relocate: true,
    availability_timeline: "1 month",
    resume_url: null,
    source_channel: "direct",
    status: "applied",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 86400000).toISOString()
  },
  {
    id: "c1616161-1616-1616-1616-161616161616",
    full_name: "Farah Sheikh",
    email: "farah.sheikh@example.in",
    whatsapp: "+919812345620",
    field: "real_estate",
    years_experience: 6,
    current_location: "Pune, MH",
    current_role: "Investment Advisor",
    willing_to_relocate: true,
    availability_timeline: "immediate",
    resume_url: null,
    source_channel: "linkedin",
    status: "shortlisted",
    consent_given: true,
    consent_version: "v1",
    consent_at: new Date(Date.now() - 13 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 13 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 13 * 86400000).toISOString()
  }
];

const SEED_EVENTS: CandidateEvent[] = SEED_CANDIDATES.map((c) => ({
  id: `e-${c.id.slice(2)}`,
  candidate_id: c.id,
  job_id: null,
  type: "applied",
  payload: { source: c.source_channel ?? "direct" },
  created_at: c.created_at
}));

const SEED_DATA = {
  candidates: SEED_CANDIDATES,
  jobs: SEED_JOBS,
  email_templates: SEED_TEMPLATES,
  events: SEED_EVENTS
};

function getDb(): any {
  if (typeof window !== "undefined") {
    return SEED_DATA;
  }
  const fs = require("fs");
  const path = require("path");
  const filePath = path.join(process.cwd(), "src/lib/supabase/mock-db.json");
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(SEED_DATA, null, 2), "utf8");
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (e) {
    return SEED_DATA;
  }
}

function saveDb(data: any) {
  if (typeof window !== "undefined") return;
  const fs = require("fs");
  const path = require("path");
  const filePath = path.join(process.cwd(), "src/lib/supabase/mock-db.json");
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
  } catch (e) {
    console.error("Failed to write mock db", e);
  }
}

class MockQueryBuilder {
  table: string;
  filters: ((item: any) => boolean)[] = [];
  sorts: { column: string; ascending: boolean }[] = [];
  limitVal: number | null = null;
  countOption: string | null = null;

  constructor(table: string) {
    this.table = table;
  }

  select(columns?: string, options?: any) {
    if (options && options.count) {
      this.countOption = options.count;
    }
    return this;
  }

  eq(column: string, value: any) {
    this.filters.push((item: any) => item[column] === value);
    return this;
  }

  gte(column: string, value: any) {
    this.filters.push((item: any) => {
      if (typeof item[column] === "string" && typeof value === "string") {
        return item[column] >= value; // e.g. date comparison
      }
      return Number(item[column]) >= Number(value);
    });
    return this;
  }

  not(column: string, operator: string, value: any) {
    if (operator === "in") {
      const vals = value.replace(/[()]/g, "").split(",");
      this.filters.push((item: any) => !vals.includes(item[column]));
    }
    return this;
  }

  or(filterString: string) {
    const parts = filterString.split(",");
    this.filters.push((item: any) => {
      return parts.some((part) => {
        const subparts = part.split(".");
        if (subparts.length >= 3) {
          const col = subparts[0];
          const op = subparts[1];
          const pattern = subparts.slice(2).join(".");
          if (op === "ilike" && pattern) {
            const searchVal = pattern.replaceAll("%", "").toLowerCase();
            return String(item[col] || "").toLowerCase().includes(searchVal);
          }
        }
        return false;
      });
    });
    return this;
  }

  order(column: string, options?: { ascending?: boolean }) {
    const ascending = options?.ascending ?? true;
    this.sorts.push({ column, ascending });
    return this;
  }

  limit(num: number) {
    this.limitVal = num;
    return this;
  }

  async insert(data: any) {
    const db = getDb();
    const records = db[this.table] || [];
    const items = Array.isArray(data) ? data : [data];
    const newItems = items.map((item: any) => ({
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...item
    }));
    db[this.table] = [...records, ...newItems];
    saveDb(db);
    return { data: Array.isArray(data) ? newItems : newItems[0], error: null };
  }

  async update(data: any) {
    const db = getDb();
    let records = db[this.table] || [];
    const matchingItems: any[] = [];
    records = records.map((item: any) => {
      const match = this.filters.every((fn) => fn(item));
      if (match) {
        const updated = { ...item, ...data, updated_at: new Date().toISOString() };
        matchingItems.push(updated);
        return updated;
      }
      return item;
    });
    db[this.table] = records;
    saveDb(db);
    return { data: matchingItems, error: null };
  }

  single() {
    const originalThen = this.then.bind(this);
    this.then = (onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any) => {
      return originalThen().then((res: any) => {
        const row = res.data?.[0] || null;
        if (!row) {
          return { data: null, error: { message: "No rows found", code: "PGRST116" } };
        }
        return { data: row, error: null };
      }).then(onfulfilled, onrejected);
    };
    return this;
  }

  then(onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any) {
    const db = getDb();
    let records = db[this.table] || [];

    // Filter
    for (const filterFn of this.filters) {
      records = records.filter(filterFn);
    }

    const count = this.countOption ? records.length : undefined;

    // Sort
    if (this.sorts.length > 0) {
      records.sort((a: any, b: any) => {
        for (const sort of this.sorts) {
          const valA = a[sort.column];
          const valB = b[sort.column];
          if (valA < valB) return sort.ascending ? -1 : 1;
          if (valA > valB) return sort.ascending ? 1 : -1;
        }
        return 0;
      });
    }

    // Limit
    if (this.limitVal !== null) {
      records = records.slice(0, this.limitVal);
    }

    const result = {
      data: records,
      count: count,
      error: null
    };

    return Promise.resolve(result).then(onfulfilled, onrejected);
  }
}

class MockStorageBuilder {
  from(bucket: string) {
    return {
      upload: async (key: string, file: any, options: any) => {
        return { data: { path: key }, error: null };
      },
      createSignedUrl: async (key: string, expiry: number) => {
        return { data: { signedUrl: `https://example.com/resumes/${key}` }, error: null };
      }
    };
  }
}

class MockSupabaseClient {
  auth = {
    getUser: async () => {
      return { data: { user: { email: "admin@yourdomain.com" } }, error: null };
    },
    signInWithPassword: async ({ email, password }: any) => {
      return { data: { user: { email: "admin@yourdomain.com" } }, error: null };
    },
    signOut: async () => {
      return { error: null };
    }
  };

  storage = new MockStorageBuilder();

  from(table: string) {
    return new MockQueryBuilder(table);
  }
}

export function createMockSupabaseClient() {
  return new MockSupabaseClient();
}
