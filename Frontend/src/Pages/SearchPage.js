import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { FiSearch } from "react-icons/fi";
import Sidebar from "../Components/TaskBar";
import Avatar from "../Components/Avatar";
import { mediaUrl } from "../utils/media";

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialQ = searchParams.get("q") || "";

  const [inputValue, setInputValue] = useState(initialQ);
  const [results, setResults] = useState({ accounts: [], posts: [], pathways: [] });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  const doSearch = useCallback(async (q) => {
    if (!q || q.trim().length < 2) {
      setResults({ accounts: [], posts: [], pathways: [] });
      return;
    }
    setLoading(true);
    try {
      const res = await axios.get("/api/search", { params: { q: q.trim() } });
      setResults(res.data.data || { accounts: [], posts: [], pathways: [] });
    } catch {
      setResults({ accounts: [], posts: [], pathways: [] });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const q = searchParams.get("q") || "";
    setInputValue(q);
    doSearch(q);
  }, [searchParams, doSearch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSearchParams({ q: inputValue });
  };

  const totalCount =
    results.accounts.length + results.posts.length + results.pathways.length;
  const hasResults = totalCount > 0;
  const q = searchParams.get("q") || "";

  const tabs = [
    { id: "all", label: "All" },
    { id: "accounts", label: `People (${results.accounts.length})` },
    { id: "posts", label: `Posts (${results.posts.length})` },
    { id: "pathways", label: `Pathways (${results.pathways.length})` },
  ];

  const showAccounts = activeTab === "all" || activeTab === "accounts";
  const showPosts = activeTab === "all" || activeTab === "posts";
  const showPathways = activeTab === "all" || activeTab === "pathways";

  return (
    <div className="flex bg-[#0a0a0a] min-h-screen text-white">
      <Sidebar />
      <main className="ml-16 sm:ml-20 lg:ml-56 flex-1 p-6 sm:p-8">

        {/* Search bar */}
        <form onSubmit={handleSubmit} className="mb-6">
          <div className="relative max-w-2xl">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-xl" />
            <input
              autoFocus
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Search people, posts, pathways..."
              className="w-full bg-[#121212] border border-gray-700 focus:border-pink-600 focus:outline-none pl-12 pr-4 py-3 text-white rounded-full placeholder-gray-500 transition"
            />
          </div>
        </form>

        {/* Tabs */}
        {q.trim().length >= 2 && (
          <div className="flex gap-2 mb-6 border-b border-gray-800 pb-3">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                  activeTab === tab.id
                    ? "bg-pink-600 text-white"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center text-gray-400 py-16">Searching...</div>
        )}

        {/* No query */}
        {!loading && q.trim().length < 2 && (
          <div className="text-center text-gray-500 py-20 text-lg">
            Type at least 2 characters to search
          </div>
        )}

        {/* No results */}
        {!loading && q.trim().length >= 2 && !hasResults && (
          <div className="text-center text-gray-500 py-20 text-lg">
            No results for <span className="text-white font-semibold">"{q}"</span>
          </div>
        )}

        {!loading && hasResults && (
          <div className="max-w-2xl space-y-8">

            {/* Accounts */}
            {showAccounts && results.accounts.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-gray-300 mb-3">People</h2>
                <div className="space-y-3">
                  {results.accounts.map((user) => (
                    <div
                      key={user.id}
                      onClick={() => navigate(`/profile/${user.id}`)}
                      className="flex items-center gap-4 bg-[#121212] border border-gray-800 rounded-2xl p-4 cursor-pointer hover:border-pink-600 transition"
                    >
                      <Avatar
                        src={mediaUrl(user.avatarUrl)}
                        name={user.fullName}
                        size={48}
                        ring
                      />
                      <div>
                        <p className="font-semibold">{user.fullName}</p>
                        <p className="text-sm text-gray-400">
                          {user.sport}{user.location ? ` · ${user.location}` : ""}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Posts */}
            {showPosts && results.posts.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-gray-300 mb-3">Posts</h2>
                <div className="space-y-4">
                  {results.posts.map((post) => (
                    <div
                      key={post.id}
                      className="bg-[#121212] border border-gray-800 rounded-2xl p-4"
                    >
                      <div
                        className="flex items-center gap-3 mb-3 cursor-pointer"
                        onClick={() => navigate(`/profile/${post.author?.id}`)}
                      >
                        <Avatar
                          src={mediaUrl(post.author?.avatarUrl)}
                          name={post.author?.fullName}
                          size={36}
                          ring
                        />
                        <div>
                          <p className="font-semibold text-sm">{post.author?.fullName}</p>
                          <p className="text-xs text-gray-500">
                            {post.createdAt
                              ? new Date(post.createdAt).toLocaleDateString("en-GB", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })
                              : ""}
                          </p>
                        </div>
                      </div>
                      {post.mediaUrl && (
                        <img
                          src={mediaUrl(post.mediaUrl)}
                          alt=""
                          className="w-full h-48 object-cover rounded-xl mb-3"
                        />
                      )}
                      <p className="text-gray-200 text-sm line-clamp-3">{post.content}</p>
                      <div className="flex gap-4 mt-3 text-xs text-gray-500">
                        <span>❤️ {post.likeCount}</span>
                        <span>💬 {post.commentCount}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Pathways */}
            {showPathways && results.pathways.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-gray-300 mb-3">Pathways</h2>
                <div className="space-y-3">
                  {results.pathways.map((pw) => (
                    <Link
                      key={pw.id}
                      to="/pathways"
                      className="block bg-[#121212] border border-gray-800 rounded-2xl p-4 hover:border-pink-600 transition"
                    >
                      <div className="flex justify-between items-start mb-1">
                        <p className="font-semibold">{pw.title}</p>
                        {pw.sport && (
                          <span className="text-xs bg-pink-600/20 text-pink-400 px-2 py-0.5 rounded-full">
                            {pw.sport}
                          </span>
                        )}
                      </div>
                      {pw.location && (
                        <p className="text-xs text-gray-500 mb-1">📍 {pw.location}</p>
                      )}
                      {pw.description && (
                        <p className="text-sm text-gray-400 line-clamp-2">{pw.description}</p>
                      )}
                    </Link>
                  ))}
                </div>
              </section>
            )}

          </div>
        )}
      </main>
    </div>
  );
};

export default SearchPage;
