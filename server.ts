import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// List of some prominent Algerian Wilayas for matching and geolocation
const ALGERIAN_WILAYAS = [
  "01 - Adrar", "02 - Chlef", "03 - Laghouat", "04 - Oum El Bouaghi", "05 - Batna", 
  "06 - Béjaïa", "07 - Biskra", "08 - Béchar", "09 - Blida", "10 - Bouira", 
  "11 - Tamanrasset", "12 - Tébessa", "13 - Tlemcen", "14 - Tiaret", "15 - Tizi Ouzou", 
  "16 - Alger", "17 - Djelfa", "18 - Jijel", "19 - Sétif", "20 - Saïda", 
  "21 - Skikda", "22 - Sidi Bel Abbès", "23 - Annaba", "24 - Guelma", "25 - Constantine", 
  "26 - Médéa", "27 - Mostaganem", "28 - M'Sila", "29 - Mascara", "30 - Ouargla", 
  "31 - Oran", "32 - El Bayadh", "33 - Illizi", "34 - Bordj Bou Arréridj", "35 - Boumerdès", 
  "36 - El Tarf", "37 - Tindouf", "38 - Tissemsilt", "39 - El Oued", "40 - Khenchela", 
  "41 - Souk Ahras", "42 - Tipaza", "43 - Mila", "44 - Aïn Defla", "45 - Naâma", 
  "46 - Aïn Témouchent", "47 - Ghardaïa", "48 - Relizane", "49 - El M'Ghair", 
  "50 - El Meniaa", "51 - Ouled Djellal", "52 - Bordj Baji Mokhtar", "53 - Béni Abbès", 
  "54 - In Salah", "55 - In Guezzam", "56 - Touggourt", "57 - Djanet", "58 - El M'Gheir"
];

// --- Mock Database In-Memory Collections ---
let users = [
  {
    id: "user-1",
    email: "volunteer@sawaed.dz",
    name: "Yassine Benali",
    role: "VOLUNTEER",
    phone: "+213 555 12 34 56",
    wilaya: "16 - Alger",
    avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
    skills: ["First Aid", "Crisis Management", "Rescue Operations"],
    availability: "On-call / Weekends",
    points: 850,
    level: 4,
    badges: ["First Responder", "Forest Hero", "Silver Hearts"],
    joinedAt: new Date("2026-01-15T08:00:00.000Z"),
  },
  {
    id: "user-ngo",
    email: "association@sawaed.dz",
    name: "Algerian Green Shield NGO (الهلال الأخضر الجزائري)",
    role: "NGO",
    phone: "+213 21 45 67 89",
    wilaya: "15 - Tizi Ouzou",
    avatarUrl: "https://images.unsplash.com/photo-1573164713988-8665fc963095?w=150",
    joinedAt: new Date("2026-02-10T11:00:00.000Z"),
  },
  {
    id: "user-hospital",
    email: "mustapha.pacha@sawaed.dz",
    name: "CHUA Mustapha Pacha Hospital (مستشفى مصطفى باشا الجامعي)",
    role: "HOSPITAL",
    phone: "+213 21 23 45 67",
    wilaya: "16 - Alger",
    avatarUrl: "https://images.unsplash.com/photo-1584432810601-6a7f27a2362b?w=150",
    joinedAt: new Date("2026-01-01T09:00:00.000Z"),
  },
  {
    id: "user-founder",
    email: "entrepreneur@sawaed.dz",
    name: "Amel Mansouri",
    role: "STARTUP_FOUNDER",
    phone: "+213 770 99 88 77",
    wilaya: "31 - Oran",
    avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150",
    joinedAt: new Date("2026-03-05T14:00:00.000Z"),
  },
  {
    id: "user-mentor",
    email: "mentor@sawaed.dz",
    name: "Dr. Karim Zaki",
    role: "MENTOR",
    phone: "+213 661 22 33 44",
    wilaya: "25 - Constantine",
    avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
    joinedAt: new Date("2026-02-20T10:00:00.000Z"),
  }
];

