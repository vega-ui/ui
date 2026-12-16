import type { AssistantMessage, Feedback, FileInfo, ModelId, Reply, Step, StepPlan, UserMessage } from '../data';

const day = 24 * 60 * 60 * 1000;

export const ago = (days: number, hours = 0) => new Date(Date.now() - days * day - hours * 60 * 60 * 1000);

export const userMessage = (id: string, text: string, files: FileInfo[] = []): UserMessage => ({ id, role: 'user', text, files });

export const assistantMessage = (id: string, model: ModelId, reply: Reply, feedback: Feedback = null): AssistantMessage => ({
  id,
  role: 'assistant',
  model,
  status: 'done',
  blocks: reply.blocks,
  reasoning: reply.reasoning,
  sources: reply.sources,
  artifactId: reply.artifact?.id,
  artifactVersion: reply.artifact ? reply.artifact.versions.length - 1 : undefined,
  followUps: reply.followUps,
  feedback,
});

export const finishedSteps = (plan: StepPlan[]): Step[] => plan.map((step) => {
  if (step.error) return { ...step, status: 'failed' };
  if (step.approval) return { ...step, status: 'done', decision: 'once' };

  return { ...step, status: 'done' };
});
