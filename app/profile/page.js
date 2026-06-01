"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getUser, getMyRecipes, setUser as storeUser, removeUser, getToken } from "@/lib/store";
import {
  getMe,
  updateMe,
  updateMyPassword,
  deleteMe as deleteMeAPI,
  deleteMyRecipe,
  adminDeleteRecipe,
  getAllUsers,
  updateUserRole,
  adminDeleteUser,
  getCategories,
  createCategory,
  deleteCategory,
} from "@/lib/api";
import RecipeCard from "@/components/RecipeCard";
import Footer from "@/components/Footer";
import { showToast } from "@/components/Toast";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [myRecipes, setMyRecipes] = useState([]);
  const [allRecipes, setAllRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");
  const [adminSearch, setAdminSearch] = useState("");

  // ── Update Me form state ──
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // ── Change Password form state ──
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // ── Delete account state ──
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // ── Admin User Management state ──
  const [allUsers, setAllUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [updatingUserRole, setUpdatingUserRole] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);

  // ── Admin Category Management state ──
  const [categories, setCategories] = useState([]);
  const [newCatName, setNewCatName] = useState("");
  const [newCatEmoji, setNewCatEmoji] = useState("");
  const [newCatImg, setNewCatImg] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState(null);

  // ── Fetch user on mount ──
  useEffect(() => {
    const u = getUser();
    if (!u) {
      router.push("/login");
      return;
    }
    setUser(u);
    setEditName(u.name || "");
    setEditEmail(u.email || "");

    async function fetchRecipesData() {
      try {
        // Fetch My Recipes
        const res = await fetch(
          ` https://recipe-sharing-backend-rl7e.onrender.com/api/v1/recipes?creator=${u._id}`,
          {
            headers: {
              ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
            },
          }
        );
        let fetchedMy = [];
        if (res.ok) {
          const data = await res.json();
          if (data && data.data && data.data.data) {
            fetchedMy = data.data.data;
          }
        }
        setMyRecipes([...fetchedMy, ...getMyRecipes()]);

        // If admin, fetch All Recipes
        if (u.role === "admin") {
          const allRes = await fetch(
            ` https://recipe-sharing-backend-rl7e.onrender.com/api/v1/recipes`,
            {
              headers: {
                ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
              },
            }
          );
          let fetchedAll = [];
          if (allRes.ok) {
            const allData = await allRes.json();
            if (allData && allData.data && allData.data.data) {
              fetchedAll = allData.data.data;
            }
          }
          setAllRecipes(fetchedAll);

          // Fetch all users
          try {
            const usersData = await getAllUsers();
            setAllUsers(usersData || []);
          } catch (err) {
            console.warn("Failed to fetch all users:", err);
          }

          // Fetch all categories
          try {
            const catsData = await getCategories();
            setCategories(catsData || []);
          } catch (err) {
            console.warn("Failed to fetch all categories:", err);
          }
        }
      } catch (err) {
        console.warn("Failed to fetch recipes from backend for profile:", err);
        setMyRecipes(getMyRecipes());
      } finally {
        setLoading(false);
      }
    }
    fetchRecipesData();
  }, [router]);

  // Refresh user from backend 
  async function refreshUser() {
    try {
      const freshUser = await getMe();
      storeUser(freshUser, getToken());
      setUser(freshUser);
      setEditName(freshUser.name || "");
      setEditEmail(freshUser.email || "");
      window.dispatchEvent(new Event("cucinare:auth"));
    } catch (err) {
      console.warn("Failed to refresh user:", err);
    }
  }

  // Handlers 
  async function handleUpdateProfile(e) {
    e.preventDefault();
    if (!editName.trim() || !editEmail.trim()) {
      showToast("⚠️ Name and email are required.");
      return;
    }
    try {
      setUpdatingProfile(true);
      const updatedUser = await updateMe(editName.trim(), editEmail.trim());
      storeUser(updatedUser, getToken());
      setUser(updatedUser);
      window.dispatchEvent(new Event("cucinare:auth"));
      showToast("✅ Profile updated successfully!");
    } catch (err) {
      showToast(`❌ ${err.message}`);
    } finally {
      setUpdatingProfile(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      showToast("⚠️ Please fill in all password fields.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      showToast("⚠️ New passwords do not match.");
      return;
    }
    try {
      setUpdatingPassword(true);
      const { user: updatedUser, token } = await updateMyPassword(
        currentPassword,
        newPassword,
        confirmNewPassword
      );
      storeUser(updatedUser, token);
      setUser(updatedUser);
      window.dispatchEvent(new Event("cucinare:auth"));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      showToast("✅ Password changed successfully!");
    } catch (err) {
      showToast(`❌ ${err.message}`);
    } finally {
      setUpdatingPassword(false);
    }
  }

  async function handleDeleteAccount() {
    try {
      setDeleting(true);
      await deleteMeAPI();
      removeUser();
      window.dispatchEvent(new Event("cucinare:auth"));
      showToast("👋 Account deactivated. We'll miss you!");
      router.push("/");
    } catch (err) {
      showToast(`❌ ${err.message}`);
    } finally {
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  }

  // ── Admin User Management Handlers ──
  async function handleRoleChange(userId, newRole) {
    if (userId === user?._id) {
      if (!confirm("⚠️ Are you sure you want to change your own role? This will remove your admin access and restrict features.")) {
        return;
      }
    }
    try {
      setUpdatingUserRole(userId);
      await updateUserRole(userId, newRole);
      setAllUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
      );
      showToast("✅ User role updated successfully!");
      if (userId === user?._id) {
        await refreshUser();
      }
    } catch (err) {
      showToast(`❌ ${err.message}`);
    } finally {
      setUpdatingUserRole(null);
    }
  }

  async function handleDeleteUser(userId) {
    if (userId === user?._id) {
      showToast("❌ You cannot delete your own account from here. Use the Danger Zone tab.");
      return;
    }
    if (confirm("⚠️ Are you sure you want to delete this user? This action is permanent and cannot be undone!")) {
      try {
        setDeletingUser(userId);
        await adminDeleteUser(userId);
        setAllUsers((prev) => prev.filter((u) => u._id !== userId));
        showToast("🗑️ User deleted successfully.");
      } catch (err) {
        showToast(`❌ ${err.message}`);
      } finally {
        setDeletingUser(null);
      }
    }
  }

  // ── Admin Category Management Handlers ──
  async function handleCreateCategory(e) {
    e.preventDefault();
    if (!newCatName.trim()) {
      showToast("⚠️ Name is required.");
      return;
    }
    try {
      setCreatingCategory(true);
      const created = await createCategory(
        newCatName.trim(),
        newCatEmoji.trim(),
        newCatImg.trim()
      );
      setCategories((prev) => [...prev, created]);
      setNewCatName("");
      setNewCatEmoji("");
      setNewCatImg("");
      showToast("🎉 Category created successfully!");
    } catch (err) {
      showToast(`❌ ${err.message}`);
    } finally {
      setCreatingCategory(false);
    }
  }

  async function handleDeleteCategory(catId) {
    if (confirm("⚠️ Are you sure you want to delete this category? This cannot be undone!")) {
      try {
        setDeletingCategory(catId);
        await deleteCategory(catId);
        setCategories((prev) => prev.filter((c) => c._id !== catId));
        showToast("🗑️ Category deleted successfully.");
      } catch (err) {
        showToast(`❌ ${err.message}`);
      } finally {
        setDeletingCategory(null);
      }
    }
  }

  if (loading)
    return (
      <>
        {/* Skeleton: Profile Header */}
        <div
          className="relative px-10 pt-16 pb-20 overflow-hidden"
          style={{ background: "linear-gradient(135deg, #3b5c3f 0%, #2a4a2e 100%)" }}
        >
          <div className="relative flex flex-col items-center text-center">
            {/* Avatar circle */}
            <div className="skeltoin w-24 h-24 rounded-full mb-4 opacity-40" />
            {/* Name */}
            <div className="skeltoin h-7 w-40 rounded-xl mb-3 opacity-30" />
            {/* Email */}
            <div className="skeltoin h-3 w-28 rounded-xl mb-2 opacity-25" />
            {/* Stats */}
            <div className="flex gap-10 mt-6">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex flex-col items-center gap-2">
                  <div className="skeltoin h-8 w-10 rounded-lg opacity-30" />
                  <div className="skeltoin h-2 w-14 rounded-lg opacity-20" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Skeleton: Tabs + Cards */}
        <div className="max-w-3xl mx-auto px-6 -mt-6 relative z-10">
          <div className="bg-white rounded-2xl shadow-xl border border-parchment overflow-hidden p-8">
            {/* Tab bar skeleton */}
            <div className="flex gap-3 mb-8">
              {[1, 2, 3].map((t) => (
                <div key={t} className="skeltoin h-9 w-28 rounded-xl" />
              ))}
            </div>
            {/* Recipe card skeletons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[1, 2, 3, 4].map((c) => (
                <div key={c} className="rounded-xl overflow-hidden shadow-md">
                  <div className="skeltoin h-44 w-full" />
                  <div className="p-4 space-y-3">
                    <div className="skeltoin h-5 w-3/4 rounded-lg" />
                    <div className="skeltoin h-3 w-full rounded-lg" />
                    <div className="skeltoin h-3 w-1/2 rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="h-16" />
      </>
    );
  if (!user) return null;

  const initials = (user.name || "User")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const tabs = [
    { id: "profile", label: "My Profile", icon: "👤" },
    { id: "recipes", label: "My Recipes", icon: "📖" },
    ...(user?.role === "admin"
      ? [
          { id: "all-recipes", label: "All Recipes", icon: "🌐" },
          { id: "all-users", label: "Manage Users", icon: "👥" },
          { id: "categories", label: "Categories", icon: "📁" },
        ]
      : []),
    { id: "security", label: "Security", icon: "🔒" },
    { id: "danger", label: "Account", icon: "⚙️" },
  ];

  const inputClass =
    "w-full px-4 py-3 rounded-xl border-[1.5px] border-parchment bg-cream text-ink text-sm " +
    "focus:border-terracotta focus:shadow-[0_0_0_3px_rgba(196,98,45,0.12)] focus:bg-white " +
    "outline-none transition-all duration-300";
  const labelClass =
    "block text-[0.7rem] font-semibold uppercase tracking-widest text-muted mb-2";

  return (
    <>
      {/* Profile Header */}
      <div
        className="relative px-10 pt-16 pb-20 overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #3b5c3f 0%, #2a4a2e 100%)",
        }}
      >
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23fff'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        <div className="relative flex flex-col items-center text-center">
          <div
            className="w-24 h-24 rounded-full bg-terracotta flex items-center justify-center
                        font-playfair text-4xl text-white font-bold
                        border-4 border-white/25 mb-4 shadow-xl"
          >
            {initials}
          </div>
          <h2 className="font-playfair text-3xl text-white mb-1">
            {user.name}
          </h2>
          <p className="text-white/60 text-sm mb-1">{user.email}</p>
          <span className="inline-block mt-1 px-3 py-0.5 rounded-full text-[0.65rem] uppercase tracking-widest font-semibold bg-white/10 text-white/70 border border-white/10">
            {user.role || "user"}
          </span>

          <div className="flex gap-10 mt-6">
            <div className="text-center">
              <div className="font-playfair text-3xl text-white">{myRecipes.length}</div>
              <div className="text-white/50 text-xs uppercase tracking-widest mt-1">
                Recipes
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-[1010px] mx-auto px-6 -mt-6 relative z-10">
        <div className="bg-white rounded-2xl shadow-xl shadow-black/5 border border-parchment overflow-hidden">
          {/* Tab Buttons */}
          <div className="flex border-b border-parchment overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-4 text-sm font-medium transition-all duration-300 whitespace-nowrap border-b-2
                  ${
                    activeTab === tab.id
                      ? "border-terracotta text-terracotta bg-terracotta/5"
                      : "border-transparent text-muted hover:text-ink hover:bg-parchment/50"
                  }`}
              >
                <span className="text-base">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB: Profile */}
          {activeTab === "profile" && (
            <div className="p-8 animate-[fadeIn_0.3s_ease]">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-terracotta/10 flex items-center justify-center text-lg">
                  ✏️
                </div>
                <div>
                  <h3 className="font-playfair text-xl text-ink">
                    Update Profile
                  </h3>
                  <p className="text-xs text-muted">
                    Change your name or email address
                  </p>
                </div>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-5">
                <div>
                  <label className={labelClass}>Full Name</label>
                  <input
                    type="text"
                    className={inputClass}
                    placeholder="Your full name"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass}>Email Address</label>
                  <input
                    type="email"
                    className={inputClass}
                    placeholder="you@example.com"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={updatingProfile}
                    className="px-6 py-3 bg-terracotta text-white rounded-xl font-medium text-sm
                             hover:bg-burnt transition-all duration-300 disabled:opacity-50
                             shadow-md shadow-terracotta/20"
                  >
                    {updatingProfile ? "Saving…" : "Save Changes"}
                  </button>
                  <button
                    type="button"
                    onClick={refreshUser}
                    className="px-5 py-3 border-[1.5px] border-parchment text-muted rounded-xl text-sm font-medium
                             hover:bg-parchment/50 transition-all duration-300"
                  >
                    ↻ Refresh from Server
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB: Recipes */}
          {activeTab === "recipes" && (
            <div className="p-8 animate-[fadeIn_0.3s_ease]">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-terracotta/10 flex items-center justify-center text-lg">
                  📖
                </div>
                <div>
                  <h3 className="font-playfair text-xl text-ink">
                    My Recipes
                  </h3>
                  <p className="text-xs text-muted">
                    Recipes you&apos;ve created
                  </p>
                </div>
              </div>

              {myRecipes.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pb-7 max-h-[500px] overflow-y-auto">
                  {myRecipes.map((r) => (
                    <RecipeCard
                      key={r._id || r.id}
                      recipe={r}
                      onDelete={async () => {
                        if (confirm("Are you sure you want to delete this recipe?")) {
                          try {
                            const recipeId = r._id || r.id;
                            if (user?.role === "admin") {
                              await adminDeleteRecipe(recipeId);
                              setAllRecipes((prev) =>
                                prev.filter((item) => (item._id || item.id) !== recipeId)
                              );
                            } else {
                              await deleteMyRecipe(recipeId);
                            }
                            setMyRecipes((prev) =>
                              prev.filter((item) => (item._id || item.id) !== recipeId)
                            );
                            showToast("🗑️ Recipe deleted successfully.");
                          } catch (err) {
                            showToast(`❌ ${err.message}`);
                          }
                        }
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-5xl mb-4">🍽️</div>
                  <p className="text-muted text-sm mb-3">
                    You haven&apos;t submitted any recipes yet.
                  </p>
                  <Link
                    href="/submit"
                    className="inline-block px-5 py-2.5 bg-terracotta text-white rounded-xl text-sm font-medium
                             hover:bg-burnt transition-all duration-300 shadow-md shadow-terracotta/20"
                  >
                    Share Your First Recipe
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* TAB: All Recipes (Admin Only) */}
          {activeTab === "all-recipes" && user?.role === "admin" && (
            <div className="p-8 animate-[fadeIn_0.3s_ease]">
              <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-terracotta/10 flex items-center justify-center text-lg">
                    🌐
                  </div>
                  <div>
                    <h3 className="font-playfair text-xl text-ink">
                      All Recipes
                    </h3>
                    <p className="text-xs text-muted">
                      Manage all recipes in the system (Admin Only)
                    </p>
                  </div>
                </div>

                {/* Search bar */}
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm pointer-events-none">
                    🔍
                  </span>
                  <input
                    type="text"
                    placeholder="Search recipes…"
                    value={adminSearch}
                    onChange={(e) => setAdminSearch(e.target.value)}
                    className="pl-9 pr-4 py-2 rounded-xl border-[1.5px] border-parchment bg-cream text-ink text-sm
                               focus:border-terracotta focus:shadow-[0_0_0_3px_rgba(196,98,45,0.12)] focus:bg-white
                               outline-none transition-all duration-300 w-52"
                  />
                  {adminSearch && (
                    <button
                      onClick={() => setAdminSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink transition-colors text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {(() => {
                const filtered = allRecipes.filter((r) =>
                  (r.title || r.name || "").toLowerCase().includes(adminSearch.toLowerCase())
                );
                return filtered.length > 0 ? (
                  <>
                    {adminSearch && (
                      <p className="text-xs text-muted mb-3">
                        Showing {filtered.length} of {allRecipes.length} recipes
                      </p>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pb-7 max-h-[500px] overflow-y-auto">
                      {filtered.map((r) => (
                        <RecipeCard
                          key={r._id || r.id}
                          recipe={r}
                          onDelete={async () => {
                            if (confirm("Are you sure you want to delete this recipe?")) {
                              try {
                                const recipeId = r._id || r.id;
                                await adminDeleteRecipe(recipeId);
                                setAllRecipes((prev) =>
                                  prev.filter((item) => (item._id || item.id) !== recipeId)
                                );
                                setMyRecipes((prev) =>
                                  prev.filter((item) => (item._id || item.id) !== recipeId)
                                );
                                showToast("🗑️ Recipe deleted successfully.");
                              } catch (err) {
                                showToast(`❌ ${err.message}`);
                              }
                            }
                          }}
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-5xl mb-4">
                      {adminSearch ? "🔍" : "🍽️"}
                    </div>
                    <p className="text-muted text-sm">
                      {adminSearch
                        ? `No recipes match "${adminSearch}"`
                        : "No recipes exist in the system yet."}
                    </p>
                    {adminSearch && (
                      <button
                        onClick={() => setAdminSearch("")}
                        className="mt-3 text-xs text-terracotta hover:underline"
                      >
                        Clear search
                      </button>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB: Manage Users (Admin Only) */}
          {activeTab === "all-users" && user?.role === "admin" && (
            <div className="p-8 animate-[fadeIn_0.3s_ease]">
              <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-terracotta/10 flex items-center justify-center text-lg">
                    👥
                  </div>
                  <div>
                    <h3 className="font-playfair text-xl text-ink">
                      Manage Users
                    </h3>
                    <p className="text-xs text-muted">
                      Search and manage user roles or remove accounts (Admin Only)
                    </p>
                  </div>
                </div>

                {/* Search Users bar */}
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm pointer-events-none">
                    🔍
                  </span>
                  <input
                    type="text"
                    placeholder="Search users…"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="pl-9 pr-4 py-2 rounded-xl border-[1.5px] border-parchment bg-cream text-ink text-sm
                               focus:border-terracotta focus:shadow-[0_0_0_3px_rgba(196,98,45,0.12)] focus:bg-white
                               outline-none transition-all duration-300 w-52"
                  />
                  {userSearch && (
                    <button
                      onClick={() => setUserSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink transition-colors text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {(() => {
                const filtered = allUsers.filter(
                  (u) =>
                    (u.name || "").toLowerCase().includes(userSearch.toLowerCase()) ||
                    (u.email || "").toLowerCase().includes(userSearch.toLowerCase())
                );
                return filtered.length > 0 ? (
                  <>
                    {userSearch && (
                      <p className="text-xs text-muted mb-3">
                        Showing {filtered.length} of {allUsers.length} users
                      </p>
                    )}
                    <div className="overflow-x-auto border border-parchment rounded-xl">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-cream border-b border-parchment text-xs font-semibold uppercase tracking-wider text-muted">
                            <th className="px-6 py-4">User</th>
                            <th className="px-6 py-4">Role</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-parchment text-sm">
                          {filtered.map((uItem) => {
                            const uInitials = (uItem.name || "U")
                              .split(" ")
                              .map((w) => w[0])
                              .join("")
                              .toUpperCase()
                              .slice(0, 2);
                            return (
                              <tr key={uItem._id || uItem.id} className="hover:bg-cream/40 transition-colors">
                                <td className="px-6 py-4 flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-terracotta/10 text-terracotta flex items-center justify-center font-semibold text-sm">
                                    {uInitials}
                                  </div>
                                  <div>
                                    <div className="font-medium text-ink flex items-center gap-1.5">
                                      {uItem.name}
                                      {uItem._id === user?._id && (
                                        <span className="text-[0.65rem] bg-terracotta/20 text-terracotta px-1.5 py-0.5 rounded-md font-semibold uppercase tracking-wider">
                                          You
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-xs text-muted">{uItem.email}</div>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider
                                    ${
                                      uItem.role === "admin"
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                        : "bg-gray-50 text-gray-600 border border-gray-200"
                                    }`}>
                                    {uItem.role || "user"}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    {/* Role toggle */}
                                    <select
                                      value={uItem.role || "user"}
                                      disabled={updatingUserRole === uItem._id}
                                      onChange={(e) => handleRoleChange(uItem._id, e.target.value)}
                                      className="px-2 py-1.5 bg-white border border-parchment rounded-lg text-xs text-ink outline-none focus:border-terracotta transition-colors cursor-pointer"
                                    >
                                      <option value="user">User</option>
                                      <option value="admin">Admin</option>
                                    </select>

                                    {/* Delete User */}
                                    <button
                                      disabled={deletingUser === uItem._id || uItem._id === user?._id}
                                      onClick={() => handleDeleteUser(uItem._id)}
                                      className="p-1.5 text-muted hover:text-red-600 disabled:opacity-30 rounded-lg hover:bg-red-50/50 transition-all duration-300"
                                      title={uItem._id === user?._id ? "You cannot delete yourself" : "Delete User"}
                                    >
                                      🗑️
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-5xl mb-4">🔍</div>
                    <p className="text-muted text-sm">
                      {userSearch
                        ? `No users match "${userSearch}"`
                        : "No users registered in the system."}
                    </p>
                    {userSearch && (
                      <button
                        onClick={() => setUserSearch("")}
                        className="mt-3 text-xs text-terracotta hover:underline"
                      >
                        Clear search
                      </button>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB: Manage Categories (Admin Only) */}
          {activeTab === "categories" && user?.role === "admin" && (
            <div className="p-8 animate-[fadeIn_0.3s_ease]">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-terracotta/10 flex items-center justify-center text-lg">
                  📁
                </div>
                <div>
                  <h3 className="font-playfair text-xl text-ink">
                    Manage Categories
                  </h3>
                  <p className="text-xs text-muted">
                    Create and delete global recipe categories (Admin Only)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Column 1: Add Category Form */}
                <div className="md:col-span-1">
                  <div className="bg-cream/40 p-6 rounded-2xl border border-parchment shadow-sm sticky top-4">
                    <h4 className="font-playfair text-lg text-ink mb-4 pb-2 border-b border-parchment">
                      Add Category
                    </h4>
                    <form onSubmit={handleCreateCategory} className="space-y-4">
                      <div>
                        <label className={labelClass}>Category Name</label>
                        <input
                          type="text"
                          className={inputClass}
                          placeholder="e.g. Mexican"
                          value={newCatName}
                          onChange={(e) => setNewCatName(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Emoji</label>
                        <input
                          type="text"
                          className={inputClass}
                          placeholder="e.g. 🌮"
                          maxLength={4}
                          value={newCatEmoji}
                          onChange={(e) => setNewCatEmoji(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Image URL</label>
                        <input
                          type="url"
                          className={inputClass}
                          placeholder="https://images.unsplash.com/..."
                          value={newCatImg}
                          onChange={(e) => setNewCatImg(e.target.value)}
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={creatingCategory}
                        className="w-full py-3 bg-terracotta text-white rounded-xl font-medium text-sm
                                 hover:bg-burnt transition-all duration-300 disabled:opacity-50
                                 shadow-md shadow-terracotta/20 mt-2"
                      >
                        {creatingCategory ? "Creating…" : "✨ Create Category"}
                      </button>
                    </form>
                  </div>
                </div>

                {/* Column 2: Existing Categories list */}
                <div className="md:col-span-2">
                  <h4 className="font-playfair text-lg text-ink mb-4">
                    Active Categories ({categories.length})
                  </h4>

                  {categories.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[550px] overflow-y-auto pr-2">
                      {categories.map((cat) => (
                        <div
                          key={cat._id || cat.id}
                          className="group relative rounded-xl border border-parchment bg-white shadow-sm overflow-hidden hover:shadow-md transition-all duration-300"
                        >
                          <div className="relative h-28 w-full bg-cream animate-fade-in">
                            {cat.img ? (
                              <img
                                src={cat.img}
                                alt={cat.name}
                                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center text-muted text-xs">
                                No Image
                              </div>
                            )}
                            <div className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-sm rounded-full w-8 h-8 flex items-center justify-center shadow-sm text-base">
                              {cat.emoji}
                            </div>
                          </div>
                          
                          <div className="flex justify-between items-center p-3.5 bg-cream/20">
                            <span className="font-medium text-sm text-ink">{cat.name}</span>
                            <button
                              disabled={deletingCategory === cat._id}
                              onClick={() => handleDeleteCategory(cat._id || cat.id)}
                              className="p-1.5 text-muted hover:text-red-600 disabled:opacity-40 rounded-lg hover:bg-red-50/80 transition-colors"
                              title="Delete Category"
                            >
                              {deletingCategory === cat._id ? "⏳" : "🗑️"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 border border-dashed border-parchment rounded-2xl bg-cream/10">
                      <div className="text-5xl mb-3">📁</div>
                      <p className="text-muted text-sm">No categories loaded yet.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/*  TAB: Security  */}
          {activeTab === "security" && (
            <div className="p-8 animate-[fadeIn_0.3s_ease]">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-terracotta/10 flex items-center justify-center text-lg">
                  🔑
                </div>
                <div>
                  <h3 className="font-playfair text-xl text-ink">
                    Change Password
                  </h3>
                  <p className="text-xs text-muted">
                    Keep your account secure with a strong password
                  </p>
                </div>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-5">
                <div>
                  <label className={labelClass}>Current Password</label>
                  <input
                    type="password"
                    className={inputClass}
                    placeholder="••••••••"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass}>New Password</label>
                  <input
                    type="password"
                    className={inputClass}
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass}>Confirm New Password</label>
                  <input
                    type="password"
                    className={inputClass}
                    placeholder="••••••••"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  disabled={updatingPassword}
                  className="px-6 py-3 bg-terracotta text-white rounded-xl font-medium text-sm
                           hover:bg-burnt transition-all duration-300 disabled:opacity-50
                           shadow-md shadow-terracotta/20 mt-1"
                >
                  {updatingPassword ? "Updating…" : "Update Password"}
                </button>
              </form>
            </div>
          )}

          {/* TAB: Account / Danger */}
          {activeTab === "danger" && (
            <div className="p-8 animate-[fadeIn_0.3s_ease]">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-lg">
                  ⚠️
                </div>
                <div>
                  <h3 className="font-playfair text-xl text-red-600">
                    Danger Zone
                  </h3>
                  <p className="text-xs text-muted">
                    Irreversible actions for your account
                  </p>
                </div>
              </div>

              <div className="rounded-xl border-[1.5px] border-red-200 bg-red-50/50 p-6">
                <h4 className="font-semibold text-red-700 text-sm mb-1">
                  Delete Account
                </h4>
                <p className="text-xs text-red-600/70 mb-4 leading-relaxed">
                  Once you deactivate your account, all your data will be
                  hidden. This action can only be reversed by an admin.
                </p>

                {!showDeleteConfirm ? (
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="px-5 py-2.5 bg-red-600 text-white rounded-xl text-sm font-medium
                             hover:bg-red-700 transition-all duration-300 shadow-md shadow-red-200"
                  >
                    Deactivate My Account
                  </button>
                ) : (
                  <div className="flex items-center gap-3 p-4 bg-white rounded-xl border border-red-200 animate-[fadeIn_0.2s_ease]">
                    <p className="text-sm text-red-700 font-medium flex-1">
                      Are you absolutely sure?
                    </p>
                    <button
                      onClick={handleDeleteAccount}
                      disabled={deleting}
                      className="px-5 py-2.5 bg-red-600 text-white rounded-lg text-sm font-medium
                               hover:bg-red-700 transition-all duration-300 disabled:opacity-50"
                    >
                      {deleting ? "Deleting…" : "Yes, Delete"}
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-5 py-2.5 border border-gray-200 text-muted rounded-lg text-sm font-medium
                               hover:bg-gray-50 transition-all duration-300"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Spacer */}
      <div className="h-16" />

      <Footer />

      {/* Fade-in keyframe */}
      <style jsx global>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </>
  );
}
