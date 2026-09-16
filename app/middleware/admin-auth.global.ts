export default defineNuxtRouteMiddleware((to) => {
  if (!to.path.startsWith('/admin')) return

  const { loggedIn } = useUserSession()
  const isLoginPage = to.path === '/admin/login'

  if (isLoginPage && loggedIn.value) {
    return navigateTo(safeAdminRedirect(to.query.redirect))
  }

  if (!isLoginPage && !loggedIn.value) {
    return navigateTo({ path: '/admin/login', query: { redirect: to.fullPath } })
  }
})
