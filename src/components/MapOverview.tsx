import React, { useState } from "react";
import { Language, translations } from "../translations";
import { Incident, BloodRequest, VolunteerEvent } from "../types";
import { ShieldAlert, Heart, Sprout, Filter, Info, MapPin } from "lucide-react";

interface MapOverviewProps {
  language: Language;
  incidents: Incident[];
  bloodRequests: BloodRequest[];
  events: VolunteerEvent[];
  onSelectWilaya: (wilayaName: string) => void;
}

// Algerian coordinate pins for beautiful interactive visual GIS simulation
const REGION_PINS = [
  { id: "reg-alger", name: "16 - Alger", label: "Algiers (العاصمة)", x: "42%", y: "15%", details: "North Center Coast Hub" },
  { id: "reg-tizi", name: "15 - Tizi Ouzou", label: "Tizi Ouzou (تيزي وزو)", x: "49%", y: "17%", details: "Kabylie forest mountains" },
  { id: "reg-oran", name: "31 - Oran", label: "Oran (وهران)", x: "18%", y: "24%", details: "Western coastal metropolis" },
  { id: "reg-const", name: "25 - Constantine", label: "Constantine (قسنطينة)", x: "64%", y: "25%", details: "Suspended bridges district" },
  { id: "reg-tlemcen", name: "13 - Tlemcen", label: "Tlemcen (تلمسان)", x: "8%", y: "32%", details: "Border highland zone" },
  { id: "reg-biskra", name: "07 - Biskra", label: "Biskra (بسكرة)", x: "55%", y: "42%", details: "Gate to the Sahara oases" },
  { id: "reg-ghardaia", name: "47 - Ghardaïa", label: "Ghardaïa (غرداية)", x: "39%", y: "60%", details: "Mzab Valley architectural heritage" },
  { id: "reg-ouargla", name: "30 - Ouargla", label: "Ouargla (ورقلة)", x: "50%", y: "68%", details: "Southern hydrocarbon oasis hub" },
  { id: "reg-tindouf", name: "37 - Tindouf", label: "Tindouf (تندوف)", x: "5%",  y: "80%", details: "Far southwest outpost" },
  { id: "reg-tam", name: "11 - Tamanrasset", label: "Tamanrasset (تمنراست)", x: "51%", y: "92%", details: "Ahaggar massive deep south" }
];

