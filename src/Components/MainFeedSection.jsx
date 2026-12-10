// import { POSTS_URL, postImage, FALLBACK_IMAGE } from '../lib/api';
// import React, { useState, useEffect } from "react";
// import { Link } from "react-router-dom";
// import { FaRegHeart, FaHeart, FaRegComment, FaRegPaperPlane } from "react-icons/fa";
// import { FcGoogle } from "react-icons/fc";
// import { HiX } from "react-icons/hi";

// const API_URL = POSTS_URL;


// const GOOGLE_CLIENT_ID = "687019001877-323dsonobjg405njsa401g0j9dsie2h9.apps.googleusercontent.com";

// // Helper: format relative time
// const formatTimeAgo = (dateStr, timeStr) => {
//   if (!dateStr) return "Just now";
//   const dateTime = `${dateStr}T${timeStr || '00:00'}`;
//   const then = new Date(dateTime);
//   if (isNaN(then)) return "Just now";
//   const now = new Date();
//   const diffMs = now - then;
//   const diffMins = Math.floor(diffMs / 60000);
//   if (diffMins < 1) return "Just now";
//   if (diffMins < 60) return `${diffMins}m ago`;
//   const diffHours = Math.floor(diffMins / 60);
//   if (diffHours < 24) return `${diffHours}h ago`;
//   const diffDays = Math.floor(diffHours / 24);
//   return `${diffDays}d ago`;
// };

// // Helper: get first sentence
// const getFirstSentence = (text) => {
//   if (!text) return '';
//   const match = text.match(/^[^.!?]*[.!?]/);
//   if (match) return match[0];
//   return text.slice(0, 120) + (text.length > 120 ? '...' : '');
// };

// // Helper: normalize existing string comments & Google user comment objects
// const getCommentList = (comments) => {
//   if (!Array.isArray(comments)) return [];
//   return comments.map((c) => {
//     if (typeof c === "string") {
//       return { name: "AU Student", email: "student@au.edu.pk", picture: "", text: c };
//     }
//     return {
//       name: c?.name || c?.email?.split("@")[0] || "AU Student",
//       email: c?.email || "",
//       picture: c?.picture || "",
//       text: c?.text || "",
//     };
//   });
// };

// const MainFeedSection = () => {
//   const [newsPosts, setNewsPosts] = useState([]);
//   const [blogPosts, setBlogPosts] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [expandedPosts, setExpandedPosts] = useState({});
//   const [userLikes, setUserLikes] = useState({});

//   // Frontend-only comments storage (no backend writes)
//   const [localComments, setLocalComments] = useState(() => {
//     try {
//       return JSON.parse(localStorage.getItem("airnews_local_comments") || "{}");
//     } catch {
//       return {};
//     }
//   });

//   // Google authenticated user state
//   const [googleUser, setGoogleUser] = useState(() => {
//     try {
//       return JSON.parse(localStorage.getItem("airnews_google_user") || "null");
//     } catch {
//       return null;
//     }
//   });

//   // Comment modal state
//   const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
//   const [activePost, setActivePost] = useState(null);
//   const [newCommentText, setNewCommentText] = useState("");
//   const [showGooglePrompt, setShowGooglePrompt] = useState(false);
//   const [isGoogleLoading, setIsGoogleLoading] = useState(false);

//   // Load Google Identity Services script automatically
//   useEffect(() => {
//     if (document.getElementById("google-gsi-script")) return;
//     const script = document.createElement("script");
//     script.id = "google-gsi-script";
//     script.src = "https://accounts.google.com/gsi/client";
//     script.async = true;
//     script.defer = true;
//     document.body.appendChild(script);
//   }, []);

//   // Fetch posts from server
//   const fetchPosts = async () => {
//     try {
//       setLoading(true);
//       const res = await fetch(API_URL);
//       if (!res.ok) throw new Error("Failed to fetch posts");
//       const data = await res.json();

//       const news = data
//         .filter((p) => p.type === "news" && p.status === "active")
//         .sort((a, b) => {
//           const dateA = new Date(`${a.uploadedDate}T${a.uploadedTime || '00:00'}`);
//           const dateB = new Date(`${b.uploadedDate}T${b.uploadedTime || '00:00'}`);
//           return dateB - dateA;
//         });

//       const blogs = data
//         .filter((p) => p.type === "blog" && p.status === "active")
//         .sort((a, b) => {
//           const dateA = new Date(`${a.uploadedDate}T${a.uploadedTime || '00:00'}`);
//           const dateB = new Date(`${b.uploadedDate}T${b.uploadedTime || '00:00'}`);
//           return dateB - dateA;
//         });

//       setNewsPosts(news);
//       setBlogPosts(blogs);
//       const storedLikes = JSON.parse(localStorage.getItem("newsLikes") || "{}");
//       setUserLikes(storedLikes);
//     } catch (err) {
//       console.error(err);
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchPosts();
//   }, []);

//   const getCombinedComments = (post) => {
//     const baseComments = getCommentList(post?.comments);
//     const addedComments = localComments[post?.id] || [];
//     return [...baseComments, ...addedComments];
//   };

