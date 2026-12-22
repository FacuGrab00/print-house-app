import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/image',
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxtjs/seo',
    '@nuxt/eslint',
    'nuxt-auth-utils',
  ],

  app: {
    head: {
      htmlAttrs: { lang: 'es' },
    },
  },

  css: ['~/assets/css/main.css'],

  // El panel no se indexa ni aparece en el sitemap
  routeRules: {
    '/admin/**': { robots: false },
  },

  runtimeConfig: {
    // Se completa con NUXT_DATABASE_URL
    databaseUrl: '',
    session: {
      maxAge: 60 * 60 * 24 * 7, // 1 semana
    },
    // Se completan con NUXT_OAUTH_GOOGLE_CLIENT_ID y NUXT_OAUTH_GOOGLE_CLIENT_SECRET
    oauth: {
      google: {
        clientId: '',
        clientSecret: '',
      },
    },

    public: {
      // Prototipo: saltea el login para poder mostrar el panel sin usuario.
      // Ahora que las pantallas leen de la API, con esto en true la sesión falta
      // y los datos no cargan; se enciende con NUXT_PUBLIC_MODO_PROTOTIPO=true
      // solo si se vuelve a maquetar sin backend.
      modoPrototipo: false,
    },
  },

  site: {
    // TODO: reemplazar por el dominio real
    url: 'https://example.com',
    name: 'PrintHouse',
    description: 'Papelería creativa, grabados láser, sublimación y diseño gráfico. Todo lo que imaginás, hecho a tu medida.',
    defaultLocale: 'es',
  },

  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  vite: {
    plugins: [tailwindcss()],
  },

  fonts: {
    families: [
      { name: 'Poppins', provider: 'google', weights: [400, 500, 600, 700] },
      { name: 'Archivo Black', provider: 'google', weights: [400] },
    ],
  },

  icon: {
    serverBundle: {
      collections: ['lucide', 'simple-icons'],
    },
  },
})
