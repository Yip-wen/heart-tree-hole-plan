import fs from 'fs';

const mbtiData = `1 当你要外出一整天，你会 A.计划你要做什么和在什么时候做 B.说去就去 A=J B=P
2 你认为自己是一个 A.较为随兴所至的人 B.较为有条理的人 A=P B=J
3 假如你是一位老师，你会选教 A.以事实为主的课程 B.涉及理论的课程 A=S B=N
4 你通常 A.与人容易混熟 B.比较沉静或矜持 A=E B=I
5 一般来说，你和哪些人比较合得来？ A.富于想象力的人 B.现实的人 A=N B=S
6 你是否经常让 A.你的情感支配你的理智 B.你的理智主宰你的情感 A=F B=T
7 处理许多事情上，你会喜欢 A.凭兴所至行事 B.按照计划行事 A=P B=J
8 你是否 A.容易让人了解，或是 B.难以让人了解 A=E B=I
9 按照程序表做事， A.合你心意 B.令你感到束缚 A=J B=P
10 当有一份特别的任务，你会喜欢 A.开始前小心组织计划 B.边做边找须做什么 A=J B=P
11 在大多数情况下，你会选择 A.顺其自然 B.按程序表做事 A=P B=J
12 大多数人会说你是一个 A.重视自我隐私的人 B.非常坦率开放的人 A=I B=E
13 你宁愿被人认为是一个 A.实事求是的人 B.机灵的人 A=S B=N
14 在一大群人当中，通常是 A.你介绍大家认识 B.别人介绍你 A=E B=I
15 你会跟哪些人做朋友？ A.常提出新注意的 B.脚踏实地的 A=N B=S
16 你倾向 A.重视感情多于逻辑 B.重视逻辑多于感情 A=F B=T
17 你比较喜欢 A.坐观事情发展才作计划 B.很早就作计划 A=P B=J
18 你喜欢花很多的时间 A.一个人独处 B.合别人在一起 A=I B=E
19 与很多人一起会 A.令你活力倍增 B.常常令你心力憔悴 A=E B=I
20 你比较喜欢 A.很早便把约会、社交聚集等事情安排妥当 B.无拘无束，看当时有什么好玩就做什么 A=J B=P
21 计划一个旅程时，你较喜欢 A.大部分的时间都是跟当天的感觉行事 B.事先知道大部分的日子会做什么 A=P B=J
22 在社交聚会中，你 A.有时感到郁闷 B.常常乐在其中 A=I B=E
23 你通常 A.和别人容易混熟 B.趋向自处一隅 A=E B=I
24 哪些人会更吸引你？ A.一个思想敏捷及非常聪颖的人 B.实事求是，具丰富常识的人 A=N B=S
25 在日常工作中，你会 A.颇为喜欢处理迫使你分秒必争的突发 B.通常预先计划，以免要在压力下工作 A=P B=J
26 你认为别人一般 A.要花很长时间才认识你 B.用很短的时间便认识你 A=I B=E
27 A 注重隐私 B 坦率开放 A=I B=E
28 A 预先安排的 B 无计划的 A=J B=P
29 A 抽象 B 具体 A=N B=S
30 A 温柔 B 坚定 A=F B=T
31 A 思考 B 感受 A=T B=F
32 A 事实 B 意念 A=S B=N
33 A 冲动 B 决定 A=P B=J
34 A 热衷 B 文静 A=E B=I
35 A 文静 B 外向 A=I B=E
36 A 有系统 B 随意 A=J B=P
37 A 理论 B 肯定 A=N B=S
38 A 敏感 B 公正 A=F B=T
39 A 令人信服 B 感人的 A=T B=F
40 A 声明 B 概念 A=S B=N
41 A 不受约束 B 预先安排 A=P B=J
42 A 矜持 B 健谈 A=I B=E
43 A 有条不紊 B 不拘小节 A=J B=P
44 A 意念 B 实况 A=N B=S
45 A 同情怜悯 B 远见 A=F B=T
46 A 利益 B 祝福 A=T B=F
47 A 务实的 B 理论的 A=S B=N
48 A 朋友不多 B 朋友众多 A=I B=E
49 A 有系统 B 即兴 A=J B=P
50 A 富想象的 B 以事论事 A=N B=S
51 A 亲切的 B 客观的 A=F B=T
52 A 客观的 B 热情的 A=T B=F
53 A 建造 B 发明 A=S B=N
54 A 文静 B 爱合群 A=I B=E
55 A 理论 B 事实 A=N B=S
56 A 富同情 B 合逻辑 A=F B=T
57 A 具分析力 B 多愁善感 A=T B=F
58 A 合情合理 B 令人着迷 A=S B=N
59 当你要在一个星期内完成一个大项目，你在开始的时候会 A.把要做的工作依次列出 B.马上动工 A=J B=P
60 在社交场合中，你经常会感到 A.与某些人很难打对话匣儿和保持对话，或是 B.与多数人都能从容地长谈 A=I B=E
61 要做许多人也做的事，你比较喜欢 A.按照一般认可的方法去做 B.构想一个自己的想法 A=S B=N
62 你刚认识的朋友能否说出你的兴趣？ A.马上可以 B.要待他们真正了解你之后才可以 A=E B=I
63 你通常较喜欢的科目是 A.讲授概念和原则的 B.讲授事实和数据的 A=N B=S
64 哪个是较高的赞誉，或称许为？ A.一贯感性的人 B.一贯理性的人 A=F B=T
65 你认为按照程序表做事 A.有时是需要的，但一般来你不大喜欢这样做，或是 B.大多数情况下是有帮助而且是你喜欢做的 A=P B=J
66 和一群人在一起，你通常会选 A.跟你很熟悉的个别人谈话 B.参与大伙的谈话 A=I B=E
67 在社交聚会上，你会 A.是说话很多的一个 B.让别人多说话 A=E B=I
68 把周末期间要完成的事列成清单，这个主意会 A.合你意 B.使你提不起劲 A=J B=P
69 哪个是较高的赞誉，或称许为 A.能干的 B.富有同情心 A=T B=F
70 你通常喜欢 A.事先安排你的社交约会 B.随兴之所至做事 A=J B=P
71 总的说话，要做一个大型作业时，你会选 A.边做边想该做什么 B.首先把工作按步细分 A=P B=J
72 你能否滔滔不绝地与人聊天 A.只限于跟你共同兴趣的人 B.几乎跟任何人都可以 A=I B=E
73 你会 A.跟随一些证明有效的方法，或是 B.分析还有什么毛病，及针对尚未解决的难题 A=S B=N
74 为乐趣而阅读时，你会 A.喜欢奇特或创新的表达方式 B.喜欢作者直话直说 A=N B=S
75 你宁愿替哪一类上司(或者老师)工作？ A.天性淳良，但常常前后不一的 B.言词尖锐但永远合乎逻辑的 A=F B=T
76 你做事多数是 A.按当天心情去做 B.照拟好的程序表去做 A=P B=J
77 你是否 A.可以和任何人按需求从容地交谈，或是 B.只是对某些人或在某种情况下才可以畅所欲言 A=E B=I
78 要作决定时，你认为比较重要的是 A.据事实衡量 B.考虑他人的感受和意见 A=T B=F
79 A 想象的 B 真实的 A=N B=S
80 A 仁慈慷慨的 B 意志坚定的 A=F B=T
81 A 公正的 B 有关怀心 A=T B=F
82 A 制作 B 设计 A=S B=N
83 A 可能性 B 必然性 A=N B=S
84 A 温柔 B 力量 A=F B=T
85 A 实际 B 多愁善感 A=T B=F
86 A 制造 B 创造 A=S B=N
87 A 新颖的 B 已知的 A=N B=S
88 A 同情 B 分析 A=F B=T
89 A 坚持己见 B 温柔有爱心 A=T B=F
90 A 具体的 B 抽象的 A=S B=N
91 A 全心投入 B 有决心的 A=F B=T
92 A 能干 B 仁慈 A=T B=F
93 A 实际 B 创新 A=S B=N`;

