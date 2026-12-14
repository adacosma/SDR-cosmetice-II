interface Props {
  value: number;
  onChange?: (value: number) => void;
}

export default function RatingStars({ value, onChange }: Props) {
  return (
      <div
          className="rating-stars"
          role={onChange ? "group" : "img"}
          aria-label={`${value} out of 5 stars`}
      >
        {[1, 2, 3, 4, 5].map((star) => (
            <button
                type="button"
                key={star}
                className={star <= value ? "star active" : "star"}
                disabled={!onChange}
                onClick={() => onChange?.(star)}
                aria-label={`Rate ${star} ${star === 1 ? "star" : "stars"}`}
            >
              ★
            </button>
        ))}
      </div>
  );
}