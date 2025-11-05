import('vue').then(({ createApp }) => {
    import('pinia').then(({ createPinia }) => {
      import('./App.vue').then(({ default: App }) => {
        const app = createApp(App)
        app.use(createPinia())
        app.mount('#app')
      })
    })
  })
  
