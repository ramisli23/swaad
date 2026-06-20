export type UserRole = 
  | "VOLUNTEER"
  | "NGO"
  | "HOSPITAL"
  | "TRAINER"
  | "MENTOR"
  | "STARTUP_FOUNDER"
  | "ADMIN"
  | "SUPER_ADMIN";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  wilaya: string;
  avatarUrl?: string;
  skills?: string[];
  availability?: string;
  points?: number;
  level?: number;
  badges?: string[];
  joinedAt: string;
}

export type IncidentStatus = "PENDING" | "DEPLOYED" | "RESOLVED";

export interface Incident {
  id: string;
  title: string;
  description: string;
  location: string;
  wilaya: string;
  type: string;
  status: IncidentStatus;
  reportedBy: string;
  reporterPhone: string;
  reportedAt: string;
  deployedVolunteers: number;
}

export type BloodRequestStatus = "URGENT" | "FULFILLED" | "CLOSED";

export interface BloodRequest {
  id: string;
  hospitalName: string;
  bloodType: string;
  unitsNeeded: number;
  wilaya: string;
  contactPhone: string;
  status: BloodRequestStatus;
  details?: string;
  createdAt: string;
}

export interface BloodDonor {
  id: string;
  name: string;
  bloodType: string;
  wilaya: string;
  phone: string;
  lastDonated: string;
  isAvailable: boolean;
}

export type EventCategory = "TREE_PLANTING" | "CLEANUP" | "CHARITY" | "TRAINING" | "EMERGENCY";

export interface VolunteerEvent {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  date: string;
  location: string;
  wilaya: string;
  organizerId: string;
  registeredCount: number;
  maxAttendees?: number;
  pointsReward: number;
  createdAt: string;
}

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  videoUrl: string;
}

export type CourseCategory = "PROGRAMMING" | "AI" | "ENTREPRENEURSHIP" | "MARKETING" | "SOFT_SKILLS";

export interface Course {
  id: string;
  title: string;
  description: string;
  category: CourseCategory;
  lessons: Lesson[];
  duration: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  certificate: boolean;
}

export interface CourseProgress {
  userId: string;
  courseId: string;
  completedLessons: string[];
  isFinished: boolean;
}

export interface Milestone {
  id: string;
  title: string;
  status: "pending" | "done";
  date: string;
}

export type StartupStatus = "SUBMITTED" | "MENTOR_ASSIGNED" | "MILESTONE_ACTIVE" | "INVESTOR_MATCHED" | "GRADUATED";

export interface StartupProject {
  id: string;
  title: string;
  description: string;
  industry: string;
  founderId: string;
  mentorId?: string;
  status: StartupStatus;
  milestones: Milestone[];
  pitchDeck?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "EMERGENCY" | "EVENT" | "ACADEMY" | "STARTUP" | "BLOOD" | "GAMIFICATION";
  isRead: boolean;
  createdAt: string;
}

export interface GlobalMetrics {
  totals: {
    users: number;
    volunteers: number;
    ngos: number;
    hospitals: number;
    activeIncidents: number;
    completedIncidents: number;
    bloodUnitsUrgent: number;
    registeredEvents: number;
  };
  wilayaDistribution: Array<{ name: string; count: number }>;
}
