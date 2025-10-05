import React, { useEffect, useState } from "react";
import "./ProfileUpdate.css";
import assets from "../../assets/assets";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../../config/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom"; // ✅ for navigation

// ------------------ Cloudinary Upload ------------------
const uploadImageCloudinary = async (file) => {
  if (!file) throw new Error("No file provided");

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", "profile_upload"); // your unsigned preset
  const cloudName = "dslwcwu7r"; // replace with your Cloudinary Cloud Name

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body: formData }
  );

  if (!res.ok) {
    console.error("Cloudinary upload failed", res.status, res.statusText);
    return null;
  }

  const data = await res.json();
  return data.secure_url;
};

// ------------------ ProfileUpdate Component ------------------
const ProfileUpdate = () => {
  const [image, setImage] = useState(null);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [uid, setUid] = useState("");
  const [prevImage, setPrevImage] = useState("");

  const navigate = useNavigate(); // ✅ initialize navigate

  // ------------------ Fetch user data ------------------
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUid(user.uid);
        try {
          const docRef = doc(db, "users", user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            setName(data.name || "");
            setBio(data.bio || "");
            setPrevImage(data.avatar || "");
          }
        } catch (err) {
          console.error("Error fetching user data:", err);
          toast.error("Failed to fetch profile data");
        }
      }
    });

    return () => unsub();
  }, []);

  // ------------------ Cleanup object URLs ------------------
  useEffect(() => {
    return () => {
      if (image) URL.revokeObjectURL(image);
    };
  }, [image]);

  // ------------------ Handle Profile Update ------------------
  const handleProfileUpdate = async (event) => {
    event.preventDefault();

    if (!prevImage && !image) {
      toast.error("Upload profile picture");
      return;
    }

    try {
      let imgUrl = prevImage;

      if (image) {
        imgUrl = await uploadImageCloudinary(image);
        if (!imgUrl) {
          toast.error("Image upload failed");
          return;
        }
        setPrevImage(imgUrl);
      }

      const docRef = doc(db, "users", uid);
      await updateDoc(docRef, {
        name,
        bio,
        avatar: imgUrl,
      });

      toast.success("Profile updated successfully!");

      // ✅ Navigate to chat page ONLY after successful save
      navigate("/chat");
    } catch (err) {
      console.error("Error updating profile:", err);
      toast.error("Failed to update profile");
    }
  };

  // ------------------ Render ------------------
  return (
    <div className="profile">
      <div className="profile-container">
        <form onSubmit={handleProfileUpdate}>
          <h3>Profile Details</h3>

          {/* Avatar Upload */}
          <label htmlFor="avatar" className="avatar-label">
            <input
              type="file"
              id="avatar"
              accept=".png, .jpg,.jpeg"
              hidden
              onChange={(e) => setImage(e.target.files[0])}
            />
            <img
              src={image ? URL.createObjectURL(image) : prevImage || assets.avatar_icon}
              alt="profile upload"
            />
            Upload Profile Image
          </label>

          {/* Name Input */}
          <input
            type="text"
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          {/* Bio Input */}
          <textarea
            placeholder="Your Bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            required
          ></textarea>

          <button type="submit">Save</button>
        </form>

        {/* Live Preview */}
        <div className="preview">
          <img
            className="profile-pic"
            src={image ? URL.createObjectURL(image) : prevImage || assets.logo_icon}
            alt="preview"
          />
          <h4>{name || "Your Name"}</h4>
          <p>{bio || "Your bio will appear here..."}</p>
        </div>
      </div>
    </div>
  );
};

export default ProfileUpdate;
