import { defineConfig } from 'vitepress'
import { modules } from './modules'
import { operations } from './operations'
import { lessons } from './lesson-links'
export default defineConfig({
  lang: 'zh-CN',
  title: 'FIB Knowledge Base',
  head: [
    [
      'link',
      {
        rel: 'icon',
        type: 'image/svg+xml',
        href: '/fib-knowledge-weihang/mark.svg',
      },
    ],
  ],
  description: 'Helios 5 CX / UX · 交互式科研教材',
  base: '/fib-knowledge-weihang/',
  cleanUrls: true,
  lastUpdated: true,
  markdown: { math: true },
  themeConfig: {
    siteTitle: 'FIB Knowledge Base',
    logo: '/mark.svg',
    nav: [
      { text: '知识体系', link: '/modules/01-fundamentals' },
      { text: '操作流程', link: '/operations/tem#fine' },
      { text: '科研加工工具', link: '/labs' },
      { text: '参考资料', link: '/references' },
    ],
    sidebar: [
      {
        text: '开始学习',
        items: [
          { text: '项目导览', link: '/' },
          { text: '科研加工工具', link: '/labs' },
          { text: '使用约定', link: '/guide' },
        ],
      },
      {
        text: '知识体系 / Modules',
        items: modules.map((m) => ({
          text: `${m.id} · ${m.title}`,
          link: `/modules/${m.slug}`,
          collapsed: true,
          items: (lessons[m.id] ?? []).map((l) => ({
            text: l.text,
            link: `/modules/${m.slug}#${l.anchor}`,
          })),
        })),
      },
      {
        text: '操作流程',
        items: operations.map((m) => ({
          text: m.title,
          link: '/operations/' + m.slug,
          collapsed: true,
          items: m.topics.map(([text, anchor]) => ({
            text,
            link: '/operations/' + m.slug + '#' + anchor,
          })),
        })),
      },
      {
        text: '来源',
        items: [{ text: '资料与证据等级', link: '/references' }],
      },
    ],
    outline: { label: '本页目录', level: [2, 3] },
    search: {
      provider: 'local',
      options: {
        // Index Chinese words and common instrument terms without altering the visible text.
        _render(src, env, md) {
          const html = md.render(src, env)
          if (env.frontmatter?.search === false) return ''
          const words = new Intl.Segmenter('zh', { granularity: 'word' })
          const terms: Record<string, string> = {
            'voltage-current':
              '分辨率 空间分辨率 电压与分辨率 电流和分辨率 电流与分辨率 电压和分辨率 电流分辨率 电压分辨率 图像噪声',
            'probe-model': '分辨率 探针尺寸 探针直径 会聚角 孔角 亮度 像差',
            sem: '找样 成像参数 找样电流 SEM找样',
            'detector-modes':
              '探测器选择 探测器怎么选 ETD ICE TLD CBS BSE 二次电子 背散射电子',
            fine: '减薄 精减薄电流 精减薄参数 TEM减薄 精减薄电压 薄片减薄 减薄电流',
            polish: '低压抛光 低压清理 低电压抛光 低电压清理 低能清理',
            interval: '温升 散热 热效应 开束时间',
            overtilt: '过倾 过倾角 补偿角 过倾补偿 锥度补偿角',
            calibration:
              '去除率 材料去除率 去除速率 溅射速率 标定 K 材料库 金刚石 Diamond Z倍率',
            'z-size': '去除率 深度 Z倍率 Z值',
            'working-distance': '工作距离 WD',
            coincidence: '共心高度 共心点 同位点',
            ptp: '一体式PTP PTP 拉伸桥 杯形',
            pillar: '微柱 纳米柱 柱子 微柱加工',
            'dog-bone': '狗骨 狗骨头 拉伸试样',
            'defect-signatures': '帘幕 水帘 再沉积 锥度 条纹',
          }
          return html.replace(
            /(<h[1-6]\b[^>]*\bid="([^"]+)"[^>]*>.*?<\/h[1-6]>)([\s\S]*?)(?=<h[1-6]\b|$)/g,
            (_, heading, id, body) => {
              const chinese =
                (heading + body)
                  .replace(/<[^>]*>/g, ' ')
                  .match(/[㐀-鿿]{2,}/g) ?? []
              const labels = new Set<string>()
              for (const word of words.segment(chinese.join(' '))) {
                if (word.isWordLike && word.segment.length > 1)
                  labels.add(word.segment)
              }
              return (
                heading +
                body +
                ' ' +
                [...labels].join(' ') +
                ' ' +
                (env.relativePath === 'labs.md' ? '' : (terms[id] ?? '')) +
                ' '
              )
            },
          )
        },
        locales: {
          root: {
            translations: {
              button: {
                buttonText: '搜索知识库',
                buttonAriaLabel: '搜索知识库',
              },
              modal: {
                noResultsText: '未找到相关内容',
                resetButtonTitle: '清除',
                footer: {
                  selectText: '选择',
                  navigateText: '切换',
                  closeText: '关闭',
                },
              },
            },
          },
        },
      },
    },
    socialLinks: [
      {
        icon: 'github',
        link: 'https://github.com/weihanglu19991003-lwh/fib-knowledge-weihang',
      },
    ],
    docFooter: { prev: '上一章', next: '下一章' },
    darkModeSwitchLabel: '深色模式',
    sidebarMenuLabel: '章节导航',
    returnToTopLabel: '返回顶部',
    footer: {
      message: '理想模型辅助理解；实际操作遵循本机授权培训与实验室 SOP。',
    },
  },
})
