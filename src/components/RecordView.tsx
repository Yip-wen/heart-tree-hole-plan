/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { JournalEntry, EmotionType } from "../types";
import { EMOTIONS } from "../data/staticData";

interface RecordViewProps {
  journal: JournalEntry[];
  onSaveJournal: (date: string, text: string, emotion?: EmotionType) => void;
  key?: string;
}

export default function RecordView({ journal, onSaveJournal }: RecordViewProps) {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth());
  const [selectedDayDigit, setSelectedDayDigit] = useState<number>(today.getDate());
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editText, setEditText] = useState<string>("");
  const [editEmotion, setEditEmotion] = useState<EmotionType>("calm");

  // Year & Month array helpers
  const MONTH_NAMES = ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"];
  const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];

  // Navigate calendar months
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((prev) => prev - 1);
    } else {
      setCurrentMonth((prev) => prev - 1);
    }
    setSelectedDayDigit(1); // Reset selected day to 1st of month
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((prev) => prev + 1);
    } else {
      setCurrentMonth((prev) => prev + 1);
    }
    setSelectedDayDigit(1); // Reset
  };

  // Helper properties of selected date
  const getSelectedDateStr = () => {
    const yr = currentYear;
    const mt = String(currentMonth + 1).padStart(2, "0");
    const dy = String(selectedDayDigit).padStart(2, "0");
    return `${yr}-${mt}-${dy}`;
  };

  const getDayOfSelectedDate = () => {
    const d = new Date(currentYear, currentMonth, selectedDayDigit);
    const dayIndex = d.getDay();
    const days = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
    return days[dayIndex] || "星期六";
  };

  // Generate calendar days for Grid
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayIndex = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const totalDays = getDaysInMonth(currentYear, currentMonth);
  const firstDayIdx = getFirstDayIndex(currentYear, currentMonth);

  // Pad slots for previous month
  const calendarSlots: (number | null)[] = [];
  for (let i = 0; i < firstDayIdx; i++) {
    calendarSlots.push(null);
  }
  for (let i = 1; i <= totalDays; i++) {
    calendarSlots.push(i);
  }

  // Find journal logs for any slot
  const getJournalForDay = (day: number) => {
    const mt = String(currentMonth + 1).padStart(2, "0");
    const dy = String(day).padStart(2, "0");
    const targetDate = `${currentYear}-${mt}-${dy}`;
    return journal.find((j) => j.date === targetDate);
  };

  const selectedJournal = getJournalForDay(selectedDayDigit);

  const getEmotionMeta = (emotionKey: string | undefined) => {
    if (!emotionKey) return null;
    return EMOTIONS.find((e) => e.key === emotionKey || e.label === emotionKey) || EMOTIONS[6];
  };

  // Setup Edit form
  const handleOpenEdit = () => {
    setEditText(selectedJournal?.text || "");
    setEditEmotion(selectedJournal?.emotion || "calm");
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    const dateStr = getSelectedDateStr();
    onSaveJournal(dateStr, editText, editEmotion);
    setIsEditing(false);
  };

  // Calculations for Monthly Trends chart: Count real logs for the month
  const getMonthTrends = () => {
    const weeksMap = [
      { label: "1周", height: "0%", color: "bg-primary/20", count: 0, scoreSum: 0, maxDays: 7 },
      { label: "2周", height: "0%", color: "bg-primary/20", count: 0, scoreSum: 0, maxDays: 7 },
      { label: "3周", height: "0%", color: "bg-primary/20", count: 0, scoreSum: 0, maxDays: 7 },
      { label: "4周", height: "0%", color: "bg-primary/20", count: 0, scoreSum: 0, maxDays: 7 },
      { label: "5周", height: "0%", color: "bg-primary/20", count: 0, scoreSum: 0, maxDays: totalDays - 28 > 0 ? totalDays - 28 : 0 },
    ];

    const mt = String(currentMonth + 1).padStart(2, "0");
    const logsInThisMonth = journal.filter(j => j.date.startsWith(`${currentYear}-${mt}`));
    
    const EMOTION_SCORES: Record<string, number> = {
      happy: 100, hopeful: 90, calm: 75, surprise: 60, 
      tired: 40, confused: 35, sad: 25, fear: 20, anger: 10, disgust: 5
    };

    logsInThisMonth.forEach(l => {
      const dayNum = parseInt(l.date.split("-")[2], 10);
      const score = EMOTION_SCORES[l.emotion] || 50; 
      
      if (dayNum <= 7) { weeksMap[0].count += 1; weeksMap[0].scoreSum += score; }
      else if (dayNum <= 14) { weeksMap[1].count += 1; weeksMap[1].scoreSum += score; }
      else if (dayNum <= 21) { weeksMap[2].count += 1; weeksMap[2].scoreSum += score; }
      else if (dayNum <= 28) { weeksMap[3].count += 1; weeksMap[3].scoreSum += score; }
      else { weeksMap[4].count += 1; weeksMap[4].scoreSum += score; }
    });

    return weeksMap.filter(w => w.maxDays > 0).map(w => {
      const averageScore = w.count > 0 ? Math.floor(w.scoreSum / w.count) : 0;
      let barColor = "bg-outline-variant/20";
      if (w.count > 0) {
        if (averageScore >= 75) barColor = "bg-[#ccebc8]"; // green-ish (positive)
        else if (averageScore >= 50) barColor = "bg-[#f2dfd0]"; // beige-ish (neutral)
        else barColor = "bg-[#ffdad6]"; // red-ish (negative)
      }

      return {
        ...w,
        height: w.count > 0 ? `${Math.max(averageScore, 10)}%` : "0%",
        color: barColor,
        label: w.label
      };
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-8"
      id="record-view-canvas"
    >
      {/* 1. Interactive Calendar widget */}
      <section className="bg-surface-container-lowest rounded-3xl p-6 shadow-md border border-outline-variant/10 flex flex-col gap-6" id="calendar-core-widget">
        <div className="flex justify-between items-center">
          <h2 className="font-headline text-lg font-medium text-on-surface">
            {MONTH_NAMES[currentMonth]} {currentYear}
          </h2>
          <div className="flex gap-2">
            <button
              onClick={handlePrevMonth}
              className="w-8 h-8 rounded-full flex items-center justify-center bg-surface-container hover:bg-surface-container-highest transition-colors active:scale-90"
            >
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant">chevron_left</span>
            </button>
            <button
              onClick={handleNextMonth}
              className="w-8 h-8 rounded-full flex items-center justify-center bg-surface-container hover:bg-surface-container-highest transition-colors active:scale-90"
            >
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant">chevron_right</span>
            </button>
          </div>
        </div>

        {/* Days Header */}
        <div className="grid grid-cols-7 gap-1 text-center font-headline text-[10px] uppercase tracking-widest text-outline">
          {WEEKDAYS.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>

        {/* Days Numerical Grid */}
        <div className="grid grid-cols-7 gap-y-3 gap-x-1 text-center">
          {calendarSlots.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} className="aspect-square"></div>;
            }

            const isSelected = selectedDayDigit === day;
            const dayJournal = getJournalForDay(day);
            const emoMeta = getEmotionMeta(dayJournal?.emotion);

            return (
              <button
                key={`day-${day}`}
                onClick={() => {
                  setSelectedDayDigit(day);
                  setIsEditing(false); // Close editing
                }}
                className={`aspect-square flex flex-col items-center justify-center gap-1 cursor-pointer rounded-full relative group transition-all duration-150 ${
                  isSelected ? "bg-primary-container/30 border border-primary/20 scale-102" : "hover:bg-surface-container-low"
                }`}
              >
                <span
                  className={`font-sans text-xs font-semibold ${
                    isSelected ? "text-primary font-boldScale" : emoMeta ? "text-on-surface" : "text-on-surface/80"
                  }`}
                >
                  {day}
                </span>
                
                {/* Mood circle indicator */}
                {emoMeta ? (
                  <span className={`w-1.5 h-1.5 rounded-full ${emoMeta.dotColor} shadow-sm transition-transform group-hover:scale-125`}></span>
                ) : (
                  <span className="w-1.5 h-1.5 bg-transparent"></span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Detailed Journal Overlay Card for Selected Day */}
      <section 
        className="bg-surface-container-low rounded-3xl p-6 shadow-md border border-outline-variant/15 relative overflow-hidden flex flex-col gap-4"
        id="journal-detail-card"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-container rounded-full mix-blend-multiply filter blur-2xl opacity-15 transform translate-x-1/3 -translate-y-1/3 pointer-events-none"></div>

        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-headline text-base md:text-lg font-medium text-on-surface mb-2">
                {currentMonth + 1}月{selectedDayDigit}日, {getDayOfSelectedDate()}
              </h3>
              
              {selectedJournal ? (
                <div className={`inline-flex items-center gap-1.5 px-3 py-1 ${getEmotionMeta(selectedJournal.emotion)?.bgColor || 'bg-surface-container-highest'} ${getEmotionMeta(selectedJournal.emotion)?.textColor || 'text-outline'} rounded-full font-headline text-[10px] font-bold uppercase tracking-wider`}>
                  <span className="material-symbols-outlined text-[14px]">
                    {getEmotionMeta(selectedJournal.emotion)?.icon || "sentiment_neutral"}
                  </span>
                  {getEmotionMeta(selectedJournal.emotion)?.label || "已记录"}
                </div>
              ) : (
                <span className="text-[10px] font-headline text-outline tracking-wider font-semibold uppercase block">
                  今日无心情记录
                </span>
              )}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {isEditing ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-3"
              >
                <div className="flex gap-2 mb-2 overflow-x-auto pb-1 hide-scrollbar">
                  {EMOTIONS.map(emotion => (
                    <button
                      key={emotion.key}
                      onClick={() => setEditEmotion(emotion.key as EmotionType)}
                      className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-headline font-semibold transition-colors duration-200 border ${
                        editEmotion === emotion.key
                          ? `${emotion.bgColor} border-transparent ${emotion.textColor}`
                          : `bg-transparent border-outline-variant/30 text-outline hover:bg-surface-container-highest`
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {emotion.icon}
                      </span>
                      {emotion.label}
                    </button>
                  ))}
                </div>
                <textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="w-full text-sm font-sans bg-white border border-outline-variant/30 rounded-2xl p-4 focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none min-h-[90px] placeholder:text-outline/40 leading-relaxed text-on-surface"
                  placeholder="写下今天的零碎心思，给自己多一些呼吸的空间..."
                  id="textarea-journal-edit"
                />
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 border border-outline-variant text-outline rounded-full text-xs font-semibold hover:bg-white active:scale-95"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="px-5 py-2 bg-primary text-on-primary rounded-full text-xs font-semibold hover:bg-primary/95 active:scale-95"
                  >
                    保存记录
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-4"
              >
                <p className="font-sans text-sm text-on-surface-variant font-normal leading-relaxed text-justify whitespace-pre-wrap min-h-[40px]">
                  {selectedJournal?.text || "今天安静自若，风吹树洞，尚无心情记录。添加细节，记录您的这一天温存。"}
                </p>

                <button
                  onClick={handleOpenEdit}
                  className="w-full py-3.5 bg-primary hover:bg-primary/95 text-on-primary rounded-full font-headline text-xs font-medium shadow-sm transition-colors flex items-center justify-center gap-2 active:scale-95 duration-120"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                  {selectedJournal ? "修改日记细节" : "添加细节"}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* 3. Monthly Trends Chart visualization */}
      <section className="flex flex-col gap-4" id="monthly-trends-chart">
        <h2 className="font-headline text-base font-medium text-on-surface px-1">月度情绪趋势</h2>
        <div className="bg-surface-container-lowest rounded-3xl p-6 shadow-md border border-outline-variant/10 flex flex-col gap-6">
          
          <div className="h-32 w-full flex items-end justify-between px-2 gap-3 md:gap-4 relative">
            {getMonthTrends().map((week, idx) => (
              <div key={idx} className="flex-grow flex flex-col items-center justify-end h-full group cursor-pointer" title={`${week.label}: ${week.height}`}>
                {/* Trend visual bar wrapper */}
                <div className="w-full bg-surface-container rounded-full h-full relative overflow-hidden border border-outline-variant/5">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: week.height }}
                    transition={{ duration: 0.6, delay: idx * 0.05 }}
                    className={`absolute bottom-0 w-full ${week.color} rounded-b-full shadow-sm`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between font-headline text-[10px] uppercase tracking-wider text-outline px-1">
            {getMonthTrends().map((week, idx) => (
              <span key={idx}>{week.label}</span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 pt-4 border-t border-outline-variant/10">
            <div className="flex items-center gap-1.5 text-[11px] text-on-surface-variant font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ccebc8]"></span>
              <span>积极阳光</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-on-surface-variant font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-[#f2dfd0]"></span>
              <span>宁静平稳</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-on-surface-variant font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ffdad6]"></span>
              <span>情绪低谷</span>
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
