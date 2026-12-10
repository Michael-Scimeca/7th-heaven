"use client";

import React, { useId } from "react";

type FieldShellProps = {
  label: React.ReactNode;
  required?: boolean;
  help?: React.ReactNode;
  error?: React.ReactNode;
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => React.ReactNode;
  className?: string;
};

/**
 * Wraps a control with its label, help text and error, and wires up the
 * aria-describedby / aria-invalid plumbing so each control doesn't repeat it.
 */
export function Field({ label, required, help, error, children, className }: FieldShellProps) {
  const id = useId();
  const helpId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [helpId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`shu-field${error ? " shu-field--invalid" : ""}${className ? ` ${className}` : ""}`}>
      <label className="shu-label" htmlFor={id}>
        {label}
        {required ? <span className="shu-label__req" aria-hidden="true"> *</span> : null}
      </label>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {help ? (
        <span className="shu-help" id={helpId}>
          {help}
        </span>
      ) : null}
      {error ? (
        <span className="shu-error" id={errorId} role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "className"> & {
  label: React.ReactNode;
  help?: React.ReactNode;
  error?: React.ReactNode;
  className?: string;
};

export function TextField({ label, help, error, className, required, ...rest }: InputProps) {
  return (
    <Field label={label} help={help} error={error} required={required} className={className}>
      {({ id, describedBy, invalid }) => (
        <input
          {...rest}
          id={id}
          required={required}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          className="shu-input"
        />
      )}
    </Field>
  );
}

type TextAreaProps = Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "className"> & {
  label: React.ReactNode;
  help?: React.ReactNode;
  error?: React.ReactNode;
  className?: string;
};

export function TextArea({ label, help, error, className, required, ...rest }: TextAreaProps) {
  return (
    <Field label={label} help={help} error={error} required={required} className={className}>
      {({ id, describedBy, invalid }) => (
        <textarea
          {...rest}
          id={id}
          required={required}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          className="shu-textarea"
        />
      )}
    </Field>
  );
}

type SelectProps = Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "className"> & {
  label: React.ReactNode;
  help?: React.ReactNode;
  error?: React.ReactNode;
  options: Array<{ value: string; label: string }>;
  placeholder?: string;
  className?: string;
};

export function Select({
  label,
  help,
  error,
  options,
  placeholder,
  className,
  required,
  ...rest
}: SelectProps) {
  return (
    <Field label={label} help={help} error={error} required={required} className={className}>
      {({ id, describedBy, invalid }) => (
        <select
          {...rest}
          id={id}
          required={required}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          className="shu-select"
          defaultValue={rest.defaultValue ?? (placeholder ? "" : undefined)}
        >
          {placeholder ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

type CheckProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "className" | "type"> & {
  label: React.ReactNode;
  className?: string;
};

export function Checkbox({ label, className, ...rest }: CheckProps) {
  return (
    <label className={`shu-check${className ? ` ${className}` : ""}`}>
      <input type="checkbox" {...rest} />
      <span className="shu-check__box" aria-hidden="true" />
      <span>{label}</span>
    </label>
  );
}

export function Radio({ label, className, ...rest }: CheckProps) {
  return (
    <label className={`shu-check${className ? ` ${className}` : ""}`}>
      <input type="radio" {...rest} />
      <span className="shu-check__box shu-check__box--round" aria-hidden="true" />
      <span>{label}</span>
    </label>
  );
}
