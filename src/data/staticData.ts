/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { EmotionMeta, Secret, Counselor, JournalEntry } from "../types";

export const EMOTIONS: EmotionMeta[] = [
  {
    key: "happy",
    label: "幸福",
    icon: "sentiment_very_satisfied",
    bgColor: "bg-[#f2dfd0]", // tertiary-fixed
    textColor: "text-[#41352b]", // on-tertiary-container
    dotColor: "bg-[#695c50]", // tertiary
  },
  {
    key: "anger",
    label: "愤怒",
    icon: "sentiment_extremely_dissatisfied",
    bgColor: "bg-[#ffdad6]", // error-container
    textColor: "text-[#93000a]", // on-error-container
    dotColor: "bg-[#ba1a1a]", // error
  },
  {
    key: "fear",
    label: "恐惧",
    icon: "mood_bad",
    bgColor: "bg-[#e3e2e0]", // surface-variant
    textColor: "text-[#434841]", // on-surface-variant
    dotColor: "bg-[#737971]", // outline
  },
  {
    key: "sad",
    label: "悲伤",
    icon: "sentiment_dissatisfied",
    bgColor: "bg-[#c5e8f6]", // secondary-fixed
    textColor: "text-[#2a4b57]", // on-secondary-fixed-variant
    dotColor: "bg-[#42636f]", // secondary
  },
  {
    key: "disgust",
    label: "厌恶",
    icon: "masks",
    bgColor: "bg-[#b0ceae]", // primary-fixed-dim
    textColor: "text-[#243d25]", // on-primary-container
    dotColor: "bg-[#4a654a]", // primary
  },
  {
    key: "surprise",
    label: "惊讶",
    icon: "explore",
    bgColor: "bg-[#d5c3b5]", // tertiary-fixed-dim
    textColor: "text-[#41352b]", // on-tertiary-container
    dotColor: "bg-[#695c50]", // tertiary
  },
  {
    key: "calm",
    label: "平静",
    icon: "sentiment_satisfied",
    bgColor: "bg-[#f2dfd0]", // tertiary-fixed
    textColor: "text-[#41352b]", // on-tertiary-container
    dotColor: "bg-[#695c50]", // tertiary
  },
  {
    key: "confused",
    label: "迷茫",
    icon: "help_outline",
    bgColor: "bg-[#c5e8f6]", // secondary-fixed
    textColor: "text-[#2a4b57]", // on-secondary-fixed-variant
    dotColor: "bg-[#42636f]", // secondary
  },
  {
    key: "tired",
    label: "疲惫",
    icon: "battery_alert",
    bgColor: "bg-[#e3e2e0]", // surface-variant
    textColor: "text-[#434841]", // on-surface-variant
    dotColor: "bg-[#737971]", // outline
  },
  {
    key: "hopeful",
    label: "充满希望",
    icon: "wb_sunny",
    bgColor: "bg-[#ccebc8]", // primary-fixed
    textColor: "text-[#243d25]", // on-primary-container
    dotColor: "bg-[#4a654a]", // primary
  }
];

export const INITIAL_SECRETS: Secret[] = [
  {
    id: "1",
    text: "今天工作又出错了，感觉自己什么都做不好。看着窗外的车流，突然觉得好累，不想说话，只想躲起来。",
    emotion: "confused",
    createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(), // 10m ago
    hugCount: 24,
    aiReply: "听到你工作出错觉得累，真的很想抱抱你。在繁重的生活面前，有时我们会把对局势的无力归结为自我的平庸。停下来，看着窗外的车，在心里给自己也留一盏红绿灯。今天不做完美的员工，今天只做需要被体恤的自己。你已经在这个城市里很努力地打拼了，出错不代表你不好，它只是提醒你，现在是你需要靠岸休息的时候了。"
  },
  {
    id: "2",
    text: "晚上去散步，闻到了雨后的泥土香味。那一刻，仿佛所有的烦恼都被冲刷干净了。深呼吸，明天又是新的一天。",
    emotion: "平静",
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30m ago
    hugCount: 12
  } as unknown as Secret, // Handles custom placeholder in images
  {
    id: "3",
    text: "一个人在这个城市打拼，生病了连个倒水的人都没有。翻开通讯录，却不知道该拨给谁。",
    emotion: "sad",
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(), // 1h ago
    hugCount: 56,
    aiReply: "生病时的孤独最容易让人防线崩溃。翻开两百个人的名单却找不到人拨话，这种荒野般的寂静很刺心。但我现在，就在这片树洞里接着你的难过。去烧一壶水，或者洗个暖暖的热水澡。今晚风会路过你家的窗台，它知道在这个冰冷的世界里，你一直是非常棒、非常孤勇地生活着的。安心睡一觉，你并不孤独。"
  },
  {
    id: "4",
    text: "终于鼓起勇气报了那个一直想学的画画班！虽然画得很丑，但是拿笔的感觉真好，像是在画自己的世界。",
    emotion: "hopeful",
    createdAt: new Date(Date.now() - 120 * 60 * 1000).toISOString(), // 2h ago
    hugCount: 8
  }
];

