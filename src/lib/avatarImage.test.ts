import { describe, expect, it } from "vitest"

import { avatarFileSchema, avatarPath, centerSquare, isJpeg } from "./avatarImage"

describe("centerSquare", () => {
  it("corta o alto e o pé de uma foto em pé", () => {
    expect(centerSquare(300, 500)).toEqual({ x: 0, y: 100, side: 300 })
  })

  it("corta as laterais de uma foto deitada", () => {
    expect(centerSquare(800, 600)).toEqual({ x: 100, y: 0, side: 600 })
  })

  it("mantém uma foto já quadrada", () => {
    expect(centerSquare(256, 256)).toEqual({ x: 0, y: 0, side: 256 })
  })
})

describe("isJpeg", () => {
  it("reconhece o começo de um JPEG", () => {
    expect(isJpeg(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe(true)
  })

  it("recusa um PNG e um arquivo curto demais", () => {
    expect(isJpeg(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBe(false)
    expect(isJpeg(new Uint8Array([0xff, 0xd8]))).toBe(false)
  })
})

describe("avatarFileSchema", () => {
  it("aceita um JPEG pequeno", () => {
    const file = new File([new Uint8Array(20_000)], "foto.jpg", { type: "image/jpeg" })
    expect(avatarFileSchema.safeParse(file).success).toBe(true)
  })

  it("recusa outro tipo e um arquivo acima de 1 MB", () => {
    const png = new File([new Uint8Array(10)], "foto.png", { type: "image/png" })
    const big = new File([new Uint8Array(1024 * 1024 + 1)], "foto.jpg", { type: "image/jpeg" })
    expect(avatarFileSchema.safeParse(png).success).toBe(false)
    expect(avatarFileSchema.safeParse(big).success).toBe(false)
  })
})

describe("avatarPath", () => {
  it("fica na pasta da pessoa, com o horário do envio no nome", () => {
    expect(avatarPath("abc-123", 1764900000000)).toBe("abc-123/1764900000000.jpg")
  })
})
