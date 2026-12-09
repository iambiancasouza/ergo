import { z } from "zod"

/** Lado, em px, da foto que o navegador envia: o dobro do maior tamanho em que ela aparece. */
export const avatarSize = 256
export const avatarBucket = "avatars"
const maxBytes = 1024 * 1024

// Os mesmos limites da pasta "avatars" no Storage (migração profileAvatars).
export const avatarFileSchema = z.file().max(maxBytes, "A foto ficou grande demais.").mime("image/jpeg", "Envie uma imagem.")

type Square = { x: number; y: number; side: number }

// O maior quadrado no centro da imagem: uma foto em pé perde o alto e o pé; uma deitada, as laterais.
export function centerSquare(width: number, height: number): Square {
  const side = Math.min(width, height)
  return { x: (width - side) / 2, y: (height - side) / 2, side }
}

// O tipo do arquivo é o navegador quem diz; os três primeiros bytes de todo JPEG são FF D8 FF.
export function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
}

// Um nome novo a cada envio: o link muda, e nenhum cache mostra a foto anterior.
export function avatarPath(userId: string, sentAt: number): string {
  return `${userId}/${sentAt}.jpg`
}
