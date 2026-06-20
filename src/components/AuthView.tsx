import React, { useState } from "react";
import { Language, translations } from "../translations";
import { UserRole } from "../types";
import { Sparkles, Heart, ShieldAlert, BookOpen, Rocket, Award, ExternalLink } from "lucide-react";

interface AuthViewProps {
  language: Language;
  onLoginSuccess: (email: string, customProps: { name: string; role: UserRole; phone: string; wilaya: string }) => void;
}

export default function AuthView({ language, onLoginSuccess }: AuthViewProps) {
  const t = translations[language];
  const [email, setEmail] = useState("volunteer@sawaed.dz");
  const [name, setName] = useState("Amir Belkaïd");
  const [role, setRole] = useState<UserRole>("VOLUNTEER");
  const [phone, setPhone] = useState("+213 555 12 34 56");
  const [wilaya, setWilaya] = useState("16 - Alger");

  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      onLoginSuccess(email, { name, role, phone, wilaya });
      setIsLoading(false);
    }, 600);
  };

  const handleRolePreSelection = (roleType: UserRole, prefillEmail: string, prefillName: string) => {
    setRole(roleType);
    setEmail(prefillEmail);
    setName(prefillName);
    if (roleType === "NGO") {
      setPhone("+213 21 45 67 89");
      setWilaya("15 - Tizi Ouzou");
    } else if (roleType === "HOSPITAL") {
      setPhone("+213 21 23 45 67");
      setWilaya("16 - Alger");
    } else {
      setPhone("+213 555 12 34 56");
      setWilaya("16 - Alger");
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-10" id="auth-screen-container">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Branding & Features columns */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <span className="bg-[#00695C] text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider inline-block">
              Solidarity • Technology • Future
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-gray-900 tracking-tight leading-none text-balance">
              Sawaed DZ <span className="text-[#00695C]">(سواعد الجزائر)</span>
            </h1>
            <p className="text-lg text-[#004D40] font-medium leading-normal">
              The United National Volunteer & Disaster Response Network of Algeria.
            </p>
            <p className="text-xs sm:text-sm text-gray-500 max-w-xl leading-relaxed">
              Designed dynamically to scale for 1 Million citizens. Connecting local volunteers, hospitals, civil defense first-responders, mentors, and startups across the 58 Wilayas of Algeria.
            </p>
          </div>

          {/* Core Feature Pillars block */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { icon: ShieldAlert, title: "Emergency & Reforestation", desc: "Dispatch wildfire, flooding warnings, and mountain eco campaign volunteers", color: "text-red-600", bg: "bg-red-50" },
              { icon: Heart, title: "Emergency Blood Bridges", desc: "Connect hospital bypass triage desks with matched O- and A+ blood donors", color: "text-rose-600", bg: "bg-rose-50" },
              { icon: BookOpen, title: "Academy & Certificates", desc: "Acquire premium coding, marketing, hazard management with certified badges", color: "text-blue-600", bg: "bg-blue-50" },
              { icon: Rocket, title: "Incubator Matchmaker", desc: "Pitch Desert AgriTech & CleanTech idea oases. Partner with Algeria Venture", color: "text-emerald-600", bg: "bg-emerald-50" }
            ].map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div key={idx} className="bg-white p-4 rounded-xl border border-gray-100 flex items-start space-x-3 rtl:space-x-reverse shadow-sm">
                  <div className={`p-2 rounded-lg ${pillar.bg} ${pillar.color} shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-gray-900 leading-tight">{pillar.title}</h4>
                    <p className="text-[11px] text-gray-500 mt-1 leading-normal">{pillar.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Unified Authentication simulation form card */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 space-y-5 relative">
            
            {/* Algerian green decorative bar */}
            <div className="absolute top-0 inset-x-0 h-2 bg-[#00695C] rounded-t-2xl" />

            <div className="text-center">
              <h3 className="text-lg font-bold text-gray-900">Sign In to Sawaed Platform</h3>
              <p className="text-xs text-gray-400 mt-1">Select any simulated user role to explore permissions.</p>
            </div>

            {/* Quick pre-roll selectors */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block text-center">
                Demo role profiles (Click to hot-swap)
              </span>
              <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono">
                <button
                  onClick={() => handleRolePreSelection("VOLUNTEER", "volunteer@sawaed.dz", "Yassine Benali")}
                  className={`p-2 rounded border text-left flex items-center justify-between ${role === 'VOLUNTEER' ? 'bg-teal-50 border-teal-500 text-teal-900 font-bold' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                >
                  <span>🙋 Volunteer</span>
                  <span className="text-[8px] bg-white border px-1 rounded">Rescuer</span>
                </button>
                <button
                  onClick={() => handleRolePreSelection("NGO", "association@sawaed.dz", "Algerian Green Shield")}
                  className={`p-2 rounded border text-left flex items-center justify-between ${role === 'NGO' ? 'bg-teal-50 border-teal-500 text-teal-900 font-bold' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                >
                  <span>🏢 NGO Alliance</span>
                  <span className="text-[8px] bg-white border px-1 rounded">Camper</span>
                </button>
                <button
                  onClick={() => handleRolePreSelection("HOSPITAL", "mustapha.pacha@sawaed.dz", "CHUA Mustapha Pacha Hospital")}
                  className={`p-2 rounded border text-left flex items-center justify-between ${role === 'HOSPITAL' ? 'bg-teal-50 border-teal-500 text-teal-900 font-bold' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                >
                  <span>🏥 Hospital Desk</span>
                  <span className="text-[8px] bg-white border px-1 rounded">Blood</span>
                </button>
                <button
                  onClick={() => handleRolePreSelection("ADMIN", "admin@sawaed.dz", "Staff Administrator")}
                  className={`p-2 rounded border text-left flex items-center justify-between ${role === 'ADMIN' ? 'bg-teal-50 border-teal-500 text-teal-900 font-bold' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                >
                  <span>🔑 Staff Admin</span>
                  <span className="text-[8px] bg-white border px-1 rounded">Metrics</span>
                </button>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 flex items-center w-full">
                <div className="w-full border-t border-gray-100" />
              </div>
              <span className="relative bg-white px-2 text-[9px] font-bold text-gray-400 uppercase tracking-widest block mx-auto w-max z-10">
                OR Configure Manually
              </span>
            </div>

            {/* Manual configuration fields */}
            <form onSubmit={handleSubmit} className="space-y-3 text-xs text-gray-700">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10.5px] text-gray-500 font-medium mb-1">Your Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded"
                    placeholder="Amir Belkaïd"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] text-gray-500 font-medium mb-1">Authentic Role Account</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full p-2 border border-gray-300 rounded bg-white text-xs"
                  >
                    <option value="VOLUNTEER">Volunteer</option>
                    <option value="NGO">Non-Governmental Org (NGO)</option>
                    <option value="HOSPITAL">Hospital</option>
                    <option value="STARTUP_FOUNDER">Startup Founder</option>
                    <option value="MENTOR">Mentor</option>
                    <option value="ADMIN">Admin Staff</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10.5px] text-gray-500 font-medium mb-1">Active Wilaya *</label>
                  <select
                    value={wilaya}
                    onChange={(e) => setWilaya(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded bg-white"
                  >
                    <option value="16 - Alger">16 - Alger</option>
                    <option value="15 - Tizi Ouzou">15 - Tizi Ouzou</option>
                    <option value="31 - Oran">31 - Oran</option>
                    <option value="25 - Constantine">25 - Constantine</option>
                    <option value="13 - Tlemcen">13 - Tlemcen</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10.5px] text-gray-500 font-medium mb-1">Mobile Contact Phone *</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded"
                    placeholder="+213 555-XX-XX-XX"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10.5px] text-gray-500 font-medium mb-1">Identity E-mail Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded focus:border-[#00695C]"
                  placeholder="name@sawaed.dz"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#00695C] hover:bg-black text-white font-bold py-2.5 rounded-lg transition-all shadow-md flex items-center justify-center space-x-2"
                >
                  <span>{isLoading ? "Validating Account..." : "Enter Solidarity Portal"}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>

            <div className="text-[10.5px] text-center text-gray-400">
              Secured with Google Sandbox SSO and Role Access checks.
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
