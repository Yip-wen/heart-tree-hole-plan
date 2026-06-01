/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AppTab, Secret, JournalEntry, EmotionType } from "./types";
import { INITIAL_SECRETS, INITIAL_USER_JOURNAL, EMOTIONS, COUNSELORS } from "./data/staticData";
import HomeView from "./components/HomeView";
import SquareView from "./components/SquareView";
import RecordView from "./components/RecordView";
import SupportView from "./components/SupportView";
import { auth, db, googleProvider, handleFirestoreError, OperationType } from "./firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, User, signOut, setPersistence, browserLocalPersistence } from "firebase/auth";
import { collection, query, onSnapshot, addDoc, updateDoc, doc, setDoc, getDoc, orderBy, where } from "firebase/firestore";

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  // Persisted state hooks
  const [secrets, setSecrets] = useState<Secret[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  
  // Avatar state
  const defaultAvatar = "https://lh3.googleusercontent.com/aida-public/AB6AXuDjR_Q-O72p6hrESPkW5O1BEqY4NmL2Pa6J9MjHBATzAZpYeOZezyygeAWBH1hMyu6uWIVfvT77zwCfvkLYaLLtCh4pmuNaxEXGgb41pMxDNsff_4xgkTdXQePVuyM2mf4fV0zGsfXLNeAK6mTmpB7G97y8ROQ4n-B48KBRlYWXklyAPW_s-bLOejU6utD2E_fAgc_BDUbcBHE2z0CNFKsayZsW0EfQI0f_H5kYQVpnt1vq0SeZKGYQou_1j8nzrm76u-PrCpx-8oE";
  const [userAvatar, setUserAvatar] = useState<string>(defaultAvatar);

  // New anonymous post state drawer
  const [isPostOpen, setIsPostOpen] = useState<boolean>(false);
  const [newPostText, setNewPostText] = useState<string>("");
  const [newPostEmotion, setNewPostEmotion] = useState<EmotionType>("calm");
  const [isPosting, setIsPosting] = useState<boolean>(false);

  // Auth state
  const [authUsername, setAuthUsername] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [authError, setAuthError] = useState("");

  const usernameToEmail = (username: string) => {
    // Basic hash approach mapping any utf8 name into a valid hex local email string
    const hex = Array.from(new TextEncoder().encode(username))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    return `${hex}@treehole.local`;
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    
    // Trim username first
    const trimmedUsername = authUsername.trim();
    if (!trimmedUsername) {
      setAuthError("昵称不能为空");
      return;
    }

    const email = usernameToEmail(trimmedUsername);
    
    try {
      if (isSignUpMode) {
        const cred = await createUserWithEmailAndPassword(auth, email, authPassword);
        // Save the actual user profile with the chosen virtual name
        await setDoc(doc(db, "users", cred.user.uid), {
          userId: cred.user.uid,
          username: trimmedUsername,
          avatar: defaultAvatar
        });
      } else {
        await signInWithEmailAndPassword(auth, email, authPassword);
      }
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        setAuthError("该昵称已被树洞里其他人使用啦，请换一个~");
      } else if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
        setAuthError("昵称或密码不对哦");
      } else if (error.code === 'auth/operation-not-allowed') {
        setAuthError("需要先在 Firebase 后台开启邮箱登录功能后才可注册哦~");
      } else {
        setAuthError(error.message);
      }
    }
  };

  const [hasNewPosts, setHasNewPosts] = useState<boolean>(false);

  // Handle Authentication Setup
  useEffect(() => {
    setPersistence(auth, browserLocalPersistence).then(() => {
      onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser);
        setAuthLoading(false);
      });
    });
  }, []);

  // Firebase Subscriptions
  useEffect(() => {
    if (!user) return;

    // Load User Profile (Avatar)
    const unsubscribeProfile = onSnapshot(doc(db, "users", user.uid), (docSnap) => {
      if (docSnap.exists() && docSnap.data().avatar) {
        setUserAvatar(docSnap.data().avatar);
      }
    });

    // Load Secrets (Public Plaza)
    const secretsQuery = query(collection(db, "secrets"), orderBy("createdAt", "desc"));
    const unsubscribeSecrets = onSnapshot(secretsQuery, (snapshot) => {
      const dbSecrets: Secret[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        dbSecrets.push({
          id: doc.id,
          text: data.text,
          emotion: data.emotion as EmotionType,
          createdAt: data.createdAt,
          hugCount: data.hugCount || 0,
          aiReply: data.aiReply,
          authorId: data.authorId, // Add if part of type
          replies: data.replies || []
        } as Secret);
      });
      setSecrets(dbSecrets);
    });

    // Load Journals (Private)
    const journalsQuery = query(collection(db, "journals"), where("userId", "==", user.uid));
    const unsubscribeJournal = onSnapshot(journalsQuery, (snapshot) => {
      const dbJournal: JournalEntry[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.userId === user.uid) {
           dbJournal.push({
            date: data.date,
            emotion: data.emotion as EmotionType,
            text: data.text,
            details: data.details
          });
        }
      });
      setJournal(dbJournal);
    });

    return () => {
      unsubscribeProfile();
      unsubscribeSecrets();
      unsubscribeJournal();
    };
  }, [user]);

  // Simulate remote notifications when on other tabs
  useEffect(() => {
    const timer = setInterval(() => {
      if (activeTab !== "plaza" && secrets.length > 0) {
        setHasNewPosts(true);
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [activeTab, secrets]);

  const compressImage = (file: File, maxWidth: number, maxHeight: number): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxWidth) {
              height *= maxWidth / width;
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width *= maxHeight / height;
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.8)); // compress to 80% JPEG
        };
        img.onerror = error => reject(error);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && user) {
      try {
        const compressedBase64 = await compressImage(file, 400, 400);
        setUserAvatar(compressedBase64);
        await setDoc(doc(db, "users", user.uid), {
          userId: user.uid,
          avatar: compressedBase64
        }, { merge: true });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
      }
    }
  };

  // 1. Emotion check-in handling
  const handleCheckIn = async (emotion: EmotionType) => {
    if (!user) return;
    const today = new Date();
    const yr = today.getFullYear();
    const mt = String(today.getMonth() + 1).padStart(2, "0");
    const dy = String(today.getDate()).padStart(2, "0");
    const todayDateStr = `${yr}-${mt}-${dy}`;

    const existingIdx = journal.findIndex((j) => j.date === todayDateStr);
    try {
      if (existingIdx >= 0) {
        // Find docId manually or assume date is docId?
        // Let's query to find docId, or use date string combined with string as ID
        const docId = `${user.uid}_${todayDateStr}`;
        await updateDoc(doc(db, "journals", docId), {
          emotion: emotion
        });
      } else {
        const docId = `${user.uid}_${todayDateStr}`;
        await setDoc(doc(db, "journals", docId), {
          date: todayDateStr,
          emotion: emotion,
          text: `今天进行了“${EMOTIONS.find(e => e.key === emotion)?.label || '平静'}”心情打卡。心里有些暖，也有些轻快。`,
          userId: user.uid
        });
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `journals`);
    }
  };

  // 2. Increments hug counts
  const handleHugSecret = async (id: string) => {
    if (!user) return;
    const secret = secrets.find(s => s.id === id);
    if (!secret) return;
    
    try {
      await updateDoc(doc(db, "secrets", id), {
        hugCount: secret.hugCount + 1
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `secrets/${id}`);
    }
  };

  const handleAddReply = async (secretId: string, replyText: string) => {
    if (!user) return;
    const secret = secrets.find(s => s.id === secretId);
    if (!secret) return;

    try {
      const newReply = {
        id: Date.now().toString(),
        text: replyText,
        createdAt: new Date().toISOString()
      };
      const updatedReplies = [...(secret.replies || []), newReply];
      await updateDoc(doc(db, "secrets", secretId), {
        replies: updatedReplies
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `secrets/${secretId}`);
    }
  };

  // 3. New anonymous secret submit
  const handleAddSecret = async () => {
    if (!newPostText.trim() || !user) return;

    setIsPosting(true);
    let generatedReply = "";

    try {
      const response = await fetch("/api/secret-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: newPostText,
          emotion: EMOTIONS.find(e => e.key === newPostEmotion)?.label || "平静"
        })
      });
      if (response.ok) {
        const data = await response.json();
        generatedReply = data.reply;
      }
    } catch (err) {
      console.error("Failed to generate AI supportive wind reply:", err);
    }

    try {
      const newSecretId = String(Date.now());
      await setDoc(doc(db, "secrets", newSecretId), {
        text: newPostText,
        emotion: newPostEmotion,
        createdAt: new Date().toISOString(),
        hugCount: 0,
        authorId: user.uid,
        ...(generatedReply ? { aiReply: generatedReply } : {})
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, "secrets");
    }
    
    // Clear & exit
    setNewPostText("");
    setNewPostEmotion("calm");
    setIsPosting(false);
    setIsPostOpen(false);
    setActiveTab("square");
  };

  // 4. Record diarization log amendments
  const handleSaveJournalDetails = async (date: string, text: string, emotion?: EmotionType) => {
    if (!user) return;
    const existingIdx = journal.findIndex((j) => j.date === date);
    const docId = `${user.uid}_${date}`;

    try {
      if (existingIdx >= 0) {
        const updatePayload: any = { text: text };
        if (emotion) updatePayload.emotion = emotion;
        await updateDoc(doc(db, "journals", docId), updatePayload);
      } else {
        await setDoc(doc(db, "journals", docId), {
          date: date,
          emotion: emotion || "calm",
          text: text,
          userId: user.uid
        });
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `journals`);
    }
  };

  if (authLoading) {
    return <div className="min-h-screen bg-surface flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6 text-center antialiased">
        <h1 className="font-headline text-3xl font-bold tracking-tight text-primary mb-2">心理树洞</h1>
        <p className="font-sans text-outline mb-8 max-w-sm">
          找个安静的角落，面对真实的自己。你的声音，风会倾听。
        </p>

        <form onSubmit={handleEmailAuth} className="w-full max-w-sm flex flex-col gap-4">
          <input 
            type="text" 
            placeholder="虚拟昵称" 
            value={authUsername} 
            onChange={e => setAuthUsername(e.target.value)} 
            className="w-full px-4 py-3 rounded-xl border border-outline-variant/30 bg-white focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            required 
            minLength={2}
          />
          <input 
            type="password" 
            placeholder="密码 (不少于6位)" 
            value={authPassword} 
            onChange={e => setAuthPassword(e.target.value)} 
            className="w-full px-4 py-3 rounded-xl border border-outline-variant/30 bg-white focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            required 
            minLength={6}
          />
          {authError && <p className="text-error text-xs text-left">{authError}</p>}
          <button 
            type="submit"
            className="w-full bg-primary text-on-primary hover:bg-primary/95 text-sm font-headline font-semibold py-3.5 rounded-xl shadow-md hover:shadow-lg transition-all active:scale-[0.98] mt-2"
          >
            {isSignUpMode ? "注册并进入树洞" : "登录"}
          </button>
        </form>

        <button 
          onClick={() => { setIsSignUpMode(!isSignUpMode); setAuthError(""); }}
          className="mt-6 text-primary text-sm hover:underline"
        >
          {isSignUpMode ? "已有账号？直接登录" : "没有账号？点击注册"}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-surface text-on-surface font-sans min-h-screen pb-[100px] flex flex-col antialiased">
      {/* 1. Header Navigation Bar (Top Bar) */}
      <header className="fixed top-0 left-0 w-full z-30 flex justify-between items-center px-6 py-4 max-w-[720px] left-1/2 -translate-x-1/2 bg-surface/80 backdrop-blur-md shadow-sm border-b border-outline-variant/10 text-primary">
        {/* Leading Avatar */}
        <div 
          onClick={() => document.getElementById('avatarUpload')?.click()}
          className="w-10 h-10 rounded-full bg-surface-container-high overflow-hidden border-2 border-white flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-all shadow-sm relative group"
          title="点击更换头像"
        >
          <img 
            alt="Profile avatar" 
            className="w-full h-full object-cover" 
            referrerPolicy="no-referrer"
            src={userAvatar}
          />
          <div className="absolute inset-0 bg-black/40 hidden group-hover:flex items-center justify-center">
            <span className="material-symbols-outlined text-white text-[18px]">edit</span>
          </div>
        </div>
        <input type="file" id="avatarUpload" className="hidden" accept="image/*" onChange={handleAvatarChange} />
        
        {/* Name / Title */}
        <h1 className="font-headline text-base md:text-lg font-semibold tracking-wide flex-grow text-center text-primary">
          心理树洞
        </h1>

        {/* Dynamic Notification Toggle */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => {
              setActiveTab("square");
              setHasNewPosts(false);
            }}
            className="w-10 h-10 flex items-center justify-center text-primary hover:bg-primary-container/20 rounded-full transition-colors active:scale-110 duration-200 relative group"
            title="广场通知"
          >
            <span className="material-symbols-outlined text-[23px]">notifications</span>
            {hasNewPosts && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-error rounded-full animate-pulse border border-surface"></span>
            )}
          </button>
          
          <button 
            onClick={() => signOut(auth)}
            className="w-10 h-10 flex items-center justify-center text-outline hover:bg-error-container/20 hover:text-error rounded-full transition-colors active:scale-110 duration-200"
            title="退出登录"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
          </button>
        </div>
      </header>

      {/* 2. Main Content canvas container with scroll safeguards */}
      <main className="flex-grow max-w-[720px] mx-auto w-full pt-20 pb-8 px-6">
        <AnimatePresence mode="wait">
          {activeTab === "home" && (
            <HomeView 
              key="home"
              onCheckIn={handleCheckIn}
              openPostModal={() => setIsPostOpen(true)}
            />
          )}
          {activeTab === "square" && (
            <SquareView 
              key="square"
              secrets={secrets}
              onHug={handleHugSecret}
              openPostModal={() => setIsPostOpen(true)}
              onAddReply={handleAddReply}
            />
          )}
          {activeTab === "record" && (
            <RecordView 
              key="record"
              journal={journal}
              onSaveJournal={handleSaveJournalDetails}
            />
          )}
          {activeTab === "support" && (
            <SupportView key="support" />
          )}
        </AnimatePresence>
      </main>

      {/* 3. Fully Responsive Navigation Menu (Bottom Navigation Bar) */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[720px] z-30 flex justify-around items-center px-6 pb-6 pt-2 bg-surface/90 backdrop-blur-md rounded-t-3xl border-t border-outline-variant/30 shadow-lg pb-safe">
        
        {/* Item 1: Home Tab */}
        <button 
          onClick={() => setActiveTab("home")}
          className={`flex flex-col items-center justify-center py-2 px-5 rounded-full transition-all duration-300 ${
            activeTab === "home" 
              ? "bg-primary-container text-on-primary-container scale-95" 
              : "text-on-surface-variant hover:text-primary"
          }`}
        >
          <span className={`material-symbols-outlined text-[24px]`}>home</span>
          <span className="font-headline text-[10px] font-semibold mt-0.5">首页</span>
        </button>

        {/* Item 2: Square Tab */}
        <button 
          onClick={() => setActiveTab("square")}
          className={`flex flex-col items-center justify-center py-2 px-5 rounded-full transition-all duration-300 ${
            activeTab === "square" 
              ? "bg-primary-container text-on-primary-container scale-95" 
              : "text-on-surface-variant hover:text-primary"
          }`}
        >
          <span className={`material-symbols-outlined text-[24px]`}>bubble_chart</span>
          <span className="font-headline text-[10px] font-semibold mt-0.5">广场</span>
        </button>

        {/* Item 3: Record Tab */}
        <button 
          onClick={() => setActiveTab("record")}
          className={`flex flex-col items-center justify-center py-2 px-5 rounded-full transition-all duration-300 ${
            activeTab === "record" 
              ? "bg-primary-container text-on-primary-container scale-95" 
              : "text-on-surface-variant hover:text-primary"
          }`}
        >
          <span className={`material-symbols-outlined text-[24px]`}>edit_note</span>
          <span className="font-headline text-[10px] font-semibold mt-0.5">记录</span>
        </button>

        {/* Item 4: Support center Tab */}
        <button 
          onClick={() => setActiveTab("support")}
          className={`flex flex-col items-center justify-center py-2 px-5 rounded-full transition-all duration-300 ${
            activeTab === "support" 
              ? "bg-primary-container text-on-primary-container scale-95" 
              : "text-on-surface-variant hover:text-primary"
          }`}
        >
          <span className={`material-symbols-outlined text-[24px]`}>auto_awesome</span>
          <span className="font-headline text-[10px] font-semibold mt-0.5">支撑</span>
        </button>
      </nav>

      {/* COMPACT MODAL DRAWER FOR NEW ANONYMOUS POST */}
      <AnimatePresence>
        {isPostOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop filter overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPostOpen(false)}
              className="absolute inset-0 bg-black backdrop-blur-xs"
            ></motion.div>

            {/* Content Drawer dialog */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="relative bg-background rounded-3xl p-6 md:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl z-10 border border-outline-variant/20 flex flex-col gap-6"
              id="new-post-dialog-container"
            >
              <button
                onClick={() => setIsPostOpen(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-surface-container hover:bg-surface-container-highest transition-colors flex items-center justify-center text-outline-variant hover:text-on-surface cursor-pointer focus:outline-none"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>

              <div>
                <span className="text-[10px] font-headline text-[#41352b] bg-[#f2dfd0] px-3 py-0.5 font-bold tracking-widest block uppercase rounded-full w-max mb-1.5 border border-tertiary-container/10">
                  匿名倾心诉说
                </span>
                <h3 className="font-headline text-lg font-bold text-on-surface">新发布到秘密心中</h3>
                <p className="font-sans text-xs text-outline font-normal">倾诉心中的秘密，风会带给想倾听它的温暖心灵。</p>
              </div>

              {/* Text Input area */}
              <div className="flex flex-col gap-2">
                <textarea
                  value={newPostText}
                  onChange={(e) => setNewPostText(e.target.value)}
                  placeholder="写下你今天的难过、焦虑、快乐或是那些不可言说的秘密。没人能知道你是谁，只有树洞深处的风会轻轻抚平它..."
                  disabled={isPosting}
                  className="w-full text-xs md:text-sm font-sans bg-white border border-outline-variant/30 rounded-2xl p-4 focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none min-h-[140px] placeholder:text-outline/40 leading-relaxed text-on-surface"
                  id="textarea-postbox"
                />
              </div>

              {/* Emotion selectors for the secret */}
              <div className="flex flex-col gap-2.5">
                <label className="font-headline text-xs font-bold text-on-surface uppercase tracking-wider block">标记此刻情绪底色:</label>
                <div className="flex flex-wrap gap-2">
                  {EMOTIONS.map((em) => {
                    const isSelected = newPostEmotion === em.key;
                    return (
                      <button
                        key={em.key}
                        onClick={() => setNewPostEmotion(em.key)}
                        disabled={isPosting}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-sans font-medium transition-all ${
                          em.bgColor
                        } ${em.textColor} border ${
                          isSelected ? 'border-primary outline outline-offset-1 outline-primary-container/20 font-bold' : 'border-transparent hover:opacity-90'
                        }`}
                      >
                        {em.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action utilities */}
              <div className="flex gap-2.5 mt-2">
                <button
                  onClick={() => setIsPostOpen(false)}
                  disabled={isPosting}
                  className="flex-grow py-3 border border-outline-variant text-outline rounded-full text-xs font-semibold hover:bg-surface-container transition-colors disabled:opacity-50 active:scale-95 duration-120"
                >
                  取消
                </button>
                <button
                  onClick={handleAddSecret}
                  disabled={isPosting || !newPostText.trim()}
                  className="flex-grow py-3 bg-primary text-on-primary disabled:bg-outline-variant hover:bg-primary/95 font-headline text-xs font-semibold rounded-full shadow-sm tracking-wide transition-all duration-120 flex items-center justify-center gap-1.5 active:scale-95 disabled:pointer-events-none"
                  id="btn-confirm-post"
                >
                  {isPosting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>风在聆听...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[15px]">send</span>
                      <span>安全匿名发布</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
