"use client";

import { useRef, useState, type FormEvent } from "react";
import { ApiError, toErrorMessage } from "@/lib/api";

type Values = Record<string, string>;
type Errors<V> = Partial<Record<keyof V, string>>;

type Options<V extends Values> = {
  initial: V;
  validate?: (values: V) => Errors<V>;
  onSubmit: (values: V) => Promise<void>;
};

export type FieldBinding = {
  name: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  onBlur: () => void;
};

function focusField(form: HTMLFormElement, name: string) {
  const control = form.elements.namedItem(name);
  if (control instanceof HTMLElement) control.focus();
}

/**
 * フォームの入力・検証・送信をまとめる。
 * 項目名を API のキー(snake_case)に合わせておくと、422 の details がその項目の下に出る。
 */
export function useForm<V extends Values>({ initial, validate, onSubmit }: Options<V>) {
  const [values, setValues] = useState(initial);
  const [touched, setTouched] = useState<Partial<Record<keyof V, boolean>>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<Errors<V>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const isSending = useRef(false);

  const clientErrors: Partial<Record<string, string>> = validate?.(values) ?? {};

  function setValue(name: keyof V & string, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setServerErrors((current) => ({ ...current, [name]: undefined }));
  }

  function field(name: keyof V & string): FieldBinding {
    const isVisible = isSubmitted || touched[name];
    return {
      name,
      value: values[name],
      error: serverErrors[name] ?? (isVisible ? clientErrors[name] : undefined),
      onChange: (value) => setValue(name, value),
      onBlur: () => setTouched((current) => ({ ...current, [name]: true })),
    };
  }

  function reset(next: V = initial) {
    setValues(next);
    setTouched({});
    setIsSubmitted(false);
    setServerErrors({});
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (isSending.current) return;
    setIsSubmitted(true);
    setFormError(null);

    const firstInvalid = Object.keys(values).find((name) => clientErrors[name]);
    if (firstInvalid) {
      focusField(form, firstInvalid);
      return;
    }

    isSending.current = true;
    setIsPending(true);
    try {
      await onSubmit(values);
    } catch (error) {
      const details = error instanceof ApiError ? error.details : [];
      const known = details.filter((detail) => detail.field in values);
      setServerErrors(
        Object.fromEntries(known.map((d) => [d.field, d.reason])) as Errors<V>,
      );
      // 項目の下に出せたときは、同じ内容をフォーム全体のエラーとして重ねない
      if (known.length === 0) setFormError(toErrorMessage(error));
      // 画面を見ていなくても気づけるよう、エラー文が付いた欄へ移して読み上げさせる
      else requestAnimationFrame(() => focusField(form, known[0].field));
    } finally {
      isSending.current = false;
      setIsPending(false);
    }
  }

  return { values, setValue, field, reset, handleSubmit, isPending, formError };
}