//   // Like handler
//   const handleLike = async (postId) => {
//     const post = newsPosts.find((p) => p.id === postId);
//     if (!post) return;

//     const isLiked = userLikes[postId] || false;
//     const newLikeState = !isLiked;
//     const updatedLikes = newLikeState ? (post.likes || 0) + 1 : Math.max(0, (post.likes || 0) - 1);

//     const updatedPosts = newsPosts.map((p) =>
//       p.id === postId ? { ...p, likes: updatedLikes } : p
//     );
//     setNewsPosts(updatedPosts);
//     setUserLikes((prev) => ({ ...prev, [postId]: newLikeState }));
//     localStorage.setItem("newsLikes", JSON.stringify({ ...userLikes, [postId]: newLikeState }));

//     try {
//       await fetch(`${API_URL}/${postId}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ likes: updatedLikes }),
//       });
//     } catch {
//       // Keep UI responsive
//     }
//   };

//   const toggleExpand = (postId) => {
//     setExpandedPosts((prev) => ({ ...prev, [postId]: !prev[postId] }));
//   };

//   const openCommentModal = (post) => {
//     setActivePost(post);
//     setShowGooglePrompt(false);
//     setIsCommentModalOpen(true);
//   };

//   const closeCommentModal = () => {
//     setIsCommentModalOpen(false);
//     setActivePost(null);
//     setNewCommentText("");
//     setShowGooglePrompt(false);
//   };

//   // Save comment ONLY on frontend (no backend call)
//   const addFrontendComment = (userProfile, textToSave) => {
//     if (!textToSave.trim() || !activePost) return;

//     const newCommentObj = {
//       name: userProfile.name,
//       email: userProfile.email,
//       picture: userProfile.picture || "",
//       text: textToSave.trim(),
//     };

//     const updatedForPost = [...(localComments[activePost.id] || []), newCommentObj];
//     const updatedAllLocal = { ...localComments, [activePost.id]: updatedForPost };

//     setLocalComments(updatedAllLocal);
//     localStorage.setItem("airnews_local_comments", JSON.stringify(updatedAllLocal));
//     setNewCommentText("");
//     setShowGooglePrompt(false);
//   };

//   // Logout Google user
//   const handleGoogleLogout = () => {
//     localStorage.removeItem("airnews_google_user");
//     setGoogleUser(null);
//     setShowGooglePrompt(false);
//     if (window.google?.accounts?.id) {
//       window.google.accounts.id.disableAutoSelect();
//     }
//   };

//   // Trigger real Google Account Chooser Popup
//   const handleContinueWithGoogle = () => {
//     if (!window.google || !window.google.accounts) {
//       alert("Google Sign-In is still loading. Please try again in a second.");
//       return;
//     }

//     if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID.startsWith("YOUR_GOOGLE_CLIENT_ID")) {
//       alert("Please paste your Google Client ID in MainFeedSection.jsx (line 11).");
//       return;
//     }

//     setIsGoogleLoading(true);
//     const tokenClient = window.google.accounts.oauth2.initTokenClient({
//       client_id: GOOGLE_CLIENT_ID,
//       scope: "openid email profile",
//       prompt: "select_account",
//       callback: async (tokenResponse) => {
//         if (tokenResponse.error || !tokenResponse.access_token) {
//           setIsGoogleLoading(false);
//           return;
//         }
//         try {
//           const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
//             headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
//           });
//           const profile = await userInfoRes.json();

//           const userObj = {
//             name: profile.name || profile.email.split("@")[0],
//             email: profile.email,
//             picture: profile.picture || "",
//           };

//           localStorage.setItem("airnews_google_user", JSON.stringify(userObj));
//           setGoogleUser(userObj);

//           // Automatically post the pending comment immediately after Google login
//           if (newCommentText.trim()) {
//             addFrontendComment(userObj, newCommentText);
//           } else {
//             setShowGooglePrompt(false);
//           }
//         } catch (err) {
//           console.error("Google profile fetch error:", err);
//         } finally {
//           setIsGoogleLoading(false);
//         }
//       },
//     });

//     tokenClient.requestAccessToken();
//   };

//   const handleAddComment = (e) => {
//     e.preventDefault();
//     if (!newCommentText.trim() || !activePost) return;

//     // If user hasn't signed in with Google yet, show the Continue with Google prompt
//     if (!googleUser) {
//       setShowGooglePrompt(true);
//       return;
//     }

//     addFrontendComment(googleUser, newCommentText);
//   };

//   const handleShare = (title) => {
//     if (navigator.share) {
//       navigator.share({ title, url: window.location.href });
//     } else {
//       navigator.clipboard?.writeText(window.location.href).then(() => {
//         alert(`Link copied for: ${title}`);
//       }).catch(() => alert(`Share: ${title}`));
//     }
//   };

//   if (loading) {
//     return (
//       <div className="bg-[#FAF9F6] min-h-screen flex items-center justify-center">
//         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#ff0000]"></div>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="bg-[#FAF9F6] min-h-screen flex items-center justify-center text-red-500">
//         Error: {error}
//       </div>
//     );
//   }

