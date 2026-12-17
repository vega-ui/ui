import type { Block } from './data';

const words = (text: string) => text.split(/(?<=\s)/);

const blockSize = (block: Block) => {
  if (block.kind === 'list') return block.items.reduce((total, item) => total + words(item).length, 0);
  if (block.kind === 'code') return block.code.split('\n').length;

  return words(block.text).length;
};

export const countTokens = (blocks: Block[]) => blocks.reduce((total, block) => total + blockSize(block), 0);

const takeList = (items: string[], count: number) => {
  const taken: string[] = [];
  let left = count;
  for (const item of items) {
    if (left <= 0) break;

    const itemWords = words(item);
    taken.push(itemWords.slice(0, left).join(''));
    left -= itemWords.length;
  }

  return taken;
};

const takeBlock = (block: Block, count: number): Block => {
  if (block.kind === 'list') return { ...block, items: takeList(block.items, count) };
  if (block.kind === 'code') return { ...block, code: block.code.split('\n').slice(0, count).join('\n') };

  return { ...block, text: words(block.text).slice(0, count).join('') };
};

export const takeTokens = (blocks: Block[], count: number) => {
  const taken: Block[] = [];
  let left = count;
  for (const block of blocks) {
    if (left <= 0) break;

    const size = blockSize(block);
    taken.push(size <= left ? block : takeBlock(block, left));
    left -= size;
  }

  return taken;
};