// Replaces emotion mapping from image fallback
INITIAL_SECRETS[1].emotion = "calm"; 

export const COUNSELORS: Counselor[] = [
  {
    id: "shuangmu",
    name: "双木说",
    title: "公众号治愈系心理博主",
    avatar: "https://api.dicebear.com/7.x/notionists/svg?seed=shuangmu&backgroundColor=f2dfd0",
    rating: 5.0,
    tags: ["心理科普", "文字疗愈"],
    quote: "用文字抱抱你，在文字里找回柔软与力量。",
    persona: "gentle"
  }
];

export interface GuidedExercise {
  id: string;
  title: string;
  durationLabel: string;
  category: "meditation" | "sleep" | "breath";
  image: string;
  description: string;
  audioDurationSeconds: number;
}

export const EXERCISES: GuidedExercise[] = [
  {
    id: "morning",
    title: "晨间唤醒冥想",
    durationLabel: "10 分钟 · 寻找今日的锚点",
    category: "meditation",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAqtpsrJXoPWU_kKceKpiC1QOyGMknIUltatczgwyekRuRc8QfOvs_wkSzdmUIQrYhL0lnYMuyQiE7pDayQv1c9r_KMymI0CBQ07Ba0v-prPenUq-vt-TIi_IrRgSTLpWnb1ZMwU2EqMzctMmnzwULfW59XuvKtK8ZqiyQziO3YEGJlLbxD6okqnaDlmeNSmaaFBkC5vrppvkBMxB866MIWyZhXXW1WxtsAg6_I_Q9l2ziLbxYDJd_J5ypJnx960kebW2yZLdRbGsM",
    description: "唤醒沉睡的感知，让柔和的金色晨曦充盈身体，设立积极的今日觉察锚点。",
    audioDurationSeconds: 600
  },
  {
    id: "sleep",
    title: "深度睡眠引导",
    durationLabel: "20 分钟 · 释压安眠",
    category: "sleep",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDS_9z3S_ed56bmD1LWi0lOPaTUEWzCW4MtjmmYczWJmZCkP8BQTqAeskesHgiBuuy7WgVcuW6G8NyDvzyzw5iX3TUfwQ1RoFf5u2dgUbstZnw9yJvgWWeyqIWNWXHcxqDpUqGkbzeLIpntNyM05P37KhKDMGf19IEN1pYWcFm-7RaBDC6qy0HB3myacJN7JDIPzh_uz2m2Dd8vi3ViRW7UqDfjagk-1_oWJ_JciWGkiadmqR-nNwGsJcWabGrMUUSqb3-mLR8-Qcw",
    description: "卸下全身的感官铠甲，如同落叶般沉入深不可测的温暖梦乡，进入深度睡眠深度修复。",
    audioDurationSeconds: 1200
  },
  {
    id: "breath",
    title: "焦虑缓解呼吸",
    durationLabel: "5 分钟 · 安定急救",
    category: "breath",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuC5twWp-0D85z6syJ-UVFYviT9gqxxHjg3FvZRF94LGQ60jejXjjkCORuaD1eD1Ydio_kE3HgkMLv0v0B0GXt14vx_AkicZ1Pq7Rm7Bv5J-DithJhzJWasbcL1JefPIb7mlzfqGLoeFVmpvSoSqjJtOY-cEPsLBUDaF-9zbAl1-OrVtl5j0S4PmW-72qq2DKqiX_0zY99870uJODsYnho2jvgBMdzfVRt_q4b-JE2S-REK_azk9tvLmAgKjGRR20ma0mTl_2h5hAJ4",
    description: "采用经典的 4-4-4 触觉盒式放松法（吸气4秒、憋气4秒、呼气4秒），快速安抚过度活跃的自主神经系统。",
    audioDurationSeconds: 300
  }
];

