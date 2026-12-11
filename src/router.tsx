import { createContext, useContext, type AnchorHTMLAttributes } from "react";
export const Navigation = createContext<(href: string) => void>(() => {});
export const useNavigate = () => useContext(Navigation);
export function Link({
  href = "/",
  onClick,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const navigate = useNavigate();
  return (
    <a
      href={href}
      {...props}
      onClick={(e) => {
        onClick?.(e);
        if (
          !e.defaultPrevented &&
          e.button === 0 &&
          !e.metaKey &&
          !e.ctrlKey &&
          !e.shiftKey &&
          !e.altKey &&
          href.startsWith("/") &&
          !props.download &&
          !props.target
        ) {
          e.preventDefault();
          navigate(href);
        }
      }}
    />
  );
}
export function External({
  href,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a href={href} {...props} target="_blank" rel="noopener noreferrer" />;
}
