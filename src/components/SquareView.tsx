/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Secret, EmotionType } from "../types";
import { EMOTIONS } from "../data/staticData";

interface SquareViewProps {
  secrets: Secret[];
  onHug: (id: string) => void;
  openPostModal: () => void;
  onAddReply: (secretId: string, replyText: string) => Promise<void>;
  key?: string;
}

export default function SquareView({ secrets, onHug, openPostModal, onAddReply }: SquareViewProps) {
  const [activeTab, setActiveTab] = useState<string>("latest");
  const [selectedSecret, setSelectedSecret] = useState<Secret | null>(null);
  const [replyText, setReplyText] = useState("");
  const [isReplying, setIsReplying] = useState(false);

  // Parse relative time for high-fidelity representation
  const getRelativeTimeStr = (isoStr: string) => {
    try {
      const past = new Date(isoStr);
      const diffMs = Date.now() - past.getTime();
      const diffMins = Math.floor(diffMs / (60 * 1000));
      if (diffMins < 1) return "刚刚";
      if (diffMins < 60) return `${diffMins}分钟前`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}小时前`;
      const diffDays = Math.floor(diffHours / 24);
      if (diffDays === 1) return "昨天";
      if (diffDays < 7) return `${diffDays}天前`;
      return past.toLocaleDateString("zh-CN", { month: "short", day: "numeric" });
    } catch {
      return "刚刚";
    }
  };

  // Find emotion metadata configurations
  const getEmotionMeta = (emotionKey: string) => {
    // Falls back to calm if not found or placeholder
    const found = EMOTIONS.find((e) => e.key === emotionKey || e.label === emotionKey);
    return found || EMOTIONS[6]; // Default to calm
  };

  // Sort and filter secrets based on active tab selection
  const filteredSecrets = [...secrets].sort((a, b) => {
    if (activeTab === "hot") {
      return b.hugCount - a.hugCount;
    }
    // "latest" or default
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  }).filter(s => {
    if (activeTab === "quiet") {
      // Quiet corner holds posts with 0 hugs (needs attention)
      return s.hugCount === 0;
    }
    return true;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-8"
      id="square-view-canvas"
    >
      {/* 1. Header titles */}
      <div>
        <h2 className="font-headline text-2xl font-semibold text-on-surface mb-2">心情广场</h2>
        <p className="font-sans text-sm text-outline font-normal">
          匿名倾听，温暖回应。在这里，你不孤单。
        </p>

        {/* 2. Filter tabs */}
        <div className="flex gap-2 mt-6">
          <button
            onClick={() => setActiveTab("latest")}
            className={`px-5 py-2 text-xs font-semibold rounded-full font-headline transition-all ${
              activeTab === "latest"
                ? "bg-primary text-on-primary shadow-sm scale-95"
                : "bg-surface-container text-on-surface-variant border border-outline-variant/30 hover:bg-surface-container-high"
            }`}
          >
            最新
          </button>
          <button
            onClick={() => setActiveTab("hot")}
            className={`px-5 py-2 text-xs font-semibold rounded-full font-headline transition-all ${
              activeTab === "hot"
                ? "bg-primary text-on-primary shadow-sm scale-95"
                : "bg-surface-container text-on-surface-variant border border-outline-variant/30 hover:bg-surface-container-high"
            }`}
          >
            热门
          </button>
          <button
            onClick={() => setActiveTab("quiet")}
            className={`px-5 py-2 text-xs font-semibold rounded-full font-headline transition-all ${
              activeTab === "quiet"
                ? "bg-primary text-on-primary shadow-sm scale-95"
                : "bg-surface-container text-on-surface-variant border border-outline-variant/30 hover:bg-surface-container-high"
            }`}
          >
            安静角落
          </button>
        </div>
      </div>

      {/* 3. Responsive Column Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="secrets-cards-grid">
        {filteredSecrets.map((secret) => {
          const emMeta = getEmotionMeta(secret.emotion);
          return (
            <motion.div
              layout
              key={secret.id}
              className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm border border-outline-variant/10 flex flex-col justify-between hover:border-outline-variant/35 cursor-pointer hover:shadow-md transition-all group"
              onClick={() => setSelectedSecret(secret)}
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className={`px-3 py-1 rounded-full ${emMeta.bgColor} ${emMeta.textColor} text-[11px] font-semibold tracking-wide font-headline flex items-center gap-1`}>
                    <span className="material-symbols-outlined text-[14px]">{emMeta.icon}</span>
                    {emMeta.label}
                  </span>
                  <span className="text-outline/70 font-sans text-xs tracking-wide">
                    {getRelativeTimeStr(secret.createdAt)}
                  </span>
                </div>
                <p className="font-sans text-sm text-on-surface font-normal leading-relaxed mb-5 line-clamp-4">
                  {secret.text}
                </p>
              </div>

              <div className="flex justify-end gap-2 items-center">
                {secret.aiReply && (
                  <span className="text-[11px] font-headline text-primary/70 bg-primary-fixed/30 rounded-full px-2.5 py-1 flex items-center gap-1 mr-auto">
                    <span className="material-symbols-outlined text-[13px] fill-icon">auto_awesome</span>
                    风的回应
                  </span>
                )}
                
                <button
                  onClick={(e) => {
                    e.stopPropagation(); // Avoid opening card details
                    onHug(secret.id);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-tertiary-fixed/30 text-on-tertiary-container hover:bg-tertiary-fixed/50 transition-colors active:scale-95 duration-155 group/btn"
                >
                  <span className="material-symbols-outlined text-[16px] text-tertiary group-hover/btn:scale-110 group-active/btn:fill-icon transition-transform">
                    favorite
                  </span>
                  <span className="font-headline text-[11px] font-semibold">
                    拥抱 ({secret.hugCount})
                  </span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Floating Action Button (Alternative entry matching illustrations) */}
      <button
        onClick={openPostModal}
        className="fixed bottom-[100px] md:bottom-8 right-6 w-14 h-14 bg-primary text-on-primary rounded-full shadow-lg flex items-center justify-center hover:scale-105 transition-transform z-40 active:scale-95 duration-150 border border-outline-variant/10"
        title="写秘密"
        id="fab-button-square"
      >
        <span className="material-symbols-outlined text-[26px]">edit</span>
      </button>

      {/* Secret Detail and AI Response Dialog */}
      <AnimatePresence>
        {selectedSecret && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Overlay backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedSecret(null)}
              className="absolute inset-0 bg-black"
            ></motion.div>

            {/* Content pane */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 280 }}
              className="relative bg-background rounded-3xl p-6 md:p-8 max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl z-10 border border-outline-variant/20 flex flex-col gap-6"
            >
              <button
                onClick={() => setSelectedSecret(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-surface-container hover:bg-surface-container-highest transition-colors flex items-center justify-center text-outline-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>

              <div>
                <span className="text-[11px] font-headline text-secondary-container bg-secondary/20 font-semibold uppercase tracking-widest block mb-1">
                  秘密倾诉
                </span>
                <div className="flex gap-2 items-center mb-3">
                  <span className={`px-2.5 py-0.5 rounded-full ${getEmotionMeta(selectedSecret.emotion).bgColor} ${getEmotionMeta(selectedSecret.emotion).textColor} text-[10px] font-semibold tracking-wide font-headline flex items-center gap-1`}>
                    {getEmotionMeta(selectedSecret.emotion).label}
                  </span>
                  <span className="font-sans text-xs text-outline/65">
                    {getRelativeTimeStr(selectedSecret.createdAt)}
                  </span>
                </div>
                <p className="font-sans text-base text-on-surface leading-relaxed whitespace-pre-wrap">
                  {selectedSecret.text}
                </p>
              </div>

              {/* Empathetic letter AI reply */}
              {selectedSecret.aiReply && (
                <div className="bg-surface-container-low rounded-3xl p-5 border border-outline-variant/15 flex flex-col gap-3 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-primary-fixed opacity-20 rounded-full blur-2xl pointer-events-none"></div>
                  <div className="flex items-center gap-1.5 text-primary">
                    <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                    <h4 className="font-headline text-xs font-semibold tracking-wider">风的回应 (AI 温暖来信)</h4>
                  </div>
                  <p className="font-sans text-xs md:text-sm text-on-surface-variant font-normal leading-relaxed text-justify whitespace-pre-wrap">
                    {selectedSecret.aiReply}
                  </p>
                  <p className="font-headline text-[10px] font-semibold text-outline text-right mt-1">
                    — 来自树洞的风吟
                  </p>
                </div>
              )}

              {/* Real User Replies */}
              {selectedSecret.replies && selectedSecret.replies.length > 0 && (
                <div className="flex flex-col gap-3">
                  <h4 className="font-headline text-sm font-semibold text-on-surface flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">forum</span>
                    风的回应（{selectedSecret.replies.length}）
                  </h4>
                  {selectedSecret.replies.map(reply => (
                    <div key={reply.id} className="bg-surface-container-lowest rounded-2xl p-4 border border-outline-variant/10 text-sm">
                      <p className="text-on-surface mb-2">{reply.text}</p>
                      <p className="text-[10px] text-outline text-right">{getRelativeTimeStr(reply.createdAt)}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col gap-3 mt-2">
                <div className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="化作一阵风，写下你的回应..."
                    disabled={isReplying}
                    className="flex-grow text-xs md:text-sm font-sans bg-white border border-outline-variant/40 rounded-full px-4 py-3 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                  />
                  <button
                    onClick={async () => {
                      if (!replyText.trim()) return;
                      setIsReplying(true);
                      await onAddReply(selectedSecret.id, replyText);
                      // Update the local view's selected secret with new reply immediately
                      setSelectedSecret(prev => {
                        if (!prev) return null;
                        return {
                          ...prev,
                          replies: [...(prev.replies || []), { id: Date.now().toString(), text: replyText, createdAt: new Date().toISOString() }]
                        };
                      });
                      setReplyText("");
                      setIsReplying(false);
                    }}
                    disabled={isReplying || !replyText.trim()}
                    className="shrink-0 bg-primary text-on-primary rounded-full w-10 h-10 flex items-center justify-center shadow-md disabled:opacity-50"
                  >
                    {isReplying ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <span className="material-symbols-outlined text-[18px]">send</span>
                    )}
                  </button>
                </div>

                <button
                  onClick={() => {
                    onHug(selectedSecret.id);
                    setSelectedSecret(prev => prev ? { ...prev, hugCount: prev.hugCount + 1 } : null);
                  }}
                  className="w-full py-3 bg-surface-container hover:bg-surface-container-high outline-none text-on-surface rounded-full font-headline text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-sm border border-outline-variant/20 active:scale-95 duration-150"
                >
                  <span className="material-symbols-outlined text-[18px] text-tertiary">favorite</span>
                  安全拥抱 ({selectedSecret.hugCount})
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
