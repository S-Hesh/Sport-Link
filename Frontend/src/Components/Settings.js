// src/Components/Settings.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import Button from "./ui/Button";
import Input from "./ui/Input";
import Sidebar from "./TaskBar";
import { mediaUrl } from "../utils/media";

const SettingsPage = () => {
  const [form, setForm] = useState({
    fullName: "",
    bio: "",
    location: "",
    sport: "",
    userType: "",
  });
  const [avatarPreview, setAvatarPreview] = useState(
    () => JSON.parse(localStorage.getItem("current_user") || "{}").avatarUrl || ""
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");

  useEffect(() => {
    axios
      .get("/api/settings")
      .then((res) => {
        const u = res.data.data;
        setForm({
          fullName: u.fullName || "",
          bio: u.bio || "",
          location: u.location || "",
          sport: u.sport || "",
          userType: u.userType || "",
        });
        if (u.avatarUrl) setAvatarPreview(u.avatarUrl);
      })
      .catch(() => setSaveError("Could not load settings."))
      .finally(() => setLoading(false));
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError("");
    setSaveSuccess("");
    try {
      const res = await axios.put("/api/settings", form);
      const updated = res.data.data;
      // Sync localStorage so Avatar and other components reflect changes immediately
      const stored = JSON.parse(localStorage.getItem("current_user") || "{}");
      localStorage.setItem("current_user", JSON.stringify({ ...stored, ...updated }));
      setSaveSuccess("Settings saved.");
    } catch (err) {
      setSaveError(err?.response?.data?.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (file) => {
    if (!file) return;
    setSaveError("");
    setSaveSuccess("");
    try {
      // Step 1: upload file to /api/upload
      const formData = new FormData();
      formData.append("file", file);
      const uploadRes = await axios.post("/api/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const avatarUrl = uploadRes.data.data; // "/uploads/uuid.png"

      // Step 2: save avatar URL to settings
      const avatarRes = await axios.post("/api/settings/avatar", { avatarUrl });
      const updated = avatarRes.data.data;

      // Step 3: update localStorage and preview
      const stored = JSON.parse(localStorage.getItem("current_user") || "{}");
      localStorage.setItem("current_user", JSON.stringify({ ...stored, avatarUrl: updated.avatarUrl }));
      setAvatarPreview(updated.avatarUrl);
      setSaveSuccess("Avatar updated.");
    } catch (err) {
      setSaveError(err?.response?.data?.message || "Avatar upload failed.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-800 text-white">
        <Sidebar />
        <div className="flex-1 p-8 lg:ml-56">
          <h1 className="text-3xl font-bold mb-6">Settings</h1>
          <div className="text-center py-10">Loading settings...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-800 text-white">
      <Sidebar />
      <div className="flex-1 p-8 lg:ml-56">
        <h1 className="text-3xl font-bold mb-6">Settings</h1>

        <div className="space-y-8 bg-gray-800 rounded-3xl p-6">
          {/* Account Information */}
          <div>
            <h2 className="text-2xl font-semibold mb-4">Account Information</h2>
            <div className="grid grid-cols-2 gap-6">
              <Input
                type="text"
                name="fullName"
                value={form.fullName}
                onChange={handleInputChange}
                placeholder="Full Name"
                className="bg-gray-700 border-none rounded-xl py-3 px-4"
              />
              <Input
                type="text"
                name="location"
                value={form.location}
                onChange={handleInputChange}
                placeholder="Location"
                className="bg-gray-700 border-none rounded-xl py-3 px-4"
              />
              <Input
                type="text"
                name="sport"
                value={form.sport}
                onChange={handleInputChange}
                placeholder="Sport"
                className="bg-gray-700 border-none rounded-xl py-3 px-4"
              />
              <div>
                <select
                  name="userType"
                  value={form.userType}
                  onChange={handleInputChange}
                  className="w-full bg-gray-700 border-none rounded-xl py-3 px-4 text-white"
                >
                  <option value="">Select Role</option>
                  <option value="ATHLETE">Athlete</option>
                  <option value="COACH">Coach</option>
                  <option value="SCOUT">Scout</option>
                  <option value="CLUB">Club</option>
                </select>
              </div>
              <div className="col-span-2">
                <textarea
                  name="bio"
                  value={form.bio}
                  onChange={handleInputChange}
                  placeholder="Bio"
                  rows={3}
                  className="w-full bg-gray-700 border-none rounded-xl py-3 px-4 text-white resize-none"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Change Profile Photo</label>
                <div className="flex items-center gap-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleAvatarUpload(e.target.files[0])}
                    className="bg-gray-700 border-none rounded-xl py-2 px-4 w-full text-white"
                  />
                </div>
                {avatarPreview && (
                  <div className="flex items-center gap-3 mt-3">
                    <img
                      src={mediaUrl(avatarPreview)}
                      alt="Current avatar"
                      className="w-14 h-14 rounded-full object-cover border border-gray-600"
                    />
                    <p className="text-gray-400 break-all">Current Photo: {avatarPreview}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div>
            <h2 className="text-2xl font-semibold mb-4">Notifications</h2>
            <div className="flex items-center justify-between bg-gray-700 p-4 rounded-xl">
              <span>Email Notifications</span>
              <input
                type="checkbox"
                className="h-6 w-6 text-red-600 rounded focus:ring-red-500"
              />
            </div>
            <div className="flex items-center justify-between bg-gray-700 p-4 rounded-xl mt-4">
              <span>Push Notifications</span>
              <input
                type="checkbox"
                className="h-6 w-6 text-red-600 rounded focus:ring-red-500"
              />
            </div>
          </div>

          {/* Privacy */}
          <div>
            <h2 className="text-2xl font-semibold mb-4">Privacy</h2>
            <div className="flex items-center justify-between bg-gray-700 p-4 rounded-xl">
              <span>Make profile public</span>
              <input
                type="checkbox"
                className="h-6 w-6 text-red-600 rounded focus:ring-red-500"
              />
            </div>
            <div className="flex items-center justify-between bg-gray-700 p-4 rounded-xl mt-4">
              <span>Allow friend requests</span>
              <input
                type="checkbox"
                className="h-6 w-6 text-red-600 rounded focus:ring-red-500"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col items-end gap-2">
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-red-600 hover:bg-red-700 text-white rounded-full px-6 py-3 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Changes"}
            </Button>
            {saveSuccess && <p className="text-green-400 text-sm">{saveSuccess}</p>}
            {saveError && <p className="text-red-400 text-sm">{saveError}</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
