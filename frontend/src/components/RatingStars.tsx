interface Props { value: number; onChange?: (value: number) => void; }
export default function RatingStars({ value, onChange }: Props) {
  return (
    <div className="rating-stars" role={onChange ? "group" : "img"} aria-label={`${value} din 5 stele`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          type="button"
          key={star}
          className={star <= value ? "star active" : "star"}
          disabled={!onChange}
          onClick={() => onChange?.(star)}
          aria-label={`Acorda ${star} stele`}
        >★</button>
      ))}
    </div>
  );
}
