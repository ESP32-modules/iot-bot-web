import type { ButtonHTMLAttributes, ReactNode } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger";
  small?: boolean;
  busy?: boolean;
  busyLabel?: string;
  icon?: ReactNode;
  children: ReactNode;
}

export function ActionButton({
  variant = "secondary", small = false, busy = false, busyLabel,
  icon, children, className = "", disabled, type, ...rest
}: Props) {
  return (
    <button
      type={type || "button"}
      className={`btn-${variant}${small ? " btn-small" : ""} action-btn${busy ? " is-busy" : ""} ${className}`.trim()}
      disabled={disabled || busy}
      {...rest}
    >
      {busy && <span className="action-spinner" aria-hidden="true" />}
      {!busy && icon}
      <span>{busy ? (busyLabel || children) : children}</span>
    </button>
  );
}
