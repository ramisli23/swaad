import React, { useState } from "react";
import { Language, translations } from "../translations";
import { User, Notification } from "../types";
import { Bell, Award, Flame, Languages, LogOut, User as UserIcon, ShieldAlert } from "lucide-react";

interface HeaderProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  currentUser: User | null;
  onLogout: () => void;
  notifications: Notification[];
  markNotificationAsRead: (id: string) => void;
}

export default function Header({
  language,
  setLanguage,
  currentUser,
  onLogout,
  notifications,
  markNotificationAsRead
}: HeaderProps) {
  const t = translations[language];
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  
  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#00695C] text-white shadow-md px-4 sm:px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* App Title & Logo */}
        <div className="flex items-center space-x-3 rtl:space-x-reverse">
          <div className="bg-white p-2 rounded-xl text-[#00695C] shadow-inner font-bold text-xl flex items-center justify-center border-2 border-[#26A69A]">
            <span className="text-xl">س</span>
            <span className="text-xs text-coral-500 font-mono tracking-wider ml-0.5">DZ</span>
          </div>
          <div>
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <h1 className="text-xl font-bold tracking-tight">{t.appName}</h1>
              <span className="bg-emerald-400 text-[#00695C] text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                {t.algerianFlag} Live
              </span>
            </div>
            <p className="hidden md:block text-[11px] text-[#E0F2F1] font-light max-w-sm">
              {t.appSub}
            </p>
          </div>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center space-x-3 rtl:space-x-reverse">
          
          {/* User Score Stats Card */}
          {currentUser && currentUser.role === "VOLUNTEER" && (
            <div className="hidden sm:flex items-center bg-[#004D40] hover:bg-[#003d33] border border-[#26A69A]/30 rounded-lg py-1 px-3 space-x-3 rtl:space-x-reverse transition-all text-sm">
              <div className="flex items-center space-x-1 text-[#26A69A]">
                <Flame className="w-4 h-4 text-orange-400 fill-orange-400" />
                <span className="text-white font-semibold font-mono">{currentUser.points || 0}</span>
                <span className="text-xs text-gray-300 font-light ml-0.5">{t.points}</span>
              </div>
              <div className="h-4 w-px bg-[#26A69A]/40" />
              <div className="flex items-center space-x-1">
                <Award className="w-4 h-4 text-yellow-400" />
                <span className="text-white font-medium text-xs">
                  {t.level} {currentUser.level || 1}
                </span>
              </div>
            </div>
          )}

          {/* Language Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowLangDropdown(!showLangDropdown);
                setShowNotifications(false);
              }}
              className="p-2 rounded-lg bg-[#004D40] hover:bg-teal-900 border border-[#26A69A]/30 transition-colors flex items-center space-x-1"
              id="lang-toggle-btn"
            >
              <Languages className="w-4 h-4" />
              <span className="text-xs uppercase font-medium">{language}</span>
            </button>
            {showLangDropdown && (
              <div className="absolute right-0 mt-2 w-36 rounded-lg bg-white text-gray-800 shadow-xl border border-gray-100 py-1 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-100">
                <button
                  onClick={() => { setLanguage("en"); setShowLangDropdown(false); }}
                  className={`w-full text-left px-4 py-2 text-xs hover:bg-teal-50 flex items-center justify-between ${language === "en" ? "font-bold text-[#00695C]" : ""}`}
                >
                  🇬🇧 {t.langEn}
                </button>
                <button
                  onClick={() => { setLanguage("fr"); setShowLangDropdown(false); }}
                  className={`w-full text-left px-4 py-2 text-xs hover:bg-teal-50 flex items-center justify-between ${language === "fr" ? "font-bold text-[#00695C]" : ""}`}
                >
                  🇫🇷 {t.langFr}
                </button>
                <button
                  onClick={() => { setLanguage("ar"); setShowLangDropdown(false); }}
                  className={`w-full text-left px-4 py-2 text-xs hover:bg-teal-50 flex items-center justify-between ${language === "ar" ? "font-bold text-[#00695C]" : ""}`}
                >
                  🇩🇿 {t.langAr}
                </button>
              </div>
            )}
          </div>

          {/* Incident Alert Broadcast Quick Hub for emergency triggers */}
          {unreadCount > 0 && (
            <div className="hidden lg:flex items-center bg-[#D32F2F] text-white animate-pulse px-3 py-1 rounded-full space-x-1 text-xs">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span className="font-semibold">{unreadCount} Active Warning Alerts</span>
            </div>
          )}

          {/* Notification Hub Bell */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowLangDropdown(false);
              }}
              className="p-2 rounded-lg bg-[#004D40] hover:bg-teal-900 border border-[#26A69A]/30 transition-colors relative"
              id="notification-hub-btn"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white shadow-sm animate-bounce">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 rtl:left-0 md:rtl:right-auto mt-2 w-80 max-h-96 overflow-y-auto rounded-xl bg-white text-gray-800 shadow-2xl border border-gray-100 py-2 z-50 animate-in fade-in duration-120">
                <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
                  <span className="font-bold text-xs text-[#00695C]">{t.notifsTitle}</span>
                  <span className="text-[10px] bg-teal-50 text-[#00695C] px-2 py-0.5 rounded-full font-medium">
                    {unreadCount} Unread
                  </span>
                </div>
                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-gray-400">
                    {t.allNotifs}
                  </div>
                ) : (
                  <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-3 text-xs transition-colors hover:bg-gray-50 flex flex-col space-y-1.5 ${!n.isRead ? "bg-teal-50/40 border-l-2 border-teal-500" : ""}`}
                      >
                        <div className="flex items-start justify-between">
                          <span className={`font-semibold ${n.type === 'EMERGENCY' ? 'text-red-600' : 'text-teal-900'}`}>{n.title}</span>
                          {!n.isRead && (
                            <button
                              onClick={() => markNotificationAsRead(n.id)}
                              className="text-[9px] text-[#00695C] hover:underline font-mono"
                            >
                              Mark Read
                            </button>
                          )}
                        </div>
                        <p className="text-gray-600 leading-normal text-[11px]">{n.message}</p>
                        <span className="text-[9px] text-gray-400 font-mono">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* User Profile Info / Logout Block */}
          {currentUser ? (
            <div className="flex items-center space-x-2 rtl:space-x-reverse border-l border-[#26A69A]/30 pl-2 rtl:pl-0 rtl:pr-2">
              <img
                src={currentUser.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full border border-emerald-400 object-cover"
              />
              <div className="hidden lg:block text-left rtl:text-right">
                <p className="font-medium text-xs leading-none">{currentUser.name}</p>
                <p className="text-[9px] text-[#26A69A] font-semibold tracking-wide mt-0.5 uppercase">
                  {currentUser.role.replace("_", " ")}
                </p>
              </div>
              <button
                onClick={onLogout}
                className="p-1.5 rounded-lg text-[#E0F2F1] hover:text-white hover:bg-teal-900 transition-colors"
                title={t.logout}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2 bg-gradient-to-r from-teal-700 to-teal-800 border border-teal-400/30 rounded-lg p-1">
              <UserIcon className="w-4 h-4 text-emerald-300" />
              <button className="text-xs px-2 py-1 font-semibold text-white">
                {t.unregistered}
              </button>
            </div>
          )}

        </div>
      </div>
    </header>
  );
}
