"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { getModule, type QuizQuestion } from "@/providers/data/content";
import { useStore } from "@/lib/store";

export function ModuleView({ moduleId }: { moduleId: string }) {
  const { store } = useStore();
  const router = useRouter();
  const educationModule = getModule(moduleId);
  const progress = store
    .listOwnEducationProgress()
    .find((p) => p.moduleId === moduleId);

  const [bookmarked, setBookmarked] = useState<boolean>(
    progress?.bookmarked ?? false,
  );

  if (!educationModule) {
    return (
      <Card>
        <CardTitle>Module not found</CardTitle>
        <Link
          href="/participant/education"
          className="mt-2 inline-block text-sm text-teal-700 hover:underline"
        >
          Back to the education hub
        </Link>
      </Card>
    );
  }

  const toggleBookmark = () => {
    const next = !bookmarked;
    setBookmarked(next);
    store.setModuleProgress(moduleId, { bookmarked: next });
  };

  return (
    <div className="space-y-4">
      <Link
        href="/participant/education"
        className="text-sm text-teal-700 hover:underline font-medium"
      >
        ← Education hub
      </Link>

      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-navy-900">
            {educationModule.title}
          </h1>
          <p className="mt-0.5 text-xs text-navy-500">
            {educationModule.category} · {educationModule.minutes} min ·{" "}
            {educationModule.sourceLabel}
          </p>
        </div>
        <button
          type="button"
          aria-pressed={bookmarked}
          aria-label={bookmarked ? "Remove bookmark" : "Bookmark this module"}
          onClick={toggleBookmark}
          className={`text-2xl leading-none transition-colors ${
            bookmarked ? "text-amber-500" : "text-navy-300 hover:text-amber-400"
          }`}
        >
          ★
        </button>
      </div>

      {educationModule.sections.map((s) => (
        <Card key={s.heading}>
          <h2 className="text-sm font-semibold text-navy-900">{s.heading}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-navy-600">
            {s.body}
          </p>
        </Card>
      ))}

      <Quiz
        moduleId={moduleId}
        questions={educationModule.quiz}
        completed={progress?.completed ?? false}
        onCompleteRedirect={() => router.push("/participant/education")}
      />
    </div>
  );
}

function Quiz({
  moduleId,
  questions,
  completed,
  onCompleteRedirect,
}: {
  moduleId: string;
  questions: QuizQuestion[];
  completed: boolean;
  onCompleteRedirect: () => void;
}) {
  const { store } = useStore();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const answeredAll = questions.every((_, i) => answers[i] !== undefined);
  const correctCount = questions.filter(
    (q, i) => answers[i] === q.correctIndex,
  ).length;

  const handleFinish = () => {
    store.setModuleProgress(moduleId, {
      completed: true,
      quizScore: correctCount / questions.length,
    });
    onCompleteRedirect();
  };

  return (
    <Card>
      <div className="flex items-center justify-between">
        <CardTitle>Quick knowledge check</CardTitle>
        {completed && <Badge tone="teal">✓ Module completed</Badge>}
      </div>
      <div className="mt-3 space-y-4">
        {questions.map((q, qi) => {
          const chosen = answers[qi];
          return (
            <fieldset key={qi}>
              <legend className="text-sm font-medium text-navy-800">
                {qi + 1}. {q.question}
              </legend>
              <div className="mt-2 space-y-1.5">
                {q.options.map((option, oi) => {
                  const isChosen = chosen === oi;
                  const isCorrect = q.correctIndex === oi;
                  const showState = chosen !== undefined;
                  return (
                    <button
                      key={oi}
                      type="button"
                      aria-pressed={isChosen}
                      onClick={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                      className={`block w-full rounded-lg border px-3 py-2 text-left text-sm ${
                        showState && isCorrect
                          ? "border-teal-500 bg-teal-50 text-teal-900"
                          : showState && isChosen
                            ? "border-amber-400 bg-amber-50 text-amber-900"
                            : "border-navy-200 bg-white text-navy-700 hover:bg-navy-50"
                      }`}
                    >
                      {showState && isCorrect
                        ? "✓ "
                        : showState && isChosen
                          ? "✗ "
                          : ""}
                      {option}
                    </button>
                  );
                })}
              </div>
              {chosen !== undefined && (
                <p role="status" className="mt-1.5 text-xs text-navy-500">
                  {q.feedback}
                </p>
              )}
            </fieldset>
          );
        })}
      </div>
      {!completed ? (
        <Button
          className="mt-4 w-full bg-teal-600 hover:bg-teal-700"
          disabled={!answeredAll}
          onClick={handleFinish}
        >
          {answeredAll
            ? "Mark module complete & Return to Education Hub →"
            : "Answer the questions to finish"}
        </Button>
      ) : (
        <Button
          variant="secondary"
          className="mt-4 w-full"
          onClick={onCompleteRedirect}
        >
          ← Back to Education Hub
        </Button>
      )}
    </Card>
  );
}
