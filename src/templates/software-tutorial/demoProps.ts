import {
  defaultDirectoryGridCardProps,
  defaultScreencastFocusShellProps,
  defaultEndingCtaCardProps,
} from '../../components';
import type { SoftwareTutorialVideoProps } from './SoftwareTutorialVideo';
import meta from './meta.json';

export const defaultSoftwareTutorialProps = {
  styleId: meta.styleId,
  opening: { eyebrow: '效率工具实操 / 计划模式', focus: '先看方案', takeaway: '动手修改之前，留一次核对步骤的机会。' },
  directory: { ...defaultDirectoryGridCardProps, activeIndex: 2, statusPill: 'INDEX / 03 OF 08' },
  screencast: { ...defaultScreencastFocusShellProps, hintText: '', captionRailTitle: '操作提示',
    offscreenNote: '打开输入框旁的加号，选择计划模式。', caption: '先核对修改范围，再确认执行。' },
  concept: { heading: '计划如何落到执行？', highlightedLayer: 3, layers: [
    { title: '任务', detail: '写下目标与可验收的结果' }, { title: '上下文', detail: '对齐素材、约束与操作范围' },
    { title: '计划', detail: '核对步骤与检查点，再确认执行' }, { title: '执行', detail: '逐项操作并核对产物' },
  ] },
  ending: { ...defaultEndingCtaCardProps, badgeText: '效率工具实操 / 随片资料',
    headlineLine1: '把这次实操', headlineAccent: '收进档案。', commentKeyword: '计划',
    actionButtonText: '评论区留言', deliveryNote: '领取本期操作手册',
    docChecklist: ['八项操作索引', '计划模式步骤卡', '执行前核对清单'] },
} satisfies SoftwareTutorialVideoProps;
