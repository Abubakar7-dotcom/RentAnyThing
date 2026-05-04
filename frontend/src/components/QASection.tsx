import React, { useState } from 'react';
import { MessageCircle, Send } from 'lucide-react';
import { useListingQuestions, useAskQuestion, useAnswerQuestion, formatRelativeTime } from '@/hooks/useQA';
import { Button } from './Button';
import { Card } from './Card';
import { useToast } from '@/hooks/useToast';

interface QASectionProps {
  listingId: string;
  isOwner?: boolean;
}

/**
 * Q&A section component for product detail page
 */
export function QASection({ listingId, isOwner = false }: QASectionProps) {
  const [newQuestion, setNewQuestion] = useState('');
  const [answeringId, setAnsweringId] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState('');
  const { addToast } = useToast();

  const { data, isLoading } = useListingQuestions(listingId, 1, 20);
  const askQuestionMutation = useAskQuestion();
  const answerQuestionMutation = useAnswerQuestion();

  const questions = data?.data?.questions || [];

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newQuestion.trim()) {
      addToast('error', 'Validation Error', 'Please enter a question');
      return;
    }

    if (newQuestion.length < 10) {
      addToast('error', 'Validation Error', 'Question must be at least 10 characters');
      return;
    }

    try {
      await askQuestionMutation.mutateAsync({
        listingId,
        question: newQuestion,
      });

      addToast('success', 'Question Posted', 'Your question has been posted successfully');
      setNewQuestion('');
    } catch (error: any) {
      addToast('error', 'Error', error.message || 'Failed to post question');
    }
  };

  const handleAnswerQuestion = async (questionId: string) => {
    if (!answerText.trim()) {
      addToast('error', 'Validation Error', 'Please enter an answer');
      return;
    }

    if (answerText.length < 10) {
      addToast('error', 'Validation Error', 'Answer must be at least 10 characters');
      return;
    }

    try {
      await answerQuestionMutation.mutateAsync({
        questionId,
        answer: answerText,
      });

      addToast('success', 'Answer Posted', 'Your answer has been posted successfully');
      setAnsweringId(null);
      setAnswerText('');
    } catch (error: any) {
      addToast('error', 'Error', error.message || 'Failed to post answer');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <MessageCircle size={24} className="text-gray-900" />
        <h2 className="text-2xl font-bold text-gray-900">Questions & Answers</h2>
      </div>

      {/* Ask Question Form */}
      <Card className="p-6 bg-blue-50 border-blue-200">
        <h3 className="font-semibold text-gray-900 mb-4">Ask a Question</h3>
        <form onSubmit={handleAskQuestion} className="space-y-3">
          <textarea
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="Ask a question about this item..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={3}
            maxLength={1000}
          />
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">
              {newQuestion.length}/1000 characters
            </span>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={askQuestionMutation.isPending || !newQuestion.trim()}
            >
              <Send size={16} className="mr-2" />
              {askQuestionMutation.isPending ? 'Posting...' : 'Post Question'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Questions List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-8 text-gray-500">Loading questions...</div>
        ) : questions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No questions yet. Be the first to ask!
          </div>
        ) : (
          questions.map((q: any) => (
            <Card key={q.id} className="p-6 border-l-4 border-l-blue-500">
              {/* Question */}
              <div className="mb-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-gray-900">{q.asker.fullName}</p>
                    <p className="text-xs text-gray-500">{formatRelativeTime(q.createdAt)}</p>
                  </div>
                </div>
                <p className="text-gray-700">{q.question}</p>
              </div>

              {/* Answer */}
              {q.answer ? (
                <div className="bg-green-50 border-l-4 border-l-green-500 p-4 rounded">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-gray-900 flex items-center gap-2">
                        <span className="text-xs bg-green-600 text-white px-2 py-1 rounded">
                          Owner
                        </span>
                        {q.answerer.fullName}
                      </p>
                      <p className="text-xs text-gray-500">{formatRelativeTime(q.answeredAt)}</p>
                    </div>
                  </div>
                  <p className="text-gray-700">{q.answer}</p>
                </div>
              ) : isOwner ? (
                <div className="space-y-3">
                  {answeringId === q.id ? (
                    <div className="bg-gray-50 p-4 rounded space-y-3">
                      <textarea
                        value={answerText}
                        onChange={(e) => setAnswerText(e.target.value)}
                        placeholder="Write your answer..."
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        rows={3}
                        maxLength={2000}
                      />
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-xs text-gray-500">
                          {answerText.length}/2000 characters
                        </span>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setAnsweringId(null);
                              setAnswerText('');
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={() => handleAnswerQuestion(q.id)}
                            disabled={answerQuestionMutation.isPending || !answerText.trim()}
                          >
                            {answerQuestionMutation.isPending ? 'Posting...' : 'Post Answer'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setAnsweringId(q.id)}
                    >
                      Answer Question
                    </Button>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">Waiting for owner to answer...</p>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