export interface PsychologyTest {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  bgColor: string;
  textColor: string;
  testType?: string;
  questions: {
    id: number;
    question: string;
    options: { label: string; value: string }[] | string[];
  }[];
}

export const PSY_TESTS: PsychologyTest[] = [
  {
    id: "mbti",
    title: "MBTI 职业性格测试",
    subtitle: "探索你的性格特质与潜力 (共93题)",
    icon: "psychology_alt",
    bgColor: "bg-[#e8def8]",
    textColor: "text-[#4a3f69]",
    testType: "mbti",
    questions: [
      {
        id: 1,
        question: "当你要外出一整天，你会",
        options: [
          { label: "A. 计划你要做什么和在什么时候做", value: "J" },
          { label: "B. 说去就去", value: "P" }
        ]
      },
      {
        id: 2,
        question: "你认为自己是一个",
        options: [
          { label: "A. 较为随兴所至的人", value: "P" },
          { label: "B. 较为有条理的人", value: "J" }
        ]
      },
      {
        id: 3,
        question: "假如你是一位老师，你会选教",
        options: [
          { label: "A. 以事实为主的课程", value: "S" },
          { label: "B. 涉及理论的课程", value: "N" }
        ]
      },
      {
        id: 4,
        question: "你通常",
        options: [
          { label: "A. 与人容易混熟", value: "E" },
          { label: "B. 比较沉静或矜持", value: "I" }
        ]
      },
      {
        id: 5,
        question: "一般来说，你和哪些人比较合得来？",
        options: [
          { label: "A. 富于想象力的人", value: "N" },
          { label: "B. 现实的人", value: "S" }
        ]
      },
      {
        id: 6,
        question: "你是否经常让",
        options: [
          { label: "A. 你的情感支配你的理智", value: "F" },
          { label: "B. 你的理智主宰你的情感", value: "T" }
        ]
      },
      {
        id: 7,
        question: "处理许多事情上，你会喜欢",
        options: [
          { label: "A. 凭兴所至行事", value: "P" },
          { label: "B. 按照计划行事", value: "J" }
        ]
      },
      {
        id: 8,
        question: "你是否",
        options: [
          { label: "A. 容易让人了解，或是", value: "E" },
          { label: "B. 难以让人了解", value: "I" }
        ]
      },
      {
        id: 9,
        question: "按照程序表做事，",
        options: [
          { label: "A. 合你心意", value: "J" },
          { label: "B. 令你感到束缚", value: "P" }
        ]
      },
      {
        id: 10,
        question: "当有一份特别的任务，你会喜欢",
        options: [
          { label: "A. 开始前小心组织计划", value: "J" },
          { label: "B. 边做边找须做什么", value: "P" }
        ]
      },
      {
        id: 11,
        question: "在大多数情况下，你会选择",
        options: [
          { label: "A. 顺其自然", value: "P" },
          { label: "B. 按程序表做事", value: "J" }
        ]
      },
      {
        id: 12,
        question: "大多数人会说你是一个",
        options: [
          { label: "A. 重视自我隐私的人", value: "I" },
          { label: "B. 非常坦率开放的人", value: "E" }
        ]
      },
      {
        id: 13,
        question: "你宁愿被人认为是一个",
        options: [
          { label: "A. 实事求是的人", value: "S" },
          { label: "B. 机灵的人", value: "N" }
        ]
      },
      {
        id: 14,
        question: "在一大群人当中，通常是",
        options: [
          { label: "A. 你介绍大家认识", value: "E" },
          { label: "B. 别人介绍你", value: "I" }
        ]
      },
      {
        id: 15,
        question: "你会跟哪些人做朋友？",
        options: [
          { label: "A. 常提出新注意的", value: "N" },
          { label: "B. 脚踏实地的", value: "S" }
        ]
      },
      {
        id: 16,
        question: "你倾向",
        options: [
          { label: "A. 重视感情多于逻辑", value: "F" },
          { label: "B. 重视逻辑多于感情", value: "T" }
        ]
      },
      {
        id: 17,
        question: "你比较喜欢",
        options: [
          { label: "A. 坐观事情发展才作计划", value: "P" },
          { label: "B. 很早就作计划", value: "J" }
        ]
      },
      {
        id: 18,
        question: "你喜欢花很多的时间",
        options: [
          { label: "A. 一个人独处", value: "I" },
          { label: "B. 合别人在一起", value: "E" }
        ]
      },
      {
        id: 19,
        question: "与很多人一起会",
        options: [
          { label: "A. 令你活力倍增", value: "E" },
          { label: "B. 常常令你心力憔悴", value: "I" }
        ]
      },
      {
        id: 20,
        question: "你比较喜欢",
        options: [
          { label: "A. 很早便把约会、社交聚集等事情安排妥当", value: "J" },
          { label: "B. 无拘无束，看当时有什么好玩就做什么", value: "P" }
        ]
      },
      {
        id: 21,
        question: "计划一个旅程时，你较喜欢",
        options: [
          { label: "A. 大部分的时间都是跟当天的感觉行事", value: "P" },
          { label: "B. 事先知道大部分的日子会做什么", value: "J" }
        ]
      },
      {
        id: 22,
        question: "在社交聚会中，你",
        options: [
          { label: "A. 有时感到郁闷", value: "I" },
          { label: "B. 常常乐在其中", value: "E" }
        ]
      },
      {
        id: 23,
        question: "你通常",
        options: [
          { label: "A. 和别人容易混熟", value: "E" },
          { label: "B. 趋向自处一隅", value: "I" }
        ]
      },
      {
        id: 24,
        question: "哪些人会更吸引你？",
        options: [
          { label: "A. 一个思想敏捷及非常聪颖的人", value: "N" },
          { label: "B. 实事求是，具丰富常识的人", value: "S" }
        ]
      },
      {
        id: 25,
        question: "在日常工作中，你会",
        options: [
          { label: "A. 颇为喜欢处理迫使你分秒必争的突发", value: "P" },
          { label: "B. 通常预先计划，以免要在压力下工作", value: "J" }
        ]
      },
      {
        id: 26,
        question: "你认为别人一般",
        options: [
          { label: "A. 要花很长时间才认识你", value: "I" },
          { label: "B. 用很短的时间便认识你", value: "E" }
        ]
      },
      {
        id: 27,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 注重隐私", value: "I" },
          { label: "B. 坦率开放", value: "E" }
        ]
      },
      {
        id: 28,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 预先安排的", value: "J" },
          { label: "B. 无计划的", value: "P" }
        ]
      },
      {
        id: 29,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 抽象", value: "N" },
          { label: "B. 具体", value: "S" }
        ]
      },
      {
        id: 30,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 温柔", value: "F" },
          { label: "B. 坚定", value: "T" }
        ]
      },
      {
        id: 31,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 思考", value: "T" },
          { label: "B. 感受", value: "F" }
        ]
      },
      {
        id: 32,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 事实", value: "S" },
          { label: "B. 意念", value: "N" }
        ]
      },
      {
        id: 33,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 冲动", value: "P" },
          { label: "B. 决定", value: "J" }
        ]
      },
      {
        id: 34,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 热衷", value: "E" },
          { label: "B. 文静", value: "I" }
        ]
      },
      {
        id: 35,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 文静", value: "I" },
          { label: "B. 外向", value: "E" }
        ]
      },
      {
        id: 36,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 有系统", value: "J" },
          { label: "B. 随意", value: "P" }
        ]
      },
      {
        id: 37,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 理论", value: "N" },
          { label: "B. 肯定", value: "S" }
        ]
      },
      {
        id: 38,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 敏感", value: "F" },
          { label: "B. 公正", value: "T" }
        ]
      },
      {
        id: 39,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 令人信服", value: "T" },
          { label: "B. 感人的", value: "F" }
        ]
      },
      {
        id: 40,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 声明", value: "S" },
          { label: "B. 概念", value: "N" }
        ]
      },
      {
        id: 41,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 不受约束", value: "P" },
          { label: "B. 预先安排", value: "J" }
        ]
      },
      {
        id: 42,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 矜持", value: "I" },
          { label: "B. 健谈", value: "E" }
        ]
      },
      {
        id: 43,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 有条不紊", value: "J" },
          { label: "B. 不拘小节", value: "P" }
        ]
      },
      {
        id: 44,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 意念", value: "N" },
          { label: "B. 实况", value: "S" }
        ]
      },
      {
        id: 45,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 同情怜悯", value: "F" },
          { label: "B. 远见", value: "T" }
        ]
      },
      {
        id: 46,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 利益", value: "T" },
          { label: "B. 祝福", value: "F" }
        ]
      },
      {
        id: 47,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 务实的", value: "S" },
          { label: "B. 理论的", value: "N" }
        ]
      },
      {
        id: 48,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 朋友不多", value: "I" },
          { label: "B. 朋友众多", value: "E" }
        ]
      },
      {
        id: 49,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 有系统", value: "J" },
          { label: "B. 即兴", value: "P" }
        ]
      },
      {
        id: 50,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 富想象的", value: "N" },
          { label: "B. 以事论事", value: "S" }
        ]
      },
      {
        id: 51,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 亲切的", value: "F" },
          { label: "B. 客观的", value: "T" }
        ]
      },
      {
        id: 52,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 客观的", value: "T" },
          { label: "B. 热情的", value: "F" }
        ]
      },
      {
        id: 53,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 建造", value: "S" },
          { label: "B. 发明", value: "N" }
        ]
      },
      {
        id: 54,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 文静", value: "I" },
          { label: "B. 爱合群", value: "E" }
        ]
      },
      {
        id: 55,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 理论", value: "N" },
          { label: "B. 事实", value: "S" }
        ]
      },
      {
        id: 56,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 富同情", value: "F" },
          { label: "B. 合逻辑", value: "T" }
        ]
      },
      {
        id: 57,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 具分析力", value: "T" },
          { label: "B. 多愁善感", value: "F" }
        ]
      },
      {
        id: 58,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 合情合理", value: "S" },
          { label: "B. 令人着迷", value: "N" }
        ]
      },
      {
        id: 59,
        question: "当你要在一个星期内完成一个大项目，你在开始的时候会",
        options: [
          { label: "A. 把要做的工作依次列出", value: "J" },
          { label: "B. 马上动工", value: "P" }
        ]
      },
      {
        id: 60,
        question: "在社交场合中，你经常会感到",
        options: [
          { label: "A. 与某些人很难打对话匣儿和保持对话，或是", value: "I" },
          { label: "B. 与多数人都能从容地长谈", value: "E" }
        ]
      },
      {
        id: 61,
        question: "要做许多人也做的事，你比较喜欢",
        options: [
          { label: "A. 按照一般认可的方法去做", value: "S" },
          { label: "B. 构想一个自己的想法", value: "N" }
        ]
      },
      {
        id: 62,
        question: "你刚认识的朋友能否说出你的兴趣？",
        options: [
          { label: "A. 马上可以", value: "E" },
          { label: "B. 要待他们真正了解你之后才可以", value: "I" }
        ]
      },
      {
        id: 63,
        question: "你通常较喜欢的科目是",
        options: [
          { label: "A. 讲授概念和原则的", value: "N" },
          { label: "B. 讲授事实和数据的", value: "S" }
        ]
      },
      {
        id: 64,
        question: "哪个是较高的赞誉，或称许为？",
        options: [
          { label: "A. 一贯感性的人", value: "F" },
          { label: "B. 一贯理性的人", value: "T" }
        ]
      },
      {
        id: 65,
        question: "你认为按照程序表做事",
        options: [
          { label: "A. 有时是需要的，但一般来你不大喜欢这样做，或是", value: "P" },
          { label: "B. 大多数情况下是有帮助而且是你喜欢做的", value: "J" }
        ]
      },
      {
        id: 66,
        question: "和一群人在一起，你通常会选",
        options: [
          { label: "A. 跟你很熟悉的个别人谈话", value: "I" },
          { label: "B. 参与大伙的谈话", value: "E" }
        ]
      },
      {
        id: 67,
        question: "在社交聚会上，你会",
        options: [
          { label: "A. 是说话很多的一个", value: "E" },
          { label: "B. 让别人多说话", value: "I" }
        ]
      },
      {
        id: 68,
        question: "把周末期间要完成的事列成清单，这个主意会",
        options: [
          { label: "A. 合你意", value: "J" },
          { label: "B. 使你提不起劲", value: "P" }
        ]
      },
      {
        id: 69,
        question: "哪个是较高的赞誉，或称许为",
        options: [
          { label: "A. 能干的", value: "T" },
          { label: "B. 富有同情心", value: "F" }
        ]
      },
      {
        id: 70,
        question: "你通常喜欢",
        options: [
          { label: "A. 事先安排你的社交约会", value: "J" },
          { label: "B. 随兴之所至做事", value: "P" }
        ]
      },
      {
        id: 71,
        question: "总的说话，要做一个大型作业时，你会选",
        options: [
          { label: "A. 边做边想该做什么", value: "P" },
          { label: "B. 首先把工作按步细分", value: "J" }
        ]
      },
      {
        id: 72,
        question: "你能否滔滔不绝地与人聊天",
        options: [
          { label: "A. 只限于跟你共同兴趣的人", value: "I" },
          { label: "B. 几乎跟任何人都可以", value: "E" }
        ]
      },
      {
        id: 73,
        question: "你会",
        options: [
          { label: "A. 跟随一些证明有效的方法，或是", value: "S" },
          { label: "B. 分析还有什么毛病，及针对尚未解决的难题", value: "N" }
        ]
      },
      {
        id: 74,
        question: "为乐趣而阅读时，你会",
        options: [
          { label: "A. 喜欢奇特或创新的表达方式", value: "N" },
          { label: "B. 喜欢作者直话直说", value: "S" }
        ]
      },
      {
        id: 75,
        question: "你宁愿替哪一类上司(或者老师)工作？",
        options: [
          { label: "A. 天性淳良，但常常前后不一的", value: "F" },
          { label: "B. 言词尖锐但永远合乎逻辑的", value: "T" }
        ]
      },
      {
        id: 76,
        question: "你做事多数是",
        options: [
          { label: "A. 按当天心情去做", value: "P" },
          { label: "B. 照拟好的程序表去做", value: "J" }
        ]
      },
      {
        id: 77,
        question: "你是否",
        options: [
          { label: "A. 可以和任何人按需求从容地交谈，或是", value: "E" },
          { label: "B. 只是对某些人或在某种情况下才可以畅所欲言", value: "I" }
        ]
      },
      {
        id: 78,
        question: "要作决定时，你认为比较重要的是",
        options: [
          { label: "A. 据事实衡量", value: "T" },
          { label: "B. 考虑他人的感受和意见", value: "F" }
        ]
      },
      {
        id: 79,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 想象的", value: "N" },
          { label: "B. 真实的", value: "S" }
        ]
      },
      {
        id: 80,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 仁慈慷慨的", value: "F" },
          { label: "B. 意志坚定的", value: "T" }
        ]
      },
      {
        id: 81,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 公正的", value: "T" },
          { label: "B. 有关怀心", value: "F" }
        ]
      },
      {
        id: 82,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 制作", value: "S" },
          { label: "B. 设计", value: "N" }
        ]
      },
      {
        id: 83,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 可能性", value: "N" },
          { label: "B. 必然性", value: "S" }
        ]
      },
      {
        id: 84,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 温柔", value: "F" },
          { label: "B. 力量", value: "T" }
        ]
      },
      {
        id: 85,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 实际", value: "T" },
          { label: "B. 多愁善感", value: "F" }
        ]
      },
      {
        id: 86,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 制造", value: "S" },
          { label: "B. 创造", value: "N" }
        ]
      },
      {
        id: 87,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 新颖的", value: "N" },
          { label: "B. 已知的", value: "S" }
        ]
      },
      {
        id: 88,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 同情", value: "F" },
          { label: "B. 分析", value: "T" }
        ]
      },
      {
        id: 89,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 坚持己见", value: "T" },
          { label: "B. 温柔有爱心", value: "F" }
        ]
      },
      {
        id: 90,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 具体的", value: "S" },
          { label: "B. 抽象的", value: "N" }
        ]
      },
      {
        id: 91,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 全心投入", value: "F" },
          { label: "B. 有决心的", value: "T" }
        ]
      },
      {
        id: 92,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 能干", value: "T" },
          { label: "B. 仁慈", value: "F" }
        ]
      },
      {
        id: 93,
        question: "哪一个词语更合你心意？",
        options: [
          { label: "A. 实际", value: "S" },
          { label: "B. 创新", value: "N" }
        ]
      }
    ]
  }
];

export const INITIAL_USER_JOURNAL: JournalEntry[] = [
  {
    date: "2023-10-01",
    emotion: "calm",
    text: "今天在河边坐了很久，微风吹起水面的波纹，感觉心里的浮躁都被吹走了。这种宁静实在难得。"
  },
  {
    date: "2023-10-03",
    emotion: "confused",
    text: "突然不知道自己这么拼命是为了什么，在这个繁华的都市，好像走得太快把灵魂弄丢了。有点无所适从。"
  },
  {
    date: "2023-10-04",
    emotion: "tired",
    text: "加班到了深夜十一点，回出租屋的路上只有几盏昏黄的路灯。整个人像是被抽空了，疲惫极了。"
  },
  {
    date: "2023-10-07",
    emotion: "calm",
    text: "今天去公园散步了，看着秋天的落叶，感觉内心很宁静。没有太多波澜，这样也挺好。"
  }
];
