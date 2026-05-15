// src/Pages/ProfilePage.js
import React, { useState, useEffect } from "react";
import { FaStar, FaTimes } from "react-icons/fa";
import axios from "axios";
import Sidebar from "../Components/TaskBar";
import { AnimatePresence, motion } from "framer-motion";
import { useParams } from "react-router-dom";
import Avatar from "../Components/Avatar";
import { mediaUrl } from "../utils/media";

// Make sure './setupAxios' is imported once in index.js so axios has baseURL + token

const PostModal = ({ post, onClose }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50"
    onClick={onClose}
  >
    <div
      className="bg-white rounded-xl p-4 max-w-2xl w-full relative"
      onClick={(e) => e.stopPropagation()}
    >
      <button className="absolute top-2 right-2 text-black text-xl" onClick={onClose}>
        <FaTimes />
      </button>

      {post?.mediaUrl && (
        <img src={mediaUrl(post.mediaUrl)} alt="Post" className="w-full h-96 object-cover rounded-t-xl" />
      )}

      <div className="p-4">
        <div className="flex items-center mb-2">
          <p className="text-black font-bold">{post?.author?.fullName || "User"}</p>
        </div>
        <p className="text-black">{post?.content}</p>
        <p className="text-gray-600">Likes: {post?.likeCount ?? 0}</p>
        <p className="text-gray-600">Comments: {post?.commentCount ?? 0}</p>
      </div>
    </div>
  </motion.div>
);