let incidents = [
  {
    id: "inc-1",
    title: "Forest Fire Relief Campaign",
    description: "Support civil defense and local residents dealing with active fires in Yakouren forests. Coordinating supplies of water, masks, first-aid, and temporary shelters.",
    location: "Yakouren Forest Rim",
    wilaya: "15 - Tizi Ouzou",
    type: "Forest Fire",
    status: "DEPLOYED",
    reportedBy: "Saber Slimani (Local Coordinator)",
    reporterPhone: "+213 551 88 99 00",
    reportedAt: new Date("2026-06-20T10:00:00.000Z"),
    deployedVolunteers: 42,
  },
  {
    id: "inc-2",
    title: "Flood Preventive Barrier Assembly",
    description: "Assisting local municipality build sandbag dykes near the critical drainage canal to mitigate rising waters ahead of thunderstorm season.",
    location: "Sidi Maarouf Valley Approach",
    wilaya: "31 - Oran",
    type: "Flood Prep",
    status: "PENDING",
    reportedBy: "El-Hadi Redouane (Municipal Safety Lead)",
    reporterPhone: "+213 662 55 44 33",
    reportedAt: new Date("2026-06-20T13:30:00.000Z"),
    deployedVolunteers: 18,
  }
];

let bloodRequests = [
  {
    id: "blood-1",
    hospitalName: "CHUA Mustapha Pacha Hospital",
    bloodType: "O-",
    unitsNeeded: 6,
    wilaya: "16 - Alger",
    contactPhone: "+213 21 23 45 67 ext 112",
    status: "URGENT",
    details: "Emergency bypass patient. Extremely low stock of O negative.",
    createdAt: new Date("2026-06-20T11:15:00.000Z"),
  },
  {
    id: "blood-2",
    hospitalName: "EPH Dr. Benzerdjeb",
    bloodType: "A+",
    unitsNeeded: 12,
    wilaya: "13 - Tlemcen",
    contactPhone: "+213 43 21 54 86",
    status: "URGENT",
    details: "Post-accident multiple trauma support.",
    createdAt: new Date("2026-06-20T14:00:00.000Z"),
  }
];

let bloodDonors = [
  { id: "don-1", name: "Sofiane Touati", bloodType: "O-", wilaya: "16 - Alger", phone: "+213 552 11 22 33", lastDonated: "2026-03-10", isAvailable: true },
  { id: "don-2", name: "Ryma Kadem", bloodType: "A+", wilaya: "13 - Tlemcen", phone: "+213 770 41 42 43", lastDonated: "2026-04-05", isAvailable: true },
  { id: "don-3", name: "Mohamed Belkaïd", bloodType: "B+", wilaya: "31 - Oran", phone: "+213 661 50 60 70", lastDonated: "2026-05-18", isAvailable: true }
];

let events = [
  {
    id: "evt-1",
    title: "Green Algeria: 10,000 Cedar Oak Seedlings Campaign",
    description: "Join our grand reforestation effort in the heights of the Djurdjura Mountains. In partnership with the Forestry Commission. Transport, hydration, and guidance provided.",
    category: "TREE_PLANTING",
    date: "2026-06-25T07:30:00.000Z",
    location: "Tikjda Forestry Sector",
    wilaya: "10 - Bouira",
    organizerId: "user-ngo",
    registeredCount: 154,
    maxAttendees: 250,
    pointsReward: 100,
    createdAt: "2026-06-18T09:00:00.000Z",
  },
  {
    id: "evt-2",
    title: "Sidi Fredj Coastal Cleanup Drive",
    description: "A friendly community clean-up drive of Sidi Fredj beach borders. Helping preserve our Mediterranean coastlines ahead of summer holidays.",
    category: "CLEANUP",
    date: "2026-06-27T08:00:00.000Z",
    location: "Sidi Fredj West Beach",
    wilaya: "16 - Alger",
    organizerId: "user-ngo",
    registeredCount: 89,
    maxAttendees: 150,
    pointsReward: 60,
    createdAt: "2026-06-19T14:20:00.000Z",
  }
];

