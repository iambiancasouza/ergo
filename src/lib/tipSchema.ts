import { z } from "zod"

const nonBlank = z.string().refine((value) => value.trim().length > 0, "não pode ficar vazio")

const tipSchema = z.strictObject({
  id: z.int().min(1),
  tema: nonBlank,
  dica: nonBlank,
})

export const tipsFileSchema = z
  .strictObject({
    titulo: nonBlank,
    total: z.int().min(1),
    dicas: z.array(tipSchema).min(1),
  })
  .refine((file) => file.total === file.dicas.length, "o total não bate com a quantidade de dicas")
  .refine((file) => new Set(file.dicas.map((tip) => tip.id)).size === file.dicas.length, "há ids de dica repetidos")

export type Tip = z.infer<typeof tipSchema>
