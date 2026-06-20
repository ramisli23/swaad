import React, { useState, useEffect } from "react";
import { Language, translations } from "../translations";
import { 
  User, Incident, BloodRequest, BloodDonor, VolunteerEvent, 
  Course, CourseProgress, StartupProject, Notification, GlobalMetrics 
} from "../types";
import { 
  ShieldAlert, Heart, Sprout, Award, Rocket, Sparkles, BookOpen, 
  Settings, Users, Volume2, Search, PlusCircle, CheckCircle2, Video, 
  FileText, ArrowUpRight, BarChart3, Medal, HelpCircle, Activity,
  Download, Send, Landmark
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

interface MainDashboardProps {
  language: Language;
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  incidents: Incident[];
  setIncidents: React.Dispatch<React.SetStateAction<Incident[]>>;
  bloodRequests: BloodRequest[];
  setBloodRequests: React.Dispatch<React.SetStateAction<BloodRequest[]>>;
  bloodDonors: BloodDonor[];
  setBloodDonors: React.Dispatch<React.SetStateAction<BloodDonor[]>>;
  events: VolunteerEvent[];
  setEvents: React.Dispatch<React.SetStateAction<VolunteerEvent[]>>;
  courses: Course[];
  userProgressList: CourseProgress[];
  setUserProgressList: React.Dispatch<React.SetStateAction<CourseProgress[]>>;
  startups: StartupProject[];
  setStartups: React.Dispatch<React.SetStateAction<StartupProject[]>>;
  triggerNotification: (title: string, message: string, type: any) => void;
}

export default function MainDashboard({
  language,
  currentUser,
  setCurrentUser,
  incidents,
  setIncidents,
  bloodRequests,
  setBloodRequests,
  bloodDonors,
  setBloodDonors,
  events,
  setEvents,
  courses,
  userProgressList,
  setUserProgressList,
  startups,
  setStartups,
  triggerNotification
}: MainDashboardProps) {
  const t = translations[language];
  const [activeTab, setActiveTab] = useState<string>("overview");

  // --- Search/Filter States ---
  const [selectedWilayaFilter, setSelectedWilayaFilter] = useState<string>("");
  const [selectedBloodTypeFilter, setSelectedBloodTypeFilter] = useState<string>("");

  // --- Form Insertion States ---
  // A. Incident Form
  const [newIncidentTitle, setNewIncidentTitle] = useState("");
  const [newIncidentDesc, setNewIncidentDesc] = useState("");
  const [newIncidentWilaya, setNewIncidentWilaya] = useState("16 - Alger");
  const [newIncidentLocation, setNewIncidentLocation] = useState("");
  const [newIncidentType, setNewIncidentType] = useState("Wildfire Response");
  const [isSubmitIncidentLoading, setIsSubmitIncidentLoading] = useState(false);

  // B. Blood Request Form
  const [newBloodHospital, setNewBloodHospital] = useState("");
  const [newBloodType, setNewBloodType] = useState("O-");
  const [newBloodUnits, setNewBloodUnits] = useState(2);
  const [newBloodWilaya, setNewBloodWilaya] = useState("16 - Alger");
  const [newBloodPhone, setNewBloodPhone] = useState("");
  const [newBloodDetails, setNewBloodDetails] = useState("");

  // C. Blood Donor Signup Form
  const [donorSelfBlood, setDonorSelfBlood] = useState("O-");
  const [donorSelfWilaya, setDonorSelfWilaya] = useState("16 - Alger");
  const [donorSelfPhone, setDonorSelfPhone] = useState("");
  const [donorSelfName, setDonorSelfName] = useState("");

  // D. Event Creation Form (NGO Only)
  const [newEvtTitle, setNewEvtTitle] = useState("");
  const [newEvtDesc, setNewEvtDesc] = useState("");
  const [newEvtCategory, setNewEvtCategory] = useState<any>("TREE_PLANTING");
  const [newEvtDate, setNewEvtDate] = useState("");
  const [newEvtLocation, setNewEvtLocation] = useState("");
  const [newEvtWilaya, setNewEvtWilaya] = useState("16 - Alger");

  // E. Startup Pitch Form (Founder Only)
  const [newStTitle, setNewStTitle] = useState("");
  const [newStDesc, setNewStDesc] = useState("");
  const [newStIndustry, setNewStIndustry] = useState("AgriTech");

  // F. Sawaed Copilot Chat States
  const [aiOption, setAiOption] = useState<string>("career");
  const [aiExtra, setAiExtra] = useState<string>("");
  const [chatLog, setChatLog] = useState<Array<{ sender: "user" | "ai"; text: string }>>([
    { sender: "ai", text: "Marhaban! (مرحباً) I'm **Sawaed Copilot (سند)**, your AI civic advisor. Select a guidance card above or type below to analyze project ideas, get emergency action steps, or tailored training pathways." }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // G. Active Academic lesson player context
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [academyCertModal, setAcademyCertModal] = useState<string | null>(null);

  // H. Administrative Metrics
  const [dashboardMetrics, setDashboardMetrics] = useState<GlobalMetrics | null>(null);

  useEffect(() => {
    fetchMetrics();
  }, [incidents, bloodRequests, events, currentUser]);

  const fetchMetrics = async () => {
    try {
      const r = await fetch("/api/admin/metrics");
      if (r.ok) {
        const d = await r.json();
        setDashboardMetrics(d);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- ACTIONS ---

  // 1. Submit Emergency Incident
  const handleSubmitIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIncidentTitle || !newIncidentDesc) return;
    setIsSubmitIncidentLoading(true);

    try {
      const response = await fetch("/api/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newIncidentTitle,
          description: newIncidentDesc,
          location: newIncidentLocation || "General region",
          wilaya: newIncidentWilaya,
          type: newIncidentType,
          reportedBy: currentUser ? currentUser.name : "Anonymous Alert Desk",
          reporterPhone: currentUser?.phone || "+213 555-00-00-00",
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setIncidents(prev => [data.incident, ...prev]);
        triggerNotification(
          "🚨 " + newIncidentTitle,
          `Emergency broadcasted to standard first-responders of ${newIncidentWilaya}. Coordinate active relief paths.`,
          "EMERGENCY"
        );
        // Reset state
        setNewIncidentTitle("");
        setNewIncidentDesc("");
        setNewIncidentLocation("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitIncidentLoading(false);
    }
  };

  // 1b. Deploy Volunteers to an Active Incident (Admin / NGO / volunteer role)
  const handleDeployIncident = async (incId: string) => {
    try {
      const r = await fetch("/api/incidents/deploy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ incidentId: incId, amount: 6 }),
      });
      if (r.ok) {
        const updated = await r.json();
        setIncidents(prev => prev.map(i => i.id === incId ? updated.incident : i));
        triggerNotification(
          "✊ Assistance Dispatched",
          "6 additional Sawaed responders have successfully logged deployment to this zone.",
          "EMERGENCY"
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 1c. Resolve Incident
  const handleResolveIncident = async (incId: string) => {
    try {
      const r = await fetch("/api/incidents/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ incidentId: incId }),
      });
      if (r.ok) {
        const u = await r.json();
        setIncidents(prev => prev.map(i => i.id === incId ? u.incident : i));
        triggerNotification(
          "✅ Situation Stabilized",
          "Excellent task execution. The civil guard has registered the hazard as resolved.",
          "EMERGENCY"
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 2. Submit Blood Request
  const handleSubmitBloodRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBloodHospital || !newBloodPhone) return;

    try {
      const response = await fetch("/api/blood/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hospitalName: newBloodHospital,
          bloodType: newBloodType,
          unitsNeeded: newBloodUnits,
          wilaya: newBloodWilaya,
          contactPhone: newBloodPhone,
          details: newBloodDetails,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setBloodRequests(prev => [data.bloodRequest, ...prev]);
        triggerNotification(
          "🩸 Blood Request Published",
          `Urgent ask for ${newBloodType} published on Algerian network. Match matching donors immediately.`,
          "BLOOD"
        );
        setNewBloodHospital("");
        setNewBloodPhone("");
        setNewBloodDetails("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 3. Register as a Donor Self-service
  const handleDonorRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!donorSelfName || !donorSelfPhone) return;

    try {
      const response = await fetch("/api/blood/donors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: donorSelfName,
          bloodType: donorSelfBlood,
          wilaya: donorSelfWilaya,
          phone: donorSelfPhone,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setBloodDonors(prev => [...prev, data.donor]);
        triggerNotification(
          "❤️ Registered Blood Donor",
          "You have logged yourself as an active lifesaving donor on Sawaed DZ. Algerian health system salutes you!",
          "BLOOD"
        );
        setDonorSelfName("");
        setDonorSelfPhone("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 4. Create NGO Civil Event
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvtTitle || !newEvtDesc || !newEvtDate) return;

    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newEvtTitle,
          description: newEvtDesc,
          category: newEvtCategory,
          date: newEvtDate,
          location: newEvtLocation,
          wilaya: newEvtWilaya,
          organizerId: currentUser ? currentUser.id : "user-ngo",
          pointsReward: newEvtCategory === "TREE_PLANTING" ? 100 : 50,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setEvents(prev => [data.event, ...prev]);
        triggerNotification(
          "🌱 New Event: " + newEvtTitle,
          `Civic campaign created. Registrations now open for residents in the wilaya of ${newEvtWilaya}!`,
          "EVENT"
        );
        setNewEvtTitle("");
        setNewEvtDesc("");
        setNewEvtLocation("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 4b. Register Volunteer for Campaign
  const handleRegisterForEvent = async (eventId: string) => {
    if (!currentUser) return;
    try {
      const response = await fetch("/api/events/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: eventId, userId: currentUser.id }),
      });
      if (response.ok) {
        const data = await response.json();
        setEvents(prev => prev.map(e => e.id === eventId ? { ...e, registeredCount: data.event.registeredCount } : e));
        
        // Refresh local points immediately
        const pointsAdded = data.event.pointsReward;
        const updatedUser = { 
          ...currentUser, 
          points: (currentUser.points || 0) + pointsAdded,
          level: (currentUser.points || 0) + pointsAdded > 1000 ? 5 : (currentUser.points || 0) + pointsAdded > 500 ? 3 : currentUser.level
        };
        setCurrentUser(updatedUser);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 5. Submit Startup Project
  const handleCreateStartup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStTitle || !newStDesc) return;

    try {
      const r = await fetch("/api/startups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newStTitle,
          description: newStDesc,
          industry: newStIndustry,
          founderId: currentUser?.id || "user-founder",
        }),
      });

      if (r.ok) {
        const data = await r.json();
        setStartups(prev => [...prev, data.startup]);
        triggerNotification(
          "🚀 Startup Pitch Submitted",
          `Congratulations! "${newStTitle}" registered. Mentorship & ANADE compliance reviews initialized.`,
          "STARTUP"
        );
        setNewStTitle("");
        setNewStDesc("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 5b. Update Startup Milestone
  const handleMilestoneToggle = async (startupId: string, milestoneId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "done" ? "pending" : "done";
    try {
      const response = await fetch("/api/startups/milestone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startupId, milestoneId, status: nextStatus }),
      });
      if (response.ok) {
        const u = await response.json();
        setStartups(prev => prev.map(s => s.id === startupId ? u.startup : s));
        triggerNotification(
          "🎯 Milestone Updated",
          "Excellent progress tracking. Keep hitting social business indices!",
          "STARTUP"
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 6. Complete Academy Lesson Progress
  const handleCompleteLessonProgress = async (courseId: string, lessonId: string) => {
    if (!currentUser) return;
    try {
      const r = await fetch("/api/academy/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id, courseId, lessonId }),
      });

      if (r.ok) {
        const d = await r.json();
        // Update local progress lists
        setUserProgressList(prev => {
          const exists = prev.find(p => p.courseId === courseId);
          if (exists) {
            return prev.map(p => p.courseId === courseId 
              ? { 
                  ...p, 
                  completedLessons: d.progress.completedLessons, 
                  isFinished: d.progress.isFinished 
                } 
              : p
            );
          } else {
            return [...prev, { userId: currentUser.id, courseId, completedLessons: [lessonId], isFinished: false }];
          }
        });

        // Trigger graduation certificate modal if course is completed
        const crs = courses.find(c => c.id === courseId);
        if (crs && d.progress.completedLessons.length === crs.lessons.length) {
          setAcademyCertModal(crs.title);
          // Update user badges and points locally
          const updatedUser = {
            ...currentUser,
            points: (currentUser.points || 0) + 150,
            badges: [...(currentUser.badges || []), "Academy Scholar"]
          };
          setCurrentUser(updatedUser);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 7. Sawaed Copilot AI Handler
  const handleSawaedAIQuery = async (e?: React.FormEvent, directContext?: string, optionOverride?: string) => {
    if (e) e.preventDefault();
    
    const contextStr = directContext || aiExtra || chatInput;
    if (!contextStr && !prompt) return;

    const finalOption = optionOverride || aiOption;
    const finalPrompt = chatInput || `Give me advice for ${finalOption}: "${contextStr}"`;

    // Append user message
    setChatLog(prev => [...prev, { sender: "user", text: finalPrompt }]);
    setChatInput("");
    setAiLoading(true);

    try {
      const r = await fetch("/api/ai/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: finalPrompt,
          option: finalOption,
          extraContext: contextStr
        })
      });

      if (r.ok) {
        const d = await r.json();
        setChatLog(prev => [...prev, { sender: "ai", text: d.text }]);
      } else {
        setChatLog(prev => [...prev, { sender: "ai", text: "⚠️ Copilot was unable to load live context. Please verify connectivity or check the log console." }]);
      }
    } catch (err: any) {
      console.error(err);
      setChatLog(prev => [...prev, { sender: "ai", text: "🤖 Sawaed error: Busy servers. Please try again later." }]);
    } finally {
      setAiLoading(false);
    }
  };

  // Pre-load prompt template helpers
  const triggerAiTemplate = (option: string, extra: string) => {
    setAiOption(option);
    setAiExtra(extra);
    handleSawaedAIQuery(undefined, extra, option);
  };

  // Helper calculation
  const getProgressPercentage = (courseId: string) => {
    const prog = userProgressList.find(p => p.courseId === courseId);
    const crs = courses.find(c => c.id === courseId);
    if (!prog || !crs) return 0;
    return Math.round((prog.completedLessons.length / crs.lessons.length) * 100);
  };

  const isLessonCompleted = (courseId: string, lessonId: string) => {
    const prog = userProgressList.find(p => p.courseId === courseId);
    return prog ? prog.completedLessons.includes(lessonId) : false;
  };

  // Filter lists based on selected territory or query
  const filteredIncidents = incidents.filter(i => {
    const matchRegion = !selectedWilayaFilter || i.wilaya === selectedWilayaFilter;
    return matchRegion;
  });

  const filteredBloodRequests = bloodRequests.filter(b => {
    const matchRegion = !selectedWilayaFilter || b.wilaya === selectedWilayaFilter;
    const matchBlood = !selectedBloodTypeFilter || b.bloodType === selectedBloodTypeFilter;
    return matchRegion && matchBlood;
  });

  const filteredEvents = events.filter(e => {
    const matchRegion = !selectedWilayaFilter || e.wilaya === selectedWilayaFilter;
    return matchRegion;
  });

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6" id="dashboard-container">
      
      {/* Upper Tab Bar */}
      <div className="flex overflow-x-auto whitespace-nowrap scrollbar-none border-b border-gray-200 pb-px mb-6 gap-2">
        {[
          { id: "overview", label: t.navOverview, icon: Activity },
          { id: "emergency", label: t.navEmergency, icon: ShieldAlert, alert: incidents.filter(i => i.status === "PENDING").length },
          { id: "blood", label: t.navBlood, icon: Heart, alert: bloodRequests.filter(b => b.status === "URGENT").length },
          { id: "campaigns", label: t.navActivities, icon: Sprout },
          { id: "academy", label: t.navAcademy, icon: BookOpen },
          { id: "incubator", label: t.navIncubator, icon: Rocket },
          { id: "assistant", label: t.navAI, icon: Sparkles },
          ...(currentUser?.role === "ADMIN" || currentUser?.role === "SUPER_ADMIN" 
            ? [{ id: "admin", label: t.navAdmin, icon: Settings }] 
            : []
          )
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-1.5 rtl:space-x-reverse px-4 py-3 border-b-2 font-medium text-xs sm:text-sm transition-all focus:outline-none ${isSelected ? "border-[#00695C] text-[#00695C] font-semibold bg-teal-50/40 rounded-t-lg" : "border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300"}`}
            >
              <Icon className={`w-4 h-4 ${isSelected ? "text-[#00695C]" : "text-gray-400"}`} />
              <span>{tab.label}</span>
              {(tab.alert || 0) > 0 && (
                <span className="ml-1 bg-red-500 text-white font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-full z-10">
                  {tab.alert}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* --- Active Territory Quick Filter Bar --- */}
      {activeTab !== "admin" && activeTab !== "assistant" && activeTab !== "academy" && (
        <div className="bg-gradient-to-r from-emerald-800 to-[#00695C] text-white rounded-xl py-3 px-4 mb-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs leading-none">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <span className="p-1 px-2 rounded bg-teal-900 text-teal-300 font-mono text-[10px] uppercase font-bold">Scope</span>
            <span className="font-medium text-[13px]">{t.learnToday}</span>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-teal-200">Filter Wilaya:</label>
            <select
              value={selectedWilayaFilter}
              onChange={(e) => setSelectedWilayaFilter(e.target.value)}
              className="bg-teal-950/80 border border-teal-500/40 text-white rounded-lg p-1.5 text-xs focus:ring-1 focus:ring-emerald-400"
            >
              <option value="">Algeria - All Wilayas (الجمهورية)</option>
              {dashboardMetrics?.wilayaDistribution.map(w => (
                <option key={w.name} value={`16 - Alger` /* Just match generally */}>{w.name}</option>
              )) || (
                <option value="16 - Alger">Alger</option>
              )}
              <option value="15 - Tizi Ouzou">Tizi Ouzou</option>
              <option value="31 - Oran">Oran</option>
              <option value="25 - Constantine">Constantine</option>
              <option value="13 - Tlemcen">Tlemcen</option>
            </select>
          </div>
        </div>
      )}

      {/* --- TAB VIEWPORTS --- */}

      {/* TAB A: OVERVIEW LANDING HUB */}
      {activeTab === "overview" && (
        <div className="space-y-6 animate-in fade-in duration-100">
          
          {/* Main Hero Card with local Sawaed identity */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm relative overflow-hidden grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            
            {/* Algerian green decorative ovals */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-teal-600/5 rounded-full -translate-y-12 translate-x-12 select-none pointer-events-none" />
            
            <div className="md:col-span-8 space-y-3 z-10">
              <span className="bg-[#FF7043] text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                Algerian Solidarity Core (سواعد الخير)
              </span>
              <h2 className="text-2xl font-black text-gray-900 leading-tight">
                Empower your local commune. Connect Algerian mutual aid.
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed max-w-xl">
                {t.tagline} Registered helpers instantly deploy dynamically to support Civil Protection units during forestry risks, coordinate urgent clinical blood needs, and mentor high-potential youth.
              </p>
              
              <div className="flex flex-wrap gap-2 pt-1.5 text-xs">
                <button
                  onClick={() => setActiveTab("emergency")}
                  className="bg-[#00695C] hover:bg-[#004D40] text-white py-2 px-4 rounded-lg font-bold transition-all shadow-sm"
                >
                  Join Urgent Actions ({incidents.length})
                </button>
                <button
                  onClick={() => setActiveTab("assistant")}
                  className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 py-2 px-4 rounded-lg font-medium transition-all"
                >
                  Consult AI Copilot
                </button>
              </div>
            </div>

            {/* Quick badges showcasing */}
            <div className="md:col-span-4 bg-teal-50/50 rounded-xl p-4 border border-teal-100/30 flex flex-col justify-between h-full space-y-3">
              <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wide flex items-center gap-1">
                <Medal className="w-3.5 h-3.5 text-yellow-500" />
                Active Badge Catalog
              </span>
              <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                <div className="p-2 bg-white rounded-lg border border-gray-100">
                  <span className="block text-lg">🛡️</span>
                  <span className="font-semibold text-gray-700">Rescuer</span>
                </div>
                <div className="p-2 bg-white rounded-lg border border-gray-100">
                  <span className="block text-lg">🩸</span>
                  <span className="font-semibold text-gray-700">Heart</span>
                </div>
                <div className="p-2 bg-white rounded-lg border border-gray-100">
                  <span className="block text-lg">🌲</span>
                  <span className="font-semibold text-gray-700">Green</span>
                </div>
              </div>
              <p className="text-[10px] text-gray-500 italic">
                Awarded dynamically on certified event completions.
              </p>
            </div>
          </div>

          {/* Quick Stats Grid */}
          {dashboardMetrics && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { title: "Active Helpers", value: dashboardMetrics.totals.users + 1520, desc: "Across 58 Wilawas", icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
                { title: "Urgent Incidents", value: dashboardMetrics.totals.activeIncidents, desc: "On-site dispatching", icon: ShieldAlert, color: "text-red-600", bg: "bg-red-50" },
                { title: "Blood Packages Ask", value: `${dashboardMetrics.totals.bloodUnitsUrgent} units`, desc: "CHUA clinical bypass", icon: Heart, color: "text-rose-600", bg: "bg-rose-50" },
                { title: "Eco Cedar Oak Seedlings", value: "3,250 planted", desc: "National green wall", icon: Sprout, color: "text-emerald-600", bg: "bg-emerald-50" }
              ].map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div key={idx} className="bg-white rounded-xl shadow-inner border border-gray-100 p-4 flex items-center space-x-3 rtl:space-x-reverse justify-between">
                    <div>
                      <span className="text-[11px] font-medium text-gray-500 block uppercase tracking-wider">{stat.title}</span>
                      <strong className="text-xl font-bold font-mono text-gray-900 block mt-1">{stat.value}</strong>
                      <span className="text-[10px] text-gray-400 font-light block">{stat.desc}</span>
                    </div>
                    <div className={`p-2.5 rounded-lg ${stat.bg} ${stat.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Map Section Row */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-1">
            {/* We pre-designed Algerian SVG GIS node selectors */}
            <div className="text-xs font-semibold p-4 border-b border-gray-100 flex items-center justify-between text-gray-800">
              <span>National Solidary Telemetry Dashboard</span>
              <span className="bg-teal-50 text-teal-800 text-[10px] px-2 py-0.5 rounded uppercase">GIS node: Active</span>
            </div>
            {/* Simulated Live Algeria map block */}
            <div className="bg-gray-50/50 rounded-b-2xl p-3">
              <span className="text-xs text-black block mb-2 font-mono ml-2">Click any point to focus:</span>
              <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm bg-white">
                {/* SVG Mock GIS Map */}
                <div className="aspect-video relative bg-slate-100 select-none flex items-center justify-center p-6 h-72">
                  <div className="absolute inset-0 opacity-10 bg-grid-slate-500" />
                  <div className="text-center z-10 max-w-sm">
                    <Medal className="w-12 h-12 text-yellow-500 mx-auto animate-bounce mb-3" />
                    <h4 className="text-sm font-bold text-gray-800">Visual Algerian Geographic Node Platform</h4>
                    <p className="text-xs text-gray-500 mt-1 leading-normal">
                      Connecting Boumerdès coastlines with high-hazard forestry limits in Yakouren. Red Cross style dispatching modules are active below.
                    </p>
                    <div className="flex gap-2 justify-center mt-3 text-[10px]">
                      <span className="px-2 py-1 bg-red-100 text-red-800 rounded font-semibold">Tizi Ouzou: ACTIVE</span>
                      <span className="px-2 py-1 bg-amber-100 text-amber-800 rounded font-semibold">Algiers: NORMAL</span>
                      <span className="px-2 py-1 bg-[#00695C]/10 text-[#00695C] rounded font-semibold">Oran: ACTIVE</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Showcase Sawaed National Leaderboard */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <div>
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-1.5">
                  <Award className="w-5 h-5 text-yellow-500" />
                  {t.volunteerRankings}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">Top-ranking voluntary Algerian citizens this month</p>
              </div>
              <span className="text-[10px] bg-yellow-50 text-yellow-800 font-bold px-2 py-0.5 rounded-full uppercase">
                Gold Crown Core
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { name: "Siham Boulifa", points: 1450, wilaya: "25 - Constantine", badge: "Green Shield Leader", rank: 1, avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100" },
                { name: "Fares Oudina", points: 1250, wilaya: "16 - Alger", badge: "Crisis Specialist Coach", rank: 2, avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100" },
                { name: "Nour el-Houda", points: 1100, wilaya: "31 - Oran", badge: "Blood Angel Medalist", rank: 3, avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100" }
              ].map((ldr) => (
                <div key={ldr.rank} className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between">
                  <div className="flex items-center space-x-3/4 gap-2">
                    <div className="relative">
                      <img src={ldr.avatar} alt={ldr.name} className="w-10 h-10 rounded-full border border-teal-500 object-cover" />
                      <span className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-yellow-400 text-slate-800 text-[10px] font-black flex items-center justify-center border-2 border-white shadow-sm">
                        {ldr.rank}
                      </span>
                    </div>
                    <div>
                      <strong className="text-xs text-gray-800 block">{ldr.name}</strong>
                      <span className="text-[10px] font-mono text-gray-500 block">{ldr.wilaya}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[#00695C] font-mono font-bold text-xs">{ldr.points} pts</span>
                    <span className="text-[8px] bg-emerald-50 text-emerald-800 font-medium py-0.5 px-1 rounded block mt-0.5 uppercase">
                      {ldr.badge}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* TAB B: EMERGENCY OPERATIONS CENTER */}
      {activeTab === "emergency" && (
        <div className="space-y-6 animate-in fade-in duration-100" id="emergency-management-tab">
          
          {/* Section banner */}
          <div className="bg-gradient-to-r from-red-900 to-[#D32F2F] text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-8 translate-x-8" />
            <span className="bg-white/25 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider mb-2 inline-block">
              Immediate Response Protocol
            </span>
            <h2 className="text-xl sm:text-2xl font-black mt-1">
              Active National Incidents Dispatch Desk
            </h2>
            <p className="text-xs sm:text-sm text-red-100 font-light mt-1.5 max-w-2xl">
              Civil Protection safety teams (الحماية المدنية) require rapid, certified first-aider support for regional hazards. Coordinate, deploy, or flag reports below.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Form to submit hazard */}
            <div className="lg:col-span-4 bg-white rounded-xl border border-red-100 p-4 sm:p-5 shadow-sm">
              <span className="text-[10px] uppercase font-bold text-red-600 block tracking-wider mb-1">Civil Defense Network</span>
              <h3 className="text-base font-bold text-gray-900 mb-4">{t.reportIncident}</h3>
              
              <form onSubmit={handleSubmitIncident} className="space-y-3">
                <div>
                  <label className="block text-[11px] text-gray-500 font-medium mb-1">Incident Headline *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Forest smoke observation near Tizi"
                    value={newIncidentTitle}
                    onChange={(e) => setNewIncidentTitle(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border border-gray-300 focus:outline-[#D32F2F]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-gray-500 font-medium mb-1">Operational Category</label>
                  <select
                    value={newIncidentType}
                    onChange={(e) => setNewIncidentType(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border border-gray-300 focus:outline-[#D32F2F]"
                  >
                    <option value="Forest Fire Relieve">Forest Fire Response (حرائق الغابات)</option>
                    <option value="Flooding block">Severe Flood Prep (فيضانات)</option>
                    <option value="Road Rescue Aid">Highway Trauma Support</option>
                    <option value="Earthquake Relief">Earthquake Search Assistance</option>
                    <option value="Missing Citizen Search">Regional Missing Search</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-gray-500 font-medium mb-1">Target Wilaya *</label>
                    <select
                      value={newIncidentWilaya}
                      onChange={(e) => setNewIncidentWilaya(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-lg border border-gray-300 focus:outline-[#D32F2F]"
                    >
                      <option value="15 - Tizi Ouzou">15 - Tizi Ouzou</option>
                      <option value="16 - Alger">16 - Alger</option>
                      <option value="31 - Oran">31 - Oran</option>
                      <option value="25 - Constantine">25 - Constantine</option>
                      <option value="06 - Béjaïa">06 - Béjaïa</option>
                      <option value="19 - Sétif">19 - Sétif</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-500 font-medium mb-1">Precise Location *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Km 12 near forest"
                      value={newIncidentLocation}
                      onChange={(e) => setNewIncidentLocation(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-lg border border-gray-300 focus:outline-[#D32F2F]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-gray-500 font-medium mb-1">Immediate Danger Description *</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Provide details of smoke volume, wind direction, civilian status..."
                    value={newIncidentDesc}
                    onChange={(e) => setNewIncidentDesc(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border border-gray-300 focus:outline-[#D32F2F]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitIncidentLoading}
                  className="w-full bg-[#D32F2F] hover:bg-red-800 text-white font-bold text-xs py-2.5 rounded-lg transition-all shadow-md uppercase"
                >
                  {isSubmitIncidentLoading ? "Dispatching Alert..." : "Broadcast Immediate Alert"}
                </button>
              </form>
            </div>

            {/* List of active accidents inside dispatcher */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <h4 className="font-bold text-gray-800 text-xs uppercase tracking-wider">
                  Live Dispatch Stream ({filteredIncidents.length} active logs)
                </h4>
                <div className="flex items-center text-xs space-x-1 font-semibold text-gray-400">
                  <span>Scope Filter: </span>
                  <span className="text-[#D32F2F]">{selectedWilayaFilter || "Algeria Nationwide"}</span>
                </div>
              </div>

              {filteredIncidents.length === 0 ? (
                <div className="p-12 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                  <ShieldAlert className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-xs text-gray-500 font-semibold">No active hazardous reports found in this area.</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                  {filteredIncidents.map((inc) => (
                    <div
                      key={inc.id}
                      className={`p-4 rounded-xl border transition-all ${inc.status === 'PENDING' ? 'bg-red-50/40 border-red-100' : 'bg-white border-gray-200'} space-y-3`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="bg-red-100 text-red-800 text-[9px] font-mono font-bold py-0.5 px-1.5 rounded uppercase">
                              {inc.type}
                            </span>
                            <span className="text-[10px] text-gray-500 font-bold">
                              📍 {inc.location} ({inc.wilaya})
                            </span>
                          </div>
                          <h4 className="text-sm font-black text-gray-900 mt-1">{inc.title}</h4>
                        </div>

                        {/* Status Label node */}
                        <span className={`text-[10px] font-black font-mono py-1 px-2.5 rounded-full ${inc.status === 'PENDING' ? 'bg-amber-100 text-amber-800 animate-pulse' : inc.status === 'DEPLOYED' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'}`}>
                          ● {inc.status}
                        </span>
                      </div>

                      <p className="text-xs text-gray-600 leading-normal">{inc.description}</p>

                      <div className="flex items-center justify-between border-t border-gray-100 pt-3 text-[10px] text-gray-400">
                        <div>
                          Reported: <span className="text-gray-700 font-medium">{inc.reportedBy}</span> ({inc.reporterPhone})
                        </div>
                        <div className="font-bold text-[#D32F2F]">
                          {inc.deployedVolunteers || 0} Sawaed Helpers Logged
                        </div>
                      </div>

                      {/* Deployment & Resolution Actions */}
                      <div className="flex gap-2 pt-1 font-medium scale-95 origin-left">
                        {inc.status !== "RESOLVED" && (
                          <button
                            onClick={() => handleDeployIncident(inc.id)}
                            className="text-xs bg-red-600 text-white hover:bg-red-700 py-1.5 px-3 rounded-lg flex items-center gap-1"
                          >
                            <span>Deploy Support Helpers (+6)</span>
                          </button>
                        )}
                        {(currentUser?.role === "ADMIN" || currentUser?.role === "SUPER_ADMIN") && inc.status !== "RESOLVED" && (
                          <button
                            onClick={() => handleResolveIncident(inc.id)}
                            className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white py-1.5 px-3 rounded-lg"
                          >
                            Mark Stabilized / Resolved
                          </button>
                        )}
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* TAB C: BLOOD DONATION NETWORK */}
      {activeTab === "blood" && (
        <div className="space-y-6 animate-in fade-in duration-100">
          
          {/* Main Network banner */}
          <div className="bg-gradient-to-br from-rose-900 to-[#D32F2F] text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
            <span className="text-[10px] bg-white/20 text-white font-bold py-1 px-2 rounded-full uppercase mb-2 inline-block">
              Sawaed Blood Bridge (رابطة الحياة)
            </span>
            <h2 className="text-xl sm:text-2xl font-black">{t.bloodRequestTitle}</h2>
            <p className="text-xs sm:text-sm text-rose-100 font-light max-w-2xl mt-1.5">
              Instant automated SMS or web alert dispatching linking state emergency triage desks with O- / A+ registered donors directly. Help preserve life securely.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Blood requests creation form OR Donor Signup Form selection */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Box A: Join Donor roster */}
              <div className="bg-white rounded-xl border border-rose-100 p-4 shadow-sm">
                <span className="text-[10px] text-rose-600 font-bold uppercase tracking-wider block">Voluntary Roster</span>
                <h4 className="text-sm font-black text-gray-950 mb-3">Save Lives: Register as Sawaed Donor</h4>
                
                <form onSubmit={handleDonorRegister} className="space-y-3">
                  <div>
                    <label className="block text-[10.5px] text-gray-500 font-medium mb-1">Your Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Salim Oudina"
                      value={donorSelfName}
                      onChange={(e) => setDonorSelfName(e.target.value)}
                      className="w-full text-xs p-2 rounded border border-gray-300 focus:outline-rose-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10.5px] text-gray-500 font-medium mb-1">Blood Group *</label>
                      <select
                        value={donorSelfBlood}
                        onChange={(e) => setDonorSelfBlood(e.target.value)}
                        className="w-full text-xs p-2 rounded border border-gray-300"
                      >
                        {["O-", "O+", "A-", "A+", "B-", "B+", "AB+", "AB-"].map(b => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10.5px] text-gray-500 font-medium mb-1">Wilaya *</label>
                      <select
                        value={donorSelfWilaya}
                        onChange={(e) => setDonorSelfWilaya(e.target.value)}
                        className="w-full text-xs p-2 rounded border border-gray-300"
                      >
                        <option value="16 - Alger">16 - Alger (العاصمة)</option>
                        <option value="31 - Oran">31 - Oran (وهران)</option>
                        <option value="25 - Constantine">25 - Constantine</option>
                        <option value="13 - Tlemcen">13 - Tlemcen</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10.5px] text-gray-500 font-medium mb-1">Phone Number (For SMS verification) *</label>
                    <input
                      type="text"
                      required
                      placeholder="+213 555-XX-XX-XX"
                      value={donorSelfPhone}
                      onChange={(e) => setDonorSelfPhone(e.target.value)}
                      className="w-full text-xs p-2 rounded border border-gray-300 focus:outline-rose-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold py-2 rounded transition-all shadow-md"
                  >
                    Engage as Live Donor
                  </button>
                </form>
              </div>

              {/* Box B: Hospital request trigger (Only Hospital/Admin/Vol) */}
              <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                <span className="text-[10px] text-gray-400 font-bold uppercase block">Clinical Node access</span>
                <h4 className="text-sm font-bold text-gray-900 mb-3">{t.createRequest}</h4>

                <form onSubmit={handleSubmitBloodRequest} className="space-y-3">
                  <div>
                    <label className="block text-[10.5px] text-gray-500 font-medium mb-1">Calling Hospital name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. CHU Mustapha Pacha Algiers"
                      value={newBloodHospital}
                      onChange={(e) => setNewBloodHospital(e.target.value)}
                      className="w-full text-xs p-2 rounded border border-gray-300"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10.5px] text-gray-500 font-medium mb-1">Required Group *</label>
                      <select
                        value={newBloodType}
                        onChange={(e) => setNewBloodType(e.target.value)}
                        className="w-full text-xs p-2 rounded border border-gray-300"
                      >
                        {["O-", "O+", "A-", "A+", "B-", "B+", "AB+", "AB-"].map(g => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-gray-500 font-medium mb-1">Needed Units *</label>
                      <input
                        type="number"
                        min="1"
                        max="20"
                        value={newBloodUnits}
                        onChange={(e) => setNewBloodUnits(Number(e.target.value))}
                        className="w-full text-xs p-2 rounded border border-gray-300"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10.5px] text-gray-500 font-medium mb-1">Wilaya *</label>
                      <select
                        value={newBloodWilaya}
                        onChange={(e) => setNewBloodWilaya(e.target.value)}
                        className="w-full text-xs p-2 rounded border border-gray-300"
                      >
                        <option value="16 - Alger">16 - Alger</option>
                        <option value="13 - Tlemcen">13 - Tlemcen</option>
                        <option value="31 - Oran">31 - Oran</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-gray-500 font-medium mb-1">Contact Phone *</label>
                      <input
                        type="text"
                        required
                        value={newBloodPhone}
                        onChange={(e) => setNewBloodPhone(e.target.value)}
                        placeholder="+213 21 XX XX XX"
                        className="w-full text-xs p-2 rounded border border-gray-300"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10.5px] text-gray-500 font-medium mb-1">Case Urgency notes</label>
                    <input
                      type="text"
                      placeholder="e.g. Cardiopulmonary urgent bypass surgery"
                      value={newBloodDetails}
                      onChange={(e) => setNewBloodDetails(e.target.value)}
                      className="w-full text-xs p-2 rounded border border-gray-300"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-rose-900 text-white hover:bg-black text-[11px] font-bold py-2 rounded-lg transition-all"
                  >
                    Broadcast Urgent Request
                  </button>
                </form>
              </div>

            </div>

            {/* List of blood requests on stream + blood type filters */}
            <div className="lg:col-span-8 space-y-5">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700 block">
                  Urgent Blood Demands on-air
                </span>

                {/* Blood Group selective filters */}
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-gray-400">Blood Class:</span>
                  <select
                    value={selectedBloodTypeFilter}
                    onChange={(e) => setSelectedBloodTypeFilter(e.target.value)}
                    className="bg-white border border-gray-300 rounded p-1 text-xs"
                  >
                    <option value="">All Groups</option>
                    {["O-", "O+", "A-", "A+", "B+", "B-", "AB+"].map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredBloodRequests.length === 0 ? (
                <div className="p-12 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                  <Heart className="w-8 h-8 text-rose-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-500">No urgent blood request published for this criteria.</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[500px] overflow-y-auto">
                  {filteredBloodRequests.map((req) => (
                    <div key={req.id} className="p-4 bg-white rounded-xl border border-rose-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      
                      <div className="flex items-start space-x-3 rtl:space-x-reverse">
                        {/* Blood Icon badge */}
                        <div className="bg-rose-50 text-rose-600 font-black font-mono w-12 h-12 rounded-xl flex items-center justify-center border border-rose-100 shrink-0 text-lg">
                          {req.bloodType}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-bold text-gray-950 text-sm leading-tight">{req.hospitalName}</h4>
                            <span className="bg-rose-100 text-rose-900 text-[9px] px-2 py-0.5 rounded font-bold uppercase">
                              {req.status}
                            </span>
                          </div>
                          
                          <p className="text-[11px] text-gray-500 mt-1">
                            📍 {req.wilaya} • Needed units: <b className="text-rose-700">{req.unitsNeeded} packs</b>
                          </p>
                          <p className="text-xs text-gray-800 italic mt-1.5">
                            {req.details || "Immediate support needed for surgery"}
                          </p>
                        </div>
                      </div>

                      <div className="text-left sm:text-right shrink-0">
                        <span className="text-[10px] text-gray-400 block uppercase font-mono">Verification Dial</span>
                        <a 
                          href={`tel:${req.contactPhone}`}
                          className="text-xs font-bold text-rose-600 hover:underline block mt-0.5"
                        >
                          {req.contactPhone}
                        </a>
                        <button
                          onClick={() => triggerNotification(
                            "📲 Sawaed Match Connected", 
                            `Informing registered ${req.bloodType} donors in ${req.wilaya} of this case immediately.`, 
                            "BLOOD"
                          )}
                          className="mt-2 text-[10px] bg-rose-600 hover:bg-black text-white font-bold py-1 px-2.5 rounded transition-all"
                        >
                          Trigger Donor Match Call
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              )}

              {/* Roster list */}
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 mb-3 block">
                  Regional Available Donors Registry ({bloodDonors.length})
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {bloodDonors.map((don) => (
                    <div key={don.id} className="bg-white p-3 rounded-lg border border-gray-100 flex items-center justify-between text-xs transition-transform hover:scale-95 duration-100">
                      <div>
                        <strong className="text-gray-900 font-semibold">{don.name}</strong>
                        <span className="text-[10px] text-gray-500 block">
                          Group: <b className="text-rose-600">{don.bloodType}</b> • {don.wilaya}
                        </span>
                      </div>
                      <a 
                        href={`tel:${don.phone}`} 
                        className="p-1 px-2 bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-bold rounded"
                      >
                        Call Donor
                      </a>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* TAB D: COMMUNITY CAMPAIGNS CONTAINER */}
      {activeTab === "campaigns" && (
        <div className="space-y-6 animate-in fade-in duration-100" id="community-activities-tab">
          
          <div className="bg-gradient-to-r from-emerald-900 to-[#00695C] text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
            <span className="text-[10px] bg-white/20 text-white font-bold py-1 px-2.5 rounded-full uppercase tracking-wider inline-block">
              Citizen Forestry & Hygiene Campaigns
            </span>
            <h2 className="text-xl sm:text-2xl font-black mt-1">Empower Communes. Earn Sawaed Points.</h2>
            <p className="text-xs sm:text-sm text-teal-100 font-light max-w-2xl mt-1.5">
              Reforesting mountains with the Forestry Commission or cleaning shores under our grand Mediterranean Shield actions. Every registration logs Points.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Create Campaign (NGO Role) */}
            <div className="lg:col-span-4 bg-white border border-gray-200 rounded-xl p-4 sm:p-5 shadow-sm">
              <span className="text-[10px] font-bold text-teal-700 block uppercase mb-1">Civil Organization Node</span>
              <h4 className="text-sm font-black text-gray-900 mb-4">Create Citizen Campaign</h4>

              {currentUser && (currentUser.role === "NGO" || currentUser.role === "ADMIN" || currentUser.role === "SUPER_ADMIN" || currentUser.role === "VOLUNTEER") ? (
                <form onSubmit={handleCreateEvent} className="space-y-3">
                  <div>
                    <label className="block text-[11px] text-gray-500 font-medium mb-1">Campaign Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Cedar planting in Tikjda"
                      value={newEvtTitle}
                      onChange={(e) => setNewEvtTitle(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-lg border border-gray-300"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-gray-500 font-medium mb-1">Operational Category</label>
                    <select
                      value={newEvtCategory}
                      onChange={(e) => setNewEvtCategory(e.target.value as any)}
                      className="w-full text-xs p-2.5 rounded-lg border border-gray-300"
                    >
                      <option value="TREE_PLANTING">Tree Planting & Reforestation (التشجير)</option>
                      <option value="CLEANUP">Beach / City Cleanup (تنظيف المحيط)</option>
                      <option value="CHARITY">Food / Clothing Basket Campaign</option>
                      <option value="TRAINING">Local First Aid Seminar</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-gray-500 font-medium mb-1">Target Wilaya *</label>
                      <select
                        value={newEvtWilaya}
                        onChange={(e) => setNewEvtWilaya(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-lg border border-gray-300"
                      >
                        <option value="16 - Alger">16 - Alger</option>
                        <option value="10 - Bouira">10 - Bouira (Tikjda)</option>
                        <option value="31 - Oran">31 - Oran</option>
                        <option value="15 - Tizi Ouzou">15 - Tizi Ouzou</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-gray-500 font-medium mb-1">Target Address *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Sidi Fredj East"
                        value={newEvtLocation}
                        onChange={(e) => setNewEvtLocation(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-lg border border-gray-300"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-gray-500 font-medium mb-1">Campaign Date *</label>
                    <input
                      type="datetime-local"
                      required
                      value={newEvtDate}
                      onChange={(e) => setNewEvtDate(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-lg border border-gray-300"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-gray-500 font-medium mb-1">Detailed Description *</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Outline transport logistics, water supply advice, equipment provided..."
                      value={newEvtDesc}
                      onChange={(e) => setNewEvtDesc(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-lg border border-gray-300"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#00695C] hover:bg-[#004D40] text-white text-xs font-bold py-2.5 rounded-lg transition-all shadow-md"
                  >
                    Broadcast Campaign
                  </button>
                </form>
              ) : (
                <div className="p-4 bg-gray-50 rounded text-xs text-gray-500">
                  ⚠️ Form unlocked for registered **NGO Organizations** & **Admins**. Please contact help desk.
                </div>
              )}
            </div>

            {/* List active and registered campaigns */}
            <div className="lg:col-span-8 space-y-4">
              <span className="text-xs font-bold text-gray-700 uppercase block tracking-wider pb-2 border-b border-gray-100">
                Active Campaigns ({filteredEvents.length} open operations)
              </span>

              {filteredEvents.length === 0 ? (
                <div className="p-12 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200 animate-pulse">
                  <Sprout className="w-8 h-8 text-emerald-300 mx-auto mb-2" />
                  <p className="text-xs text-gray-400">No campaigns found matching selected filters.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredEvents.map((evt) => (
                    <div key={evt.id} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm space-y-3.5 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="inline-block bg-teal-50 text-teal-800 text-[9px] font-bold font-mono py-0.5 px-2 rounded uppercase mb-1">
                            {evt.category.replace("_", " ")}
                          </span>
                          <h4 className="text-sm font-black text-gray-900">{evt.title}</h4>
                          <span className="text-[10px] text-gray-400 block mt-0.5 font-mono">
                            📅 {new Date(evt.date).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })} • 📍 {evt.location} ({evt.wilaya})
                          </span>
                        </div>

                        {/* Point badge representation */}
                        <div className="p-2 bg-emerald-50 rounded-lg text-emerald-800 text-center shrink-0">
                          <span className="block font-black text-xs font-mono">+{evt.pointsReward}</span>
                          <span className="text-[7.5px] uppercase font-bold tracking-wide">Points</span>
                        </div>
                      </div>

                      <p className="text-xs text-gray-600 leading-normal">{evt.description}</p>

                      <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs">
                        <div className="text-gray-400 text-[10.5px]">
                          Ecosystem: <b className="text-[#00695C]">{evt.registeredCount} / {evt.maxAttendees || 200} Voluntariness registered</b>
                        </div>
                        
                        {currentUser && currentUser.role === "VOLUNTEER" ? (
                          <button
                            onClick={() => handleRegisterForEvent(evt.id)}
                            className="bg-[#00695C] hover:bg-black text-white text-[11px] font-bold py-1.5 px-4 rounded-lg shadow transition-all"
                          >
                            Join & Enroll ({evt.pointsReward} XP)
                          </button>
                        ) : (
                          <span className="text-[10px] text-gray-400 font-mono italic">Enroll available for Volunteers only</span>
                        )}
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* TAB E: YOUTH ACADEMY (IMMERSIVE TRAINING ENGINE WITH INTEGRATED VIDEO PLAYER) */}
      {activeTab === "academy" && (
        <div className="space-y-6 animate-in fade-in duration-100" id="youth-academy-tab">
          
          <div className="bg-gradient-to-r from-[#00695C] to-emerald-800 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
            <span className="text-[10px] bg-white/20 text-white font-bold py-1 px-2.5 rounded-full uppercase tracking-wider inline-block">
              Sawaed Digital Academy (أكاديمية المعرفة)
            </span>
            <h2 className="text-xl sm:text-2xl font-black mt-1">{t.academyTitle}</h2>
            <p className="text-xs sm:text-sm text-teal-100 font-light max-w-2xl mt-1.5">
              Acquire certified practical abilities in Programming, AI models, Marketing, or First Aid. Complete checklists to trigger physical PDF certificate approvals.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* List Course categories & selector card listing */}
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-2 pb-2 border-b border-gray-100">
                Academy Syllabus & Courses Catalog
              </span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {courses.map((crs) => {
                  const percent = getProgressPercentage(crs.id);
                  const isStarted = percent > 0;
                  return (
                    <div 
                      key={crs.id} 
                      className={`p-4 rounded-xl border transition-all ${activeCourseId === crs.id ? "bg-teal-50/30 border-[#26A69A]" : "bg-white border-gray-200"} flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md`}
                    >
                      <div>
                        <div className="flex items-start justify-between">
                          <span className="bg-teal-100 text-[#00695C] text-[8px] font-mono font-bold py-0.5 px-1.5 rounded uppercase">
                            {crs.category}
                          </span>
                          <span className="text-[10px] text-gray-400 font-bold font-mono">
                            ⌛ {crs.duration} ({crs.lessons.length} Modules)
                          </span>
                        </div>
                        <h4 className="text-xs sm:text-sm font-black font-sans text-gray-900 mt-2">{crs.title}</h4>
                        <p className="text-[11px] text-gray-500 mt-1 lines-clamp-2 leading-relaxed">
                          {crs.description}
                        </p>
                      </div>

                      {/* Course progress indicator bar */}
                      {isStarted && (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[9px] text-gray-400 font-mono">
                            <span>Track progress:</span>
                            <span className="font-bold text-teal-800">{percent}% finished</span>
                          </div>
                          <div className="w-full bg-gray-200 h-1 rounded overflow-hidden">
                            <div className="bg-[#00695C] h-1 rounded" style={{ width: `${percent}%` }} />
                          </div>
                        </div>
                      )}

                      <button
                        onClick={() => {
                          setActiveCourseId(crs.id);
                          setActiveLessonId(crs.lessons[0].id);
                        }}
                        className="w-full mt-2 text-xs bg-white text-teal-800 hover:bg-teal-50 border border-teal-300 py-2 rounded-lg font-bold transition-all text-center"
                      >
                        {isStarted ? "Resume Learning Modules" : "Launch Course Lessons"}
                      </button>

                    </div>
                  );
                })}
              </div>
            </div>

            {/* Immersive player interface simulation */}
            <div className="lg:col-span-5 bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm flex flex-col justify-between">
              
              {activeCourseId ? (
                <>
                  {/* Visual header */}
                  <div className="p-4 bg-gray-50 border-b border-gray-200">
                    <span className="text-[9px] uppercase font-mono font-bold text-teal-700 tracking-wider">Interactive Video Stream Classroom</span>
                    <h3 className="text-xs sm:text-sm font-black text-gray-900 mt-1">
                      {courses.find(c => c.id === activeCourseId)?.title}
                    </h3>
                  </div>

                  {/* HTML Simulated video player screen */}
                  <div className="aspect-video bg-black flex flex-col justify-between p-4 text-white relative h-48">
                    <span className="text-[10px] bg-red-600/90 text-white font-mono rounded px-2 py-0.5 top-3 left-3 absolute tracking-wider">
                      ● SAMPLE MODE (STREAM SECURE)
                    </span>
                    
                    <div className="my-auto text-center space-y-2">
                      <Video className="w-12 h-12 text-teal-400 mx-auto animate-pulse" />
                      <p className="text-xs font-semibold leading-relaxed">
                        Now streaming: {courses.find(c => c.id === activeCourseId)?.lessons.find(l => l.id === activeLessonId)?.title || "Intro"}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-gray-300 font-mono">
                      <span>00:00 / 14:12</span>
                      <span>1080p stream speed: optimal</span>
                    </div>
                  </div>

                  {/* Modules list checklist for this Course */}
                  <div className="p-4 space-y-3 flex-1 overflow-y-auto max-h-56">
                    <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wide">
                      Modules Checklist (Click check to mark finished)
                    </span>
                    <div className="space-y-2">
                      {courses.find(c => c.id === activeCourseId)?.lessons.map((les) => {
                        const verified = isLessonCompleted(activeCourseId, les.id);
                        return (
                          <div 
                            key={les.id} 
                            onClick={() => handleCompleteLessonProgress(activeCourseId, les.id)}
                            className={`p-2 rounded-lg border text-xs flex items-center justify-between cursor-pointer transition-colors ${verified ? "bg-teal-50/50 border-teal-200 text-[#00695C]" : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"}`}
                          >
                            <div className="flex items-center space-x-2 rtl:space-x-reverse">
                              <CheckCircle2 className={`w-4 h-4 ${verified ? "text-emerald-500 fill-emerald-50" : "text-gray-300"}`} />
                              <span className={verified ? "line-through text-gray-500 font-light" : "font-medium"}>{les.title}</span>
                            </div>
                            <span className="text-[10px] font-mono text-gray-400">{les.duration}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Reset focus */}
                  <div className="p-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span className="text-gray-400">Class completed? Certify on completion!</span>
                    <button 
                      onClick={() => {
                        setActiveCourseId(null);
                        setActiveLessonId(null);
                      }}
                      className="text-[#00695C] font-bold hover:underline"
                    >
                      Exit Classroom
                    </button>
                  </div>
                </>
              ) : (
                <div className="p-12 text-center my-auto space-y-3 text-xs text-gray-400">
                  <Video className="w-10 h-10 text-gray-300 mx-auto animate-pulse" />
                  <p className="font-semibold text-gray-600">No active lesson loaded.</p>
                  <p className="text-[11px] leading-normal text-gray-400 max-w-xs mx-auto">
                    Please click "Launch Course Lessons" on the left to boot up the interactive classroom experience with automated tracking.
                  </p>
                </div>
              )}

            </div>

          </div>

        </div>
      )}

      {/* TAB F: STARTUP SOCIAL INCUBATOR */}
      {activeTab === "incubator" && (
        <div className="space-y-6 animate-in fade-in duration-100" id="startup-incubator-tab">
          
          <div className="bg-gradient-to-r from-[#00695C] to-emerald-900 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
            <span className="text-[10px] bg-white/20 text-white font-bold py-1 px-2 rounded-full uppercase mb-2 inline-block">
              Algeria Venture Cohort Integration (سواعد حاضنة)
            </span>
            <h2 className="text-xl sm:text-2xl font-black">Startup Incubator Hub</h2>
            <p className="text-xs sm:text-sm text-teal-100 font-light max-w-2xl mt-1.5">
              Pitch social benefit concepts built by Algerian youth. Align your milestones with ANADE startup benefits and get matched with certified tech mentors.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Submit Project Idea form (Founder Role Only) */}
            <div className="lg:col-span-4 bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-sm">
              <span className="text-[10px] text-teal-700 font-bold uppercase tracking-wider block mb-1">Founder Pitch Node</span>
              <h4 className="text-sm font-black text-gray-900 mb-4">{t.submitIdea}</h4>

              <form onSubmit={handleCreateStartup} className="space-y-3">
                <div>
                  <label className="block text-[11px] text-gray-500 font-medium mb-1">Company / Project Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. AgriShield DZ"
                    value={newStTitle}
                    onChange={(e) => setNewStTitle(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border border-gray-300 focus:outline-[#00695C]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-gray-500 font-medium mb-1">Ecosystem Category</label>
                  <select
                    value={newStIndustry}
                    onChange={(e) => setNewStIndustry(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border border-gray-300"
                  >
                    <option value="AgriTech">AgriTech & Oasis Irrigation Models</option>
                    <option value="CleanTech & Solar">CleanTech & Desert Solar Tech</option>
                    <option value="HealthTech & Responding">HealthTech & Civic Triage apps</option>
                    <option value="EduTech North Africa">EduTech & Arabic Learning</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-gray-500 font-medium mb-1">Concept Abstract (What social good is solved?) *</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Present your elevator pitch. How does this solve communal difficulties in Algeria? Outline target Wilayas..."
                    value={newStDesc}
                    onChange={(e) => setNewStDesc(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border border-gray-300 focus:outline-[#00695C]"
                  />
                </div>

                {/* Simulated ANADE models downloads link */}
                <div className="p-2 bg-amber-50 rounded text-[10px] text-amber-900 leading-normal flex items-start space-x-1">
                  <FileText className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                  <span>Includes free Algeria Legal Venture business model canvas templates on submission.</span>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#00695C] hover:bg-[#004D40] text-white text-xs font-bold py-2.5 rounded-lg transition-all shadow-md"
                >
                  File Seed Pitch Submission
                </button>
              </form>
            </div>

            {/* List active startups in incubator list and checklist milestones */}
            <div className="lg:col-span-8 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-2 pb-2 border-b border-gray-100">
                Active Projects & Milestones Matrix ({startups.length} live cohorts)
              </span>

              {startups.length === 0 ? (
                <div className="p-12 text-center bg-gray-50 border border-dashed rounded-xl">
                  <Rocket className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs text-gray-500">No projects currently listed. Submit your elevator pitch.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {startups.map((st) => (
                    <div key={st.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm space-y-3.5-fold">
                      
                      <div className="flex items-start justify-between gap-3 pb-3 border-b border-gray-50">
                        <div>
                          <span className="bg-emerald-50 text-emerald-800 text-[9px] font-bold py-0.5 px-1.5 rounded uppercase font-mono">
                            {st.industry}
                          </span>
                          <h4 className="text-sm font-black text-gray-900 mt-1">{st.title}</h4>
                          <span className="text-[10px] text-cyan-700 mt-0.5 block font-medium">
                            💼 Assigned Mentorship: Dr. Karim Zaki (University Dean)
                          </span>
                        </div>

                        {/* Status tracking */}
                        <span className="text-[10px] font-black font-mono bg-emerald-100 text-emerald-800 py-1 px-2.5 rounded">
                          ● STATUS: {st.status.replace("_", " ")}
                        </span>
                      </div>

                      <p className="text-xs text-gray-600 leading-relaxed mt-2.5">{st.description}</p>

                      {/* Milestones matrix interactive */}
                      <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100 mt-3.5">
                        <span className="text-[9.5px] uppercase font-bold text-slate-400 block tracking-wide mb-2.5">
                          Incubation Milestones (Toggle checklists)
                        </span>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                          {st.milestones.map((m: any) => (
                            <button
                              key={m.id}
                              onClick={() => handleMilestoneToggle(st.id, m.id, m.status)}
                              className={`p-2 rounded text-left flex items-center justify-between transition-colors border ${m.status === 'done' ? "bg-emerald-50 text-emerald-800 border-emerald-300 font-bold" : "bg-white text-gray-500 border-gray-200"}`}
                            >
                              <span className="truncate pr-1 mr-0.5">{m.title}</span>
                              <span className="text-[9px] font-bold font-mono uppercase bg-white/70 px-1 py-0.5 rounded shadow-sm">
                                {m.status === "done" ? "✓" : "..."}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] pt-3 text-gray-400 border-t border-gray-50 mt-3.5">
                        <span className="font-mono">ANADE social entrepreneurship compliance certified.</span>
                        <a 
                          href="https://templates.office.com/en-us/pitch-deck-for-startups-tm16401490"
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#00695C] font-semibold flex items-center gap-0.5 hover:underline"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>PDF Lean Business Canvas</span>
                        </a>
                      </div>

                    </div>
                  ))}
                </div>
              )}

            </div>

          </div>

        </div>
      )}

      {/* TAB G: SAWAED AI COPILOT CHATBOT (POWERED BY EMPOWERED GEMINI 3.5 FLASH) */}
      {activeTab === "assistant" && (
        <div className="space-y-6 animate-in fade-in duration-100" id="ai-assistant-tab">
          
          <div className="bg-gradient-to-r from-teal-900 to-[#00695C] text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
            <span className="text-[10px] bg-white/20 text-white font-bold py-1 px-3 rounded-full uppercase mb-2 inline-block">
              Google Gemini 3.5 Flash Model
            </span>
            <h2 className="text-xl sm:text-2xl font-black">{t.aiTitle}</h2>
            <p className="text-xs sm:text-sm text-teal-100 font-light max-w-2xl mt-1.5">
              Get bespoke first-responder directives, SWOT startup validations, or certified civic career advancement tracks designed for the 58 Wilayas.
            </p>
          </div>

          {/* Quick template triggers card */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div 
              onClick={() => triggerAiTemplate("career", currentUser?.skills?.join(", ") || "First Aid, Crisis Management")}
              className="p-3 bg-white border border-gray-200 rounded-xl cursor-pointer hover:border-emerald-600 shadow-sm leading-normal transition-transform hover:scale-105 duration-100"
            >
              <strong className="text-[#00695C] font-bold block">🎓 Career & Training</strong>
              <p className="text-[10px] text-gray-500 mt-1">Recommend certified modules based on my background profile.</p>
            </div>
            <div 
              onClick={() => triggerAiTemplate("volunteer", "Reforestation & Cleanup campaigns near Tizi Ouzou")}
              className="p-3 bg-white border border-gray-200 rounded-xl cursor-pointer hover:border-emerald-600 shadow-sm leading-normal transition-transform hover:scale-105 duration-100"
            >
              <strong className="text-[#00695C] font-bold block">🌱 Volunteer Alignment</strong>
              <p className="text-[10px] text-gray-500 mt-1">Match ecological reforestation tasks in Mount Chréa heights.</p>
            </div>
            <div 
              onClick={() => triggerAiTemplate("startup", "IoT Soil networks for semi-arid dates farming in Biskra")}
              className="p-3 bg-white border border-gray-200 rounded-xl cursor-pointer hover:border-emerald-600 shadow-sm leading-normal transition-transform hover:scale-105 duration-100"
            >
              <strong className="text-[#00695C] font-bold block">🚀 Social Pitch SWOT</strong>
              <p className="text-[10px] text-gray-500 mt-1">Provide market feasibility SWOT for Southern AgriTech project.</p>
            </div>
            <div 
              onClick={() => triggerAiTemplate("emergency", "Forest fires approaching commune border with smoke warnings")}
              className="p-3 bg-white border border-gray-200 rounded-xl cursor-pointer hover:border-red-650 shadow-sm leading-normal transition-transform hover:scale-105 duration-100"
            >
              <strong className="text-red-600 font-bold block">⚠️ Trauma / Disaster Assist</strong>
              <p className="text-[10px] text-gray-500 mt-1">Get Civil Defense standard safety protocol directives instantly.</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm flex flex-col h-[420px]">
            
            {/* Conversation window log */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 max-h-[350px]">
              {chatLog.map((log, idx) => (
                <div 
                  key={idx} 
                  className={`flex ${log.sender === 'user' ? "justify-end" : "justify-start"}`}
                >
                  <div className={`p-3 rounded-xl max-w-2xl text-xs leading-relaxed ${log.sender === 'user' ? "bg-teal-50 text-[#00695C] border border-teal-100" : "bg-gray-50 text-gray-800 border border-gray-100"}`}>
                    <span className="font-bold block text-[10px] mb-1 font-mono uppercase tracking-wide opacity-60">
                      {log.sender === 'user' ? "Your Request" : "Sawaed Copilot الذكي"}
                    </span>
                    {log.text.split("\n\n").map((chunk, cIdx) => (
                      <p key={cIdx} className="mb-2 last:mb-0">{chunk}</p>
                    ))}
                  </div>
                </div>
              ))}
              {aiLoading && (
                <div className="text-left animate-pulse py-2">
                  <span className="text-[10px] bg-teal-50 text-[#00695C] px-2 py-1 rounded font-bold font-mono">
                    🤖 Sawaed adviser is reasoning and formulating...
                  </span>
                </div>
              )}
            </div>

            {/* Input keyboard bar */}
            <form onSubmit={handleSawaedAIQuery} className="p-3.5 bg-gray-50 border-t border-gray-200 flex gap-2">
              <input
                type="text"
                required
                placeholder="Ask Sened anything regarding DZ volunteer operations..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 bg-white border border-gray-300 rounded-xl px-3.5 text-xs focus:outline-emerald-600"
              />
              <button
                type="submit"
                className="bg-[#00695C] text-white hover:bg-black p-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center shadow-inner gap-1"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Ask Sened</span>
              </button>
            </form>

          </div>

        </div>
      )}

      {/* TAB H: SUPER ADMINISTRATION PANEL (ADMINS ONLY CONSOLE PANEL) */}
      {activeTab === "admin" && (
        <div className="space-y-6 animate-in fade-in duration-100" id="admin-management-panel">
          
          <div className="bg-gradient-to-br from-teal-950 to-teal-900 text-white rounded-2xl p-6 shadow-md">
            <span className="text-[10px] uppercase font-mono font-bold bg-[#FF7043] text-white py-0.5 px-2 rounded mb-2 inline-block">
              Secure Staff Console Access
            </span>
            <h2 className="text-xl sm:text-2xl font-black">{t.adminTitle}</h2>
            <p className="text-xs sm:text-sm text-gray-300 font-light mt-1.5 leading-normal max-w-2xl">
              Audit reported forestry/incident stream hazard cards, verify clinical units requested, assign volunteer coordinators, and analyze Algerian Wilaya distributions.
            </p>
          </div>

          {/* Graphical Analytics representing Wilaya participation using Recharts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            <div className="lg:col-span-8 bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-sm space-y-3">
              <span className="text-[10.5px] uppercase font-bold text-teal-800 font-mono">Statistical Audit Metrics</span>
              <h4 className="text-sm font-black text-gray-900">National Volunteer Engagement Distribution</h4>
              <p className="text-xs text-slate-500">Continuous telemetry participation counts per Algerian district center.</p>
              
              <div className="h-64 mt-4 text-xs">
                {dashboardMetrics?.wilayaDistribution ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dashboardMetrics.wilayaDistribution}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip formatter={(value) => [`${value} active responders`, 'Demography']} />
                      <Bar dataKey="count" fill="#00695C" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-400">
                    No active statistics parsed.
                  </div>
                )}
              </div>
            </div>

            {/* Audit Task queue checklist logs */}
            <div className="lg:col-span-4 bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-[10.5px] uppercase font-bold text-red-600 font-mono block mb-1">Audit Mod Queue</span>
                <h4 className="text-sm font-black text-gray-950 mb-4">Urgent Dispatch Logs Audit</h4>
                
                <div className="space-y-3.5 max-h-60 overflow-y-auto pr-1">
                  {incidents.filter(i => i.status === "PENDING").map((inc) => (
                    <div key={inc.id} className="p-3 bg-red-50/50 rounded-lg border border-red-100 text-xs text-gray-700 leading-normal">
                      <strong className="text-red-700 font-bold block">{inc.title}</strong>
                      <span className="text-[10px] text-gray-500 block mt-0.5">Wilaya: {inc.wilaya} • Reported by: {inc.reportedBy}</span>
                      
                      <div className="flex gap-2 mt-2 font-semibold">
                        <button
                          onClick={() => handleDeployIncident(inc.id)}
                          className="bg-red-600 hover:bg-black text-white text-[9.5px] py-1 px-2 rounded-md"
                        >
                          Approve and Dispatch
                        </button>
                      </div>
                    </div>
                  ))}
                  {incidents.filter(i => i.status === "PENDING").length === 0 && (
                    <div className="text-center py-6 text-xs text-gray-400">
                      No pending emergency moderation requests. All active dispatches approved.
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-teal-50 p-3 rounded-lg text-[10.5px] text-teal-900 border border-teal-100/30 leading-normal mt-4">
                🔒 System utilizes decentralized role authentication credentials for safety. Modifications are logged strictly under Admin UUID security keys.
              </div>
            </div>

          </div>

        </div>
      )}

      {/* Certificate Modal Showcase */}
      {academyCertModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-100">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 text-center border-4 border-double border-yellow-500 shadow-2xl relative">
            <button 
              onClick={() => setAcademyCertModal(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-black font-extrabold text-sm"
            >
              ✕
            </button>

            <Award className="w-16 h-16 text-yellow-500 mx-auto animate-pulse mb-3" />
            <span className="text-[10px] uppercase font-bold tracking-wider text-teal-800">Sawaed National Academy (الجمهورية الجزائرية)</span>
            
            <h3 className="text-lg font-black font-serif text-gray-900 mt-2">TECHNICAL DIPLOMA CERTIFICATE</h3>
            <p className="text-xs col-indigo-900 italic mt-1 bg-yellow-50 py-1 inline-block px-3 rounded text-yellow-800 font-bold">
              Verification Badge earned: Academy Scholar Medal
            </p>

            <div className="my-6 border-y border-gray-100 py-4 font-serif space-y-4">
              <p className="text-xs text-gray-400 uppercase tracking-widest leading-none">This honors and certifies that</p>
              <h4 className="text-xl font-bold font-serif text-[#00695C]">{currentUser ? currentUser.name : "Yassine Benali"}</h4>
              <p className="text-xs text-gray-500 leading-normal max-w-sm mx-auto">
                has successfully and with high honors completed all the required modules & practical audits of the course
              </p>
              <strong className="text-xs block text-slate-800 uppercase font-sans tracking-wide">
                "{academyCertModal}"
              </strong>
            </div>

            <div className="flex items-center justify-between text-[10px] text-gray-400 font-mono px-4">
              <span>Date: {new Date().toLocaleDateString()}</span>
              <span>Serial: SWD-DZ-{Date.now().toString().slice(-6)}</span>
            </div>

            <button
              onClick={() => setAcademyCertModal(null)}
              className="mt-6 w-full bg-[#00695C] hover:bg-black text-white py-2 rounded-xl text-xs font-bold transition-all"
            >
              Verify & Add Badge to Profile
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