let courses = [
  {
    id: "crs-1",
    title: "Emergency First Responder Essentials (الإسعاف الأولي)",
    description: "Learn vital skills: CPR, wound care, fire evacuation response, and trauma stabilization. Fully tailored to civilian volunteer tasks across Algeria.",
    category: "SOFT_SKILLS",
    duration: "4 Hours",
    difficulty: "Beginner",
    certificate: true,
    lessons: [
      { id: "les-1-1", title: "Introduction & Golden Rules of Safety", duration: "12m", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4" },
      { id: "les-1-2", title: "CPR & Cardiac Emergencies", duration: "18m", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4" },
      { id: "les-1-3", title: "Choking & Breathing Interventions", duration: "15m", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4" },
      { id: "les-1-4", title: "Trauma Dressing & Transporting Injured People", duration: "25m", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4" }
    ],
  },
  {
    id: "crs-2",
    title: "AI & Remote Sensing for Disaster Management",
    description: "Leverage standard Python, satellite imaging APIs, and machine learning to map risk models (wildfires, flooding areas, soil erosion) dynamically.",
    category: "AI",
    duration: "8 Hours",
    difficulty: "Advanced",
    certificate: true,
    lessons: [
      { id: "les-2-1", title: "Satellite Data APIs in Algeria", duration: "20m", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4" },
      { id: "les-2-2", title: "Setting up Wildfire Risk Models", duration: "30m", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4" },
      { id: "les-2-3", title: "Computer Vision for Damage Assessment", duration: "25m", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4" }
    ],
  },
  {
    id: "crs-3",
    title: "Building Scalable Social Tech Startups in North Africa",
    description: "Navigate business registration models, local investment pipelines (ANADE, Algeria Venture), and design-thinking for community apps in Algeria.",
    category: "ENTREPRENEURSHIP",
    duration: "6 Hours",
    difficulty: "Intermediate",
    certificate: true,
    lessons: [
      { id: "les-3-1", title: "Legal Structures & Algeria Venture Pathways", duration: "22m", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4" },
      { id: "les-3-2", title: "Drafting the DZ Lean Canvas", duration: "35m", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4" },
      { id: "les-3-3", title: "Crowdsourced Funding Models", duration: "18m", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4" }
    ],
  }
];

let startupIdeas = [
  {
    id: "st-1",
    title: "AgriShield DZ",
    description: "IoT soil moisture networks combined with local SMS networks to warn farmers in semi-arid southern wilayas (such as Biskra & El Oued) of imminent drought and micro-climatic pest storms.",
    industry: "AgriTech",
    founderId: "user-founder",
    mentorId: "user-mentor",
    status: "MENTOR_ASSIGNED",
    pitchDeck: "https://templates.office.com/en-us/pitch-deck-for-startups-tm16401490",
    milestones: [
      { id: "m-1", title: "Algeria Venture Cohort Admission", status: "done", date: "2026-04-10" },
      { id: "m-2", title: "Deploy Hardware Sandbox in Biskra Oasis", status: "pending", date: "2026-07-20" },
      { id: "m-3", title: "Seed Capital Investment Pitch", status: "pending", date: "2026-10-01" }
    ],
    createdAt: new Date("2026-03-12T10:00:00.000Z"),
    updatedAt: new Date("2026-03-12T10:00:00.000Z"),
  }
];

let userCourseHistory: { userId: string; courseId: string; completedLessons: string[]; isFinished: boolean }[] = [
  { userId: "user-1", courseId: "crs-1", completedLessons: ["les-1-1", "les-1-2"], isFinished: false }
];

let notifications = [
  {
    id: "not-1",
    userId: "user-1",
    title: "⚠️ Wildfire Emergency Alert in Yakouren",
    message: "Critical: Civil protection announces immediate mobilization for fire relief. All first-aid certified volunteers in Tizi Ouzou & Alger, please review the Deployment Action plan.",
    type: "EMERGENCY",
    isRead: false,
    createdAt: new Date("2026-06-20T10:05:00.000Z")
  },
  {
    id: "not-2",
    userId: "user-1",
    title: "🎉 Badge Awarded: Silver Hearts",
    message: "Congratulations! You have been awarded the 'Silver Hearts' badge for contributing blood in Mustapha Pacha hospital and registering event assistance.",
    type: "GAMIFICATION",
    isRead: false,
    createdAt: new Date("2026-06-19T18:00:00.000Z")
  }
];

// --- Initialize Gemini Client (lazy-loaded as requested) ---
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    // Note: Do not crash if key is missing, handle gracefully to keep app live in offline / keyless testing
    aiClient = new GoogleGenAI({
      apiKey: key || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// --- EXPRESS ENDPOINTS ---

// All API responses use standard JSON and clear error handling

// 1. Get initial shared environment data
app.get("/api/environment", (req, res) => {
  res.json({
    wilayas: ALGERIAN_WILAYAS,
    rolesList: ["VOLUNTEER", "NGO", "HOSPITAL", "TRAINER", "MENTOR", "STARTUP_FOUNDER", "ADMIN", "SUPER_ADMIN"],
    geminiConfigured: !!process.env.GEMINI_API_KEY
  });
});

// 2. Auth Simulators
app.post("/api/auth/login", (req, res) => {
  const { email } = req.body;
  const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (user) {
    res.json({ success: true, user });
  } else {
    // If not found, let's auto-register them as a Volunteer by default for smooth user experience!
    const newUser = {
      id: "user-" + Date.now(),
      email: email,
      name: email.split("@")[0].toUpperCase(),
      role: "VOLUNTEER",
      phone: "+213 555-00-00-00",
      wilaya: "16 - Alger",
      avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
      skills: ["General Volunteer", "First Aid"],
      availability: "Weekends",
      points: 100,
      level: 1,
      badges: ["Young recruit"],
      joinedAt: new Date(),
    };
    users.push(newUser);
    res.json({ success: true, user: newUser });
  }
});

app.post("/api/auth/update-profile", (req, res) => {
  const { id, name, role, phone, wilaya, skills, availability } = req.body;
  const idx = users.findIndex(u => u.id === id);
  if (idx !== -1) {
    users[idx] = {
      ...users[idx],
      name: name || users[idx].name,
      role: role || users[idx].role,
      phone: phone || users[idx].phone,
      wilaya: wilaya || users[idx].wilaya,
      skills: skills || users[idx].skills,
      availability: availability || users[idx].availability
    };
    res.json({ success: true, user: users[idx] });
  } else {
    res.status(404).json({ error: "User not found" });
  }
});

// 3. Incidents Operations
app.get("/api/incidents", (req, res) => {
  res.json(incidents);
});

app.post("/api/incidents", (req, res) => {
  const { title, description, location, wilaya, type, reportedBy, reporterPhone } = req.body;
  if (!title || !description || !wilaya) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  const newInc = {
    id: "inc-" + Date.now(),
    title,
    description,
    location: location || "Unreported specific address",
    wilaya,
    type: type || "General Assist",
    status: "PENDING" as const,
    reportedBy: reportedBy || "Anonyme Volunteer",
    reporterPhone: reporterPhone || "N/A",
    reportedAt: new Date(),
    deployedVolunteers: 0
  };
  incidents.unshift(newInc);

  // Auto create emergency notification to active users in that same Wilaya!
  users.forEach((u) => {
    if (u.wilaya === wilaya || u.id === "user-1") {
      notifications.unshift({
        id: "not-" + Date.now() + Math.random(),
        userId: u.id,
        title: `🚨 EMERGENCY Alert in ${wilaya}`,
        message: `New Incident Reported: "${title}" in ${location}. Immediate support needed for local Civil Guard rescue!`,
        type: "EMERGENCY",
        isRead: false,
        createdAt: new Date()
      });
    }
  });

  res.json({ success: true, incident: newInc });
});

app.post("/api/incidents/deploy", (req, res) => {
  const { incidentId, amount } = req.body;
  const inc = incidents.find(i => i.id === incidentId);
  if (inc) {
    inc.deployedVolunteers += (amount || 1);
    inc.status = "DEPLOYED";
    res.json({ success: true, incident: inc });
  } else {
    res.status(404).json({ error: "Incident not found" });
  }
});

app.post("/api/incidents/resolve", (req, res) => {
  const { incidentId } = req.body;
  const inc = incidents.find(i => i.id === incidentId);
  if (inc) {
    inc.status = "RESOLVED";
    res.json({ success: true, incident: inc });
  } else {
    res.status(404).json({ error: "Incident not found" });
  }
});

// 4. Blood Requests / Match
app.get("/api/blood/requests", (req, res) => {
  res.json(bloodRequests);
});

app.post("/api/blood/requests", (req, res) => {
  const { hospitalName, bloodType, unitsNeeded, wilaya, contactPhone, details } = req.body;
  if (!hospitalName || !bloodType || !unitsNeeded || !wilaya) {
    return res.status(400).json({ error: "Missing field parameter" });
  }
  const newReq = {
    id: "blood-" + Date.now(),
    hospitalName,
    bloodType,
    unitsNeeded: Number(unitsNeeded),
    wilaya,
    contactPhone,
    status: "URGENT" as const,
    details: details || "Immediate emergency needed",
    createdAt: new Date()
  };
  bloodRequests.unshift(newReq);
  res.json({ success: true, bloodRequest: newReq });
});

app.get("/api/blood/donors", (req, res) => {
  res.json(bloodDonors);
});

app.post("/api/blood/donors", (req, res) => {
  const { name, bloodType, wilaya, phone } = req.body;
  const newDon = {
    id: "don-" + Date.now(),
    name,
    bloodType,
    wilaya,
    phone,
    lastDonated: new Date().toISOString().split('T')[0],
    isAvailable: true
  };
  bloodDonors.push(newDon);
  res.json({ success: true, donor: newDon });
});

// 5. Community Events
app.get("/api/events", (req, res) => {
  res.json(events);
});

app.post("/api/events", (req, res) => {
  const { title, description, category, date, location, wilaya, organizerId, pointsReward } = req.body;
  if (!title || !description || !date || !wilaya) {
    return res.status(400).json({ error: "Missing required field params" });
  }
  const newEvt = {
    id: "evt-" + Date.now(),
    title,
    description,
    category: category || "CHARITY",
    date: new Date(date).toISOString(),
    location: location || "TBD Address",
    wilaya,
    organizerId: organizerId || "user-ngo",
    registeredCount: 0,
    maxAttendees: 200,
    pointsReward: Number(pointsReward || 50),
    createdAt: new Date().toISOString()
  };
  events.unshift(newEvt);
  res.json({ success: true, event: newEvt });
});

app.post("/api/events/register", (req, res) => {
  const { id: eventId, userId } = req.body;
  const evt = events.find(e => e.id === eventId);
  if (evt) {
    evt.registeredCount += 1;
    // Reward points to volunteer profile who registered
    if (userId) {
      const vol = users.find(u => u.id === userId);
      if (vol) {
        vol.points = (vol.points || 0) + evt.pointsReward;
        if (vol.points > 1000) vol.level = 5;
        else if (vol.points > 500) vol.level = 3;
        
        // Add a notification for point reward
        notifications.unshift({
          id: "not-reward-" + Date.now(),
          userId,
          title: `🌟 Registered for "${evt.title}"`,
          message: `Success! You enrolled. Algerian community gains solidarity, and you won +${evt.pointsReward} Sawaed Points!`,
          type: "GAMIFICATION",
          isRead: false,
          createdAt: new Date()
        });
      }
    }
    res.json({ success: true, event: evt });
  } else {
    res.status(404).json({ error: "Event not found" });
  }
});

// 6. Youth Academy
app.get("/api/academy/courses", (req, res) => {
  res.json(courses);
});

app.get("/api/academy/progress/:userId", (req, res) => {
  const { userId } = req.params;
  const userProg = userCourseHistory.filter(p => p.userId === userId);
  res.json(userProg);
});

app.post("/api/academy/progress", (req, res) => {
  const { userId, courseId, lessonId } = req.body;
  let rec = userCourseHistory.find(p => p.userId === userId && p.courseId === courseId);
  const crs = courses.find(c => c.id === courseId);
  
  if (!rec) {
    rec = {
      userId,
      courseId,
      completedLessons: [lessonId],
      isFinished: false
    };
    userCourseHistory.push(rec);
  } else {
    if (!rec.completedLessons.includes(lessonId)) {
      rec.completedLessons.push(lessonId);
    }
  }

  if (crs && rec.completedLessons.length === crs.lessons.length) {
    rec.isFinished = true;
    
    // Reward badging + certificate!
    const user = users.find(u => u.id === userId);
    if (user) {
      user.points = (user.points || 0) + 150;
      if (!user.badges.includes("Academy Scholar")) {
        user.badges.push("Academy Scholar");
      }
      notifications.unshift({
        id: "not-cert-" + Date.now(),
        userId,
        title: `🎓 Graduation Certificate Earned!`,
        message: `Outstanding job! You completed "${crs.title}". Download your official DZ Academy certificate and added +150 points.`,
        type: "ACADEMY",
        isRead: false,
        createdAt: new Date()
      });
    }
  }

  res.json({ success: true, progress: rec });
});

// 7. Startup Incubator
app.get("/api/startups", (req, res) => {
  res.json(startupIdeas);
});

app.post("/api/startups", (req, res) => {
  const { title, description, industry, founderId } = req.body;
  if (!title || !description) {
    return res.status(400).json({ error: "Missing required inputs" });
  }
  const newSt = {
    id: "st-" + Date.now(),
    title,
    description,
    industry: industry || "Tech For Good",
    founderId: founderId || "user-founder",
    mentorId: "user-mentor", // Auto assignment for testing ease
    status: "SUBMITTED" as const,
    pitchDeck: "",
    milestones: [
      { id: "m-new-1", title: "Idea Validation with Dr. Karim Zaki", status: "pending", date: "2026-07-01" },
      { id: "m-new-2", title: "Drafting Business Model Proposal", status: "pending", date: "2026-08-15" }
    ],
    createdAt: new Date(),
    updatedAt: new Date()
  };
  startupIdeas.push(newSt);
  res.json({ success: true, startup: newSt });
});

// Update Milestones
app.post("/api/startups/milestone", (req, res) => {
  const { startupId, milestoneId, status } = req.body;
  const project = startupIdeas.find(s => s.id === startupId);
  if (project) {
    const mile = project.milestones.find((m: any) => m.id === milestoneId);
    if (mile) {
      mile.status = status;
      project.updatedAt = new Date();
      res.json({ success: true, startup: project });
    } else {
      res.status(404).json({ error: "Milestone not found" });
    }
  } else {
    res.status(404).json({ error: "Startup project not found" });
  }
});

// 8. Notifications helper
app.get("/api/notifications/:userId", (req, res) => {
  const { userId } = req.params;
  const list = notifications.filter(n => n.userId === userId);
  res.json(list);
});

app.post("/api/notifications/read", (req, res) => {
  const { notificationId } = req.body;
  const n = notifications.find(not => not.id === notificationId);
  if (n) {
    n.isRead = true;
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Notification not found" });
  }
});

// 9. AI Copilot Agent powered by server-side Gemini 3.5 Flash
app.post("/api/ai/copilot", async (req, res) => {
  const { prompt, option, extraContext } = req.body;

  let systemPrompt = `You are "Sawaed Copilot" (ساعد), the expert AI humanitarian companion on the Sawaed DZ national volunteer network of Algeria.
Your goal is to provide excellent advisor feedback matching the Algerian demographic, culture, wilayas, and economy.
You address users in bilingual English-Arabic or French-Arabic when appropriate, with absolute elegance, warmth, and encouraging volunteer/entrepreneurial spirit.

Choose output style based on options:
- "career": Offer custom civic volunteer guidance or training modules to match their skills.
- "volunteer": Suggest volunteer events, campaigns, or actions they can take across Algeria.
- "startup": Perform deep, structural SWOT analysis, local market pathways inside Algeria, the Algeria Venture pathway, ANADE benefits, and key startup milestones.
- "emergency": Share practical, critical community support guidance, civil protection rescue guidelines, or localized coordination protocols for floods, fires, or medical alerts.
Translate all advice clearly into beautiful, readable markdown points. Never output raw JSON. Always sound like an expert advisor.`;

  let userPrompt = prompt || "How can I help Algerians today through the Sawaed platform?";

  if (option === "career") {
    userPrompt = `The user possesses these skills/background: "${extraContext || "General Civic support"}". Outline an excellent personalized career track or training courses on our Academy platform with recommended badges.`;
  } else if (option === "volunteer") {
    userPrompt = `Suggest highly impactful Algerian volunteer actions & events based on these interests: "${extraContext}". Mention specific Algerian actions like planting cedar-oaks in Chréa national park or supporting cleanups in Algiers or Oran.`;
  } else if (option === "startup") {
    userPrompt = `Analyze this startup idea for the Algerian ecosystem:
Title/Context: "${extraContext}"
Provide:
1. Local market feasibility & Algeria Venture alignment.
2. Suggested 3 key Milestones.
3. Mentoring recommendations.
4. Social Impact potential.`;
  } else if (option === "emergency") {
    userPrompt = `Formulate standard humanitarian & first-aid advice for this immediate scenario: "${extraContext}". Match standard Civil Defense (الحماية المدنية) protocols.`;
  }

  // Check if API key is active.
  if (!process.env.GEMINI_API_KEY) {
    // If not active, return a beautiful smart mock simulation of the copilot response
    const smartFallbacks: Record<string, string> = {
      career: `### *Sawaed Copilot (سند الجزائري)*\n\nBased on your background in **${extraContext || "Civic Action"}**, here is your optimized volunteer development track in Sawaed DZ:\n\n1. **Core Pathway: Emergency Response Specialist**\n   - Target Course: *Emergency First Responder Essentials*\n   - Target Badge: **First Responder Medal** and **Silver Hearts Badge**\n\n2. **Skills Expansion**\n   - Engage in regional logistics & mapping support using AI for satellite sensing during high fire alert season (July–September).\n\n*Note: To connect the fully live Google Gemini AI insights engine for bespoke analyses, configure your \`GEMINI_API_KEY\` in the workspace secrets.*`,
      volunteer: `### *Solidarity Insights (سواعد الخير)*\n\nWe matched your interest in **${extraContext || "Green Campaigns"}** with excellent physical volunteer operations in Algeria:\n\n- **Project Green Dam Reborn (السد الأخضر)**: Engage in restoration, planting drought-resistant pine and wild olive trees in semi-arid zones like Djelfa & M'Sila.\n- **Sidi Fredj & Boumerdès Coast Recovery**: Coordinate with local NGOs to lead coastal preservation workshops for teenagers during weekend holidays.\n\n*Note: Connect Google Gemini API dynamically by populating \`GEMINI_API_KEY\` in the workspace settings.*`,
      startup: `### *Incubator Mentor Insight (Sawaed Advisor)*\n\nAnalyzing **${extraContext || "Tech Idea"}** for social tech incubator track in Algiers & Oran:\n\n1. **Ecosystem Feasibility**: Algeria Venture & ANADE funding can grant high-level R&D credits for social innovation. Ideal match for the *AgriTech / CleanTech* categories.\n2. **Suggested Milestones**:\n   - *Milestone 1*: Validation cohort entry and mentorship alignment with Dr. Karim Zaki.\n   - *Milestone 2*: Localized sandbox tests in Algerian Wilayas (e.g. Adrar or Biskra for Agritech).\n   - *Milestone 3*: Certification by the national Mini-Startup Label commission.\n\n*Note: Add \`GEMINI_API_KEY\` to your secrets panel to unleash the full analysis power of Gemini Flash.*`,
      emergency: `### *Civil Protection Emergency Plan (الحماية المدنية)*\n\nCritical guidelines for **${extraContext || "Emergency Relief"}**:\n\n- **Protocol 1**: Call National Civil Protection immediately via **14** or Medical Emergency **190**.\n- **Protocol 2**: Mobilize nearby volunteers through the **Sawaed DZ Geolocation matching broadcast**.\n- **Protocol 3**: Establish safe collection zones or localized hydration sectors away from high-temperature forest limits.\n\n*Note: Configure \`GEMINI_API_KEY\` to generate dynamic AI guidelines for sudden incidents.*`
    };

    const dummyVal = smartFallbacks[option as string] || `Hello! I'm ready to advise you on how to empower Algeria's civic society. Build volunteer circles, submit startup oases, or look for blood donations. Configure \`GEMINI_API_KEY\` in settings to chat live with AI!`;
    return res.json({ text: dummyVal });
  }

  try {
    const ai = getGeminiClient();
    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      }
    });

    res.json({ text: result.text || "Empty response from advisor engine." });
  } catch (err: any) {
    console.error("Gemini API call failed:", err);
    res.status(500).json({ error: "Sawaed Copilot failed: " + err.message });
  }
});

// Admin Stats Endpoint
app.get("/api/admin/metrics", (req, res) => {
  const volunteerCount = users.filter(u => u.role === "VOLUNTEER").length;
  const ngoCount = users.filter(u => u.role === "NGO").length;
  const hospitalCount = users.filter(u => u.role === "HOSPITAL").length;
  const activeIncidents = incidents.filter(i => i.status !== "RESOLVED").length;
  const completedIncidents = incidents.filter(i => i.status === "RESOLVED").length;
  const bloodUnitsUrgent = bloodRequests.filter(b => b.status === "URGENT").reduce((acc, current) => acc + current.unitsNeeded, 0);

  // High quality stats
  res.json({
    totals: {
      users: users.length,
      volunteers: volunteerCount,
      ngos: ngoCount,
      hospitals: hospitalCount,
      activeIncidents,
      completedIncidents,
      bloodUnitsUrgent,
      registeredEvents: events.reduce((acc, cur) => acc + cur.registeredCount, 0)
    },
    wilayaDistribution: [
      { name: "Alger", count: 420 },
      { name: "Tizi Ouzou", count: 215 },
      { name: "Oran", count: 180 },
      { name: "Constantine", count: 110 },
      { name: "Tlemcen", count: 75 }
    ]
  });
});

// App routing and static file rendering code
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // Mount Vite's dev middlewares
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SAWAED DZ] Server is booting live on port ${PORT}`);
  });
}

startServer();
