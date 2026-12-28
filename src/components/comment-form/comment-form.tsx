import { Fragment, memo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { isAxiosError } from 'axios';

const MIN_REVIEW_LENGTH = 50;
const MAX_REVIEW_LENGTH = 300;

type CommentFormData = {
  rating: number;
  review: string;
};

type CommentFormProps = {
  onSubmit: (comment: CommentFormData) => Promise<void>;
};

const RATINGS = [
  { value: 5, id: '5-stars', title: 'perfect' },
  { value: 4, id: '4-stars', title: 'good' },
  { value: 3, id: '3-stars', title: 'not bad' },
  { value: 2, id: '2-stars', title: 'badly' },
  { value: 1, id: '1-star', title: 'terribly' },
] as const;

const getSubmitErrorMessage = (error: unknown) => {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? 'Не удалось отправить комментарий.';
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Не удалось отправить комментарий.';
};

const CommentFormComponent = ({ onSubmit }: CommentFormProps) => {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { isSubmitting },
  } = useForm<CommentFormData>({
    defaultValues: { review: '' },
  });
  const [submitError, setSubmitError] = useState<string | null>(null);
  const rating = watch('rating');
  const review = watch('review');
  const canSubmit =
    Boolean(rating) &&
    review.trim().length >= MIN_REVIEW_LENGTH &&
    review.trim().length <= MAX_REVIEW_LENGTH;

  const handleFormSubmit = async (commentData: CommentFormData) => {
    setSubmitError(null);
    try {
      await onSubmit({
        rating: Number(commentData.rating),
        review: commentData.review,
      });
      reset({ review: '' });
    } catch (error) {
      setSubmitError(getSubmitErrorMessage(error));
    }
  };

  return (
    <form
      className="reviews__form form"
      action="#"
      method="post"
      onSubmit={(event) => {
        void handleSubmit(handleFormSubmit)(event);
      }}
    >
      <label className="reviews__label form__label" htmlFor="review">
        Your review
      </label>
      <div className="reviews__rating-form form__rating">
        {RATINGS.map(({ value, id, title }) => (
          <Fragment key={id}>
            <input
              className="form__rating-input visually-hidden"
              value={value}
              id={id}
              type="radio"
              {...register('rating', {
                required: true,
                valueAsNumber: true,
              })}
            />
            <label
              htmlFor={id}
              className="reviews__rating-label form__rating-label"
              title={title}
            >
              <svg className="form__star-image" width="37" height="33">
                <use xlinkHref="#icon-star"></use>
              </svg>
            </label>
          </Fragment>
        ))}
      </div>
      <textarea
        className="reviews__textarea form__textarea"
        id="review"
        placeholder="Tell how was your stay, what you like and what can be improved"
        {...register('review', {
          required: true,
          minLength: MIN_REVIEW_LENGTH,
          maxLength: MAX_REVIEW_LENGTH,
        })}
      />
      <div className="reviews__button-wrapper">
        <p className="reviews__help">
          To submit review please make sure to set
          <span className="reviews__star"> rating</span> and describe your stay
          with at least{' '}
          <b className="reviews__text-amount">{MIN_REVIEW_LENGTH} characters</b>
          .
        </p>
        <button
          className="reviews__submit form__submit button"
          type="submit"
          disabled={!canSubmit || isSubmitting}
        >
          Submit
        </button>
      </div>
      {submitError && (
        <p className="app-status" role="alert">
          {submitError}
        </p>
      )}
    </form>
  );
};

export const CommentForm = memo(CommentFormComponent);