export default function MapOverview({
  language,
  incidents,
  bloodRequests,
  events,
  onSelectWilaya
}: MapOverviewProps) {
  const t = translations[language];
  const [selectedPin, setSelectedPin] = useState<typeof REGION_PINS[0] | null>(null);
  const [activeFilter, setActiveFilter] = useState<"ALL" | "EMERGENCY" | "BLOOD" | "CAMP">("ALL");

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6 overflow-hidden">
      
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900 flex items-center space-x-2 rtl:space-x-reverse">
            <span className="p-1 px-2 text-xs bg-emerald-50 text-emerald-800 rounded-lg">LIVE GIS</span>
            <span>Algeria Solidarity Map (خريطة التضامن الوطني)</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Interactive real-time visual tracking of civic activities and emergencies across our 58 wilayas.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-1.5 bg-gray-50 p-1.5 rounded-xl border border-gray-100 text-xs">
          <button
            onClick={() => setActiveFilter("ALL")}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${activeFilter === "ALL" ? "bg-white text-gray-900 shadow-sm font-semibold" : "text-gray-500 hover:text-gray-900"}`}
          >
            All Areas
          </button>
          <button
            onClick={() => setActiveFilter("EMERGENCY")}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center space-x-1 rtl:space-x-reverse ${activeFilter === "EMERGENCY" ? "bg-red-50 text-red-700 shadow-sm font-semibold" : "text-gray-500 hover:bg-gray-100"}`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
            <span>Alerts</span>
          </button>
          <button
            onClick={() => setActiveFilter("BLOOD")}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center space-x-1 rtl:space-x-reverse ${activeFilter === "BLOOD" ? "bg-rose-50 text-rose-700 shadow-sm font-semibold" : "text-gray-500 hover:bg-gray-100"}`}
          >
            <Heart className="w-3.5 h-3.5 text-rose-500" />
            <span>Blood</span>
          </button>
          <button
            onClick={() => setActiveFilter("CAMP")}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center space-x-1 rtl:space-x-reverse ${activeFilter === "CAMP" ? "bg-teal-50 text-[#00695C] shadow-sm font-semibold" : "text-gray-500 hover:bg-gray-100"}`}
          >
            <Sprout className="w-3.5 h-3.5 text-[#00695C]" />
            <span>Campaigns</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Geographic simulated coordinates board */}
        <div className="lg:col-span-8 bg-gradient-to-br from-teal-50/20 via-slate-50 to-gray-100 rounded-xl relative h-80 sm:h-96 border border-teal-100/30 overflow-hidden shadow-inner flex flex-col justify-end">
          
          {/* Subtle grid lines */}
          <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]" style={{ backgroundImage: "radial-gradient(ellipse at center, rgba(38,166,154,0.1) 0%, transparent 70%)" }} />
          
          <div className="absolute top-4 left-4 text-left z-10 pointer-events-none">
            <span className="text-[10px] font-mono text-gray-400 bg-white/80 backdrop-blur-sm px-2 py-1 rounded border border-gray-100">
              MEDITERRANEAN SEA COAST
            </span>
          </div>

          <div className="absolute bottom-4 right-4 text-right z-10 pointer-events-none font-mono text-[9px] text-gray-400">
            LAT 28.0339° N / LON 1.6596° E
          </div>

          {/* Map coordinate Pins container */}
          <div className="absolute inset-0">
            {REGION_PINS.map((pin) => {
              // Count live entities for the selected pin
              const matchingIncidents = incidents.filter(i => i.wilaya.includes(pin.name.split(" - ")[1]));
              const matchingBlood = bloodRequests.filter(b => b.wilaya.includes(pin.name.split(" - ")[1]));
              const matchingEvents = events.filter(e => e.wilaya.includes(pin.name.split(" - ")[1]));

              const incCount = matchingIncidents.length;
              const bldCount = matchingBlood.length;
              const evtCount = matchingEvents.length;

              // Hide pins based on filter
              if (activeFilter === "EMERGENCY" && incCount === 0) return null;
              if (activeFilter === "BLOOD" && bldCount === 0) return null;
              if (activeFilter === "CAMP" && evtCount === 0) return null;

              // Pulse color logic
              let pinColor = "bg-teal-600";
              if (incCount > 0) pinColor = "bg-red-500 animate-pulse";
              else if (bldCount > 0) pinColor = "bg-rose-500 animate-pulse";
              else if (evtCount > 0) pinColor = "bg-emerald-500";

              return (
                <button
                  key={pin.id}
                  onClick={() => {
                    setSelectedPin(pin);
                    onSelectWilaya(pin.name);
                  }}
                  className="absolute p-2 -translate-x-1/2 -translate-y-1/2 group transition-all z-20 focus:outline-none"
                  style={{ left: pin.x, top: pin.y }}
                >
                  <div className="relative">
                    {/* Pulsing visual halo */}
                    {(incCount > 0 || bldCount > 0) && (
                      <span className="absolute -inset-1.5 rounded-full bg-red-400/40 animate-ping inline-flex" />
                    )}
                    
                    <div className={`w-3.5 h-3.5 rounded-full ${pinColor} border-2 border-white shadow-md flex items-center justify-center`}>
                      <span className="absolute bottom-4 left-4 translate-x-1/2 scale-0 group-hover:scale-100 bg-gray-900 text-white rounded text-[10px] py-1 px-2 whitespace-nowrap shadow-xl transition-all pointer-events-none font-bold z-50">
                        {pin.label}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Dynamic Map Legend Overlay */}
          <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm border border-gray-100 rounded-xl p-3 shadow-md max-w-[200px] text-[10px] space-y-2 z-30">
            <span className="font-bold text-gray-800 uppercase tracking-wider block">Legend Indicators</span>
            <div className="space-y-1.5">
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 border border-white" />
                <span className="text-gray-600">Active Wildfires/Floods</span>
              </div>
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 border border-white" />
                <span className="text-gray-600">Urgent O- / A+ Blood Ask</span>
              </div>
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white" />
                <span className="text-gray-600">Civic Cleanups / Planting</span>
              </div>
            </div>
          </div>

          {/* Quick instructions bar */}
          <div className="bg-white/90 backdrop-blur-sm border-t border-gray-100 p-2 text-center text-[11px] font-medium text-[#00695C] w-full z-10 flex items-center justify-center space-x-1">
            <MapPin className="w-3.5 h-3.5" />
            <span>Click any map node below to filter events & details for that specific Algerian territory.</span>
          </div>

        </div>

        {/* Selected Wilaya Details Panel */}
        <div className="lg:col-span-4 rounded-xl border border-gray-100 p-4 bg-gray-50 flex flex-col justify-between">
          <div>
            <div className="pb-3 border-b border-gray-200">
              <span className="text-[10px] uppercase font-bold text-teal-600 tracking-wide">Territory Audit</span>
              <h3 className="text-base font-bold text-gray-800 mt-1">
                {selectedPin ? selectedPin.label : "Algeria - All Wilayas"}
              </h3>
              <p className="text-xs text-gray-500 italic mt-0.5">
                {selectedPin ? selectedPin.details : "Consolidated view of the national network pipeline."}
              </p>
            </div>

            {/* Simulated indicators */}
            <div className="mt-4 space-y-3.5">
              <div className="flex items-center justify-between text-xs text-gray-600">
                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                  <ShieldAlert className="w-4 h-4 text-red-500" />
                  <span>Reported Hazards</span>
                </div>
                <span className="font-mono font-bold bg-red-100 text-red-800 px-2 py-0.5 rounded text-[11px]">
                  {selectedPin ? incidents.filter(i => i.wilaya.includes(selectedPin.name.split(" - ")[1])).length : incidents.length} Active
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-600">
                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                  <Heart className="w-4 h-4 text-rose-500" />
                  <span>Blood Requests</span>
                </div>
                <span className="font-mono font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded text-[11px]">
                  {selectedPin ? bloodRequests.filter(b => b.wilaya.includes(selectedPin.name.split(" - ")[1])).length : bloodRequests.length} Ask
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-600">
                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                  <Sprout className="w-4 h-4 text-emerald-500" />
                  <span>Eco Campaigns</span>
                </div>
                <span className="font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[11px]">
                  {selectedPin ? events.filter(e => e.wilaya.includes(selectedPin.name.split(" - ")[1])).length : events.length} Registered
                </span>
              </div>
            </div>

            {/* Quick alert banner */}
            <div className="mt-5 p-3 rounded-lg bg-teal-50 border border-teal-100 text-xs text-teal-900 leading-normal flex items-start space-x-2 rtl:space-x-reverse">
              <Info className="w-4 h-4 text-[#00695C] shrink-0 mt-0.5" />
              <span>
                {selectedPin 
                  ? `Sawaed network matches 380+ certified volunteers in the surrounding communes of ${selectedPin.label.split(" (")[0]}.`
                  : "Sawaed DZ encompasses 5,420 registered civil protection helpers on-call across Algeria."}
              </span>
            </div>
          </div>

          <button
            onClick={() => {
              setSelectedPin(null);
              onSelectWilaya("");
            }}
            className="w-full mt-4 text-xs bg-white text-gray-700 hover:bg-gray-100 border border-gray-300 py-2 rounded-lg font-medium transition-all"
          >
            Reset Regional Filter
          </button>
        </div>

      </div>

    </div>
  );
}
