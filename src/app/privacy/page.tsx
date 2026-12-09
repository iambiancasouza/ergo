import type { Metadata } from "next"

import { PageHeader } from "@/components/layout/PageHeader"
import { BackButton } from "@/components/legal/BackButton"
import { ContactEmailLink } from "@/components/legal/ContactEmailLink"
import { LegalSection } from "@/components/legal/LegalSection"

export const metadata: Metadata = {
  title: "Política de privacidade",
  description: "Quais dados o Ergo guarda, para que usa e como excluir a conta.",
}

export default function PrivacyPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-5 pt-4 pb-8 md:px-0">
      <BackButton />

      <PageHeader title="Política de privacidade" description="Última atualização: 9 de dezembro de 2026" />

      <LegalSection title="Quem somos">
        <p>
          O Ergo é um app gratuito de treino de raciocínio lógico, feito como projeto pessoal. Para qualquer dúvida
          sobre os seus dados, escreva para <ContactEmailLink />.
        </p>
      </LegalSection>

      <LegalSection title="O que guardamos">
        <ul className="flex list-disc flex-col gap-2 pl-5">
          <li>Nome, e-mail e fuso horário, informados no cadastro. A senha é guardada cifrada pelo Supabase.</li>
          <li>
            Se você entrar com o Google, ele nos envia o seu nome, o e-mail e a foto da conta. O Ergo usa só o nome e o
            e-mail.
          </li>
          <li>Foto de perfil, se você enviar uma.</li>
          <li>Treinos: a alternativa escolhida, se acertou, o tempo de cada questão e o dia do treino.</li>
          <li>Meta de tempo por questão e dicas salvas.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Para que usamos">
        <p>
          Só para o app funcionar: montar o treino do dia, trazer de volta as questões erradas, mostrar o placar e a
          sequência de dias. Não há anúncios, não vendemos nem compartilhamos os seus dados e não usamos ferramentas de
          rastreamento.
        </p>
      </LegalSection>

      <LegalSection title="Onde os dados ficam">
        <ul className="flex list-disc flex-col gap-2 pl-5">
          <li>Supabase: banco de dados, login e fotos de perfil.</li>
          <li>Vercel: hospedagem do site.</li>
          <li>Google: só o login, para quem escolher entrar com o Google.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Quem vê os seus dados">
        <p>
          Cada pessoa vê só as próprias respostas e estatísticas. A foto de perfil fica num endereço público e difícil
          de adivinhar: quem tiver esse endereço consegue abri-la.
        </p>
      </LegalSection>

      <LegalSection title="Cookies e armazenamento no aparelho">
        <p>
          Um cookie mantém você conectado. O navegador também guarda pequenas marcações do app, como se você já viu a
          apresentação do Ergo, e os arquivos do próprio app, para ele abrir mais rápido. Nada disso é usado para
          rastrear você.
        </p>
      </LegalSection>

      <LegalSection title="Seus direitos">
        <p>
          Pela Lei Geral de Proteção de Dados (LGPD), você pode pedir uma cópia ou a correção dos seus dados: escreva
          para <ContactEmailLink /> usando o e-mail da sua conta. Para excluir tudo, use “Excluir minha conta” no
          Perfil: a conta, as respostas, as estatísticas, as dicas salvas e a foto são apagadas na hora. Os dados ficam
          guardados enquanto a conta existir.
        </p>
      </LegalSection>
    </main>
  )
}

