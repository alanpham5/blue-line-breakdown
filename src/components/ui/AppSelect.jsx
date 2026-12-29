import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

const selectionLabel = (options, selectedValues) =>
  options
    .filter((option) => selectedValues.has(String(option.value)))
    .map((option) => option.label)
    .join(", ");

export const AppSelect = ({
  placeholder,
  value,
  onChange,
  children,
  className = "",
  disabled = false,
  multiple = false,
  clearLabel,
}) => {
  const [open, setOpen] = useState(false);
  const [rect, setRect] = useState(null);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const listRef = useRef(null);
  const options = Children.toArray(children)
    .filter(isValidElement)
    .map((child) => ({
      value:
        child.props.value !== undefined
          ? child.props.value
          : child.props.children,
      label: child.props.children,
    }));
  const selectedValues = new Set(
    (multiple ? value : [value ?? ""])
      .filter((item) => item !== "")
      .map((item) => String(item))
  );
  const hasValue = selectedValues.size > 0;
  const isSelected = (option) => selectedValues.has(String(option.value));
  const buttonLabel = hasValue
    ? selectionLabel(options, selectedValues)
    : clearLabel || placeholder;
  const updateRect = useCallback(() => {
    if (buttonRef.current) {
      setRect(buttonRef.current.getBoundingClientRect());
    }
  }, []);
  useLayoutEffect(() => {
    if (open) updateRect();
  }, [open, updateRect]);
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target) &&
        listRef.current &&
        !listRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("resize", updateRect);
    window.addEventListener("scroll", updateRect, true);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect, true);
    };
  }, [open, updateRect]);
  const handleSelect = (option) => {
    if (multiple) {
      const next = isSelected(option)
        ? value.filter((item) => String(item) !== String(option.value))
        : [...value, option.value];
      onChange({ target: { value: next } });
      return;
    }
    onChange({ target: { value: option.value } });
    setOpen(false);
  };
  const optionClassName = (active) =>
    `flex w-full items-center justify-between gap-2 rounded-[18px] px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-[#3d8deb]/35 light:hover:bg-[#d4e8fc] ${active ? "text-[#a9d0fd] light:text-[#256fd4]" : "text-white light:text-gray-900"}`;
  return (
    <div className="relative" ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={placeholder}
        className={`${className} flex items-center justify-between text-left ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <span
          className={`truncate ${hasValue || clearLabel ? "" : "text-[var(--control-placeholder)]"}`}
        >
          {buttonLabel}
        </span>
      </button>
      <ChevronDown
        aria-hidden="true"
        className={`pointer-events-none absolute right-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[var(--control-placeholder)] transition-transform duration-200 ${open ? "rotate-180" : ""} ${disabled ? "opacity-50" : ""}`}
      />

      {rect &&
        createPortal(
          <div
            ref={listRef}
            role="listbox"
            aria-multiselectable={multiple || undefined}
            style={{
              position: "fixed",
              top: rect.bottom + 8,
              left: rect.left,
              width: rect.width,
            }}
            className={`liquid-glass z-[9999] max-h-60 origin-top overflow-y-auto rounded-[24px] p-2 transition-all duration-200 ease-out ${open ? "translate-y-0 scale-y-100 opacity-100" : "pointer-events-none -translate-y-1 scale-y-95 opacity-0"}`}
          >
            {multiple && clearLabel && (
              <button
                type="button"
                role="option"
                aria-selected={!hasValue}
                onClick={() => onChange({ target: { value: [] } })}
                className={optionClassName(!hasValue)}
              >
                {clearLabel}
              </button>
            )}
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected(opt)}
                onClick={() => handleSelect(opt)}
                className={optionClassName(isSelected(opt))}
              >
                <span>{opt.label}</span>
                {multiple && isSelected(opt) && (
                  <Check aria-hidden="true" className="h-4 w-4 shrink-0" />
                )}
              </button>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
};
