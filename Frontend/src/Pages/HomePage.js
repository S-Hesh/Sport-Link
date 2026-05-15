// src/Pages/HomePage.js
import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FiSearch, FiBell, FiMessageCircle, FiCamera, FiVideo, FiX } from "react-icons/fi";
import { AnimatePresence, motion } from "framer-motion";
import Button from "../Components/ui/Button";
import Input from "../Components/ui/Input";
import Sidebar from "../Components/TaskBar";
import MessagingPanel from "../Components/MessagingPanel";
import NotificationPanel from "../Components/NotificationPanel";
import Avatar from "../Components/Avatar";
import { mediaUrl } from "../utils/media";

const HomePage = () => {
  const currentUser = JSON.parse(localStorage.getItem("current_user") || "{}");
  // eslint-disable-next-line no-unused-vars
  const currentUserId = currentUser?.id ?? null;
  const navigate = useNavigate();

  const [searchInput, setSearchInput] = useState("");
  const [isMessagingOpen, setIsMessagingOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Create Post state
  const [postContent, setPostContent] = useState("");
  const [photoPreview, setPhotoPreview] = useState(null);
  const [postFile, setPostFile] = useState(null);
  const [postLoading, setPostLoading] = useState(false);
  const [postError, setPostError] = useState("");

  // Feed
  const [posts, setPosts] = useState([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [feedError, setFeedError] = useState("");

  // Suggested
  const [suggestedUsers, setSuggestedUsers] = useState([]);

  useEffect(() => {
    axios.get("/api/network/suggested")
      .then((res) => setSuggestedUsers(res.data.data || []))
      .catch(() => setSuggestedUsers([]));
  }, []);

  const handleFollowSuggested = async (user) => {
    setSuggestedUsers((prev) => prev.filter((u) => u.id !== user.id));
    try {
      await axios.post("/api/network/follow", { targetUserId: user.id });
    } catch {
      setSuggestedUsers((prev) => [...prev, user]);
    }
  };

  // Comments
  const [commentsMap, setCommentsMap] = useState({});
  const [commentInput, setCommentInput] = useState({});
  const [commentsOpen, setCommentsOpen] = useState({});

  const fileInputRef = useRef(null);

  const openCreateModal = () => setIsCreateOpen(true);
  const closeCreateModal = () => {
    setPostContent("");
    setPhotoPreview(null);
    setPostFile(null);
    setPostError("");
    setIsCreateOpen(false);
  };

  // === FETCH POSTS ===
  const loadFeed = async () => {
    try {
      setFeedLoading(true);
      setFeedError("");
      const res = await axios.get("/api/posts");
      setPosts(res.data.data);
    } catch (err) {
      setFeedError("Could not load posts. Please refresh.");
    } finally {
      setFeedLoading(false);
    }
  };

  useEffect(() => { loadFeed(); }, []);

  // === CREATE POST ===
  const handleCreatePost = async () => {
    if (!postContent.trim() && !postFile) return;
    setPostLoading(true);
    setPostError("");
    try {
      let mediaUrl = null;

      // Step 1: upload file if selected
      if (postFile) {
        const formData = new FormData();
        formData.append("file", postFile);
        const uploadRes = await axios.post("/api/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        mediaUrl = uploadRes.data.data; // "/uploads/uuid.png"
      }

      // Step 2: create post
      const postRes = await axios.post("/api/posts", {
        content: postContent,
        mediaUrl,
      });

      // Step 3: prepend to feed, reset form
      setPosts((prev) => [postRes.data.data, ...prev]);
      closeCreateModal();
    } catch (err) {
      setPostError(err?.response?.data?.message || "Failed to create post.");
    } finally {
      setPostLoading(false);
    }
  };

  // === LIKE TOGGLE (optimistic) ===
  const handleLike = async (postId) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByCurrentUser: !p.likedByCurrentUser,
              likeCount: p.likedByCurrentUser ? p.likeCount - 1 : p.likeCount + 1,
            }
          : p
      )
    );
    try {
      await axios.patch(`/api/posts/${postId}/like`);
    } catch {
      // Roll back on failure
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                likedByCurrentUser: !p.likedByCurrentUser,
                likeCount: p.likedByCurrentUser ? p.likeCount - 1 : p.likeCount + 1,
              }
            : p
        )
      );
    }
  };

  // === COMMENTS ===
  const openComments = async (postId) => {
    setCommentsOpen((prev) => ({ ...prev, [postId]: !prev[postId] }));
    if (!commentsMap[postId]) {
      try {
        const res = await axios.get(`/api/posts/${postId}/comments`);
        setCommentsMap((prev) => ({ ...prev, [postId]: res.data.data }));
      } catch { /* fail silently — panel still opens */ }
    }
  };

  const handleAddComment = async (postId) => {
    const content = commentInput[postId]?.trim();
    if (!content) return;
    try {
      const res = await axios.post(`/api/posts/${postId}/comments`, { content });
      const newComment = res.data.data;
      setCommentsMap((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] || []), newComment],
      }));
      setCommentInput((prev) => ({ ...prev, [postId]: "" }));
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, commentCount: p.commentCount + 1 } : p
        )
      );
    } catch { /* fail silently */ }
  };

  const handlePhotoClick = () => fileInputRef.current?.click();

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPostFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPhotoPreview(reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex bg-gray-900 text-white min-h-screen">
      {/* Sidebar */}
      <div className="fixed top-0 left-0 h-full w-16 sm:w-20 lg:w-48 bg-white z-50">
        <Sidebar />
      </div>

      {/* Main */}
      <main className="ml-16 sm:ml-20 lg:ml-56 flex-1 p-9 sm:p-8 min-h-screen">
        {/* Top Bar */}
        <div className="bg-black rounded-3xl p-3 flex justify-between items-center mb-6">
          <form
            className="relative flex-grow max-w-xl"
            onSubmit={(e) => {
              e.preventDefault();
              if (searchInput.trim()) navigate(`/search?q=${encodeURIComponent(searchInput.trim())}`);
            }}
          >
            <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 text-xl" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search..."
              className="w-full bg-[#121212] border border-gray-700 focus:border-pink-600 focus:ring-pink-600 focus:outline-none pl-12 pr-4 py-3 text-white rounded-full transition duration-200 placeholder-gray-500"
            />
          </form>
          <div className="flex space-x-4 ml-6">
            <Button onClick={() => setIsNotificationOpen(true)}>
              <FiBell className="text-xl" />
            </Button>
            <Button onClick={() => setIsMessagingOpen((prev) => !prev)}>
              <FiMessageCircle className="text-xl" />
            </Button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Section */}
          <div className="flex-1">
            {/* Share Box */}
            <div className="bg-[#121212] p-6 rounded-3xl mb-6 shadow-lg shadow-pink-700/50 border border-gray-800">
              <h2 className="text-3xl font-semibold mb-6">Share Your Achievements</h2>
              <div className="flex items-center mb-6 space-x-6">
                <div
                  className="w-20 h-20 rounded-full border-2 border-pink-600 flex items-center justify-center bg-gray-800 overflow-hidden cursor-pointer"
                  onClick={handlePhotoClick}
                  title="Add photo"
                >
                  <Avatar
                    src={mediaUrl(currentUser?.avatarUrl)}
                    name={currentUser?.fullName}
                    size={80}
                    ring
                    className="w-20 h-20"
                  />
                </div>
                <Input
                  type="text"
                  placeholder="What's on your mind?"
                  className="bg-gray-600 text-white p-4 rounded-2x2 w-full text-lg placeholder-pink-400"
                  readOnly
                  onClick={openCreateModal}
                />
              </div>
              <div className="flex justify-end">
                <Button className="bg-pink-600 px-6 py-4 rounded-full text-lg font-semibold" onClick={openCreateModal}>
                  Create
                </Button>
              </div>
            </div>

            {/* Feed */}
            <div className="space-y-6">
              {feedLoading && (
                <div className="text-center text-gray-400 py-12">Loading posts...</div>
              )}
              {feedError && !feedLoading && (
                <div className="text-center text-red-400 py-6">{feedError}</div>
              )}
              {!feedLoading && !feedError && posts.length === 0 && (
                <div className="text-center text-gray-400 py-12">
                  No posts yet. Be the first to share something.
                </div>
              )}
              {posts.map((post) => (
                <div key={post.id} className="bg-[#121212] p-5 rounded-3xl shadow-md border border-gray-800">
                  <div className="flex items-center mb-4">
                    <Avatar
                      src={mediaUrl(post.author?.avatarUrl)}
                      name={post.author?.fullName}
                      size={40}
                      ring
                      className="mr-3"
                    />
                    <div>
                      <p className="font-semibold">{post.author?.fullName}</p>
                      <p className="text-sm text-gray-400">{post.createdAt ? new Date(post.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : ""}</p>
                    </div>
                  </div>

                  {post.mediaUrl && (
                    <img src={mediaUrl(post.mediaUrl)} alt="Sport" className="w-full h-64 object-cover rounded-xl mb-8" />
                  )}
                  <p className="mb-4">{post.content}</p>

                  <div className="flex items-center space-x-6 mb-8">
                    <button
                      onClick={() => handleLike(post.id)}
                      className={`text-sm font-medium flex items-center space-x-1 ${
                        post.likedByCurrentUser ? "text-pink-500" : "text-white"
                      }`}
                    >
                      <span>❤️</span>
                      <span>{post.likeCount}</span>
                    </button>
                    <button
                      onClick={() => openComments(post.id)}
                      className="text-white text-sm font-medium"
                    >
                      💬 {post.commentCount}
                    </button>
                  </div>

                  {commentsOpen[post.id] && (
                    <div className="mt-4 space-y-3">
                      {(commentsMap[post.id] || []).map((comment) => (
                        <div key={comment.id} className="flex items-start gap-2">
                          <Avatar
                            src={mediaUrl(comment.author?.avatarUrl)}
                            name={comment.author?.fullName}
                            size={24}
                            className="shrink-0 mt-0.5"
                          />
                          <p className="text-gray-300 text-sm">
                            <span className="font-semibold">{comment.author?.fullName || "User"}:</span>{" "}
                            {comment.content}
                          </p>
                        </div>
                      ))}
                      <input
                        type="text"
                        placeholder="Add a comment..."
                        className="w-full mt-2 bg-gray-800 p-2 rounded-lg text-white focus:ring-2 focus:ring-pink-600"
                        value={commentInput[post.id] || ""}
                        onChange={(e) =>
                          setCommentInput((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleAddComment(post.id);
                        }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right Sidebar */}
          {suggestedUsers.length > 0 && (
            <aside className="w-full lg:w-64">
              <div className="bg-[#121212] p-6 rounded-3xl shadow-lg border border-gray-800">
                <h2 className="text-2xl mb-6 font-semibold">Suggested For You</h2>
                <div className="space-y-5">
                  {suggestedUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between bg-[#181818] p-3 rounded-lg hover:bg-gray-800"
                    >
                      <div className="flex items-center space-x-4">
                        <Avatar src={mediaUrl(user.avatarUrl)} name={user.fullName} size={48} ring />
                        <div>
                          <p className="font-semibold">{user.fullName}</p>
                          <p className="text-sm text-gray-400">{user.sport || user.userType}</p>
                        </div>
                      </div>
                      <Button
                        className="bg-pink-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-pink-700"
                        onClick={() => handleFollowSuggested(user)}
                      >
                        Follow
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          )}
        </div>

        {/* Panels */}
        <AnimatePresence>
          {isNotificationOpen && (
            <NotificationPanel isOpen={isNotificationOpen} onClose={() => setIsNotificationOpen(false)} />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {isMessagingOpen && (
            <MessagingPanel isOpen={isMessagingOpen} onClose={() => setIsMessagingOpen(false)} />
          )}
        </AnimatePresence>

        {/* Create Modal */}
        <AnimatePresence>
          {isCreateOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80 z-50 p-6"
            >
              <div className="bg-[#121212] rounded-3xl p-8 max-w-xl w-full relative">
                <button className="absolute top-4 right-4 text-gray-400 hover:text-white" onClick={closeCreateModal}>
                  <FiX size={24} />
                </button>
                <h3 className="text-3xl font-bold mb-6">Create Post</h3>

                <textarea
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  placeholder="What's on your mind?"
                  className="w-full p-4 mb-6 text-white bg-[#181818] rounded-xl min-h-[120px] focus:ring-2 focus:ring-pink-600"
                />

                <div className="flex items-center mb-6 space-x-4">
                  <button onClick={handlePhotoClick} className="flex items-center space-x-2 bg-pink-600 px-4 py-2 rounded-lg">
                    <FiCamera size={20} />
                    <span>Add Photo</span>
                  </button>
                  <button
                    onClick={() => alert("Video upload coming soon!")}
                    className="flex items-center space-x-2 bg-pink-600 px-4 py-2 rounded-lg"
                  >
                    <FiVideo size={20} />
                    <span>Add Video</span>
                  </button>
                </div>

                {photoPreview && (
                  <div className="mb-6">
                    <img src={photoPreview} alt="Preview" className="rounded-xl max-h-64 w-full object-cover" />
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoChange}
                />

                <div className="flex flex-col items-end gap-2">
                  <Button
                    disabled={postLoading || (!postContent.trim() && !postFile)}
                    onClick={handleCreatePost}
                    className="bg-pink-600 px-8 py-3 rounded-full font-semibold text-lg disabled:opacity-50"
                  >
                    {postLoading ? "Posting..." : "Post"}
                  </Button>
                  {postError && <p className="text-red-400 text-sm">{postError}</p>}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default HomePage;
