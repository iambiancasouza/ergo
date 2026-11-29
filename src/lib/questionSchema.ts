import { z } from "zod";

const lowercase = "abcdefghijklmnopqrstuvwxyz";
const digits = "0123456789";
const lettersAndDigits = lowercase + lowercase.toUpperCase() + digits;

function onlyChars(value: string, allowed: string): boolean {
  return [...value].every((char) => allowed.includes(char));
}

// Começa com letra minúscula e só tem letras e números (ex.: associacaoLogica).
function isCamelCase(value: string): boolean {
  return value.length > 0 && lowercase.includes(value[0]) && onlyChars(value, lettersAndDigits);
}

// Letras minúsculas, um hífen e ao menos dois dígitos (ex.: frac-01).
function isQuestionId(value: string): boolean {
  const parts = value.split("-");
  if (parts.length !== 2) return false;

  const [prefix, number] = parts;
  return prefix.length > 0 && onlyChars(prefix, lowercase) && number.length >= 2 && onlyChars(number, digits);
}

const nonBlank = z.string().refine((value) => value.trim().length > 0, "não pode ficar vazio");

const topicSchema = z.strictObject({
  slug: z.string().refine(isCamelCase, "o slug precisa estar em camelCase"),
  name: z.string().min(1).max(80),
  sort_order: z.int().min(1),
});

const questionSchema = z.strictObject({
  id: z.string().refine(isQuestionId, "o id precisa seguir o formato prefixo-01"),
  difficulty: z.int().min(1).max(3),
  statement: nonBlank,
  premises: z.array(nonBlank).min(1).optional(),
  prompt: nonBlank,
  options: z
    .array(nonBlank)
    .length(5, "precisa ter exatamente 5 alternativas")
    .refine((options) => new Set(options).size === options.length, "tem alternativas repetidas"),
  correct_index: z.int().min(0).max(4),
  explanation: nonBlank,
});

const questionFileSchema = z.strictObject({
  topic: topicSchema,
  questions: z.array(questionSchema).min(1, "precisa ter ao menos uma questão"),
});

export type QuestionFile = z.infer<typeof questionFileSchema>;

export type RawQuestionFile = {
  fileName: string;
  data: unknown;
};

// Minúsculas e um espaço só entre as palavras, para "Qual é" e "qual  é" contarem como iguais.
function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .split(" ")
    .filter((word) => word.length > 0)
    .join(" ");
}

// Duas questões são a mesma quando enunciado, premissas e pergunta coincidem. Só a pergunta não basta:
// "Qual é o próximo termo?" se repete em questões diferentes.
function contentKey(question: { statement: string; premises?: string[]; prompt: string }): string {
  return [question.statement, ...(question.premises ?? []), question.prompt].map(normalizeText).join("\n");
}

export function parseQuestionBank(files: readonly RawQuestionFile[]): QuestionFile[] {
  if (files.length === 0) {
    throw new Error("Nenhum arquivo de questões encontrado.");
  }

  const fileByQuestionId = new Map<string, string>();
  const fileBySortOrder = new Map<number, string>();
  const questionByContent = new Map<string, { id: string; fileName: string }>();

  return files.map(({ fileName, data }) => {
    const result = questionFileSchema.safeParse(data);
    if (!result.success) {
      throw new Error(`${fileName}:\n${z.prettifyError(result.error)}`);
    }

    const { topic, questions } = result.data;
    const expectedSlug = fileName.endsWith(".json") ? fileName.slice(0, -".json".length) : fileName;
    if (topic.slug !== expectedSlug) {
      throw new Error(`${fileName}: o slug "${topic.slug}" precisa ser igual ao nome do arquivo ("${expectedSlug}").`);
    }

    const sameOrder = fileBySortOrder.get(topic.sort_order);
    if (sameOrder) {
      throw new Error(`${fileName}: sort_order ${topic.sort_order} já é usado em ${sameOrder}.`);
    }
    fileBySortOrder.set(topic.sort_order, fileName);

    for (const question of questions) {
      const { id } = question;
      const sameId = fileByQuestionId.get(id);
      if (sameId) {
        throw new Error(`${fileName}: o id "${id}" já é usado em ${sameId}.`);
      }
      fileByQuestionId.set(id, fileName);

      const key = contentKey(question);
      const sameContent = questionByContent.get(key);
      if (sameContent) {
        throw new Error(`${fileName}: a questão "${id}" repete a "${sameContent.id}" (${sameContent.fileName}).`);
      }
      questionByContent.set(key, { id, fileName });
    }

    return result.data;
  });
}
