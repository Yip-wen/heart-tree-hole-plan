/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { EMOTIONS } from "../data/staticData";
import { EmotionType } from "../types";

interface HomeViewProps {
  onCheckIn: (emotion: EmotionType) => void;
  openPostModal: () => void;
  key?: string;
}

export default function HomeView({ onCheckIn, openPostModal }: HomeViewProps) {
  const [quote, setQuote] = useState<string>("“无论今天多么喧嚣，这里总有一片安静的落叶为你停留。”");
  const [advice, setAdvice] = useState<string>("放下包袱，拥抱平静。");
  const [currentEmotion, setCurrentEmotion] = useState<EmotionType | "calm">("calm");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [refreshCount, setRefreshCount] = useState<number>(0);

  // Function to load quote from server API with index
  const fetchQuote = async (emotionKey: string, index?: number) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/generate-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          emotion: emotionKey,
          index: index !== undefined ? index : 0
        })
      });
      if (response.ok) {
        const data = await response.json();
        setQuote(data.quote);
        setAdvice(data.advice);
      }
    } catch (err) {
      console.error("Quote fetching failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Trigger dynamic quote once on load based on calm, then on each dynamic check-in
  useEffect(() => {
    fetchQuote("calm", 0);
  }, []);

  const handleEmotionClick = (emotionKey: EmotionType) => {
    setCurrentEmotion(emotionKey);
    onCheckIn(emotionKey);
    // Reset refresh count when changing emotions and get the first quote
    setRefreshCount(0);
    fetchQuote(emotionKey, 0);
  };

  const handleRefresh = () => {
    const nextIdx = refreshCount + 1;
    setRefreshCount(nextIdx);
    fetchQuote(currentEmotion, nextIdx);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-10"
      id="home-view-canvas"
    >
      {/* 1. Welcome & Mood Quote Widget */}
      <section 
         className="bg-surface-container-low rounded-3xl p-6 shadow-sm border border-outline-variant/10 relative overflow-hidden"
        id="quote-hero-widget"
      >
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary-fixed opacity-30 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex justify-between items-center mb-2">
          <p className="font-headline text-xs font-semibold text-secondary uppercase tracking-widest">今日寄语</p>
          <button 
            onClick={handleRefresh}
            disabled={isLoading}
            className="w-7 h-7 flex items-center justify-center rounded-full bg-white/50 border border-outline-variant/20 hover:bg-white text-primary transition-all active:scale-90"
            title="刷新寄语"
          >
            <span className={`material-symbols-outlined text-[16px] transition-transform ${isLoading ? 'animate-spin' : ''}`}>refresh</span>
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={quote}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.3 }}
          >
            <h2 className="font-headline text-lg md:text-xl font-medium text-on-surface mb-2 leading-relaxed">
              {quote}
            </h2>
            <p className="font-sans text-xs text-outline font-normal">
              {advice}
            </p>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* 2. Central Sanctuary Visual & edit button */}
      <section className="flex flex-col items-center justify-center py-2 relative" id="tree-hole-primary-illustration">
        <div className="relative w-64 h-64 md:w-80 md:h-80 mb-6 animate-gentle-pulse">
          <img 
            alt="Abstract Sanctuary Illustration" 
            className="w-full h-full object-cover rounded-3xl shadow-xl border border-outline-variant/20" 
            referrerPolicy="no-referrer"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDS_9z3S_ed56bmD1LWi0lOPaTUEWzCW4MtjmmYczWJmZCkP8BQTqAeskesHgiBuuy7WgVcuW6G8NyDvzyzw5iX3TUfwQ1RoFf5u2dgUbstZnw9yJvgWWeyqIWNWXHcxqDpUqGkbzeLIpntNyM05P37KhKDMGf19IEN1pYWcFm-7RaBDC6qy0HB3myacJN7JDIPzh_uz2m2Dd8vi3ViRW7UqDfjagk-1_oWJ_JciWGkiadmqR-nNwGsJcWabGrMUUSqb3-mLR8-Qcw"
          />
          <div className="absolute inset-0 rounded-3xl shadow-[inset_0_0_20px_rgba(250,249,246,0.3)] pointer-events-none"></div>
        </div>

        <button 
          onClick={openPostModal}
          className="bg-primary text-on-primary rounded-full py-4 px-10 font-headline text-base font-semibold shadow-lg hover:shadow-xl hover:bg-on-primary-container transition-all active:scale-95 duration-200 flex items-center gap-3 relative overflow-hidden group border border-outline-variant/10"
          id="btn-main-post-secret"
        >
          <span className="material-symbols-outlined">edit</span>
          <span>匿名发布</span>
        </button>
        <p className="font-sans text-xs text-outline font-normal mt-3">
          倾诉你的秘密，只有风会知道。
        </p>
      </section>

      {/* 3. Today's Emotion Check-in */}
      <section 
        className="bg-surface-container-lowest rounded-3xl p-6 shadow-sm border border-outline-variant/15" 
        id="emotion-check-in-pane"
      >
        <h3 className="font-headline text-base md:text-lg font-medium text-on-surface mb-4">
          今天感觉怎么样？
        </h3>
        <div className="flex flex-wrap gap-2">
          {EMOTIONS.map((em) => {
            const isSelected = currentEmotion === em.key;
            return (
              <button
                key={em.key}
                onClick={() => handleEmotionClick(em.key)}
                className={`flex items-center gap-2 rounded-full px-5 py-2 text-xs font-sans transition-all active:scale-95 duration-200 ${
                  em.bgColor
                } ${em.textColor} hover:brightness-95 border ${
                  isSelected ? 'border-primary outline outline-offset-1 outline-primary-container/40' : 'border-transparent'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${em.dotColor}`}></span>
                <span className="font-medium">{em.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </motion.div>
  );
}