//   return (
//     <div className="bg-[#FAF9F6] min-h-screen py-8 px-4 sm:px-6 lg:px-8 font-sans">
//       <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
//         {/* Main Feed – News */}
//         <div className="lg:col-span-2 space-y-6">
//           {newsPosts.length === 0 ? (
//             <div className="text-center py-12 text-gray-500">No news articles found.</div>
//           ) : (
//             newsPosts.map((post) => {
//               const isExpanded = expandedPosts[post.id] || false;
//               const fullDesc = post.description || '';
//               const firstSentence = getFirstSentence(fullDesc);
//               const showReadMore = fullDesc.length > firstSentence.length;
//               const totalCommentsCount = getCombinedComments(post).length;

//               return (
//                 <div key={post.id} className="bg-white rounded-2xl border border-gray-100 shadow-md overflow-hidden">
//                   {/* Header */}
//                   <div className="p-4 flex items-center justify-between border-b border-gray-50">
//                     <div className="flex items-center gap-3">
//                       <div className="w-8 h-8 bg-[#ff0000] rounded-full flex items-center justify-center font-bold text-white text-xs shadow-sm">
//                         AU
//                       </div>
//                       <span className="font-bold text-gray-900 text-sm tracking-tight">
//                         {post.author || "AirNews"}
//                       </span>
//                     </div>
//                     <span className="text-xs text-gray-400 font-medium">
//                       {formatTimeAgo(post.uploadedDate, post.uploadedTime)}
//                     </span>
//                   </div>

//                   {/* Full Image – Uncropped Instagram Feed Style */}
//                   <div className="w-full bg-gray-50 flex items-center justify-center overflow-hidden">
//                     <img
//                       src={postImage(post.image)}
//                       onError={(event) => {
//                         event.currentTarget.onerror = null;
//                         event.currentTarget.src = FALLBACK_IMAGE;
//                       }}
//                       alt={post.heading}
//                       className="w-full h-auto max-h-[650px] object-contain block select-none"
//                     />
//                   </div>

//                   {/* Actions */}
//                   <div className="p-4 flex flex-col gap-2 border-b border-gray-50">
//                     <div className="flex items-center justify-between">
//                       <div className="flex items-center gap-4 text-xl sm:text-2xl text-gray-800">
//                         <button
//                           onClick={() => handleLike(post.id)}
//                           className="hover:scale-110 transition-transform active:scale-95"
//                         >
//                           {userLikes[post.id] ? (
//                             <FaHeart className="text-[#ff0000]" />
//                           ) : (
//                             <FaRegHeart className="hover:text-[#ff0000]" />
//                           )}
//                         </button>
//                         <button
//                           onClick={() => openCommentModal(post)}
//                           className="hover:scale-110 transition-transform hover:text-[#ff0000]"
//                         >
//                           <FaRegComment />
//                         </button>
//                         <button
//                           onClick={() => handleShare(post.heading)}
//                           className="hover:scale-110 transition-transform hover:text-[#ff0000]"
//                         >
//                           <FaRegPaperPlane />
//                         </button>
//                       </div>
//                     </div>
//                     <div className="flex gap-4 text-xs font-bold text-gray-700 mt-1 px-0.5">
//                       <span>{post.likes || 0} likes</span>
//                       <span
//                         className="cursor-pointer hover:underline"
//                         onClick={() => openCommentModal(post)}
//                       >
//                         {totalCommentsCount} comments
//                       </span>
//                     </div>
//                   </div>

//                   {/* Content */}
//                   <div className="p-5 space-y-2">
//                     <h3 className="font-extrabold text-gray-900 text-lg sm:text-xl leading-snug tracking-tight">
//                       {post.heading}
//                     </h3>
//                     <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
//                       {isExpanded ? fullDesc : firstSentence}
//                       {showReadMore && (
//                         <button
//                           onClick={() => toggleExpand(post.id)}
//                           className="ml-2 text-[#ff0000] font-semibold hover:underline focus:outline-none"
//                         >
//                           {isExpanded ? "Read less" : "Read more"}
//                         </button>
//                       )}
//                     </p>
//                   </div>
//                 </div>
//               );
//             })
//           )}
//         </div>

