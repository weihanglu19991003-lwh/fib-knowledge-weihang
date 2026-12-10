import { defineConfig } from 'vitepress'
import { modules } from './modules'
import { operations } from './operations'
import { lessons } from './lesson-links'
export default defineConfig({
  lang: 'zh-CN',
  title: 'FIB Knowledge Base',
  description: 'Helios 5 CX / UX · 个人科研学习知识库',
  base: '/fib-knowledge-weihang/',
  cleanUrls: true,
  lastUpdated: true,
  markdown: { math: true },
  themeConfig: {
    siteTitle: 'FIB Knowledge Base',
    logo: '/mark.svg',
    nav: [
      { text: '操作流程', link: '/operations/tem#fine' },
      { text: '知识体系', link: '/modules/01-fundamentals' },
      { text: '交互实验室', link: '/labs' },
      { text: '资料与边界', link: '/references' },
    ],
    sidebar: [
      {
        text: '开始学习',
        items: [
          { text: '项目导览', link: '/' },
          { text: '快速工具索引 · 11 项', link: '/labs' },
          { text: '使用约定', link: '/guide' },
        ],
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
        text: '来源',
        items: [{ text: '资料与证据等级', link: '/references' }],
      },
    ],
    outline: { label: '本页目录', level: [2, 3] },
    search: {
      provider: 'local',
      options: {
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
