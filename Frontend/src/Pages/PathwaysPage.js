// src/Pages/PathwaysPage.js
import React, { useState, useEffect } from "react";
import { FaSearch, FaCheck, FaBell } from "react-icons/fa";
import axios from "axios";
import Sidebar from "../Components/TaskBar";
import { Button } from "../Components/ui/Button";

const PathwaysPage = () => {
  const [applied, setApplied] = useState(false);
  const [reminded, setReminded] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    type: "Vacancy",
    title: "",
    description: "",
    sport: "",
    region: "",
    status: "Active",
  });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [otherPathways, setOtherPathways] = useState([]);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Map PathwayResponse to card shape
  const mapItem = (p) => ({
    id: p.id,
    title: p.title,
    organization: p.postedBy?.fullName || "—",
    location: p.location || "—",
    description: p.description || "",
    tags: [p.sport].filter(Boolean),
  });

  useEffect(() => {
    const fetchPathways = async () => {
      try {
        const res = await axios.get("/api/pathways");
        setOtherPathways((res.data.data || []).map(mapItem));
      } catch {
        setError("Could not load opportunities.");
      } finally {
        setLoading(false);
      }
    };

    const fetchSuggestedUsers = async () => {
      try {
        const res = await axios.get("/api/network/suggested");
        setSuggestedUsers(
          (res.data.data || []).map((u) => ({
            id: u.id,
            name: u.fullName || "User",
            sport: u.sport || u.userType || "Member",
            photo: u.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(u.fullName || "U")}`,
          }))
        );
      } catch { /* silent */ }
    };

    fetchPathways();
    fetchSuggestedUsers();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.title?.trim()) { setFormError("Title is required."); return; }
    if (!formData.sport?.trim()) { setFormError("Sport is required."); return; }
    setSubmitting(true);
    setFormError("");
    try {
      const res = await axios.post("/api/pathways", {
        title: formData.title,
        description: formData.description || "",
        sport: formData.sport,
        location: formData.region || "",
        deadline: null,
      });
      setOtherPathways((prev) => [mapItem(res.data.data), ...prev]);
      setShowModal(false);
      setFormData({ type: "Vacancy", title: "", description: "", sport: "", region: "", status: "Active" });
    } catch (err) {
      setFormError(err?.response?.data?.message || "Failed to create opportunity.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-800 text-white">
      <Sidebar />

      <div className="flex-1 p-8 pl-20 sm:pl-24 lg:pl-60">
        {/* Top Bar */}
        <div className="bg-black rounded-3xl p-4 flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 shadow-lg border border-gray-700">
          <div className="relative w-full sm:max-w-md">
            <input
              type="search"
              placeholder="Search pathways or opportunities..."
              className="bg-[#1e1e1e] pl-12 pr-4 py-3 w-full text-white rounded-full border border-gray-600 focus:outline-none focus:ring-2 focus:ring-red-500 transition-all duration-300"
            />
            <FaSearch className="absolute left-4 top-3.5 text-gray-400 text-lg" />
          </div>

          <Button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-red-500 to-pink-600 text-white px-6 py-3 rounded-full hover:from-pink-600 hover:to-red-700 transition-all duration-300 shadow-lg"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add
          </Button>
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70">
            <div className="bg-[#1e1e1e] rounded-2xl p-6 w-full max-w-lg border border-gray-700 shadow-xl">
              <h2 className="text-xl font-bold mb-4 text-white">Add Opportunity</h2>
              <div className="space-y-4">
                <div>
                  <label className="block mb-1 text-gray-300">Type</label>
                  <select name="type" value={formData.type} onChange={handleInputChange} className="w-full p-2 rounded-md bg-gray-700 text-white">
                    <option value="Vacancy">Vacancy</option>
                    <option value="Gig">Gig</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1 text-gray-300">Title</label>
                  <input name="title" value={formData.title} onChange={handleInputChange} className="w-full p-2 rounded-md bg-gray-700 text-white" placeholder="Enter title" />
                </div>
                <div>
                  <label className="block mb-1 text-gray-300">Description</label>
                  <textarea name="description" value={formData.description} onChange={handleInputChange} className="w-full p-2 rounded-md bg-gray-700 text-white" placeholder="Enter description" />
                </div>
                <div>
                  <label className="block mb-1 text-gray-300">Sport Type</label>
                  <input name="sport" value={formData.sport} onChange={handleInputChange} className="w-full p-2 rounded-md bg-gray-700 text-white" placeholder="e.g., Basketball" />
                </div>
                <div>
                  <label className="block mb-1 text-gray-300">Region</label>
                  <select name="region" value={formData.region} onChange={handleInputChange} className="w-full p-2 rounded-md bg-gray-700 text-white">
                    <option value="">Select Region</option>
                    <option value="Colombo">Colombo</option>
                    <option value="Kandy">Kandy</option>
                    <option value="Galle">Galle</option>
                    <option value="Negombo">Negombo</option>
                    <option value="Matara">Matara</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1 text-gray-300">Status</label>
                  <select name="status" value={formData.status} onChange={handleInputChange} className="w-full p-2 rounded-md bg-gray-700 text-white">
                    <option value="Active">Active</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>
              {formError && <p className="text-red-400 text-sm mt-3">{formError}</p>}
              <div className="mt-6 flex justify-end gap-4">
                <Button onClick={() => { setShowModal(false); setFormError(""); }} className="bg-gray-600 hover:bg-gray-700 text-white rounded-full px-6 py-2">
                  Cancel
                </Button>
                <Button onClick={handleSubmit} disabled={submitting} className="bg-red-600 hover:bg-red-700 text-white rounded-full px-6 py-2 disabled:opacity-60">
                  {submitting ? "Saving..." : "Done"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Highlighted Pathway (static showcase) */}
        <div className="bg-gradient-to-br from-black to-gray-900 rounded-3xl p-6 mb-8 shadow-xl border border-gray-700">
          <div className="flex flex-wrap gap-4">
            <Button onClick={() => setApplied(!applied)} className={`flex items-center gap-2 ${applied ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"} text-white rounded-full px-6 py-2`}>
              {applied && <FaCheck className="text-white" />}
              {applied ? "Applied" : "Apply Now"}
            </Button>
            <Button onClick={() => setReminded(!reminded)} className={`flex items-center gap-2 ${reminded ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-600 hover:bg-gray-700"} text-white rounded-full px-6 py-2`}>
              {reminded && <FaBell className="text-white" />}
              {reminded ? "Reminder Set" : "Remind Me"}
            </Button>
          </div>
        </div>

        {/* Other Pathways (dynamic) */}
        <div className="bg-black rounded-3xl p-6 mb-8">
          <h3 className="text-xl font-bold text-white mb-4">Other Pathways</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <p>Loading pathways...</p>
            ) : error ? (
              <p className="text-red-400">{error}</p>
            ) : otherPathways.length > 0 ? (
              otherPathways.map((item) => (
                <div key={item.id || item.title} className="bg-[#1f1f1f] border border-gray-700 p-5 rounded-2xl shadow-md hover:shadow-pink-500/30 transition">
                  <h4 className="text-lg font-semibold text-white mb-1">{item.title}</h4>
                  <p className="text-sm text-gray-400 mb-2">
                    {item.organization} • {item.location}
                  </p>
                  <p className="text-gray-300 text-sm mb-3">{item.description}</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {(item.tags || []).map((tag, idx) => (
                      <span key={idx} className="bg-gray-700 text-white text-xs px-3 py-1 rounded-full">{tag}</span>
                    ))}
                  </div>
                  <Button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-full text-sm">
                    View Details
                  </Button>
                </div>
              ))
            ) : (
              <p className="text-gray-400">No opportunities available yet.</p>
            )}
          </div>
        </div>

        {/* Suggested For You */}
        <div className="bg-gradient-to-br from-[#111] to-[#1c1c1c] rounded-3xl p-6 mb-8">
          <h3 className="text-xl font-bold text-white mb-6">Suggested For You</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <p>Loading suggested users...</p>
            ) : suggestedUsers.length > 0 ? (
              suggestedUsers.map((user, index) => (
                <div key={user.id || index} className="flex items-center bg-[#1f1f1f] border border-gray-700 p-4 rounded-2xl gap-4 hover:shadow-lg transition">
                  <img src={user.photo} alt={user.name} className="w-14 h-14 rounded-full object-cover border-2 border-pink-600" />
                  <div className="flex-1">
                    <p className="text-white font-semibold">{user.name}</p>
                    <p className="text-sm text-gray-400">{user.sport}</p>
                  </div>
                  <Button className="bg-pink-600 hover:bg-pink-700 text-white rounded-full px-4 py-1.5 text-sm">
                    Follow
                  </Button>
                </div>
              ))
            ) : (
              <p className="text-gray-400">No suggestions available right now.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PathwaysPage;