//         {/* Sidebar – Pick for You (Blogs) */}
//         <div className="lg:col-span-1">
//           <div className="bg-white rounded-2xl border border-gray-100 shadow-md p-5 sticky top-6">
//             <h2 className="text-xl font-black uppercase tracking-tight text-black border-b-2 border-[#ff0000] pb-2 mb-5">
//               Pick for You
//             </h2>
//             {blogPosts.length === 0 ? (
//               <p className="text-gray-500 text-sm">No blog posts available.</p>
//             ) : (
//               <div className="space-y-5">
//                 {blogPosts.slice(0, 4).map((blog) => (
//                   <Link to={`/blog/${blog.id}`} key={blog.id} className="block group">
//                     <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
//                       <div className="bg-white px-3 py-2 border-b border-gray-100">
//                         <span className="text-xs font-black text-[#ff0000] uppercase tracking-wider">
//                           {blog.category || "Blog"}
//                         </span>
//                       </div>
//                       <div className="h-36 w-full overflow-hidden bg-gray-200">
//                         <img
//                           src={postImage(blog.image)}
//                           onError={(event) => {
//                             event.currentTarget.onerror = null;
//                             event.currentTarget.src = FALLBACK_IMAGE;
//                           }}
//                           alt={blog.heading}
//                           className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
//                         />
//                       </div>
//                       <div className="p-3 bg-white flex flex-col justify-between flex-1">
//                         <h3 className="text-sm font-bold text-gray-800 leading-snug group-hover:text-[#ff0000] transition-colors line-clamp-2">
//                           {blog.heading}
//                         </h3>
//                         <span className="text-[10px] text-gray-400 mt-2 font-bold uppercase tracking-wide">
//                           {formatTimeAgo(blog.uploadedDate, blog.uploadedTime)}
//                         </span>
//                       </div>
//                     </div>
//                   </Link>
//                 ))}
//                 {blogPosts.length > 4 && (
//                   <Link
//                     to="/blogs"
//                     className="block text-center text-sm font-semibold text-[#ff0000] hover:underline mt-3"
//                   >
//                     View all blogs →
//                   </Link>
//                 )}
//               </div>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Comment Modal with Real Google OAuth */}
//       {isCommentModalOpen && activePost && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
//           <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
//             {/* Modal Header */}
//             <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
//               <div>
//                 <h3 className="font-extrabold text-gray-900 text-base">Comments</h3>
//                 {googleUser && (
//                   <div className="flex items-center gap-1.5 mt-0.5">
//                     {googleUser.picture && (
//                       <img src={googleUser.picture} alt="" className="w-4 h-4 rounded-full" />
//                     )}
//                     <p className="text-[11px] text-gray-600">
//                       <span className="font-bold text-gray-900">{googleUser.name}</span> ({googleUser.email})
//                       <button
//                         type="button"
//                         onClick={handleContinueWithGoogle}
//                         className="text-[#ff0000] font-semibold hover:underline ml-1.5"
//                       >
//                         Switch Account
//                       </button>
//                       <span className="mx-1 text-gray-300">|</span>
//                       <button
//                         type="button"
//                         onClick={handleGoogleLogout}
//                         className="text-gray-500 font-semibold hover:text-[#ff0000] hover:underline"
//                       >
//                         Logout
//                       </button>
//                     </p>
//                   </div>
//                 )}
//               </div>
//               <button onClick={closeCommentModal} className="p-1 rounded-full hover:bg-gray-200 text-gray-600 transition-colors">
//                 <HiX className="w-6 h-6" />
//               </button>
//             </div>

//             {/* Comments List */}
//             <div className="p-4 flex-1 overflow-y-auto space-y-4 min-h-[250px]">
//               {getCombinedComments(activePost).length === 0 ? (
//                 <p className="text-center text-sm text-gray-400 py-8">No comments yet. Start the conversation!</p>
//               ) : (
//                 getCombinedComments(activePost).map((comment, index) => (
//                   <div key={index} className="flex gap-3 items-start animate-slideIn">
//                     {comment.picture ? (
//                       <img
//                         src={comment.picture}
//                         alt={comment.name}
//                         className="w-8 h-8 rounded-full object-cover border border-gray-200 shrink-0"
//                       />
//                     ) : (
//                       <div className="w-8 h-8 bg-red-50 border border-red-100 rounded-full flex items-center justify-center font-bold text-xs text-[#ff0000] uppercase shrink-0">
//                         {comment.name?.slice(0, 2) || "AU"}
//                       </div>
//                     )}
//                     <div className="bg-gray-50 rounded-2xl px-3.5 py-2.5 text-sm text-gray-800 max-w-[85%] break-words">
//                       <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
//                         <span className="text-xs font-extrabold text-gray-900">{comment.name}</span>
//                         {comment.email && (
//                           <span className="text-[11px] font-medium text-[#ff0000]">• {comment.email}</span>
//                         )}
//                       </div>
//                       <p className="text-gray-800 leading-snug">{comment.text}</p>
//                     </div>
//                   </div>
//                 ))
//               )}
//             </div>

