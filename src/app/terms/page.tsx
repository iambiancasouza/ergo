import type { Metadata } from "next"

import { PageHeader } from "@/components/layout/PageHeader"
import { BackButton } from "@/components/legal/BackButton"
import { ContactEmailLink } from "@/components/legal/ContactEmailLink"
import { LegalSection } from "@/components/legal/LegalSection"

export const metadata: Metadata = {
  title: "Termos de uso",
  description: "As regras para usar o Ergo.",
}

export default function TermsPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-5 pt-4 pb-8 md:px-0">
      <BackButton />

      <PageHeader title="Termos de uso" description="Última atualização: 9 de dezembro de 2026" />

      <LegalSection title="Aceitação">
        <p>Ao usar o Ergo, você concorda com estes termos. Se não concordar, não use o app.</p>
      </LegalSection>

      <LegalSection title="O que é o Ergo">
        <p>
          Um app gratuito de treino de raciocínio lógico, feito como projeto pessoal. Ele ajuda a praticar, mas não
          garante aprovação em nenhuma prova. O Ergo pode mudar, ganhar ou perder funções e até sair do ar.
        </p>
      </LegalSection>

      <LegalSection title="Sua conta">
        <ul className="flex list-disc flex-col gap-2 pl-5">
          <li>Cada conta é de uma pessoa só, com nome e e-mail verdadeiros.</li>
          <li>Você é responsável por guardar a sua senha e pelo que é feito com a sua conta.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Uso permitido">
        <p>O Ergo é para uso pessoal e não comercial. Não é permitido:</p>
        <ul className="flex list-disc flex-col gap-2 pl-5">
          <li>copiar, publicar ou vender as questões, as explicações ou as dicas;</li>
          <li>usar robôs ou programas automáticos para responder ou ler o conteúdo;</li>
          <li>tentar acessar dados de outras pessoas ou atrapalhar o funcionamento do app.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Conteúdo do Ergo">
        <p>
          As questões, as explicações, as dicas e o mascote Ergo são originais, com todos os direitos reservados. O
          código do app é aberto, sob a licença MIT.
        </p>
      </LegalSection>

      <LegalSection title="Foto de perfil">
        <p>
          Envie só fotos que você tem o direito de usar, sem conteúdo ofensivo e sem outras pessoas sem a permissão
          delas. Uma foto que descumpra isso pode ser removida.
        </p>
      </LegalSection>

      <LegalSection title="Erros nas questões">
        <p>
          As questões são conferidas com cuidado, mas erros podem acontecer. Se encontrar um, avise por{" "}
          <ContactEmailLink />.
        </p>
      </LegalSection>

      <LegalSection title="Encerramento">
        <p>
          Você pode excluir a sua conta a qualquer momento, em “Excluir minha conta” no Perfil. Uma conta que
          descumpra estes termos pode ser suspensa ou excluída.
        </p>
      </LegalSection>

      <LegalSection title="Mudanças e lei aplicável">
        <p>
          Estes termos podem mudar; a data da última atualização fica no topo da página. Eles seguem as leis do
          Brasil.
        </p>
      </LegalSection>

      <LegalSection title="Contato">
        <p>
          Dúvidas sobre estes termos: <ContactEmailLink />.
        </p>
      </LegalSection>
    </main>
  )
}
