const publicPaths = ["/privacy", "/terms"]

function isWithin(pathname: string, section: string) {
  return pathname === section || pathname.startsWith(`${section}/`)
}

export function isAuthPath(pathname: string) {
  return isWithin(pathname, "/auth")
}

// Abrem com ou sem login: o cadastro tem links para elas.
export function isPublicPath(pathname: string) {
  return publicPaths.includes(pathname)
}

// A lista de temas (/training) mostra a navegação; a Questão e o Resultado ocupam a tela inteira.
export function hidesNavigation(pathname: string) {
  return (
    isAuthPath(pathname) ||
    isPublicPath(pathname) ||
    pathname.startsWith("/training/") ||
    pathname.startsWith("/result/")
  )
}
