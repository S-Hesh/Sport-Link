import React, { useState, useEffect } from "react";
import { FaSearch, FaStar } from "react-icons/fa";
import axios from "axios";
import Sidebar from "../Components/TaskBar";
import Button from "../Components/ui/Button";
import { mediaUrl } from "../utils/media";

// helper: fallback avatar from initials (keeps your look)
const avatarFromName = (name = "User") =>
  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundType=gradientLinear`;

const NetworkPage = () => {
  // members shape: { id, user: UserSummaryDTO, status }
  const [members, setMembers] = useState([]);
  const [suggested, setSuggested] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [memRes, sugRes] = await Promise.all([
          axios.get("/api/network/members"),
          axios.get("/api/network/suggested"),
        ]);
        // Wrap UserSummaryDTO[] into { id, user, status } so shape is consistent
        // with the optimistic update in handleFollow
        setMembers((memRes.data.data || []).map((u) => ({ id: u.id, user: u, status: "ACCEPTED" })));
        setSuggested(sugRes.data.data || []);
      } catch {
        setError("Could not load network.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSearch = (e) => setSearchTerm(e.target.value);

  const handleFollow = async (targetUser) => {
    // Optimistic: move from suggested to members immediately
    setSuggested((prev) => prev.filter((u) => u.id !== targetUser.id));
    setMembers((prev) => [
      ...prev,
      { id: Date.now(), user: targetUser, status: "ACCEPTED" },
    ]);
    try {
      await axios.post("/api/network/follow", { targetUserId: targetUser.id });
    } catch {
      // Roll back
      setSuggested((prev) => [...prev, targetUser]);
      setMembers((prev) => prev.filter((m) => m.user.id !== targetUser.id));
    }
  };

  const filteredMembers = members.filter(
    (m) =>
      m.user?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.user?.userType?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-[#0f0f0f] text-white">
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 p-6 lg:ml-56">
        {/* Search & Filters */}
        <div className="bg-[#1a1a1a] rounded-3xl p-4 flex justify-between items-center mb-8 shadow-md">
          <div className="relative flex-1 max-w-lg">
            <FaSearch className="absolute left-4 top-3 text-gray-500" />
            <input
              type="search"
              placeholder="Search..."
              value={searchTerm}
              onChange={handleSearch}
              className="bg-[#222] border-none pl-12 py-3 w-full text-white rounded-full placeholder:text-gray-400 focus:outline-none"
            />
          </div>
          <Button variant="ghost" size="icon" className="bg-[#222] rounded-full px-6 py-2 text-white">
            Filters
          </Button>
        </div>

        {error && <p className="text-red-400 text-center mb-6">{error}</p>}

        {/* My Network */}
        <h2 className="text-3xl font-bold mb-6">My Network</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {loading ? (
            <p className="text-center">Loading network members...</p>
          ) : filteredMembers.length > 0 ? (
            filteredMembers.map((member, index) => (
              <div key={member.id || index} className="bg-[#1a1a1a] p-6 rounded-xl shadow-md hover:shadow-lg transition-all">
                <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-4 border-[#FF1E56] mb-4">
                  <img
                    src={mediaUrl(member.user?.avatarUrl) || avatarFromName(member.user?.fullName)}
                    alt="profile"
                    className="object-cover w-full h-full"
                  />
                </div>
                <h3 className="text-xl text-center font-semibold">{member.user?.fullName || "User"}</h3>
                <p className="text-sm text-center text-gray-400">{member.user?.userType || "Member"}</p>
                <p className="text-sm text-center text-gray-500">{member.user?.sport || "—"}</p>
                <p className="text-sm text-center text-gray-500 mb-2">Level 01</p>

                <div className="flex justify-center space-x-1 mb-2">
                  {[...Array(5)].map((_, idx) => (
                    <FaStar key={idx} className={`${idx < 4 ? "text-yellow-400" : "text-gray-600"} text-sm`} />
                  ))}
                </div>

                <div className="text-xs text-gray-400 mb-1">Experience</div>
                <div className="w-full h-2 bg-gray-700 rounded-full">
                  <div className="h-full bg-[#FF1E56] rounded-full" style={{ width: "80%" }}></div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-400">You have no connections yet.</p>
          )}
        </div>

        {/* Suggested */}
        <div className="mt-12">
          <h2 className="text-3xl font-bold mb-6">Suggested For You</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {loading ? (
              <p className="text-center">Loading suggested users...</p>
            ) : suggested.length > 0 ? (
              suggested.map((user, index) => (
                <div
                  key={user.id || index}
                  className="bg-[#1a1a1a] p-4 rounded-xl shadow-md flex items-center justify-between hover:shadow-lg transition-all"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 rounded-full overflow-hidden border border-gray-700">
                      <img
                        src={mediaUrl(user.avatarUrl) || avatarFromName(user.fullName)}
                        alt={user.fullName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-semibold text-white">{user.fullName || "User"}</p>
                      <p className="text-sm text-gray-400">{user.sport || user.userType || "—"}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleFollow(user)}
                    className="bg-[#FF1E56] hover:bg-[#ff3c6d] text-black px-4 py-1 rounded-full text-sm font-semibold"
                  >
                    Follow
                  </button>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-400">No suggestions available right now.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NetworkPage;
