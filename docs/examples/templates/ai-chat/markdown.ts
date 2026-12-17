import { blocksToMarkdown, type Message } from './data';

const quote = (text: string) => text.split('\n').map((line) => `> ${line}`).join('\n');

const messageToMarkdown = (message: Message) => {
  if (message.role === 'user') {
    const files = message.files.map((file) => `- ${file.name}`).join('\n');
    const parts = ['### You', quote(message.text)];
    if (files !== '') parts.push(`Attached:\n${files}`);

    return parts.join('\n\n');
  }

  const parts = ['### Vega', blocksToMarkdown(message.blocks)];
  if (message.sources.length > 0) parts.push(message.sources.map((source, index) => `${index + 1}. [${source.title}](${source.url})`).join('\n'));

  return parts.join('\n\n');
};

export const toMarkdown = (title: string, messages: Message[]) => {
  const exported = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeStyle: 'short' }).format(new Date());
  const body = messages.filter((message) => message.role === 'user' || message.blocks.length > 0).map(messageToMarkdown);

  return [`# ${title}`, `_Exported from Vega Chat on ${exported}_`, ...body].join('\n\n');
};
