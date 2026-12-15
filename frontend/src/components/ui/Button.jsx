
import { Link } from "react-router-dom";

function Button({
  children,
  to,
  variant = "primary",
  className = "",
  type = "button",
  onClick,
}) {
  const baseStyles =
    "inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition-colors duration-200";

  const variants = {
    primary: "bg-button text-buttonText hover:bg-accent",
    secondary: "border border-border text-ink hover:border-ink",
    text: "text-accent hover:text-ink",
  };

  const styles = `${baseStyles} ${variants[variant] || variants.primary} ${className}`;

  if (to) {
    return (
      <Link to={to} className={styles}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={styles}>
      {children}
    </button>
  );
}

export default Button;
