export default [
  {
    path: '/:lang(bg|en)',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        name: 'home',
        meta: { texts: ['lessons'] },
        component: () => import('@/pages/HomePage.vue'),
      },
      {
        path: 'book',
        name: 'book',
        meta: { texts: ['story', 'lessons'] },
        component: () => import('@/pages/BookPage.vue'),
      },
      {
        path: 'lessons',
        name: 'lessons',
        meta: { texts: ['lessons'] },
        component: () => import('@/pages/LessonsPage.vue'),
      },
      {
        path: 'lessons/:slug',
        name: 'lesson',
        meta: { texts: ['lessons'] },
        component: () => import('@/pages/LessonPage.vue'),
      },
      { path: 'radio', name: 'radio', component: () => import('@/pages/RadioPage.vue') },
      {
        path: 'settings',
        name: 'settings',
        meta: { texts: ['story'] },
        component: () => import('@/pages/SettingsPage.vue'),
      },
      {
        path: 'practice',
        name: 'practice',
        meta: { texts: ['lessons'] },
        component: () => import('@/pages/PracticePage.vue'),
      },
      {
        path: 'map',
        name: 'map',
        meta: { texts: ['story', 'lessons'] },
        component: () => import('@/pages/MapPage.vue'),
      },
      {
        path: 'ending/:slug',
        name: 'ending',
        meta: { texts: ['story'] },
        component: () => import('@/pages/EndingPage.vue'),
      },
      {
        path: 'journal',
        name: 'journal',
        meta: { texts: ['story'] },
        component: () => import('@/pages/JournalPage.vue'),
      },
    ],
  },
  { path: '/', component: { render: () => null } },
  { path: '/:catchAll(.*)*', component: () => import('@/pages/ErrorNotFound.vue') },
]
