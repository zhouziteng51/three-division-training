import type { GlossaryTerm } from '../types/training'

export const glossaryTerms: GlossaryTerm[] = [
  {
    definition:
      'RPE 用来描述这一组主观有多接近力竭。RPE 8 一般可以理解为还剩大约 2 次余量。',
    id: 'rpe',
    label: 'RPE',
    shortLabel: '主观强度',
  },
  {
    definition:
      'RM 表示在标准动作下最多能做多少次。比如 10RM 通常意味着这个重量做第 10 次就接近极限。',
    id: 'rm',
    label: 'RM',
    shortLabel: '极限次数',
  },
  {
    definition:
      '组间歇就是两组之间休息多久。推的动作通常休得更长，孤立动作一般可以更短。',
    id: 'rest',
    label: '组间歇',
    shortLabel: '休息时间',
  },
  {
    definition:
      '节奏是动作上下过程的快慢控制。多数新手阶段，离心控制住、不要借力乱甩，会比追重量更重要。',
    id: 'tempo',
    label: '动作节奏',
    shortLabel: '控制节奏',
  },
]
