import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { CurrentUser, UserRole } from '../types';
import {
  Users,
  Shield,
  GraduationCap,
  Briefcase,
  Layers,
  ChevronDown,
  Check
} from 'lucide-react';

export const RoleSwitcher: React.FC = () => {
  const { currentUser, demoUsers, setCurrentUser } = useInventory();
  const [isOpen, setIsOpen] = useState(false);

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'storekeeper':
        return <Layers className="w-3.5 h-3.5 text-indigo-600" />;
      case 'teacher':
        return <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />;
      case 'bursar':
        return <Briefcase className="w-3.5 h-3.5 text-purple-600" />;
      case 'hod':
        return <Shield className="w-3.5 h-3.5 text-amber-600" />;
      default:
        return <Users className="w-3.5 h-3.5 text-slate-600" />;
    }
  };

  const getRoleBadgeStyle = (role: UserRole) => {
    switch (role) {
      case 'storekeeper':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'teacher':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'bursar':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'hod':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="relative">
      {/* Current Active Persona Trigger */}
      <button
        id="persona-switcher-button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-2.5 py-1.5 rounded-xl bg-slate-100/90 hover:bg-slate-200/80 border border-slate-200 text-xs transition-all cursor-pointer"
        title="Switch active user role persona"
      >
        <div className="w-6 h-6 rounded-lg bg-slate-900 text-white font-bold text-[10px] flex items-center justify-center">
          {currentUser.avatarInitials}
        </div>
        <div className="text-left hidden sm:block">
          <p className="font-bold text-slate-900 text-xs leading-none">{currentUser.name}</p>
          <p className="text-[10px] text-slate-500 font-medium leading-tight mt-0.5">{currentUser.roleTitle}</p>
        </div>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Popover Switcher */}
      {isOpen && (
        <div
          id="persona-switcher-dropdown"
          className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 p-3 animate-in fade-in slide-in-from-top-2 duration-150"
        >
          <div className="px-2 py-1.5 border-b border-slate-100 flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Switch Institutional Role
            </span>
            <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">
              Demo Personas
            </span>
          </div>

          <div className="space-y-1.5 my-2">
            {demoUsers.map((user) => {
              const isSelected = user.id === currentUser.id;

              return (
                <button
                  key={user.id}
                  onClick={() => {
                    setCurrentUser(user);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-start justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-white text-slate-800 border-slate-100 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start space-x-2.5">
                    <div
                      className={`w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {user.avatarInitials}
                    </div>

                    <div>
                      <p className={`font-bold text-xs ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                        {user.name}
                      </p>
                      <p className={`text-[11px] ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                        {user.roleTitle}
                      </p>
                      <span
                        className={`inline-block text-[10px] font-semibold mt-1 px-1.5 py-0.2 rounded border ${
                          isSelected
                            ? 'bg-white/20 text-white border-white/20'
                            : getRoleBadgeStyle(user.role)
                        }`}
                      >
                        {user.department}
                      </span>
                    </div>
                  </div>

                  {isSelected && <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-100 px-2 text-[11px] text-slate-500 leading-tight">
            Changing personas simulates distinct permissions, personal requisition views, and approval workflows.
          </div>
        </div>
      )}
    </div>
  );
};
