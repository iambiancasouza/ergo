"use client"

import { useState, useTransition } from "react"

import { removeAvatar, updateAvatar } from "@/app/actions/profile"
import { avatarSize, centerSquare } from "@/lib/avatarImage"

const jpegQuality = 0.85

// Recorta o quadrado do centro e reduz para 256 px: uma foto de celular de 4 MB vira uns 20 KB,
// bem abaixo do limite de 1 MB das Server Actions.
async function shrinkToJpeg(file: File): Promise<File> {
  // "from-image": respeita a rotação gravada pela câmera (foto em pé continua em pé).
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
  const { x, y, side } = centerSquare(bitmap.width, bitmap.height)
  const canvas = document.createElement("canvas")
  canvas.width = avatarSize
  canvas.height = avatarSize
  const context = canvas.getContext("2d")
  if (!context) throw new Error("Canvas indisponível")
  context.drawImage(bitmap, x, y, side, side, 0, 0, avatarSize, avatarSize)
  bitmap.close()

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", jpegQuality))
  if (!blob) throw new Error("Imagem não gerada")
  return new File([blob], "avatar.jpg", { type: "image/jpeg" })
}

export function useAvatarUpload() {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function upload(file: File) {
    setError(null)
    startTransition(async () => {
      let shrunk: File
      try {
        shrunk = await shrinkToJpeg(file)
      } catch {
        setError("Não foi possível ler essa imagem. Tente outra.")
        return
      }
      const formData = new FormData()
      formData.set("avatar", shrunk)
      const result = await updateAvatar(formData)
      if (!result.ok) setError(result.error)
    })
  }

  function remove() {
    setError(null)
    startTransition(async () => {
      const result = await removeAvatar()
      if (!result.ok) setError(result.error)
    })
  }

  return { pending, error, upload, remove }
}
