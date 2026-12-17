import type { BranchVersion, Message, UserMessage } from './data';

const currentVersion = (messages: Message[], index: number, user: UserMessage): BranchVersion => ({
  text: user.text,
  files: user.files,
  context: user.context ?? [],
  after: messages.slice(index + 1),
});

const savedVersions = (messages: Message[], index: number, user: UserMessage) => {
  const current = currentVersion(messages, index, user);
  if (!user.branch) return [current];

  const active = user.branch.index;

  return user.branch.versions.map((version, versionIndex) => (versionIndex === active ? current : version));
};

export const editBranch = (messages: Message[], index: number, user: UserMessage, text: string): Message[] => {
  const versions = [...savedVersions(messages, index, user), { text, files: user.files, context: user.context ?? [], after: [] }];
  const edited: UserMessage = { ...user, text, failed: false, branch: { versions, index: versions.length - 1 } };

  return [...messages.slice(0, index), edited];
};

export const switchBranch = (messages: Message[], index: number, user: UserMessage, target: number): Message[] => {
  const versions = savedVersions(messages, index, user);
  const chosen = versions[target];
  if (!chosen) return messages;

  const switched: UserMessage = { ...user, text: chosen.text, files: chosen.files, context: chosen.context, failed: false, branch: { versions, index: target } };

  return [...messages.slice(0, index), switched, ...chosen.after];
};
