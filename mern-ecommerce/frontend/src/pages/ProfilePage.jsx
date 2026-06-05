import { useState } from "react";
import { motion } from "framer-motion";
import { FiUser, FiMail, FiPhone, FiSave, FiLock } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { authAPI } from "../services/api";
import Spinner from "../components/ui/Spinner";
import toast from "react-hot-toast";

const ProfilePage = () => {
  const { user, login } = useAuth();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await authAPI.updateProfile(profileForm);
      toast.success("Profile updated!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    setSavingPassword(true);
    try {
      await authAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success("Password changed!");
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change password");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1
          className="text-3xl font-black mb-8"
          style={{ fontFamily: "var(--font-display)" }}
        >
          My Profile
        </h1>

        {/* Avatar + Name header */}
        <div
          className="flex items-center gap-5 p-6 rounded-2xl mb-6"
          style={{
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
          }}
        >
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black flex-shrink-0"
            style={{
              background:
                "linear-gradient(135deg, var(--color-cyan), var(--color-violet))",
              color: "#050508",
              fontFamily: "var(--font-display)",
            }}
          >
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-lg" style={{ fontFamily: "var(--font-display)" }}>
              {user?.name}
            </p>
            <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
              {user?.email}
            </p>
            <span
              className="badge mt-1 inline-flex"
              style={{
                background:
                  user?.role === "admin"
                    ? "var(--color-violet-dim)"
                    : "var(--color-cyan-dim)",
                color:
                  user?.role === "admin"
                    ? "var(--color-violet)"
                    : "var(--color-cyan)",
              }}
            >
              {user?.role}
            </span>
          </div>
        </div>

        {/* Profile form */}
        <form
          onSubmit={handleProfileSave}
          className="glass rounded-2xl p-6 mb-6 space-y-4"
          style={{ border: "1px solid var(--color-border)" }}
        >
          <h2 className="font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>
            Personal Information
          </h2>

          <div>
            <label
              className="block text-sm font-medium mb-1.5"
              style={{ color: "var(--color-text-muted)" }}
            >
              Full Name
            </label>
            <div className="relative">
              <FiUser
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: "var(--color-text-dim)" }}
              />
              <input
                value={profileForm.name}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, name: e.target.value })
                }
                className="input pl-10 text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label
              className="block text-sm font-medium mb-1.5"
              style={{ color: "var(--color-text-muted)" }}
            >
              Email Address
            </label>
            <div className="relative">
              <FiMail
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: "var(--color-text-dim)" }}
              />
              <input
                value={user?.email}
                disabled
                className="input pl-10 text-sm opacity-50 cursor-not-allowed"
              />
            </div>
            <p className="text-xs mt-1" style={{ color: "var(--color-text-dim)" }}>
              Email cannot be changed
            </p>
          </div>

          <div>
            <label
              className="block text-sm font-medium mb-1.5"
              style={{ color: "var(--color-text-muted)" }}
            >
              Phone Number
            </label>
            <div className="relative">
              <FiPhone
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: "var(--color-text-dim)" }}
              />
              <input
                value={profileForm.phone}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, phone: e.target.value })
                }
                className="input pl-10 text-sm"
                placeholder="+1 (555) 000-0000"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary px-6 py-2.5"
            disabled={savingProfile}
          >
            {savingProfile ? <Spinner size="sm" /> : <><FiSave size={14} /> Save Changes</>}
          </button>
        </form>

        {/* Password form */}
        <form
          onSubmit={handlePasswordSave}
          className="glass rounded-2xl p-6 space-y-4"
          style={{ border: "1px solid var(--color-border)" }}
        >
          <h2 className="font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>
            Change Password
          </h2>

          {[
            { key: "currentPassword", label: "Current Password",  auto: "current-password" },
            { key: "newPassword",     label: "New Password",      auto: "new-password"     },
            { key: "confirmPassword", label: "Confirm Password",  auto: "new-password"     },
          ].map((field) => (
            <div key={field.key}>
              <label
                className="block text-sm font-medium mb-1.5"
                style={{ color: "var(--color-text-muted)" }}
              >
                {field.label}
              </label>
              <div className="relative">
                <FiLock
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--color-text-dim)" }}
                />
                <input
                  type="password"
                  autoComplete={field.auto}
                  value={passwordForm[field.key]}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, [field.key]: e.target.value })
                  }
                  className="input pl-10 text-sm"
                  required
                />
              </div>
            </div>
          ))}

          <button
            type="submit"
            className="btn btn-outline px-6 py-2.5"
            disabled={savingPassword}
          >
            {savingPassword ? <Spinner size="sm" /> : <><FiLock size={14} /> Update Password</>}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default ProfilePage;