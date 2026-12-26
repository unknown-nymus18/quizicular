import "../../styles/ui/LoadingIcon.css";

interface Props {
  size?: number;
  /** Read out by screen readers. */
  label?: string;
  className?: string;
}

/** The animated logo, with a shorter rest than the one in the header. */
function LoadingIcon({ size = 96, label = "Loading", className = "" }: Props) {
  return (
    <span className={`loading-icon ${className}`} role="status">
      <svg viewBox="0 0 524 524" width={size} height={size} aria-hidden="true">
        <circle
          className="loading-icon-ring"
          cx="262"
          cy="262"
          r="118"
          fill="none"
          strokeWidth="40"
        />
        <circle className="loading-icon-dot" cx="411" cy="413" r="47" />
      </svg>
      <span className="loading-icon-label">{label}</span>
    </span>
  );
}

export default LoadingIcon;
