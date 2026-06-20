import React, { useState, useEffect } from "react";
import { Language, translations } from "./translations";
import { 
  User, Incident, BloodRequest, BloodDonor, VolunteerEvent, 
  Course, CourseProgress, StartupProject, Notification 
} from "./types";
import Header from "./components/Header";
import AuthView from "./components/AuthView";
import MainDashboard from "./components/MainDashboard";
import { ShieldCheck, HeartPulse, Sparkles, BellRing } from "lucide-react";

export default function App() {
  const [language, setLanguage] = useState<Language>("en");
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Core synchronized streams
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [bloodRequests, setBloodRequests] = useState<BloodRequest[]>([]);
  const [bloodDonors, setBloodDonors] = useState<BloodDonor[]>([]);
  const [events, setEvents] = useState<VolunteerEvent[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [userProgressList, setUserProgressList] = useState<CourseProgress[]>([]);
  const [startups, setStartups] = useState<StartupProject[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Sliding Toast Alert state
  const [toast, setToast] = useState<{ title: string; message: string; visible: boolean }>({
    title: "",
    message: "",
    visible: false
  });

  // Pull active initial datasets on mount
  useEffect(() => {
    fetchInitialData();
  }, [currentUser]);

  const fetchInitialData = async () => {
    try {
      // 1. Incidents
      const incRes = await fetch("/api/incidents");
      if (incRes.ok) {
        const d = await incRes.json();
        setIncidents(d);
      }

      // 2. Blood requests
      const blRes = await fetch("/api/blood/requests");
      if (blRes.ok) {
        const d = await blRes.json();
        setBloodRequests(d);
      }

      // 3. Registered Donors
      const donRes = await fetch("/api/blood/donors");
      if (donRes.ok) {
        const d = await donRes.json();
        setBloodDonors(d);
      }

      // 4. Civic events
      const evRes = await fetch("/api/events");
      if (evRes.ok) {
        const d = await evRes.json();
        setEvents(d);
      }

      // 5. Academy courses
      const crRes = await fetch("/api/academy/courses");
      if (crRes.ok) {
        const d = await crRes.json();
        setCourses(d);
      }

      // 6. Incubators
      const stRes = await fetch("/api/startups");
      if (stRes.ok) {
        const d = await stRes.json();
        setStartups(d);
      }

      // 7. Notifications context
      if (currentUser) {
        const notRes = await fetch(`/api/notifications/${currentUser.id}`);
        if (notRes.ok) {
          const d = await notRes.json();
          setNotifications(d);
        }
      }
    } catch (err) {
      console.error("Failed to link Sawaed express api stream:", err);
    }
  };

  // Helper trigger for gamification achievements & notifications
  const triggerNotification = (title: string, message: string, type: any) => {
    // Show sliding toast
    setToast({ title, message, visible: true });
    setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
    }, 4500);

    // Append to mutable list locally
    if (currentUser) {
      const newNotif: Notification = {
        id: "not-client-" + Date.now(),
        userId: currentUser.id,
        title,
        message,
        type,
        isRead: false,
        createdAt: new Date().toISOString()
      };
      setNotifications(prev => [newNotif, ...prev]);
    }
  };

  const markNotificationAsRead = async (notifId: string) => {
    try {
      const r = await fetch("/api/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId: notifId })
      });
      if (r.ok) {
        setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, isRead: true } : n));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Login
  const handleLoginSuccess = async (email: string, customProps: any) => {
    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, ...customProps })
      });
      if (r.ok) {
        const data = await r.json();
        if (data.success) {
          setCurrentUser(data.user);
          // Pull personalized course progress logs
          const prRes = await fetch(`/api/academy/progress/${data.user.id}`);
          if (prRes.ok) {
            const pr = await prRes.json();
            setUserProgressList(pr);
          }
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setNotifications([]);
    setUserProgressList([]);
  };

  const currentT = translations[language];

  return (
    <div 
      className="min-h-screen bg-[#F5F7FA] text-gray-800 transition-all font-sans antialiased"
      dir={language === "ar" ? "rtl" : "ltr"}
      id="sawaed-global-shell"
    >
      
      {/* Global Navbar */}
      <Header
        language={language}
        setLanguage={setLanguage}
        currentUser={currentUser}
        onLogout={handleLogout}
        notifications={notifications}
        markNotificationAsRead={markNotificationAsRead}
      />

      {/* Main Container */}
      <main className="pb-16">
        {currentUser ? (
          <MainDashboard
            language={language}
            currentUser={currentUser}
            setCurrentUser={setCurrentUser}
            incidents={incidents}
            setIncidents={setIncidents}
            bloodRequests={bloodRequests}
            setBloodRequests={setBloodRequests}
            bloodDonors={bloodDonors}
            setBloodDonors={setBloodDonors}
            events={events}
            setEvents={setEvents}
            courses={courses}
            userProgressList={userProgressList}
            setUserProgressList={setUserProgressList}
            startups={startups}
            setStartups={setStartups}
            triggerNotification={triggerNotification}
          />
        ) : (
          <AuthView 
            language={language} 
            onLoginSuccess={handleLoginSuccess} 
          />
        )}
      </main>

      {/* Footer Branding Line */}
      <footer className="w-full border-t border-gray-200/50 py-4 text-center text-xs text-gray-400 bg-white">
        © {new Date().getFullYear()} Sawaed DZ (سواعد الجزائر) • National Humanitarian Portal • Algeria Safe Haven Network.
      </footer>

      {/* Sliding Toasts Achievement Popups */}
      {toast.visible && (
        <div className="fixed bottom-6 right-6 rtl:right-auto rtl:left-6 max-w-sm w-full bg-slate-900 text-white rounded-2xl shadow-2xl p-4 border border-teal-500/30 z-[999] animate-bounce-short flex items-start space-x-3 rtl:space-x-reverse pointer-events-none transition-all duration-300">
          <div className="bg-emerald-500 text-slate-950 p-2 rounded-xl shrink-0">
            <BellRing className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <strong className="text-xs font-bold text-teal-400 leading-tight block">{toast.title}</strong>
            <p className="text-[11px] text-gray-300 leading-normal">{toast.message}</p>
          </div>
        </div>
      )}

    </div>
  );
}
