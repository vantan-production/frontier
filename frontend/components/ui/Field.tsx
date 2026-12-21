import { useId, type ComponentProps, type ReactNode } from "react";
import type { FieldBinding } from "@/hooks/useForm";
import { cn } from "@/lib/cn";

/** 文字は16px。これより小さいと iPhone の Safari が入力時に画面を拡大する */
export const CONTROL_CLASS =
  "min-h-11 w-full rounded-sm border border-line-strong bg-canvas px-3 py-2 text-base text-ink transition-colors duration-150 placeholder:text-ink-muted focus:border-accent aria-invalid:border-danger disabled:opacity-60 sm:min-h-10 sm:text-sm";

type CommonProps = {
  label: string;
  field: FieldBinding;
  hint?: ReactNode;
  required?: boolean;
};

type WrapperProps = Omit<CommonProps, "field"> & {
  id: string;
  error?: string;
  children: ReactNode;
};

function FieldWrapper({ id, label, hint, required, error, children }: WrapperProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-ink-sub">
        {label}
        {required && <span className="ml-1.5 text-danger">必須</span>}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function controlProps(id: string, { field, hint, required }: Omit<CommonProps, "label">) {
  const describedBy = cn(hint ? `${id}-hint` : null, field.error && `${id}-error`);
  return {
    id,
    name: field.name,
    value: field.value,
    onBlur: field.onBlur,
    "aria-required": required,
    "aria-invalid": Boolean(field.error),
    "aria-describedby": describedBy || undefined,
  };
}

type TextFieldProps = CommonProps &
  Pick<ComponentProps<"input">, "type" | "placeholder" | "autoComplete" | "inputMode" | "max">;

export function TextField({ label, field, hint, required, ...inputProps }: TextFieldProps) {
  const id = useId();
  return (
    <FieldWrapper id={id} label={label} hint={hint} required={required} error={field.error}>
      <input
        {...inputProps}
        {...controlProps(id, { field, hint, required })}
        onChange={(event) => field.onChange(event.target.value)}
        className={CONTROL_CLASS}
      />
    </FieldWrapper>
  );
}

type TextAreaFieldProps = CommonProps & Pick<ComponentProps<"textarea">, "placeholder" | "rows">;

export function TextAreaField({
  label,
  field,
  hint,
  required,
  rows = 4,
  placeholder,
}: TextAreaFieldProps) {
  const id = useId();
  return (
    <FieldWrapper id={id} label={label} hint={hint} required={required} error={field.error}>
      <textarea
        {...controlProps(id, { field, hint, required })}
        rows={rows}
        placeholder={placeholder}
        onChange={(event) => field.onChange(event.target.value)}
        className={cn(CONTROL_CLASS, "resize-y")}
      />
    </FieldWrapper>
  );
}

type SelectFieldProps = CommonProps & { children: ReactNode; disabled?: boolean };

export function SelectField({
  label,
  field,
  hint,
  required,
  disabled,
  children,
}: SelectFieldProps) {
  const id = useId();
  return (
    <FieldWrapper id={id} label={label} hint={hint} required={required} error={field.error}>
      <select
        {...controlProps(id, { field, hint, required })}
        disabled={disabled}
        onChange={(event) => field.onChange(event.target.value)}
        className={CONTROL_CLASS}
      >
        {children}
      </select>
    </FieldWrapper>
  );
}
