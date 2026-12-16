import type { Question } from './types';
import { absoluteUrl } from './site';

export function quizJsonLd(name: string, path: string, questions: Question[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Quiz',
    name,
    url: absoluteUrl(path),
    about: { '@type': 'Thing', name: 'Ontario G1 driver knowledge test' },
    educationalLevel: 'Beginner',
    hasPart: questions.slice(0, 50).map((q) => ({
      '@type': 'Question',
      eduQuestionType: 'Multiple choice',
      text: q.question,
      acceptedAnswer: { '@type': 'Answer', text: q.options[q.answer] },
      suggestedAnswer: q.options.filter((_, i) => i !== q.answer).map((t) => ({ '@type': 'Answer', text: t })),
    })),
  };
}
