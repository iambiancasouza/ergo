export const deleteConfirmationWord = "excluir"

// Aceita "Excluir" ou um espaço sobrando: o objetivo é evitar o toque sem querer, não testar a digitação.
export function isDeleteConfirmed(text: string) {
  return text.trim().toLowerCase() === deleteConfirmationWord
}
