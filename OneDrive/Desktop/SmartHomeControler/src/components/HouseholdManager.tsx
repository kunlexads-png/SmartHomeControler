import React, { useState } from "react";
import { Users, UserPlus, ShieldAlert, Key, UserCheck, Trash, RefreshCw, Star, Info } from "lucide-react";
import { HouseholdMember } from "../types";

interface HouseholdManagerProps {
  members: HouseholdMember[];
  onUpdateMember: (id: string, updates: Partial<HouseholdMember>) => void;
  onAddMember: (member: HouseholdMember) => void;
  onRemoveMember: (id: string) => void;
}

const sampleAvatars = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=120",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=120",
  "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&q=80&w=120",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=120",
];

export default function HouseholdManager({ members, onUpdateMember, onAddMember, onRemoveMember }: HouseholdManagerProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [selectedRole, setSelectedRole] = useState<"Admin" | "Member" | "Guest">("Member");
  const [selectedStatus, setSelectedStatus] = useState<"Home" | "Away">("Home");

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    // Pick random avatar
    const randomAvatar = sampleAvatars[Math.floor(Math.random() * sampleAvatars.length)];

    const newMember: HouseholdMember = {
      id: `member-${Date.now()}`,
      name: newName,
      role: selectedRole,
      avatar: randomAvatar,
      activeStatus: selectedStatus,
      lastActive: "Active now",
    };

    onAddMember(newMember);
    setNewName("");
    setShowAddForm(false);
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "Admin":
        return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30";
      case "Member":
        return "bg-indigo-505/10 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30";
      case "Guest":
        return "bg-slate-100 dark:bg-slate-805 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  return (
    <div id="household-wrapper-comp" className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Users className="text-amber-500" size={20} />
            <span>Household & Roles Registry</span>
          </h3>
          <p className="text-xs text-slate-400">Review member presence indicators & geofencing access layers</p>
        </div>

        <button
          id="toggle-add-member-form-btn"
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl px-4 py-2 text-xs font-bold leading-none flex items-center gap-1.5 shadow-sm shadow-amber-505/10 self-start sm:self-auto cursor-pointer"
        >
          <UserPlus size={14} /> Register Member
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleFormSubmit}
          className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-4 animate-fadeIn transition-colors"
        >
          <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider pb-2 border-b border-slate-100 dark:border-slate-800/80">
            Invite New Member to Estate Hub
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Full Name</label>
              <input
                id="member-name-input"
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Liam Mercer"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-805 text-slate-800 dark:text-white rounded-xl px-3 py-2 text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Access Role Level</label>
              <select
                id="member-role-select"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as any)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-805 text-slate-800 dark:text-white rounded-xl px-3 py-2.5 text-sm outline-none"
              >
                <option value="Admin">Admin (Full Control + SDK Access)</option>
                <option value="Member">Member (Room toggle permission)</option>
                <option value="Guest">Guest (Temporal view access)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Geofence Status</label>
              <select
                id="member-status-select"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as any)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-805 text-slate-800 dark:text-white rounded-xl px-3 py-2.5 text-sm outline-none"
              >
                <option value="Home">Home (Inside Geofence)</option>
                <option value="Away">Away (Outside Geofence)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              id="cancel-add-member-btn"
              type="button"
              onClick={() => setShowAddForm(false)}
              className="bg-slate-150 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-350 rounded-xl px-4 py-2 text-xs font-bold"
            >
              Cancel
            </button>
            <button
              id="submit-add-member-btn"
              type="submit"
              className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl px-5 py-2 text-xs font-bold shadow-sm shadow-amber-500/10"
            >
              Add Member
            </button>
          </div>
        </form>
      )}

      {/* Grid of Household users */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map((member) => (
          <div
            key={member.id}
            id={`member-card-${member.id}`}
            className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm hover:shadow transition-all flex flex-col justify-between"
          >
            <div className="flex items-start gap-4 mb-4">
              <img
                src={member.avatar}
                alt={member.name}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-full object-cover ring-2 ring-slate-100 dark:ring-slate-800 pointer-events-none"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h4 className="font-bold text-slate-800 dark:text-white truncate text-base">
                    {member.name}
                  </h4>
                  {member.role === "Admin" && <Star size={12} className="text-amber-500 fill-amber-500" />}
                </div>
                
                <div className="flex items-center gap-1.5 mt-1">
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${getRoleBadgeColor(member.role)}`}>
                    {member.role}
                  </span>
                  
                  <span className={`w-2 h-2 rounded-full ${
                    member.activeStatus === "Home"
                      ? "bg-emerald-500"
                      : member.activeStatus === "Away"
                      ? "bg-amber-500"
                      : "bg-slate-400"
                  }`} />
                  <span className="text-[11px] text-slate-450 dark:text-slate-500 font-mono capitalize">
                    {member.activeStatus}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-2 pt-3 border-t border-slate-100 dark:border-slate-800/60 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-mono">Geofence Position</span>
                <select
                  id={`member-presence-select-${member.id}`}
                  value={member.activeStatus}
                  onChange={(e) => onUpdateMember(member.id, { activeStatus: e.target.value as any })}
                  className="bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs rounded-lg px-2 py-1 outline-none font-bold"
                >
                  <option value="Home">In Estate Geofence</option>
                  <option value="Away">Away (Remote active)</option>
                  <option value="Offline">Invisible</option>
                </select>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-mono">Adjust Role</span>
                <select
                  id={`member-role-change-select-${member.id}`}
                  value={member.role}
                  onChange={(e) => onUpdateMember(member.id, { role: e.target.value as any })}
                  className="bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs rounded-lg px-2 py-1 outline-none font-bold"
                >
                  <option value="Admin">Administrator</option>
                  <option value="Member">Member access</option>
                  <option value="Guest">Guest account</option>
                </select>
              </div>

              <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1">
                <span>Last active parameter: {member.lastActive}</span>
                {member.role !== "Admin" && (
                  <button
                    id={`remove-member-btn-${member.id}`}
                    onClick={() => onRemoveMember(member.id)}
                    className="text-red-500 hover:text-red-600 font-bold transition-all"
                  >
                    Revoke Token
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 bg-blue-500/5 border border-blue-505/20 dark:border-slate-800 rounded-2xl flex gap-3 text-slate-650 dark:text-slate-400 text-xs leading-relaxed">
        <Info className="text-blue-500 shrink-0 mt-0.5" size={16} />
        <p>
          Permissions are localized to immediate client state. Adjusting role layers controls edit authorizations for schedules and portal seals. Admin users have complete read/write access token controls.
        </p>
      </div>
    </div>
  );
}