const lines = mbtiData.split(/\r?\n/);
let questionsStr = "";

for (const line of lines) {
  if (!line.trim()) continue;
  let qText = line;
  const match = qText.match(/^(\d+)\s+(.*)\s+A=([a-zA-Z])\s+B=([a-zA-Z])$/);
  if (match) {
    let id = parseInt(match[1]);
    let body = match[2];
    let valA = match[3];
    let valB = match[4];
    
    let questionStr = "";
    let optAStr = "";
    let optBStr = "";
    
    if (body.startsWith('A ')) {
      let parts = body.split(' B ');
      questionStr = "哪一个词语更合你心意？";
      optAStr = parts[0].replace('A ', '').trim();
      optBStr = parts[1].trim();
    } else {
      let partsA = body.split(' A.');
      if (partsA.length > 1) {
        questionStr = partsA[0].trim();
        let partsB = partsA[1].split(' B.');
        optAStr = partsB[0].trim();
        optBStr = partsB[1].trim();
      } else {
        questionStr = body;
        console.error("FORMAT ERROR on line:", line);
      }
    }
    
    // Construct JS string simply to avoid syntax issues dynamically
    questionsStr += "      {\n";
    questionsStr += "        id: " + id + ",\n";
    questionsStr += '        question: "' + questionStr + '",\n';
    questionsStr += "        options: [\n";
    questionsStr += '          { label: "A. ' + optAStr + '", value: "' + valA + '" },\n';
    questionsStr += '          { label: "B. ' + optBStr + '", value: "' + valB + '" }\n';
    questionsStr += "        ]\n";
    questionsStr += "      }" + (id < 93 ? "," : "") + "\n";
  }
}

let newComponent = `export const PSY_TESTS: PsychologyTest[] = [
  {
    id: "mbti",
    title: "MBTI 职业性格测试",
    subtitle: "探索你的性格特质与潜力 (共93题)",
    icon: "psychology_alt",
    bgColor: "bg-[#e8def8]",
    textColor: "text-[#4a3f69]",
    testType: "mbti",
    questions: [
` + questionsStr + `    ]
  }
];`;

const originalCode = fs.readFileSync('src/data/staticData.ts', 'utf8');
const replacedCode = originalCode.replace(
  /export const PSY_TESTS: PsychologyTest\[\] = \[[\s\S]*?\];\n+export const INITIAL_USER_JOURNAL/,
  newComponent + '\n\nexport const INITIAL_USER_JOURNAL'
);
fs.writeFileSync('src/data/staticData.ts', replacedCode);
console.log("Updated staticData.ts with fixed quotes.");
