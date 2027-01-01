/** The five stages a business goes through with ScaleUp, and what should be true before it moves on. */
export const STAGES = ["diagnose", "organise", "automate", "grow", "scale"] as const;
export type Stage = (typeof STAGES)[number];
export const GROWTH: Record<Stage, { name: string; text: string; checklist: string[] }> = {
  diagnose: { name: "Diagnose", text: "Find the one thing that limits the business now.", checklist: ["Answer the ten questions", "Read the report and agree on what to fix first", "Meet us to go through it"] },
  organise: { name: "Organise", text: "Put the daily work in order, so it runs the same way every time.", checklist: ["Write down the steps from order to payment", "Keep every order in one list", "Give each step a person", "Keep a copy of your records"] },
  automate: { name: "Automate", text: "Hand the repeated work to software.", checklist: ["Time the task that takes the most hours", "Automate that task first", "Use it on real orders for two weeks", "Write down what to do when it fails"] },
  grow: { name: "Grow", text: "Bring in more customers, and keep the ones you have.", checklist: ["Ask your last ten customers how they found you", "Do more of the one thing that brought most of them", "Ask past customers to buy again", "Check that delivery still keeps its dates"] },
  scale: { name: "Scale", text: "Take on much more work without depending on one person.", checklist: ["Have someone else run the business for a week", "Know your numbers each month without asking", "Plan the next person or the next branch"] },
};
export const nextStage = (stage: Stage): Stage | undefined => STAGES[STAGES.indexOf(stage) + 1];
