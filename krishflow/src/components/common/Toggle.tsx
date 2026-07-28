import clsx from "clsx";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
}

export function Toggle({ checked, onChange, label, description, disabled }: ToggleProps) {
  return (
    <label
      className={clsx(
        "flex items-center gap-3",
        !disabled && "cursor-pointer",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      <div className="relative">
        <input
          type="checkbox"
          className="sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
        />
        <div
          className={clsx(
            "block w-10 h-6 rounded-full transition-colors",
            checked ? "bg-zinc-900 dark:bg-zinc-100" : "bg-zinc-200 dark:bg-zinc-700"
          )}
        />
        <div
          className={clsx(
            "absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform",
            checked && "translate-x-4"
          )}
        />
      </div>
      {(label || description) && (
        <div>
          {label && <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{label}</span>}
          {description && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>
          )}
        </div>
      )}
    </label>
  );
}
