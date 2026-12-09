import { describe, expect, it } from "vitest"

import { hidesNavigation, isAuthPath, isPublicPath } from "./routes"

describe("isAuthPath", () => {
  it("reconhece a tela de boas-vindas e as telas dentro de /auth", () => {
    expect(isAuthPath("/auth")).toBe(true)
    expect(isAuthPath("/auth/login")).toBe(true)
  })

  it("não confunde uma rota que só começa com as mesmas letras", () => {
    expect(isAuthPath("/authors")).toBe(false)
  })
})

describe("isPublicPath", () => {
  it("deixa a política de privacidade e os termos abertos", () => {
    expect(isPublicPath("/privacy")).toBe(true)
    expect(isPublicPath("/terms")).toBe(true)
  })

  it("não abre as telas do app", () => {
    expect(isPublicPath("/")).toBe(false)
    expect(isPublicPath("/scoreboard")).toBe(false)
    expect(isPublicPath("/privacy/extra")).toBe(false)
  })
})

describe("hidesNavigation", () => {
  it("esconde nas telas de login, nas páginas públicas, na Questão e no Resultado", () => {
    expect(hidesNavigation("/auth/signUp")).toBe(true)
    expect(hidesNavigation("/privacy")).toBe(true)
    expect(hidesNavigation("/terms")).toBe(true)
    expect(hidesNavigation("/training/daily")).toBe(true)
    expect(hidesNavigation("/result/123")).toBe(true)
  })

  it("mostra no Início, na lista de temas, no Placar e no Perfil", () => {
    expect(hidesNavigation("/")).toBe(false)
    expect(hidesNavigation("/training")).toBe(false)
    expect(hidesNavigation("/scoreboard")).toBe(false)
    expect(hidesNavigation("/profile")).toBe(false)
  })
})
