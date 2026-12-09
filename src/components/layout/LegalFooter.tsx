import Link from "next/link"

const linkClass = "inline-flex min-h-11 items-center px-2 text-sm text-fg-subtle underline-offset-4 hover:underline"

export function LegalFooter() {
  return (
    // Abaixo de xl, anula o pb-8 da página para ficar perto da barra inferior, sem entrar no degradê dela.
    <footer className="-mb-8 flex items-center justify-center pt-4 xl:mb-0">
      <Link href="/privacy" className={linkClass}>
        Política de privacidade
      </Link>
      <span aria-hidden="true" className="text-sm text-fg-subtle">
        ·
      </span>
      <Link href="/terms" className={linkClass}>
        Termos de uso
      </Link>
    </footer>
  )
}