//             {/* Professional Continue with Google Prompt (No manual typing!) */}
//             {showGooglePrompt ? (
//               <div className="p-5 border-t border-gray-100 bg-gray-50 flex flex-col items-center text-center space-y-3">
//                 <p className="text-xs font-semibold text-gray-600">
//                   Sign in with your Google account to post your comment with your verified ID
//                 </p>
//                 <div className="flex items-center gap-3 w-full justify-center">
//                   <button
//                     type="button"
//                     onClick={handleContinueWithGoogle}
//                     disabled={isGoogleLoading}
//                     className="flex items-center justify-center gap-3 bg-white hover:bg-gray-50 text-gray-800 font-bold text-sm px-6 py-2.5 rounded-full border border-gray-300 shadow-sm hover:shadow transition-all active:scale-95 disabled:opacity-60"
//                   >
//                     <FcGoogle className="text-xl" />
//                     <span>{isGoogleLoading ? "Connecting to Google..." : "Continue with Google"}</span>
//                   </button>
//                   <button
//                     type="button"
//                     onClick={() => setShowGooglePrompt(false)}
//                     className="text-xs font-semibold text-gray-400 hover:text-gray-700 px-2"
//                   >
//                     Cancel
//                   </button>
//                 </div>
//               </div>
//             ) : (
//               <form onSubmit={handleAddComment} className="p-4 border-t border-gray-100 flex gap-2 items-center bg-white">
//                 <input
//                   type="text"
//                   placeholder={googleUser ? `Comment as ${googleUser.name}...` : "Write a comment..."}
//                   value={newCommentText}
//                   onChange={(e) => setNewCommentText(e.target.value)}
//                   className="flex-1 border border-gray-200 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#ff0000] focus:border-transparent transition-shadow"
//                 />
//                 <button
//                   type="submit"
//                   disabled={!newCommentText.trim()}
//                   className="text-[#ff0000] font-bold text-sm px-4 py-2 hover:bg-red-50 rounded-full transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
//                 >
//                   Post
//                 </button>
//               </form>
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default MainFeedSection;
import { POSTS_URL, postImage, FALLBACK_IMAGE } from '../lib/api';
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaRegHeart, FaHeart, FaRegComment, FaRegPaperPlane } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { HiX, HiPencil, HiTrash, HiCheck } from "react-icons/hi";

const API_URL = POSTS_URL;
const GOOGLE_CLIENT_ID = "687019001877-323dsonobjg405njsa401g0j9dsie2h9.apps.googleusercontent.com";

// Helper: format relative time
const formatTimeAgo = (dateStr, timeStr) => {
  if (!dateStr) return "Just now";
  const dateTime = `${dateStr}T${timeStr || '00:00'}`;
  const then = new Date(dateTime);
  if (isNaN(then)) return "Just now";
  const now = new Date();
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
};

// Helper: get first sentence
const getFirstSentence = (text) => {
  if (!text) return '';
  const match = text.match(/^[^.!?]*[.!?]/);
  if (match) return match[0];
  return text.slice(0, 120) + (text.length > 120 ? '...' : '');
};

// Helper: normalize existing string comments & Google user comment objects
const getCommentList = (comments) => {
  if (!Array.isArray(comments)) return [];
  return comments.map((c) => {
    if (typeof c === "string") {
      return { name: "AU Student", email: "", picture: "", text: c, edited: false };
    }
    return {
      name: c?.name || c?.email?.split("@")[0] || "AU Student",
      email: c?.email || "",
      picture: c?.picture || "",
      text: c?.text || "",
      edited: Boolean(c?.edited),
    };
  });
};

