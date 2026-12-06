import type { ComponentPropsWithRef, ReactNode, Ref } from "react";
import { LoaderCircle } from "lucide-react";

type PortalButtonVariant = "primary" | "secondary" | "danger" | "ghost";
type PortalButtonSize = "sm" | "md" | "icon";

type PortalButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: PortalButtonVariant;
  size?: PortalButtonSize;
  loading?: boolean;
};

export function PortalButton({
  variant = "secondary",
  size = "md",
  loading = false,
  disabled,
  type = "button",
  className = "",
  children,
  ref,
  ...props
}: PortalButtonProps) {
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`portal-button portal-button--${variant} portal-button--${size} ${className}`.trim()}
    >
      {loading && <LoaderCircle className="portal-button__spinner" size={16} aria-hidden="true" />}
      {children}
    </button>
  );
}

type PortalIconButtonProps = Omit<PortalButtonProps, "children" | "variant" | "size"> & {
  label: string;
  children: ReactNode;
  ref?: Ref<HTMLButtonElement>;
};

export function PortalIconButton({
  label,
  children,
  className = "",
  ref,
  ...props
}: PortalIconButtonProps) {
  return (
    <PortalButton
      {...props}
      ref={ref}
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      className={className}
    >
      {children}
    </PortalButton>
  );
}

export function PortalBadge({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  children: ReactNode;
}) {
  return <span className={`portal-badge portal-badge--${tone}`}>{children}</span>;
}