const ProfilePage = () => {
  const { userId } = useParams();
  const currentUser = JSON.parse(localStorage.getItem("current_user") || "{}");
  const isOwnProfile = !userId || String(userId) === String(currentUser.id);

  const [activeTab, setActiveTab] = useState("posts");
  const [selectedPost, setSelectedPost] = useState(null);

  const [profileUser, setProfileUser] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [experiences, setExperiences] = useState([]);

  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  const [expLoading, setExpLoading] = useState(false);
  const [achLoading, setAchLoading] = useState(false);

  const [showExpForm, setShowExpForm] = useState(false);
  const [editingExp, setEditingExp] = useState(null);
  const [expForm, setExpForm] = useState({
    title: "", organisation: "", sport: "", location: "",
    description: "", startDate: "", endDate: "", currentlyWorking: false
  });

  const [showAchForm, setShowAchForm] = useState(false);
  const [editingAch, setEditingAch] = useState(null);
  const [achForm, setAchForm] = useState({
    title: "", description: "", sport: "",
    issuer: "", date: "", category: "AWARD"
  });

  const [formError, setFormError] = useState("");
  const [formSubmitting, setFormSubmitting] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const targetId = userId || currentUser.id;
        const [userRes, postsRes] = await Promise.all([
          axios.get(userId ? `/api/users/${userId}` : "/api/users/me"),
          axios.get(`/api/posts/user/${targetId}`),
        ]);
        setProfileUser(userRes.data.data);
        setUserPosts(postsRes.data.data || []);

        setExpLoading(true);
        axios.get(`/api/experiences/user/${targetId}`)
          .then(res => setExperiences(res.data.data || []))
          .catch(() => setExperiences([]))
          .finally(() => setExpLoading(false));

        setAchLoading(true);
        axios.get(`/api/achievements/user/${targetId}`)
          .then(res => setAchievements(res.data.data || []))
          .catch(() => setAchievements([]))
          .finally(() => setAchLoading(false));

      } catch {
        setProfileError("Could not load profile.");
      } finally {
        setProfileLoading(false);
      }
    };
    fetchProfile();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // ── Experience handlers ──────────────────────────────────────────────────────

  const openAddExp = () => {
    setEditingExp(null);
    setExpForm({ title: "", organisation: "", sport: "", location: "", description: "", startDate: "", endDate: "", currentlyWorking: false });
    setFormError("");
    setShowExpForm(true);
  };

  const openEditExp = (exp) => {
    setEditingExp(exp);
    setExpForm({
      title: exp.title,
      organisation: exp.organisation,
      sport: exp.sport || "",
      location: exp.location || "",
      description: exp.description || "",
      startDate: exp.startDate || "",
      endDate: exp.endDate || "",
      currentlyWorking: exp.currentlyWorking
    });
    setFormError("");
    setShowExpForm(true);
  };

  const handleExpSubmit = async () => {
    if (!expForm.title.trim()) { setFormError("Title is required"); return; }
    if (!expForm.organisation.trim()) { setFormError("Organisation is required"); return; }
    setFormSubmitting(true);
    setFormError("");
    try {
      if (editingExp) {
        const res = await axios.put(`/api/experiences/${editingExp.id}`, expForm);
        setExperiences(prev => prev.map(e => e.id === editingExp.id ? res.data.data : e));
      } else {
        const res = await axios.post("/api/experiences", expForm);
        setExperiences(prev => [res.data.data, ...prev]);
      }
      setShowExpForm(false);
    } catch (err) {
      setFormError(err?.response?.data?.message || "Failed to save experience.");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteExp = async (expId) => {
    if (!window.confirm("Delete this experience?")) return;
    try {
      await axios.delete(`/api/experiences/${expId}`);
      setExperiences(prev => prev.filter(e => e.id !== expId));
    } catch {
      alert("Could not delete experience.");
    }
  };

  // ── Achievement handlers ─────────────────────────────────────────────────────

  const openAddAch = () => {
    setEditingAch(null);
    setAchForm({ title: "", description: "", sport: "", issuer: "", date: "", category: "AWARD" });
    setFormError("");
    setShowAchForm(true);
  };

  const openEditAch = (ach) => {
    setEditingAch(ach);
    setAchForm({
      title: ach.title,
      description: ach.description || "",
      sport: ach.sport || "",
      issuer: ach.issuer || "",
      date: ach.date || "",
      category: ach.category || "AWARD"
    });
    setFormError("");
    setShowAchForm(true);
  };

  const handleAchSubmit = async () => {
    if (!achForm.title.trim()) { setFormError("Title is required"); return; }
    setFormSubmitting(true);
    setFormError("");
    try {
      if (editingAch) {
        const res = await axios.put(`/api/achievements/${editingAch.id}`, achForm);
        setAchievements(prev => prev.map(a => a.id === editingAch.id ? res.data.data : a));
      } else {
        const res = await axios.post("/api/achievements", achForm);
        setAchievements(prev => [res.data.data, ...prev]);
      }
      setShowAchForm(false);
    } catch (err) {
      setFormError(err?.response?.data?.message || "Failed to save achievement.");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteAch = async (achId) => {
    if (!window.confirm("Delete this achievement?")) return;
    try {
      await axios.delete(`/api/achievements/${achId}`);
      setAchievements(prev => prev.filter(a => a.id !== achId));
    } catch {
      alert("Could not delete achievement.");
    }
  };

  if (profileLoading) {
    return (
      <div className="flex min-h-screen bg-black text-white">
        <Sidebar />
        <div className="flex-1 p-8 lg:p-12 lg:ml-56 flex items-center justify-center">
          <p className="text-gray-400">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (profileError) {
    return (
      <div className="flex min-h-screen bg-black text-white">
        <Sidebar />
        <div className="flex-1 p-8 lg:p-12 lg:ml-56 flex items-center justify-center">
          <p className="text-red-400">{profileError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-black text-white">
      <Sidebar />

      <div className="flex-1 p-8 lg:p-12 lg:ml-56">
        {/* Profile Info */}
        <div className="flex flex-col items-center text-center mb-10">
          <Avatar
            src={mediaUrl(profileUser?.avatarUrl)}
            name={profileUser?.fullName || "User"}
            own={isOwnProfile}
            size={160}
            ring
            className="mb-4"
          />

          <h1 className="text-3xl font-bold">{profileUser?.fullName || "User"}</h1>
          <p className="text-sm text-gray-400">
            {profileUser?.sport ? profileUser.sport : profileUser?.userType || "Athlete"}
          </p>
          {profileUser?.location && (
            <p className="text-sm text-gray-500 mt-1">{profileUser.location}</p>
          )}
          <div className="flex space-x-8 mt-4">
            <div className="text-center">
              <p className="font-bold text-lg">{userPosts.length}</p>
              <p className="text-gray-400 text-sm">Posts</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-lg">—</p>
              <p className="text-gray-400 text-sm">Followers</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-lg">—</p>
              <p className="text-gray-400 text-sm">Following</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex justify-center space-x-4 mb-8">
          {["posts", "experience", "achievements", "about"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`uppercase tracking-wide px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                activeTab === tab ? "bg-red-600 text-white" : "bg-gray-700 text-gray-300"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "posts" && (
            <motion.div
              key="posts"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-3 gap-2"
            >
              {userPosts.length > 0 ? (
                userPosts.map((post) => (
                  <div
                    key={post.id}
                    onClick={() => setSelectedPost(post)}
                    className="aspect-square cursor-pointer border border-gray-700 hover:shadow-md transition"
                  >
                    {post.mediaUrl ? (
                      <img src={mediaUrl(post.mediaUrl)} alt="Post" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gray-800 flex items-center justify-center p-2">
                        <p className="text-gray-400 text-xs text-center line-clamp-4">{post.content}</p>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-gray-400 col-span-3 text-center py-8">No posts yet.</p>
              )}
            </motion.div>
          )}

          {activeTab === "experience" && (
            <motion.div key="experience" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              <div className="space-y-4">

                {isOwnProfile && (
                  <button
                    onClick={openAddExp}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                  >
                    + Add Experience
                  </button>
                )}

                {showExpForm && (
                  <div className="bg-gray-800 p-5 rounded-xl border border-gray-600">
                    <h3 className="text-lg font-bold mb-4">{editingExp ? "Edit Experience" : "Add Experience"}</h3>
                    <div className="grid grid-cols-1 gap-3">
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">Title *</label>
                        <input
                          type="text"
                          value={expForm.title}
                          onChange={e => setExpForm(f => ({ ...f, title: e.target.value }))}
                          className="w-full bg-gray-700 text-white rounded p-2 text-sm border border-gray-600 focus:outline-none focus:border-red-500"
                          placeholder="e.g. Head Coach"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">Organisation *</label>
                        <input
                          type="text"
                          value={expForm.organisation}
                          onChange={e => setExpForm(f => ({ ...f, organisation: e.target.value }))}
                          className="w-full bg-gray-700 text-white rounded p-2 text-sm border border-gray-600 focus:outline-none focus:border-red-500"
                          placeholder="e.g. City FC"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-sm text-gray-400 mb-1">Sport</label>
                          <input
                            type="text"
                            value={expForm.sport}
                            onChange={e => setExpForm(f => ({ ...f, sport: e.target.value }))}
                            className="w-full bg-gray-700 text-white rounded p-2 text-sm border border-gray-600 focus:outline-none focus:border-red-500"
                            placeholder="e.g. Football"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-400 mb-1">Location</label>
                          <input
                            type="text"
                            value={expForm.location}
                            onChange={e => setExpForm(f => ({ ...f, location: e.target.value }))}
                            className="w-full bg-gray-700 text-white rounded p-2 text-sm border border-gray-600 focus:outline-none focus:border-red-500"
                            placeholder="e.g. London"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-sm text-gray-400 mb-1">Start Date</label>
                          <input
                            type="date"
                            value={expForm.startDate}
                            onChange={e => setExpForm(f => ({ ...f, startDate: e.target.value }))}
                            className="w-full bg-gray-700 text-white rounded p-2 text-sm border border-gray-600 focus:outline-none focus:border-red-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-400 mb-1">End Date</label>
                          <input
                            type="date"
                            value={expForm.endDate}
                            disabled={expForm.currentlyWorking}
                            onChange={e => setExpForm(f => ({ ...f, endDate: e.target.value }))}
                            className="w-full bg-gray-700 text-white rounded p-2 text-sm border border-gray-600 focus:outline-none focus:border-red-500 disabled:opacity-40"
                          />
                        </div>
                      </div>
                      <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={expForm.currentlyWorking}
                          onChange={e => setExpForm(f => ({ ...f, currentlyWorking: e.target.checked, endDate: e.target.checked ? "" : f.endDate }))}
                          className="accent-red-600"
                        />
                        Currently working here
                      </label>
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">Description</label>
                        <textarea
                          value={expForm.description}
                          onChange={e => setExpForm(f => ({ ...f, description: e.target.value }))}
                          rows={3}
                          className="w-full bg-gray-700 text-white rounded p-2 text-sm border border-gray-600 focus:outline-none focus:border-red-500 resize-none"
                          placeholder="Describe your role..."
                        />
                      </div>
                    </div>
                    {formError && <p className="text-red-400 text-sm mt-3">{formError}</p>}
                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={handleExpSubmit}
                        disabled={formSubmitting}
                        className="bg-red-600 hover:bg-red-700 disabled:opacity-70 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                      >
                        {formSubmitting ? "Saving..." : "Save"}
                      </button>
                      <button
                        onClick={() => setShowExpForm(false)}
                        className="bg-gray-600 hover:bg-gray-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {expLoading && <p className="text-gray-400 text-center py-4">Loading...</p>}

                {!expLoading && experiences.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-gray-400">No experiences added yet.</p>
                  </div>
                )}

                {experiences.map(exp => (
                  <div key={exp.id} className="bg-gray-800 p-4 rounded-xl">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold">{exp.title}</h3>
                        <p className="text-gray-300">
                          {exp.organisation}{exp.sport ? ` · ${exp.sport}` : ""}
                        </p>
                        {exp.location && <p className="text-gray-500 text-sm">{exp.location}</p>}
                        <p className="text-gray-400 text-sm mt-1">
                          {exp.startDate || "?"} — {exp.currentlyWorking ? "Present" : (exp.endDate || "?")}
                        </p>
                        {exp.description && <p className="text-gray-300 mt-2 text-sm">{exp.description}</p>}
                      </div>
                      {isOwnProfile && (
                        <div className="flex gap-3 ml-4 shrink-0">
                          <button onClick={() => openEditExp(exp)} style={{ fontSize: "12px" }} className="text-gray-400 hover:text-white transition-colors">Edit</button>
                          <button onClick={() => handleDeleteExp(exp.id)} style={{ fontSize: "12px" }} className="text-red-400 hover:text-red-300 transition-colors">Delete</button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

              </div>
            </motion.div>
          )}

          {activeTab === "achievements" && (
            <motion.div key="achievements" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              <div className="space-y-4">

                {isOwnProfile && (
                  <button
                    onClick={openAddAch}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                  >
                    + Add Achievement
                  </button>
                )}

                {showAchForm && (
                  <div className="bg-gray-800 p-5 rounded-xl border border-gray-600">
                    <h3 className="text-lg font-bold mb-4">{editingAch ? "Edit Achievement" : "Add Achievement"}</h3>
                    <div className="grid grid-cols-1 gap-3">
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">Title *</label>
                        <input
                          type="text"
                          value={achForm.title}
                          onChange={e => setAchForm(f => ({ ...f, title: e.target.value }))}
                          className="w-full bg-gray-700 text-white rounded p-2 text-sm border border-gray-600 focus:outline-none focus:border-red-500"
                          placeholder="e.g. Best Player Award"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-sm text-gray-400 mb-1">Issuer</label>
                          <input
                            type="text"
                            value={achForm.issuer}
                            onChange={e => setAchForm(f => ({ ...f, issuer: e.target.value }))}
                            className="w-full bg-gray-700 text-white rounded p-2 text-sm border border-gray-600 focus:outline-none focus:border-red-500"
                            placeholder="e.g. FA"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-400 mb-1">Category</label>
                          <select
                            value={achForm.category}
                            onChange={e => setAchForm(f => ({ ...f, category: e.target.value }))}
                            className="w-full bg-gray-700 text-white rounded p-2 text-sm border border-gray-600 focus:outline-none focus:border-red-500"
                          >
                            <option value="AWARD">Award</option>
                            <option value="CERTIFICATION">Certification</option>
                            <option value="RECORD">Record</option>
                            <option value="SELECTION">Selection</option>
                            <option value="OTHER">Other</option>
                          </select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-sm text-gray-400 mb-1">Sport</label>
                          <input
                            type="text"
                            value={achForm.sport}
                            onChange={e => setAchForm(f => ({ ...f, sport: e.target.value }))}
                            className="w-full bg-gray-700 text-white rounded p-2 text-sm border border-gray-600 focus:outline-none focus:border-red-500"
                            placeholder="e.g. Football"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-400 mb-1">Date</label>
                          <input
                            type="date"
                            value={achForm.date}
                            onChange={e => setAchForm(f => ({ ...f, date: e.target.value }))}
                            className="w-full bg-gray-700 text-white rounded p-2 text-sm border border-gray-600 focus:outline-none focus:border-red-500"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">Description</label>
                        <textarea
                          value={achForm.description}
                          onChange={e => setAchForm(f => ({ ...f, description: e.target.value }))}
                          rows={3}
                          className="w-full bg-gray-700 text-white rounded p-2 text-sm border border-gray-600 focus:outline-none focus:border-red-500 resize-none"
                          placeholder="Describe this achievement..."
                        />
                      </div>
                    </div>
                    {formError && <p className="text-red-400 text-sm mt-3">{formError}</p>}
                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={handleAchSubmit}
                        disabled={formSubmitting}
                        className="bg-red-600 hover:bg-red-700 disabled:opacity-70 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                      >
                        {formSubmitting ? "Saving..." : "Save"}
                      </button>
                      <button
                        onClick={() => setShowAchForm(false)}
                        className="bg-gray-600 hover:bg-gray-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {achLoading && <p className="text-gray-400 text-center py-4">Loading...</p>}

                {!achLoading && achievements.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-gray-400">No achievements yet.</p>
                  </div>
                )}

                {achievements.map(ach => (
                  <div key={ach.id} className="bg-gray-800 p-4 rounded-xl flex items-start space-x-4">
                    <FaStar className="text-yellow-400 mt-1 shrink-0" />
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold">{ach.title}</h3>
                          <p className="text-gray-400 text-sm">
                            {[ach.issuer, ach.category].filter(Boolean).join(" · ")}
                          </p>
                          {ach.sport && <p className="text-gray-500 text-sm">{ach.sport}</p>}
                          {ach.date && <p className="text-gray-400 text-sm mt-1">{ach.date}</p>}
                          {ach.description && <p className="text-gray-300 mt-2 text-sm">{ach.description}</p>}
                        </div>
                        {isOwnProfile && (
                          <div className="flex gap-3 ml-4 shrink-0">
                            <button onClick={() => openEditAch(ach)} style={{ fontSize: "12px" }} className="text-gray-400 hover:text-white transition-colors">Edit</button>
                            <button onClick={() => handleDeleteAch(ach.id)} style={{ fontSize: "12px" }} className="text-red-400 hover:text-red-300 transition-colors">Delete</button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

              </div>
            </motion.div>
          )}

          {activeTab === "about" && (
            <motion.div key="about" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              <div className="bg-gray-800 p-6 rounded-xl">
                <h2 className="text-2xl font-bold mb-4">About Me</h2>
                <p className="text-gray-300 leading-relaxed">
                  {profileUser?.bio || "No bio added yet."}
                </p>
                {profileUser?.userType && (
                  <p className="text-gray-400 mt-3">Role: {profileUser.userType}</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Post Preview Modal */}
        <AnimatePresence>
          {selectedPost && <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ProfilePage;
