export interface ActionPlan {
  priority: string;
  title: string;
  duration: string;
  trigger: string;
}

export interface PlanResponse {
  summary: string;
  plans: ActionPlan[];
  quickStart: string;
  reviewQuestion: string;
}

function generateMockPlan(input: string): PlanResponse {
  const keywords = input.toLowerCase();

  let plans: ActionPlan[];
  let summary: string;
  let quickStart: string;
  let reviewQuestion: string;

  if (keywords.includes("面试") || keywords.includes("interview")) {
    summary = "今天聚焦面试准备，一步步拿下它";
    plans = [
      { priority: "P1", title: "复习目标公司的核心业务和最近动态", duration: "30min", trigger: "现在打开浏览器" },
      { priority: "P2", title: "用STAR法准备3个项目经历", duration: "45min", trigger: "完成P1后" },
      { priority: "P3", title: "模拟面试自问自答一轮", duration: "20min", trigger: "午休后" },
    ];
    quickStart = "打开目标公司官网，花5分钟看最新新闻";
    reviewQuestion = "今天面试准备中，哪个环节你最有信心？";
  } else if (keywords.includes("减脂") || keywords.includes("健身") || keywords.includes("fitness")) {
    summary = "今天动起来，用小步骤启动健康习惯";
    plans = [
      { priority: "P1", title: "完成20分钟有氧运动", duration: "20min", trigger: "午饭前换好运动装" },
      { priority: "P2", title: "记录今天三餐饮食", duration: "10min", trigger: "每餐后拍照记录" },
      { priority: "P3", title: "准备明天的健康午餐食材", duration: "15min", trigger: "晚饭后" },
    ];
    quickStart = "现在站起来做10个深蹲，启动运动模式";
    reviewQuestion = "今天的运动体验如何？明天想调整什么？";
  } else if (keywords.includes("学习") || keywords.includes("study") || keywords.includes("考试")) {
    summary = "今天高效学习，专注最重要的内容";
    plans = [
      { priority: "P1", title: "复习最薄弱的一个章节", duration: "45min", trigger: "找到安静环境后立即开始" },
      { priority: "P2", title: "做一套练习题并订正", duration: "30min", trigger: "完成P1后休息5分钟" },
      { priority: "P3", title: "整理今天的学习笔记", duration: "15min", trigger: "晚饭前" },
    ];
    quickStart = "打开课本，翻到你最不确定的那一页";
    reviewQuestion = "今天学到了什么新东西？哪里还不太明白？";
  } else {
    summary = "今天把最重要的事情搞定";
    plans = [
      { priority: "P1", title: `完成"${input.slice(0, 20)}"中最紧急的部分`, duration: "30min", trigger: "现在就开始" },
      { priority: "P2", title: "处理相关的沟通和协调", duration: "20min", trigger: "完成P1后" },
      { priority: "P3", title: "整理进度并规划明天", duration: "10min", trigger: "下班前" },
    ];
    quickStart = "打开你的任务列表，找到最紧急的一项，花5分钟列出第一步";
    reviewQuestion = "今天最大的收获是什么？有什么阻碍需要解决？";
  }

  return { summary, plans, quickStart, reviewQuestion };
}

export async function generatePlan(input: string): Promise<PlanResponse> {
  const provider = process.env.LLM_PROVIDER || "mock";

  if (provider === "mock") {
    return generateMockPlan(input);
  }

  return generateMockPlan(input);
}

export function generateReducedPlan(input: string): PlanResponse {
  const plan = generateMockPlan(input);
  return {
    summary: "今天只做一件最重要的事",
    plans: [plan.plans[0]],
    quickStart: plan.quickStart,
    reviewQuestion: "完成这一件事后，你感觉如何？",
  };
}
