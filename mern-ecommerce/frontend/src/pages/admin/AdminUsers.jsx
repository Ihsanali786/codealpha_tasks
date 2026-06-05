import { useState, useEffect } from "react";
import { FiUsers, FiShield, FiUser, FiToggleLeft, FiToggleRight } from "react-icons/fi";
import { adminAPI } from "../../services/api";
import Spinner from "../../components/ui/Spinner";
import { formatDate } from "../../utils/helpers";
import toast from "react-hot-toast";

const AdminUsers = () => {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const { data } = await adminAPI.getUsers();
      setUsers(data.users || []);
    } catch {
      toast.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleToggle = async (id, name) => {
    try {
      await adminAPI.toggleUser(id);
      toast.success("User status updated: " + name);
      fetchUsers();
    } catch {
      toast.error("Failed to update user");
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <FiUsers style={{ color: "var(--color-cyan)" }} />
        <div>
          <h1
            className="text-2xl font-black"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Users
          </h1>
          <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
            {users.length} registered users
          </p>
        </div>
      </div>

      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: "var(--color-surface)",
          border: "1px solid var(--color-border)",
        }}
      >
        {loading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--color-border)" }}>
                  {["User","Email","Role","Joined","Status","Action"].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider"
                      style={{ color: "var(--color-text-dim)" }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user._id}
                    className="hover:bg-white/2 transition-colors"
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.02)" }}
                  >
                    {/* Avatar + name */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0"
                          style={{
                            background:
                              user.role === "admin"
                                ? "linear-gradient(135deg, var(--color-cyan), var(--color-violet))"
                                : "var(--color-surface-2)",
                            color:
                              user.role === "admin"
                                ? "#050508"
                                : "var(--color-text-muted)",
                          }}
                        >
                          {user.name[0].toUpperCase()}
                        </div>
                        <span className="font-semibold">{user.name}</span>
                      </div>
                    </td>

                    <td
                      className="px-4 py-3"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {user.email}
                    </td>

                    {/* Role */}
                    <td className="px-4 py-3">
                      <span
                        className="badge flex items-center gap-1 w-fit"
                        style={{
                          background:
                            user.role === "admin"
                              ? "var(--color-violet-dim)"
                              : "var(--color-surface-2)",
                          color:
                            user.role === "admin"
                              ? "var(--color-violet)"
                              : "var(--color-text-muted)",
                          border: "1px solid var(--color-border)",
                        }}
                      >
                        {user.role === "admin" ? (
                          <FiShield size={10} />
                        ) : (
                          <FiUser size={10} />
                        )}
                        {user.role}
                      </span>
                    </td>

                    <td
                      className="px-4 py-3 text-xs"
                      style={{ color: "var(--color-text-dim)" }}
                    >
                      {formatDate(user.createdAt)}
                    </td>

                    {/* Active status */}
                    <td className="px-4 py-3">
                      <span
                        className="badge"
                        style={{
                          background: user.isActive
                            ? "rgba(16,185,129,0.1)"
                            : "rgba(244,63,94,0.1)",
                          color: user.isActive
                            ? "var(--color-emerald)"
                            : "var(--color-rose)",
                        }}
                      >
                        {user.isActive ? "Active" : "Suspended"}
                      </span>
                    </td>

                    {/* Toggle (skip for admins) */}
                    <td className="px-4 py-3">
                      {user.role !== "admin" && (
                        <button
                          onClick={() => handleToggle(user._id, user.name)}
                          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all"
                          style={{
                            background: user.isActive
                              ? "rgba(244,63,94,0.1)"
                              : "rgba(16,185,129,0.1)",
                            color: user.isActive
                              ? "var(--color-rose)"
                              : "var(--color-emerald)",
                            border: "1px solid var(--color-border)",
                          }}
                        >
                          {user.isActive ? (
                            <><FiToggleLeft size={13} /> Suspend</>
                          ) : (
                            <><FiToggleRight size={13} /> Activate</>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;