const MainFeedSection = () => {
  const [newsPosts, setNewsPosts] = useState([]);
  const [blogPosts, setBlogPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedPosts, setExpandedPosts] = useState({});
  const [userLikes, setUserLikes] = useState({});

  // Google authenticated user state (synced with Top Navbar)
  const [googleUser, setGoogleUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("airnews_google_user") || "null");
    } catch {
      return null;
    }
  });

  // Comment modal state
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [activePost, setActivePost] = useState(null);
  const [newCommentText, setNewCommentText] = useState("");
  const [showGooglePrompt, setShowGooglePrompt] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isPostingComment, setIsPostingComment] = useState(false);

  // Edit comment state
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingText, setEditingText] = useState("");

  // Listen for Top Navbar Sign-In / Logout updates
  useEffect(() => {
    const syncAuth = () => {
      try {
        setGoogleUser(JSON.parse(localStorage.getItem("airnews_google_user") || "null"));
      } catch {
        setGoogleUser(null);
      }
    };
    window.addEventListener("airnews-auth-change", syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener("airnews-auth-change", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  // Load Google Identity Services script automatically
  useEffect(() => {
    if (document.getElementById("google-gsi-script")) return;
    const script = document.createElement("script");
    script.id = "google-gsi-script";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);
  }, []);

  // Fetch posts from server
  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error("Failed to fetch posts");
      const data = await res.json();

      const news = data
        .filter((p) => p.type === "news" && p.status === "active")
        .sort((a, b) => {
          const dateA = new Date(`${a.uploadedDate}T${a.uploadedTime || '00:00'}`);
          const dateB = new Date(`${b.uploadedDate}T${b.uploadedTime || '00:00'}`);
          return dateB - dateA;
        });

      const blogs = data
        .filter((p) => p.type === "blog" && p.status === "active")
        .sort((a, b) => {
          const dateA = new Date(`${a.uploadedDate}T${a.uploadedTime || '00:00'}`);
          const dateB = new Date(`${b.uploadedDate}T${b.uploadedTime || '00:00'}`);
          return dateB - dateA;
        });

      setNewsPosts(news);
      setBlogPosts(blogs);
      const storedLikes = JSON.parse(localStorage.getItem("newsLikes") || "{}");
      setUserLikes(storedLikes);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // Like handler
  const handleLike = async (postId) => {
    const post = newsPosts.find((p) => p.id === postId);
    if (!post) return;

    const isLiked = userLikes[postId] || false;
    const newLikeState = !isLiked;
    const updatedLikes = newLikeState ? (post.likes || 0) + 1 : Math.max(0, (post.likes || 0) - 1);

    const updatedPosts = newsPosts.map((p) =>
      p.id === postId ? { ...p, likes: updatedLikes } : p
    );
    setNewsPosts(updatedPosts);
    setUserLikes((prev) => ({ ...prev, [postId]: newLikeState }));
    localStorage.setItem("newsLikes", JSON.stringify({ ...userLikes, [postId]: newLikeState }));

    try {
      await fetch(`${API_URL}/${postId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ likes: updatedLikes }),
      });
    } catch {
      // Keep UI responsive
    }
  };

  const toggleExpand = (postId) => {
    setExpandedPosts((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const openCommentModal = (post) => {
    setActivePost(post);
    setShowGooglePrompt(false);
    setEditingIndex(null);
    setEditingText("");
    setIsCommentModalOpen(true);
  };

  const closeCommentModal = () => {
    setIsCommentModalOpen(false);
    setActivePost(null);
    setNewCommentText("");
    setShowGooglePrompt(false);
    setEditingIndex(null);
    setEditingText("");
  };

  // Save new comment to Backend MongoDB
  const saveCommentToServer = async (userProfile, textToSave) => {
    if (!textToSave.trim() || !activePost) return;

    const newCommentObj = {
      name: userProfile.name,
      email: userProfile.email,
      picture: userProfile.picture || "",
      text: textToSave.trim(),
    };

    try {
      setIsPostingComment(true);
      const res = await fetch(`${API_URL}/${activePost.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCommentObj),
      });

      if (!res.ok) throw new Error("Failed to save comment");
      const updatedPostFromServer = await res.json();

      setNewsPosts((prev) =>
        prev.map((p) => (p.id === updatedPostFromServer.id ? updatedPostFromServer : p))
      );
      setActivePost(updatedPostFromServer);
      setNewCommentText("");
      setShowGooglePrompt(false);
    } catch (err) {
      console.error("Comment save error:", err);
      alert("Could not post comment. Please make sure backend server is running.");
    } finally {
      setIsPostingComment(false);
    }
  };

  // Save Edited Comment
  const handleSaveEditedComment = async (idx) => {
    if (!editingText.trim() || !activePost || !googleUser) return;
    try {
      const res = await fetch(`${API_URL}/${activePost.id}/comments/${idx}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: googleUser.email,
          text: editingText.trim(),
        }),
      });
      if (!res.ok) throw new Error("Failed to update comment");
      const updatedPostFromServer = await res.json();

      setNewsPosts((prev) =>
        prev.map((p) => (p.id === updatedPostFromServer.id ? updatedPostFromServer : p))
      );
      setActivePost(updatedPostFromServer);
      setEditingIndex(null);
      setEditingText("");
    } catch (err) {
      console.error("Edit comment error:", err);
      alert("Could not update comment.");
    }
  };

  // Delete Comment
  const handleDeleteComment = async (idx) => {
    if (!activePost || !googleUser) return;
    try {
      const res = await fetch(`${API_URL}/${activePost.id}/comments/${idx}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: googleUser.email }),
      });
      if (!res.ok) throw new Error("Failed to delete comment");
      const updatedPostFromServer = await res.json();

      setNewsPosts((prev) =>
        prev.map((p) => (p.id === updatedPostFromServer.id ? updatedPostFromServer : p))
      );
      setActivePost(updatedPostFromServer);
      if (editingIndex === idx) {
        setEditingIndex(null);
        setEditingText("");
      }
    } catch (err) {
      console.error("Delete comment error:", err);
      alert("Could not delete comment.");
    }
  };

  // Trigger real Google Account Chooser Popup
  const handleContinueWithGoogle = () => {
    if (!window.google || !window.google.accounts) {
      alert("Google Sign-In is still loading. Please try again in a second.");
      return;
    }

    setIsGoogleLoading(true);
    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: "openid email profile",
      prompt: "select_account",
      callback: async (tokenResponse) => {
        if (tokenResponse.error || !tokenResponse.access_token) {
          setIsGoogleLoading(false);
          return;
        }
        try {
          const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
            headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
          });
          const profile = await userInfoRes.json();

          const userObj = {
            name: profile.name || profile.email.split("@")[0],
            email: profile.email,
            picture: profile.picture || "",
          };

          localStorage.setItem("airnews_google_user", JSON.stringify(userObj));
          setGoogleUser(userObj);
          window.dispatchEvent(new Event("airnews-auth-change"));

          if (newCommentText.trim()) {
            await saveCommentToServer(userObj, newCommentText);
          } else {
            setShowGooglePrompt(false);
          }
        } catch (err) {
          console.error("Google profile fetch error:", err);
        } finally {
          setIsGoogleLoading(false);
        }
      },
    });

    tokenClient.requestAccessToken();
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newCommentText.trim() || !activePost) return;

    if (!googleUser) {
      setShowGooglePrompt(true);
      return;
    }

    await saveCommentToServer(googleUser, newCommentText);
  };

  const handleShare = (title) => {
    if (navigator.share) {
      navigator.share({ title, url: window.location.href });
    } else {
      navigator.clipboard?.writeText(window.location.href).then(() => {
        alert(`Link copied for: ${title}`);
      }).catch(() => alert(`Share: ${title}`));
    }
  };

  if (loading) {
    return (
      <div className="bg-[#FAF9F6] min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#ff0000]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#FAF9F6] min-h-screen flex items-center justify-center text-red-500">
        Error: {error}
      </div>
    );
  }

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Feed – News */}
        <div className="lg:col-span-2 space-y-6">
          {newsPosts.length === 0 ? (
            <div className="text-center py-12 text-gray-500">No news articles found.</div>
          ) : (
            newsPosts.map((post) => {
              const isExpanded = expandedPosts[post.id] || false;
              const fullDesc = post.description || '';
              const firstSentence = getFirstSentence(fullDesc);
              const showReadMore = fullDesc.length > firstSentence.length;
              const totalCommentsCount = getCommentList(post.comments).length;

              return (
                <div key={post.id} className="bg-white rounded-2xl border border-gray-100 shadow-md overflow-hidden">
                  {/* Header */}
                  <div className="p-4 flex items-center justify-between border-b border-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-[#ff0000] rounded-full flex items-center justify-center font-bold text-white text-xs shadow-sm">
                        AU
                      </div>
                      <span className="font-bold text-gray-900 text-sm tracking-tight">
                        {post.author || "AirNews"}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400 font-medium">
                      {formatTimeAgo(post.uploadedDate, post.uploadedTime)}
                    </span>
                  </div>

                  {/* Full Image */}
                  <div className="w-full bg-gray-50 flex items-center justify-center overflow-hidden">
                    <img
                      src={postImage(post.image)}
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = FALLBACK_IMAGE;
                      }}
                      alt={post.heading}
                      className="w-full h-auto max-h-[650px] object-contain block select-none"
                    />
                  </div>

                  {/* Actions */}
                  <div className="p-4 flex flex-col gap-2 border-b border-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-xl sm:text-2xl text-gray-800">
                        <button
                          onClick={() => handleLike(post.id)}
                          className="hover:scale-110 transition-transform active:scale-95"
                        >
                          {userLikes[post.id] ? (
                            <FaHeart className="text-[#ff0000]" />
                          ) : (
                            <FaRegHeart className="hover:text-[#ff0000]" />
                          )}
                        </button>
                        <button
                          onClick={() => openCommentModal(post)}
                          className="hover:scale-110 transition-transform hover:text-[#ff0000]"
                        >
                          <FaRegComment />
                        </button>
                        <button
                          onClick={() => handleShare(post.heading)}
                          className="hover:scale-110 transition-transform hover:text-[#ff0000]"
                        >
                          <FaRegPaperPlane />
                        </button>
                      </div>
                    </div>
                    <div className="flex gap-4 text-xs font-bold text-gray-700 mt-1 px-0.5">
                      <span>{post.likes || 0} likes</span>
                      <span
                        className="cursor-pointer hover:underline"
                        onClick={() => openCommentModal(post)}
                      >
                        {totalCommentsCount} comments
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 space-y-2">
                    <h3 className="font-extrabold text-gray-900 text-lg sm:text-xl leading-snug tracking-tight">
                      {post.heading}
                    </h3>
                    <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                      {isExpanded ? fullDesc : firstSentence}
                      {showReadMore && (
                        <button
                          onClick={() => toggleExpand(post.id)}
                          className="ml-2 text-[#ff0000] font-semibold hover:underline focus:outline-none"
                        >
                          {isExpanded ? "Read less" : "Read more"}
                        </button>
                      )}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Sidebar – Pick for You (Blogs) */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-md p-5 sticky top-6">
            <h2 className="text-xl font-black uppercase tracking-tight text-black border-b-2 border-[#ff0000] pb-2 mb-5">
              Pick for You
            </h2>
            {blogPosts.length === 0 ? (
              <p className="text-gray-500 text-sm">No blog posts available.</p>
            ) : (
              <div className="space-y-5">
                {blogPosts.slice(0, 4).map((blog) => (
                  <Link to={`/blog/${blog.id}`} key={blog.id} className="block group">
                    <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                      <div className="bg-white px-3 py-2 border-b border-gray-100">
                        <span className="text-xs font-black text-[#ff0000] uppercase tracking-wider">
                          {blog.category || "Blog"}
                        </span>
                      </div>
                      <div className="h-36 w-full overflow-hidden bg-gray-200">
                        <img
                          src={postImage(blog.image)}
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = FALLBACK_IMAGE;
                          }}
                          alt={blog.heading}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-3 bg-white flex flex-col justify-between flex-1">
                        <h3 className="text-sm font-bold text-gray-800 leading-snug group-hover:text-[#ff0000] transition-colors line-clamp-2">
                          {blog.heading}
                        </h3>
                        <span className="text-[10px] text-gray-400 mt-2 font-bold uppercase tracking-wide">
                          {formatTimeAgo(blog.uploadedDate, blog.uploadedTime)}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
                {blogPosts.length > 4 && (
                  <Link
                    to="/blogs"
                    className="block text-center text-sm font-semibold text-[#ff0000] hover:underline mt-3"
                  >
                    View all blogs →
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Comment Modal (Clean Comments + Edit/Delete) */}
      {isCommentModalOpen && activePost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
            {/* Clean Modal Header */}
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="font-extrabold text-gray-900 text-base">
                Comments ({getCommentList(activePost.comments).length})
              </h3>
              <button onClick={closeCommentModal} className="p-1 rounded-full hover:bg-gray-200 text-gray-600 transition-colors">
                <HiX className="w-6 h-6" />
              </button>
            </div>

            {/* Comments List */}
            <div className="p-4 flex-1 overflow-y-auto space-y-4 min-h-[250px]">
              {getCommentList(activePost.comments).length === 0 ? (
                <p className="text-center text-sm text-gray-400 py-8">No comments yet. Start the conversation!</p>
              ) : (
                getCommentList(activePost.comments).map((comment, index) => {
                  const isOwner = Boolean(googleUser?.email && comment.email === googleUser.email);
                  const isEditingThis = editingIndex === index;

                  return (
                    <div key={index} className="flex gap-3 items-start animate-slideIn">
                      {comment.picture ? (
                        <img
                          src={comment.picture}
                          alt={comment.name}
                          className="w-8 h-8 rounded-full object-cover border border-gray-200 shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 bg-red-50 border border-red-100 rounded-full flex items-center justify-center font-bold text-xs text-[#ff0000] uppercase shrink-0">
                          {comment.name?.slice(0, 2) || "AU"}
                        </div>
                      )}

                      <div className="bg-gray-50 rounded-2xl px-3.5 py-2.5 text-sm text-gray-800 flex-1 break-words">
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-extrabold text-gray-900">{comment.name}</span>
                            {comment.email && (
                              <span className="text-[11px] font-medium text-[#ff0000]">• {comment.email}</span>
                            )}
                            {comment.edited && (
                              <span className="text-[10px] text-gray-400 italic">(edited)</span>
                            )}
                          </div>

                          {/* Edit & Delete Buttons for Comment Owner */}
                          {isOwner && !isEditingThis && (
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingIndex(index);
                                  setEditingText(comment.text);
                                }}
                                title="Edit Comment"
                                className="text-xs text-gray-500 hover:text-blue-600 flex items-center gap-0.5 font-semibold"
                              >
                                <HiPencil className="w-3.5 h-3.5" /> Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteComment(index)}
                                title="Delete Comment"
                                className="text-xs text-gray-500 hover:text-[#ff0000] flex items-center gap-0.5 font-semibold"
                              >
                                <HiTrash className="w-3.5 h-3.5" /> Delete
                              </button>
                            </div>
                          )}
                        </div>

                        {isEditingThis ? (
                          <div className="mt-1.5 flex items-center gap-2">
                            <input
                              type="text"
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              className="flex-1 bg-white border border-gray-300 rounded-lg px-2.5 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-[#ff0000]"
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveEditedComment(index)}
                              className="text-xs font-bold bg-[#ff0000] text-white px-2.5 py-1 rounded-lg flex items-center gap-1 hover:bg-red-700"
                            >
                              <HiCheck className="w-3.5 h-3.5" /> Save
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingIndex(null);
                                setEditingText("");
                              }}
                              className="text-xs font-semibold text-gray-500 hover:text-gray-800 px-1.5"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <p className="text-gray-800 leading-snug">{comment.text}</p>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Continue with Google Prompt (if not signed in yet) */}
            {showGooglePrompt ? (
              <div className="p-5 border-t border-gray-100 bg-gray-50 flex flex-col items-center text-center space-y-3">
                <p className="text-xs font-semibold text-gray-600">
                  Sign in with your Google account to post your comment with your verified ID
                </p>
                <div className="flex items-center gap-3 w-full justify-center">
                  <button
                    type="button"
                    onClick={handleContinueWithGoogle}
                    disabled={isGoogleLoading}
                    className="flex items-center justify-center gap-3 bg-white hover:bg-gray-50 text-gray-800 font-bold text-sm px-6 py-2.5 rounded-full border border-gray-300 shadow-sm hover:shadow transition-all active:scale-95 disabled:opacity-60"
                  >
                    <FcGoogle className="text-xl" />
                    <span>{isGoogleLoading ? "Connecting to Google..." : "Continue with Google"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowGooglePrompt(false)}
                    className="text-xs font-semibold text-gray-400 hover:text-gray-700 px-2"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAddComment} className="p-4 border-t border-gray-100 flex gap-2 items-center bg-white">
                <input
                  type="text"
                  placeholder={googleUser ? `Comment as ${googleUser.name}...` : "Write a comment..."}
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  className="flex-1 border border-gray-200 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#ff0000] focus:border-transparent transition-shadow"
                />
                <button
                  type="submit"
                  disabled={!newCommentText.trim() || isPostingComment}
                  className="text-[#ff0000] font-bold text-sm px-4 py-2 hover:bg-red-50 rounded-full transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
                >
                  {isPostingComment ? "..." : "Post"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MainFeedSection;