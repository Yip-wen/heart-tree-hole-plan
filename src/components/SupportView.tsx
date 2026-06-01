/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { EXERCISES, COUNSELORS, PSY_TESTS, PsychologyTest, GuidedExercise } from "../data/staticData";
import { ChatMessage, Counselor } from "../types";

export default function SupportView() {
  // Navigation states inside Support Centre
  const [selectedExercise, setSelectedExercise] = useState<GuidedExercise | null>(null);
  const [selectedTest, setSelectedTest] = useState<PsychologyTest | null>(null);
  const [activeCounselor, setActiveCounselor] = useState<Counselor | null>(null);

  // 1. Meditation states (including box breathing simulator)
  const [meditationActive, setMeditationActive] = useState<boolean>(false);
  const [meditationTimer, setMeditationTimer] = useState<number>(0);
  const [breathPhase, setBreathPhase] = useState<"inhale" | "hold" | "exhale">("inhale");
  const [breathCountdown, setBreathCountdown] = useState<number>(4);
  const meditationIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const breathIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // 2. Interactive diagnostic survey states
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [testAnswers, setTestAnswers] = useState<{ question: string; answer: string }[]>([]);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [testReport, setTestReport] = useState<{ status: string; analysis: string; tips: string[] } | null>(null);

  // 3. Empathetic Therapist AI Chat states
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState<string>("");
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Scroll counselor messages down
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages, isChatLoading]);

  // Handle Box Breathing & meditation loops
  useEffect(() => {
    if (meditationActive) {
      // General session timer
      meditationIntervalRef.current = setInterval(() => {
        setMeditationTimer((prev) => prev + 1);
      }, 1000);

      // Breath phase cycler (4s inhale -> 4s hold -> 4s exhale)
      breathIntervalRef.current = setInterval(() => {
        setBreathCountdown((prev) => {
          if (prev <= 1) {
            // cycle phases
            setBreathPhase((current) => {
              if (current === "inhale") return "hold";
              if (current === "hold") return "exhale";
              return "inhale";
            });
            return 4; // Reset to 4
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      stopMeditation();
    }

    return () => {
      stopMeditation();
    };
  }, [meditationActive]);

  const stopMeditation = () => {
    if (meditationIntervalRef.current) clearInterval(meditationIntervalRef.current);
    if (breathIntervalRef.current) clearInterval(breathIntervalRef.current);
    meditationIntervalRef.current = null;
    breathIntervalRef.current = null;
  };

  const handleStartExercise = (ex: GuidedExercise) => {
    setSelectedExercise(ex);
    setMeditationActive(true);
    setMeditationTimer(0);
    setBreathPhase("inhale");
    setBreathCountdown(4);
  };

  const handleCloseExercise = () => {
    stopMeditation();
    setMeditationActive(false);
    setSelectedExercise(null);
  };

  const formatSeconds = (ticks: number) => {
    const m = Math.floor(ticks / 60);
    const s = ticks % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  // Handle survey submit choices
  const handleAnswerSelect = async (optionText: string, optionValue?: string) => {
    if (!selectedTest) return;

    const currentQuestion = selectedTest.questions[currentQuestionIdx];
    const newAnswers = [...testAnswers, { question: currentQuestion.question, answer: optionText, value: optionValue }];
    setTestAnswers(newAnswers);

    if (currentQuestionIdx < selectedTest.questions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
    } else {
      // Completed last question, submit for Diagnostic Report
      setIsEvaluating(true);
      try {
        const response = await fetch("/api/psychology-test", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            testName: selectedTest.title,
            testType: selectedTest.testType,
            answers: newAnswers
          })
        });
        if (response.ok) {
          const rep = await response.json();
          setTestReport(rep);
        }
      } catch (err) {
        console.error("Test evaluation failed:", err);
      } finally {
        setIsEvaluating(false);
      }
    }
  };

  const handleRestartTest = () => {
    setCurrentQuestionIdx(0);
    setTestAnswers([]);
    setTestReport(null);
  };

  const handleCloseTest = () => {
    setSelectedTest(null);
    handleRestartTest();
  };

  // Chat engine handler with therapist simulation
  const handleOpenChat = (counselor: Counselor) => {
    setActiveCounselor(counselor);
    // Initial friendly greeting matching therapist persona
    const greetings: Record<string, string> = {
      lin: "你好呀，我是晓云。很高兴在这里与你相遇。我相信每个人内心都拥有一座能自我疗愈的花园，这路途或许有些暗，但我会一直为你提灯。今天在这里，有什么想慢慢跟我分享的事儿吗？",
      zhang: "您好，我是明远。压力与执结有时是我们背负了过期的情绪铠甲。在树洞这个安全的空间里，请试着把那些防备松开。今天遇到了什么让你不快的事？我们一起平和地聊一聊。"
    };
    setChatMessages([
      {
        id: "greet",
        sender: "ai",
        text: greetings[counselor.id] || "你好，我是树洞的心理顾问，我一直在听。",
        createdAt: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
      }
    ]);
  };

  const handleSendChatMessage = async () => {
    if (!chatInput.trim() || !activeCounselor) return;

    const userMsg: ChatMessage = {
      id: String(Date.now()),
      sender: "user",
      text: chatInput,
      createdAt: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/therapist/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          counselorId: activeCounselor.id,
          message: userMsg.text,
          history: chatMessages.slice(1) // Subtract initial greeting to keep token usage small
        })
      });

      if (response.ok) {
        const data = await response.json();
        const aiMsg: ChatMessage = {
          id: String(Date.now() + 1),
          sender: "ai",
          text: data.reply,
          createdAt: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
        };
        setChatMessages((prev) => [...prev, aiMsg]);
      }
    } catch (err) {
      console.error("Chat engine failed:", err);
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-10"
      id="support-view-canvas"
    >
      {/* Welcome banner */}
      <section className="mt-2 text-left" id="support-intro-widget">
        <h2 className="font-headline text-2xl font-semibold text-on-surface mb-2">心理支持中心</h2>
        <p className="font-sans text-sm text-outline font-normal">
          在这里，寻找内心的平静与温柔的力量。
        </p>
      </section>

      {/* SECTION 1: Meditation guides list */}
      <section id="meditation-guides-pane">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-headline text-base md:text-lg font-semibold text-on-surface">冥想指南</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Main Large Card */}
          <div 
            onClick={() => handleStartExercise(EXERCISES[0])}
            className="md:col-span-2 rounded-3xl bg-surface-container-low overflow-hidden shadow-sm relative min-h-[180px] flex items-end p-5 group cursor-pointer border border-outline-variant/15 hover:border-outline-variant/40 hover:shadow-md transition-all duration-300"
          >
            <img 
              alt="Meditation Landscape" 
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
              referrerPolicy="no-referrer"
              src={EXERCISES[0].image}
            />
            {/* Gradient shadow overlay for legible text */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"></div>
            
            <div className="relative z-10 text-white flex flex-col gap-1">
              <span className="inline-block px-3 py-0.5 bg-white/20 backdrop-blur-md rounded-full font-headline text-[10px] font-semibold mb-1 w-max">
                基础课程
              </span>
              <h4 className="font-headline text-base md:text-lg font-bold">{EXERCISES[0].title}</h4>
              <p className="font-sans text-xs opacity-90">{EXERCISES[0].durationLabel}</p>
            </div>
          </div>

          {/* Small Curriculums */}
          {EXERCISES.slice(1).map((ex) => (
            <div
              key={ex.id}
              onClick={() => handleStartExercise(ex)}
              className="rounded-3xl bg-surface-container-lowest shadow-sm p-4 flex flex-row items-center gap-4 border border-outline-variant/20 cursor-pointer hover:bg-surface-container-low hover:border-outline-variant/40 hover:shadow-md transition-all duration-300 w-full"
            >
              <div className="w-12 h-12 rounded-full overflow-hidden bg-primary-container flex-shrink-0">
                <img src={ex.image} alt={ex.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div className="flex-grow flex flex-col gap-0.5">
                <h4 className="font-headline text-sm font-semibold text-on-surface">{ex.title}</h4>
                <p className="font-sans text-xs text-outline font-normal line-clamp-1">{ex.durationLabel}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-primary-on flex-shrink-0">
                <span className="material-symbols-outlined text-[18px]">play_arrow</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 2: Psychological self exams list */}
      <section id="psy-tests-pane">
        <h3 className="font-headline text-base md:text-lg font-semibold text-on-surface mb-4">心理测试</h3>
        <div className="flex flex-col gap-3">
          {PSY_TESTS.map((test) => (
            <div
              key={test.id}
              onClick={() => {
                setSelectedTest(test);
                setCurrentQuestionIdx(0);
                setTestAnswers([]);
                setTestReport(null);
              }}
              className="rounded-3xl bg-surface-container-low p-4 flex items-center justify-between cursor-pointer border border-outline-variant/10 hover:bg-surface-container hover:shadow-sm hover:border-outline-variant/35 transition-all duration-300"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full ${test.bgColor} flex items-center justify-center ${test.textColor}`}>
                  <span className="material-symbols-outlined text-[24px]">{test.icon}</span>
                </div>
                <div>
                  <h4 className="font-headline text-sm md:text-base font-semibold text-on-surface">{test.title}</h4>
                  <p className="font-sans text-xs text-outline mt-0.5 font-normal">{test.subtitle}</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-outline">chevron_right</span>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: Counselor cards for simulated AI support chat */}
      <section id="counselor-profiles-pane">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-headline text-base md:text-lg font-semibold text-on-surface">
            专业支持咨询 <span className="text-sm font-normal text-on-surface-variant ml-1 font-sans">（功能暂未开放）</span>
          </h3>
          <span className="font-headline text-[10px] uppercase font-bold tracking-widest text-[#41352b] bg-[#f2dfd0] px-3.5 py-1 rounded-full border border-tertiary-container/20 opacity-70">
            仅展示
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {COUNSELORS.map((couns) => (
            <div
              key={couns.id}
              className="rounded-3xl bg-surface-container-lowest border border-outline-variant/25 p-5 shadow-sm flex flex-col justify-between gap-4 grayscale-[0.3] opacity-80"
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-surface flex-shrink-0 shadow-sm bg-surface-container-high">
                  <img src={couns.avatar} alt={couns.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="flex-grow">
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <h4 className="font-headline text-sm md:text-base font-bold text-on-surface">{couns.name}</h4>
                      <p className="font-sans text-[11px] text-outline font-normal mt-0.5">{couns.title}</p>
                    </div>
                    <div className="flex items-center gap-0.5 text-primary">
                      <span className="material-symbols-outlined text-[15px] fill-icon">star</span>
                      <span className="font-headline text-[11px] font-semibold">{couns.rating}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {couns.tags.map((tag, idx) => (
                      <span key={idx} className="bg-secondary-container/50 text-on-secondary-container font-headline text-[9px] font-bold tracking-wider px-2 py-0.5 rounded-full uppercase">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <p className="font-sans text-xs text-on-surface-variant font-normal leading-relaxed italic border-l-2 border-primary/20 pl-2">
                "{couns.quote}"
              </p>

              <button
                disabled
                className="w-full py-2.5 bg-surface-container-high text-on-surface-variant rounded-full font-headline text-xs font-semibold shadow-none border border-outline-variant/10 cursor-not-allowed"
              >
                暂未开放
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* MEDITATION FULL SCREEN MODAL / TIMERS OVERLAY */}
      <AnimatePresence>
        {selectedExercise && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.85 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseExercise}
              className="absolute inset-0 bg-[#1a1c1a] backdrop-blur-md"
            ></motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="relative bg-background rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl z-10 border border-outline-variant/15 flex flex-col items-center gap-8 min-h-[480px] justify-between"
              id="exercise-modal-pane"
            >
              {/* Close Button */}
              <button
                onClick={handleCloseExercise}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-highest transition-colors flex items-center justify-center text-outline-variant hover:text-on-surface cursor-pointer z-10"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>

              <div className="text-center w-full">
                <span className="inline-block px-3 py-1 bg-primary-fixed/40 text-on-primary-fixed-variant rounded-full font-headline text-[10px] font-bold tracking-wider mb-2">
                  沉浸心灵空间
                </span>
                <h3 className="font-headline text-lg md:text-xl font-semibold text-on-surface mb-1">
                  {selectedExercise.title}
                </h3>
                <p className="font-sans text-xs text-outline line-clamp-1">{selectedExercise.durationLabel}</p>
              </div>

              {/* Box Breathing circles animation */}
              <div className="relative w-48 h-48 flex items-center justify-center" id="animation-breathing-core">
                {/* Outer pulsing shadow circle */}
                <motion.div
                  animate={{
                    scale: breathPhase === "inhale" ? 1.4 : breathPhase === "hold" ? 1.4 : 0.85,
                    opacity: breathPhase === "hold" ? 0.65 : 0.4
                  }}
                  transition={{ duration: 4, ease: "easeInOut" }}
                  className="absolute w-36 h-36 rounded-full bg-primary-container blur-md"
                />

                {/* Inner main graphic circle */}
                <motion.div
                  animate={{
                    scale: breathPhase === "inhale" ? 1.2 : breathPhase === "hold" ? 1.2 : 0.8
                  }}
                  transition={{ duration: 4, ease: "easeInOut" }}
                  className="absolute w-28 h-28 rounded-full bg-primary flex flex-col items-center justify-center text-white shadow-xl border-4 border-[#faf9f6]/20"
                >
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={breathPhase}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="font-headline text-sm font-semibold tracking-wide block mb-0.5"
                    >
                      {breathPhase === "inhale" ? "吸气" : breathPhase === "hold" ? "屏息" : "呼气"}
                    </motion.span>
                  </AnimatePresence>
                  <span className="font-headline text-xs font-normal opacity-80">{breathCountdown}s</span>
                </motion.div>
              </div>

              {/* Audio controller interface and instructions */}
              <div className="text-center w-full flex flex-col gap-4">
                <p className="font-sans text-xs md:text-sm text-outline-variant leading-relaxed font-normal min-h-[40px] px-2 text-justify">
                  {breathPhase === "inhale" 
                    ? "胸口保持挺起，柔和地吸入大地纯净的气息，感知胸腔的徐徐扩张。" 
                    : breathPhase === "hold" 
                    ? "保持胸腹部饱满，温存平和地守住这缕温暖，让平静流通至身体四末格律。" 
                    : "缓慢而悠长地通过嘴角吐出浑暗浊气，体验身体如落叶平卧大地的宽广释重。"}
                </p>

                <div className="bg-surface-container rounded-2xl p-4 flex items-center justify-between">
                  <div className="text-left">
                    <span className="font-headline text-[10px] uppercase font-bold tracking-widest text-outline block mb-0.5">运行时间</span>
                    <span className="font-sans text-xs text-on-surface font-semibold">{formatSeconds(meditationTimer)}</span>
                  </div>
                  <button
                    onClick={() => setMeditationActive(!meditationActive)}
                    className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-md active:scale-90 transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {meditationActive ? "pause" : "play_arrow"}
                    </span>
                  </button>
                  <div className="text-right">
                    <span className="font-headline text-[10px] uppercase font-bold tracking-widest text-outline block mb-0.5">设计时额</span>
                    <span className="font-sans text-xs text-outline">{formatSeconds(selectedExercise.audioDurationSeconds)}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PSYCHOLOGY TEST OVERLAY DIALOG */}
      <AnimatePresence>
        {selectedTest && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseTest}
              className="absolute inset-0 bg-[#1a1c1a]"
            ></motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="relative bg-background rounded-3xl p-6 md:p-8 max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl z-10 border border-outline-variant/20 flex flex-col gap-6"
            >
              {/* Close Button */}
              <button
                onClick={handleCloseTest}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-surface-container hover:bg-surface-container-highest transition-colors flex items-center justify-center text-outline-variant hover:text-on-surface cursor-pointer z-10"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>

              <div className="mb-4">
                <span className="text-[10px] font-headline text-primary bg-primary-fixed/40 font-semibold tracking-widest block uppercase px-2.5 py-0.5 rounded-full w-max mb-1.5">
                  心灵沙画自检
                </span>
                <h3 className="font-headline text-lg md:text-xl font-bold text-on-surface">
                  {selectedTest.title}
                </h3>
                <p className="font-sans text-xs text-outline font-normal">{selectedTest.subtitle}</p>
              </div>

              {testReport ? (
                /* Report View */
                <div className="flex flex-col gap-5">
                  <div className="bg-primary-fixed/20 border border-primary/20 rounded-2xl p-5 relative overflow-hidden" id="report-outcome-pane">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-primary-fixed opacity-40 rounded-full blur-xl pointer-events-none"></div>
                    <span className="text-[10px] font-headline text-primary uppercase tracking-wider font-semibold block mb-0.5">{selectedTest.testType === 'mbti' ? 'MBTI 人格类型' : '检测评定底色'}</span>
                    <h4 className="font-headline text-base md:text-lg font-bold text-on-primary-container">
                      {testReport.status}
                    </h4>
                  </div>

                  <div className="flex flex-col gap-2">
                    <h5 className="font-headline text-xs font-bold text-on-surface tracking-wider block">专业分析点评:</h5>
                    <p className="font-sans text-xs md:text-sm text-on-surface-variant font-normal leading-relaxed text-justify whitespace-pre-wrap bg-surface-container rounded-2xl p-4">
                      {testReport.analysis}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <h5 className="font-headline text-xs font-bold text-on-surface tracking-wider block">{selectedTest.testType === 'mbti' ? '职业发展与成长建议:' : '自愈身心配方:'}</h5>
                    <ul className="flex flex-col gap-2">
                      {testReport.tips.map((tip, idx) => (
                        <li key={idx} className="flex gap-2.5 items-start bg-tertiary-fixed/20 border border-outline-variant/15 p-3 rounded-xl">
                          <span className="w-5 h-5 rounded-full bg-tertiary-fixed text-on-tertiary-container flex items-center justify-center font-headline text-[10px] font-bold flex-shrink-0">
                            {idx + 1}
                          </span>
                          <span className="font-sans text-xs text-on-surface font-normal leading-relaxed text-justify">{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={handleRestartTest}
                      className="flex-grow py-3 border border-primary text-primary hover:bg-primary-container/10 font-headline text-xs font-semibold rounded-full tracking-wide transition-all active:scale-95 duration-120"
                    >
                      重新检测
                    </button>
                    <button
                      onClick={handleCloseTest}
                      className="flex-grow py-3 bg-primary text-on-primary hover:bg-primary/95 font-headline text-xs font-semibold rounded-full tracking-wide transition-all active:scale-95 duration-120"
                    >
                      安放退出
                    </button>
                  </div>
                </div>
              ) : isEvaluating ? (
                /* Evaluation loading block */
                <div className="flex flex-col items-center justify-center py-16 gap-4">
                  <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
                  <p className="font-sans text-xs text-outline font-normal animate-pulse text-center leading-relaxed">
                    咨询顾问正在根据您的测试答卷<br />构建深度的个性化身心分析报告...
                  </p>
                </div>
              ) : (
                /* Questioning survey view */
                <div className="flex flex-col gap-6" id="test-question-pane">
                  {/* Progress indicators style */}
                  <div className="flex gap-1.5 w-full">
                    {selectedTest.questions.map((_, i) => (
                      <div
                        key={i}
                        className={`h-1.5 rounded-full flex-grow transition-all duration-300 ${
                          currentQuestionIdx === i
                            ? "bg-primary scale-102"
                            : currentQuestionIdx > i
                            ? "bg-primary-container"
                            : "bg-surface-container-high"
                        }`}
                      />
                    ))}
                  </div>

                  <div>
                    <span className="font-headline text-[10px] text-outline tracking-wider font-semibold block mb-1">
                      问题 {currentQuestionIdx + 1} 之 {selectedTest.questions.length}
                    </span>
                    <h4 className="font-headline text-base md:text-lg font-bold text-on-surface leading-normal text-justify">
                      {selectedTest.questions[currentQuestionIdx].question}
                    </h4>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {selectedTest.questions[currentQuestionIdx].options.map((option, idx) => {
                      const optionLabel = typeof option === 'string' ? option : option.label;
                      const optionValue = typeof option === 'string' ? option : option.value;
                      return (
                        <button
                          key={idx}
                          onClick={() => handleAnswerSelect(optionLabel, optionValue)}
                          className="w-full text-left bg-surface-container hover:bg-surface-container-high active:scale-98 transition-all duration-120 border border-outline-variant/15 hover:border-outline-variant/40 p-4 rounded-2xl text-xs md:text-sm font-sans font-medium text-on-surface"
                        >
                          {optionLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* COUNSELOR CHAT OVERLAY BOX PANEL */}
      <AnimatePresence>
        {activeCounselor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveCounselor(null)}
              className="absolute inset-0 bg-[#1a1c1a]"
            ></motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="relative bg-background rounded-3xl md:max-w-md w-full h-[80vh] overflow-hidden shadow-2xl z-10 border border-outline-variant/20 flex flex-col"
              id="counselor-chat-box"
            >
              {/* Chat Header */}
              <div className="px-5 py-4 border-b border-outline-variant/20 bg-surface-container-low flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden border border-surface bg-surface-container-high flex-shrink-0 shadow-sm">
                  <img src={activeCounselor.avatar} alt={activeCounselor.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="flex-grow">
                  <h4 className="font-headline text-sm font-bold text-on-surface leading-snug">{activeCounselor.name}</h4>
                  <p className="font-sans text-[10px] text-outline font-normal mt-0.5">{activeCounselor.title}</p>
                </div>
                <button
                  onClick={() => setActiveCounselor(null)}
                  className="w-8 h-8 rounded-full bg-surface-container hover:bg-surface-container-highest flex items-center justify-center text-outline-variant hover:text-on-surface cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              {/* Chat Messages Body */}
              <div 
                ref={scrollRef}
                className="flex-grow p-4 overflow-y-auto flex flex-col gap-4 bg-surface-container-lowest"
                id="counselor-chat-history"
              >
                {chatMessages.map((msg) => {
                  const isUser = msg.sender === "user";
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isUser ? "justify-end" : "justify-start"} items-start gap-2.5 max-w-[85%] ${
                        isUser ? "ml-auto" : "mr-auto"
                      }`}
                    >
                      {!isUser && (
                        <div className="w-7 h-7 rounded-full overflow-hidden flex-shrink-0 shadow-sm select-none border border-surface">
                          <img src={activeCounselor.avatar} alt="Therapist" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                      )}
                      
                      <div className="flex flex-col gap-1">
                        <div
                          className={`p-3.5 rounded-2xl text-xs md:text-sm font-sans font-normal leading-relaxed text-justify ${
                            isUser
                              ? "bg-primary text-on-primary rounded-tr-none"
                              : "bg-surface-container text-on-surface rounded-tl-none border border-outline-variant/10"
                          }`}
                        >
                          {msg.text}
                        </div>
                        <span className="text-[9px] font-sans text-outline/50 tracking-wide font-normal self-end">
                          {msg.createdAt}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {/* AI Counselor Typing loader */}
                {isChatLoading && (
                  <div className="flex justify-start items-start gap-2.5 max-w-[85%] mr-auto">
                    <div className="w-7 h-7 rounded-full overflow-hidden flex-shrink-0 shadow-sm border border-surface">
                      <img src={activeCounselor.avatar} alt="Therapist" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="py-2.5 px-4 bg-surface-container rounded-2xl rounded-tl-none border border-outline-variant/10 flex gap-1 items-center h-8">
                        <span className="w-1.5 h-1.5 rounded-full bg-outline animate-bounce" style={{ animationDelay: "0ms" }}></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-outline animate-bounce" style={{ animationDelay: "150ms" }}></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-outline animate-bounce" style={{ animationDelay: "300ms" }}></span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input form drawer */}
              <div className="p-3 border-t border-outline-variant/15 bg-surface-container-low flex gap-2 items-center">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSendChatMessage();
                  }}
                  placeholder={`打字对${activeCounselor.name}进行温情倾诉...`}
                  className="flex-grow font-sans text-xs bg-white rounded-full border border-outline-variant/20 px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface placeholder:text-outline/40"
                  id="chat-input-element"
                />
                <button
                  onClick={handleSendChatMessage}
                  disabled={!chatInput.trim()}
                  className="w-10 h-10 rounded-full bg-primary disabled:bg-outline-variant text-on-primary flex items-center justify-center flex-shrink-0 shadow-md active:scale-90 transition-all cursor-pointer"
                  id="btn-chat-send"
                >
                  <span className="material-symbols-outlined text-[18px]">send</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
