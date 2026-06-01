/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Lazy-loaded Gemini initialization as required by safety guidelines
let aiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      console.warn("GEMINI_API_KEY environment variable is not configured. Falling back to supportive simulated helper.");
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json());

  // 1. Dynamic quote generation
  app.post("/api/generate-quote", async (req, res) => {
    const { emotion, context, index } = req.body;
    const ai = getGemini();

    const fallbacks: Record<string, Array<{ quote: string; advice: string }>> = {
      happy: [
        {
          quote: "“今天的阳光格外温柔，愿你的喜悦如花朵般，在风中自然绽放。”",
          advice: "珍惜此刻的快乐，将这份温存分享给身边的风景。"
        },
        {
          quote: "“心头欢喜，就像春天盛开的一树梨花，静谧却充满了光芒。”",
          advice: "慢下来，好好品尝这颗生活中小小的水果糖。"
        },
        {
          quote: "“幸福不是惊天动地的大事，而是此时此刻，你觉得风很轻，云很暖。”",
          advice: "在本子上记下这充满光亮的一瞬间吧，留作日后的养分。"
        },
        {
          quote: "“愿你的喜悦如一条清澈欢快的小溪，在日子的石缝间叮咚作响。”",
          advice: "允许这份温和的欢愉在身体里流淌，它会滋养你的内心。"
        },
        {
          quote: "“每一个微笑，都是灵魂在向世界温柔地招手，诉说当下的欢存。”",
          advice: "对自己说一声：谢谢你，把我照顾得这么好。"
        }
      ],
      anger: [
        {
          quote: "“愤怒是心中一团急躁的野火，给它一点时间慢慢冷却，你会看到灰烬之下的平静。”",
          advice: "深深地吸一口气，原谅不完美，把力量留着疼爱自己。"
        },
        {
          quote: "“如果心里积攒了一场暴风雨，试着让它痛快地落下，别太为难自己。”",
          advice: "允许自己不高兴，在纸上画一棵大树，把烦躁揉碎在笔尖。"
        },
        {
          quote: "“愤怒是对世界未按预期转动的抗拒，但没关系，你的边界值得被保护。”",
          advice: "先停顿十秒钟，把双手放在温暖的小腹上，慢慢呼出浊气。"
        },
        {
          quote: "“不要在情绪高涨时做出执拗的决定，等晚风轻拂，湖面自会清澈。”",
          advice: "去洗个温水脸，让流动的清水带走眼角和脸上的炽热温度。"
        },
        {
          quote: "“所有的火气，都是受委屈的灵魂在呐喊。我听到了，也理解它。”",
          advice: "试着踢踢软垫，或去空旷的河边跑一跑，把郁结转化为脚步的力量。"
        }
      ],
      fear: [
        {
          quote: "“恐惧只是一片路过的阴霾，虽然遮蔽了光芒，但阳光一直都在。”",
          advice: "抱抱那个有些颤抖的自己，即使害怕，我们也可以温柔地前行。"
        },
        {
          quote: "“黑夜再深，也会在黎明前破晓。害怕时，试着去握一握自己的双手。”",
          advice: "你手掌的温度，就是此时此刻在这个世界最踏实的依靠。"
        },
        {
          quote: "“未知的迷雾让人退缩，不必急着向前冲，退后一步在港湾歇息也很好。”",
          advice: "点一盏暖色系的小灯，把枕头垫高，给内心筑一道坚实的围墙。"
        },
        {
          quote: "“恐惧就像一个影子，你越是逃避它越是紧追，试着转身平静地对它笑一下。”",
          advice: "摸摸自己的心跳，告诉它：没事的，有我在，别怕。"
        },
        {
          quote: "“在这个瞬息万变的世界里，所有的担忧都可以被妥妥安放。”",
          advice: "试着闭紧双眼，深吸一口气，坚信你拥有度过暴浪的温柔力量。"
        }
      ],
      sad: [
        {
          quote: "“眼泪是心里积攒的大雨，痛快地下过之后，心里的晴天会更加明净。”",
          advice: "不需要勉强微笑，在这里，你可以尽情释放你的难过。"
        },
        {
          quote: "“悲伤是一首绵长而沙哑的歌，在安静的夜晚听完它，明天再慢慢抬头。”",
          advice: "喝一碗热乎乎的粥，将身体紧紧包裹在厚厚的软被里。"
        },
        {
          quote: "“落叶在秋天告别树枝，但大地会伸出双臂承托起它所有的疲惫与哀伤。”",
          advice: "如果不想说话，不如到树洞里发发呆，风会帮你保守这一刻的脆弱。"
        },
        {
          quote: "“痛楚是生命里深深浅浅的刻痕，它说明你曾全心全意地去爱过、在乎过。”",
          advice: "对自己温柔一点，揉一揉肩膀，你已经承受了太多重量。"
        },
        {
          quote: "“难过的时候，不要觉得孤单，月亮今晚也默默陪着你一起叹息。”",
          advice: "找一个舒服的角落蜷缩着，任由眼泪安静地划过，洗涤心灵的尘土。"
        }
      ],
      disgust: [
        {
          quote: "“保持你心灵的洁净，有些纷扰不属于你的世界，轻轻拍拍尘土就好。”",
          advice: "给心划定一个温柔的界限，远离那些消耗你能量的人与事。"
        },
        {
          quote: "“世界有时塞给我们一些不喜欢的风景，转过身去，只看那些美好的花。”",
          advice: "扔掉那些已经破损或带有不好回忆的小物件，给心灵做一次断舍离。"
        },
        {
          quote: "“反感是身体在警告我们不适。听从直觉，你的喜恶应当获得完全的主宰。”",
          advice: "深深吐气，像是把外界那些污浊的东西都赶出体外一样。"
        },
        {
          quote: "“不必去迎合所有你不赞同的声音，你有保持真我、不随波逐流的自由。”",
          advice: "喷一点喜欢的香水，或者清洗一下被单，让草木的清香包裹着你。"
        },
        {
          quote: "“面对让你不适的喧闹，保持优雅的距离，你的沉默就是最强大的态度。”",
          advice: "换一双干净的棉袜，给自己泡一杯清甘的菊花薄荷茶，去火解郁。"
        }
      ],
      surprise: [
        {
          quote: "“命运总在不经意间抛来一颗彩色石子，荡开的涟漪都是生活的馈赠。”",
          advice: "保持对未知的好奇心，让每一次相遇都变成美丽的奇迹。"
        },
        {
          quote: "“生活本是一本厚厚的故事书，偶遇一页斑斓繁复的插画，总能让人眼前一亮。”" ,
          advice: "把这份惊喜小心收存，这是日子在平淡间隙向你眨了眨眼。"
        },
        {
          quote: "“世事多变，正如风铃不知何时会被微风唤响。聆听这清脆的偶然吧。”",
          advice: "笑着接受生活的变奏，带着好奇的目光去探索下一处未知的风景。"
        },
        {
          quote: "“打破常规的瞬间虽然有些出乎意料，但也为单调的日子抹上了别样的色彩。”",
          advice: "去尝试一件平时不敢做的事情，趁着这股奇妙的心弦意劲常新。"
        },
        {
          quote: "“惊奇是生命未曾死寂的证明，那些突如其来的亮光，正在悄悄探望你。”",
          advice: "记录下今天超出常态的奇妙变化，它会成为你记忆长河里的碎金。"
        }
      ],
      calm: [
        {
          quote: "“无论今天多么喧嚣，这里总有一片安静的落叶为你停留。”",
          advice: "放下包袱，拥抱平静。听听风吹过的声音。"
        },
        {
          quote: "“水静极则形象明。当心灵沉淀下来，那些真正的渴望才会浮现。”",
          advice: "关掉烦人的消息通知，专注喝完手中的温水，感受当下的静止。"
        },
        {
          quote: "“平静就像林间的一条小溪，不起微澜，只是静静地绕过青石，缓缓前行。”",
          advice: "闭上双眼，做几次缓慢悠长的呼吸，感知身体每一处松弛的角落。"
        },
        {
          quote: "“日子很长，今天只做一个安分守己的旅人，不慕云雨，不追烈日。”",
          advice: "赤脚踩在松软的毯子上，听一首自然潮涌的声音，安稳自得。"
        },
        {
          quote: "“世间所有的繁华，终究会归于木落水清的纯粹。你现在就极好。”",
          advice: "允许生命有这样短暂而丰满的留白，什么都不想，只管深深呼吸。"
        }
      ],
      confused: [
        {
          quote: "“迷雾笼罩时，看不清远方并没有关系，看清脚下的那一步就足够了。”",
          advice: "别急着索要答案，人生本就是一场漫步，答案在等你去谱写。"
        },
        {
          quote: "“找不到方向的时候，往往也是新方向即将诞生的时刻，停下来看云也是探索。”",
          advice: "不必过度苛责自己走错了弯路，走过的每一步路都编织成了当下的你。"
        },
        {
          quote: "“迷失在无垠的荒野并不是坏事，它意味着你正站在无数可能性的破土边缘。”",
          advice: "伸一个大大的懒腰，洗去浑身的迷茫，今天先睡一个不考虑明天的懒觉。"
        },
        {
          quote: "“生活没有标准完美的答卷，每个人都在摸索中跌跌撞撞，你已经在做最棒的解答。”",
          advice: "画一张简单的路线图，把明天想做的小事写下来，比如好好吃顿早餐。"
        },
        {
          quote: "“风不会总往一个方向吹，允许自己在风中旋转、迷路，直到天光大亮。”",
          advice: "试着对不确定的未来释然，专注于当下能够触碰到的温度和生活琐屑。"
        }
      ],
      tired: [
        {
          quote: "“疲惫是身体在轻轻呼唤：该靠在温暖的港湾里歇一歇了。”",
          advice: "闭上眼睛，卸下今天的铠甲，今晚只做一个睡个好觉的小孩。"
        },
        {
          quote: "“在这个快节奏的时间里，疲倦是你要歇一脚最合理的凭证，休息是伟大的力量。”",
          advice: "用热水泡泡双脚，什么也不去谋划，全身心地投入松软的被窝。"
        },
        {
          quote: "“身体和心灵都在沉沉下坠，不要再用力支撑了，允许自己彻底瘫软下来吧。”",
          advice: "给工作画上一个温柔的句号，现在是只属于你和睡眠的安心时光。"
        },
        {
          quote: "“辛苦累积成了肩膀的重荷，我知道你一直在咬牙。今晚让我们把一切卸下。”",
          advice: "放几分钟轻缓空灵的乐曲，深呼吸，感受身体像松软的海绵一样沉浸。"
        },
        {
          quote: "“飞得太久，连翅膀也会酸痛。今晚回到树洞的巢穴里收拢羽翼，安心熟睡。”",
          advice: "调暗所有的灯光，深深吸气，静静地感谢自己又平安地度过劳顿的一天。"
        }
      ],
      hopeful: [
        {
          quote: "“心中若有明灯，即便黑夜漫长，黎明的方向也从未迷失。”",
          advice: "带着心中的光亮，勇敢地向着心之所向播撒希望的种子。"
        },
        {
          quote: "“每一粒种子在泥土深处沉睡，都在等一缕属于自己的暖风，你亦如此。”",
          advice: "相信时间的力量，认真浇灌每一个微小的愿望，它终会开花结果。"
        },
        {
          quote: "“在看似沉寂的寒冬，那些新生的嫩芽其实正在厚厚的积雪下积蓄着蓬勃张力。”",
          advice: "微笑着向前看，你所做的所有坚持和努力，都在静悄悄地为你铺路。"
        },
        {
          quote: "“希望是那只即使在天色阴暗时，也能在你心头轻轻哼唱温婉曲调的蓝色小鸟。”",
          advice: "记录下此刻充满憧憬的设想，当你感到累时翻看，它是温暖的火种。"
        },
        {
          quote: "“哪怕光芒再微弱，只要持有一星半点，也能点亮一整片沉睡的漫漫星野。”",
          advice: "伸出手去触摸清晨温柔的第一缕阳光，勇敢且自豪地朝前迈一步。"
        }
      ]
    };

    if (!ai) {
      const key = (emotion || 'calm') as string;
      const quotesList = fallbacks[key] || fallbacks.calm;
      // Use index if provided, otherwise select randomly
      const selectIdx = (index !== undefined) ? (Number(index) % quotesList.length) : Math.floor(Math.random() * quotesList.length);
      const finalFallback = quotesList[selectIdx];
      return res.json(finalFallback);
    }

    try {
      const prompt = `User selected emotion key: "${emotion}". User additional text context: "${context || 'None'}".
        This is a refresh interaction with rotation index #${index || 0}.
        Please generate a highly distinct and fitting perspective of comforting quote.
        - If index % 5 is 0: Focus on gentle physical/breath comfort and grounding.
        - If index % 5 is 1: Focus on quiet, beautiful observation of nature (the moon, wind, water, trees, leaves).
        - If index % 5 is 2: Focus on absolute self-acceptance, validating all feelings and letting go of guilt.
        - If index % 5 is 3: Focus on cozy, warm sensory details (hot tea, soft blankets, warm baths, quiet spaces).
        - If index % 5 is 4: Focus on hope, small lights, and the slow, gentle arrival of a brighter tomorrow.

        Generate a poetic comforting Chinese quote and a short advice sentence.
        Respond ONLY with a valid JSON strictly containing:
        {
          "quote": "A poetic comforting quote framed in Chinese double quotes (e.g. “无论今天多么喧嚣 ... ”)",
          "advice": "A gentle self-care advice statement"
        }`;

      const response = await ai.models.generateContent({
        model: "gemini-1.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          systemInstruction: "You are a gentle, poetic, literary mental health advisor. Keep quotes deeply comforting, short, and warm. Use standard Chinese.",
          temperature: 0.8
        }
      });

      const data = JSON.parse(response.text?.trim() || "{}");
      return res.json({
        quote: data.quote || "“无论今天多么喧嚣，这里总有一片安静的落叶为你停留。”",
        advice: data.advice || "放下包袱，拥抱平静。"
      });
    } catch (error) {
      const key = (emotion || 'calm') as string;
      const quotesList = fallbacks[key] || fallbacks.calm;
      const selectIdx = (index !== undefined) ? (Number(index) % quotesList.length) : Math.floor(Math.random() * quotesList.length);
      const finalFallback = quotesList[selectIdx];
      return res.json(finalFallback);
    }
  });

  // 2. Secret comforting automated feedback (Echo of the wind)
  app.post("/api/secret-reply", async (req, res) => {
    const { text, emotion } = req.body;
    const ai = getGemini();

    if (!ai) {
      return res.json({
        reply: `匿名朋友，读到你关于“${emotion}”的心里话，我感到一阵温柔的颤动。生活偶尔会吹来冷风，但请相信，在这个树洞里，你的脆弱是被完全接纳的。每一个真诚倾诉的瞬间，都是你与自己和解的开始。愿我的回音化作一缕微风，轻轻拂去你肩头的尘埃。你真的很棒，辛苦了。`
      });
    }

    try {
      const prompt = `The anonymous user posted a secret: "${text}" with emotion state label "${emotion}".
        Generate a warm, non-judgmental, deeply caring response as the 'Empathetic Spirit of the Tree Hole'.
        Keep it around 100-150 words in Chinese. It should feel like a hand-written comforting note on recycled paper.
        Be deeply supportive and empathetic.
        Respond strictly with JSON format:
        {
          "reply": "Empathetic letter response text in Chinese"
        }`;

      const response = await ai.models.generateContent({
        model: "gemini-1.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          systemInstruction: "You are the Empathetic Spirit of the Tree Hole, a loving companion answering anonymous secrets. Speak with deep warmth, gentleness, poetic tone, and unconditional positive regard."
        }
      });

      const data = JSON.parse(response.text?.trim() || "{}");
      return res.json({
        reply: data.reply || `匿名朋友，读到你关于“${emotion}”的心里话，我感到一阵温柔的颤动。生活偶尔会吹来冷风，但请相信，在这个树洞里，你的脆弱是被完全接纳的。每一个真诚倾诉的瞬间，都是你与自己和解的开始。愿我的回音化作一缕微风，轻轻拂去你肩头的尘埃。你真的很棒，辛苦了。`
      });
    } catch (error) {
      return res.json({
        reply: `匿名朋友，读到你关于“${emotion}”的心里话，我感到一阵温柔的颤动。生活偶尔会吹来冷风，但请相信，在这个树洞里，你的脆弱是被完全接纳的。每一个真诚倾诉的瞬间，都是你与自己和解的开始。愿我的回音化作一缕微风，轻轻拂去你肩头的尘埃。你真的很棒，辛苦了。`
      });
    }
  });

  // 3. Dynamic Psychological Evaluation
  app.post("/api/psychology-test", async (req, res) => {
    const { testName, testType, answers } = req.body;
    let mbtiFallbackTitle = "INFJ - 提倡者";

    if (testType === 'mbti') {
      const counts: Record<string, number> = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
      answers.forEach((a: any) => {
        if (a.value && counts[a.value] !== undefined) {
          counts[a.value]++;
        }
      });
      console.log("[MBTI] answers length:", answers.length);
      console.log("[MBTI] counts:", counts);
      
      const EorI = counts.E >= counts.I ? 'E' : 'I';
      const SorN = counts.S >= counts.N ? 'S' : 'N';
      const TorF = counts.T >= counts.F ? 'T' : 'F';
      const JorP = counts.J >= counts.P ? 'J' : 'P';
      let mbti = `${EorI}${SorN}${TorF}${JorP}`;
      
      if (mbti.length !== 4 || mbti.includes('undefined')) {
          mbti = "INFJ";
      }

      const mbtiTitles: Record<string, string> = {
        INTJ: "INTJ - 建筑师", INTP: "INTP - 逻辑学家", ENTJ: "ENTJ - 指挥官", ENTP: "ENTP - 辩论家",
        INFJ: "INFJ - 提倡者", INFP: "INFP - 调停者", ENFJ: "ENFJ - 主人公", ENFP: "ENFP - 竞选者",
        ISTJ: "ISTJ - 物流师", ISFJ: "ISFJ - 守卫者", ESTJ: "ESTJ - 总经理", ESFJ: "ESFJ - 执政官",
        ISTP: "ISTP - 鉴赏家", ISFP: "ISFP - 探险家", ESTP: "ESTP - 企业家", ESFP: "ESFP - 表演者"
      };
      mbtiFallbackTitle = mbtiTitles[mbti] || mbti;
    }

    const ai = getGemini();

    if (!ai) {
      if (testType === 'mbti') {
        return res.json({
          status: mbtiFallbackTitle,
          analysis: `根据你的答题结果，你是 ${mbtiFallbackTitle}。这代表你在能量获取、信息收集、决策判断、以及生活态度上展现出独特的天赋。这只是一个由于无API环境下的本地简易报告。`,
          tips: [
            "记得给自己留出时间来充电和反思。",
            "在处理事物时，继续发挥你性格中的核心优势。",
            "拥抱你的独特性，与不同性格的人多做交流。"
          ]
        });
      }
      return res.json({
        status: "平衡且温水疗愈态",
        analysis: "从您的回答来看，您近期在面对外部压力时保持着很好的心理抵抗力。虽然情绪有时会有所起伏，但您懂得如何通过自我调适回到平衡状态。您是一个非常具有内在抗压韧性的人，并且乐于给予自己空间去呼吸。",
        tips: [
          "继续保持散步、倾诉等良好的身心呼吸调节习惯。",
          "在感到特别紧绷时，试着允许自己进行5分钟的‘不作为冥想’。",
          "不要对自己苛求完美，接受情绪的波动是生命自然旋律的一部分。"
        ]
      });
    }

    try {
      const formattedAnswers = answers.map((a: any, i: number) => `Q${i + 1}: ${a.question} -> Response: ${a.answer}`).join("\n");
      
      let prompt = `The client completed the Psychological Test "${testName}".
        Their responses are:
        ${formattedAnswers}

        As a compassionate and insightful professional psychologist, analyze their inputs and generate a comprehensive diagnostic wellness report.
        Ensure response is returned strictly as JSON with this schema structure:
        {
          "status": "A serene 4-8 word title describing their current emotional color/profile (e.g., '温柔和风之守护者' or '静谧内省态')",
          "analysis": "Two comforting paragraphs of detailed feedback, explaining their answers gently and helping them feel validated and seen in Chinese.",
          "tips": [
            "Self-care tip 1",
            "Self-care tip 2",
            "Self-care tip 3"
          ]
        }`;

      if (testType === 'mbti') {
        prompt = `The client has completed the MBTI assessment. Based on explicit calculation, their true personality type is: ${mbtiFallbackTitle}.
        
        Please act as an insightful MBTI practitioner. Provide a comprehensive character analysis for the exact personality type "${mbtiFallbackTitle}".
        Ensure response is returned strictly as JSON with this schema structure:
        {
          "status": "${mbtiFallbackTitle}",
          "analysis": "Two or three detailed paragraphs describing their personality traits, strengths, typical behavior, and suitable career paths in Chinese. Be encouraging and insightful.",
          "tips": [
            "Personal growth tip 1 tailored to their type",
            "Career or relationship tip 2 tailored to their type",
            "Self-care tip 3 tailored to their type"
          ]
        }`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-1.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          systemInstruction: "You are an empathetic, insightful clinical psychologist. Your feedback is comforting, structured, professional, and offers deep emotional validation."
        }
      });

      const data = JSON.parse(response.text?.trim() || "{}");
      return res.json({
        status: data.status || "静谧内省态",
        analysis: data.analysis || "您通过诚实地审视自己的心理状态，已经迈出了寻找内在宁静的第一步。自我觉悉本身就是最伟大的自疗方式，继续保持对内心的温柔呵护。",
        tips: data.tips || [
          "给自己安排一个专注无手机的散步时间，呼吸新鲜空气。",
          "允许自己脆弱，在树洞中尽情匿名吐露不快。",
          "尝试在睡前写下今天发生的三件充满感激的小事。"
        ]
      });
    } catch (error: any) {
      // If Gemini API fails (e.g. 403 Permission Denied), we gracefully fallback
      if (testType === 'mbti') {
        return res.json({
          status: mbtiFallbackTitle,
          analysis: `根据你的答题结果，你是 ${mbtiFallbackTitle}。这代表你在能量获取、信息收集、决策判断、以及生活态度上展现出独特的天赋。你总是能看到更深层的意义和目标。由于网络波动，这是为您生成的默认参考结果。`,
          tips: [
            "记得给自己留出时间来充电。",
            "在帮助他人时，也要注意保护自己的能量边界。",
            "相信你的直觉，发挥你的核心优势。"
          ]
        });
      }

      return res.json({
        status: "温润自省体质",
        analysis: "您的情绪底色非常温和、充满弹性。在生活的波澜中，您总能找到一个安静的角落让自己停下来休息重整。这是一项非常美妙的技能，请继续好好疼爱自己。",
        tips: [
          "在焦虑时，专注呼吸5分钟，抚平急躁感。",
          "抽出二三十分钟，闭上眼睛沉浸一首温暖舒张的音乐中。",
          "在心里为自己建一座阳光小花园，随时进去坐坐。"
        ]
      });
    }
  });

  // 4. Interactive Therapist AI Chat
  app.post("/api/therapist/chat", async (req, res) => {
    const { counselorId, message, history } = req.body;
    const ai = getGemini();

    const therapistPersonas: Record<string, { name: string; system: string; defaultReply: string }> = {
      lin: {
        name: "林晓云",
        system: "你是心理支持中心的认证咨询师林晓云（国家二级心理咨询师，评分4.9，专长于情绪管理、个人成长）。你的性格极其温暖、温柔、循循善诱。你笃信‘每个人内心都拥有一座自我疗愈的花园，我愿意提灯陪你一起寻找那条小径’。你的回复应当亲切、包容、擅长倾听并指引用户觉知自我，不带任何说教感。完全用中文交流。保持短小而治愈（不超过3-4句话）。",
        defaultReply: "你好呀，我是晓云。听了你的讲述，我能深深感受到你当下的心情。这是一条并不容易的小路，但别担心，我提着灯就在你身边，愿意一直陪着你。今天在这里，有什么想慢慢跟我说的心灵细语吗？"
      },
      zhang: {
        name: "张明远",
        system: "你是心理支持中心的认证咨询师张明远（临床心理学硕士，评分4.8，专长于亲密关系、压力管理）。你的性格睿智、沉稳、理性温存而富有同理心。你坚信‘倾听是最好的良药，在树洞里，所有的迷茫和焦虑都能被安全地接住’。你会从客观心理机制、认知视角切入，给予支持的同时，提供清晰平和的心态重整和温柔的分析。完全用中文交流。保持精炼中肯（不超过3-4句话）。",
        defaultReply: "您好，我是明远。压力和迷茫常常是我们与世界关系过于紧绷时的信号。请卸下那些外在的预设，把紧攥的手松一松。在这里，我们一起将那些情绪条分缕析地接纳下来。今天有什么疑惑，我们可以共同聊聊。"
      }
    };

    const currentHelper = therapistPersonas[counselorId] || therapistPersonas.lin;

    if (!ai) {
      return res.json({
        reply: currentHelper.defaultReply
      });
    }

    try {
      let dynamicPrompt = "";
      if (history && history.length > 0) {
        dynamicPrompt += "以下是我们的对话历史记录：\n";
        history.forEach((h: any) => {
          const speaker = h.sender === 'user' ? '用户' : currentHelper.name;
          dynamicPrompt += `${speaker}: ${h.text}\n`;
        });
      }
      dynamicPrompt += `用户新发来的一句话: "${message}"\n请根据你的专业心理咨询师角色进行温暖的回应：`;

      const response = await ai.models.generateContent({
        model: "gemini-1.5-flash",
        contents: dynamicPrompt,
        config: {
          systemInstruction: currentHelper.system,
          temperature: 0.7
        }
      });

      return res.json({
        reply: response.text?.trim() || currentHelper.defaultReply
      });
    } catch (error) {
      const userMsgShort = message && message.length > 15 ? message.slice(0, 15) + "..." : message;
      const responseText = currentHelper.name === "林晓云" 
        ? `我听到了，关于“${userMsgShort}”，这确实需要很多力量来面对。别担心，晓云一直都在这里听你诉说。今天无论什么时候，你都可以随时把心里的话留给我，我会用温度环绕着你。`
        : `我完全理解。面对“${userMsgShort}”，心中有所起伏是完全正常的。作为明远，我建议我们先放慢倾诉的节奏，深深吸一口气。不管世事多么纷扰，在这里，我的专业关怀和倾听会一直留给你。`;
      return res.json({
        reply: responseText
      });
    }
  });

  // Configure Vite middleware or production build output serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Psychological Tree Hole server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
