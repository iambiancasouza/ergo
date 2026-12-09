import { describe, expect, it } from "vitest"

import { isDeleteConfirmed } from "./deleteConfirmation"

describe("isDeleteConfirmed", () => {
  it("aceita a palavra exata", () => {
    expect(isDeleteConfirmed("excluir")).toBe(true)
  })

  it("aceita maiúsculas e espaços nas pontas", () => {
    expect(isDeleteConfirmed("  Excluir ")).toBe(true)
    expect(isDeleteConfirmed("EXCLUIR")).toBe(true)
  })

  it("recusa vazio, só parte da palavra ou outra palavra", () => {
    expect(isDeleteConfirmed("")).toBe(false)
    expect(isDeleteConfirmed("exclu")).toBe(false)
    expect(isDeleteConfirmed("excluir conta")).toBe(false)
    expect(isDeleteConfirmed("sim")).toBe(false)
  })
})
