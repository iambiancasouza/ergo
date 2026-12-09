const contactEmail = "ergo.app.contato@gmail.com"

export function ContactEmailLink() {
  return (
    <a href={`mailto:${contactEmail}`} className="font-medium break-all text-accent underline underline-offset-4">
      {contactEmail}
    </a>
  )
}
