import { Controller } from "react-hook-form";
import type { Control, FieldPath, FieldValues } from "react-hook-form";
import type { InputHTMLAttributes } from "react";
import { Input } from "@/shared/components/ui";

interface RHFInputProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> extends Omit<InputHTMLAttributes<HTMLInputElement>, "name"> {
  control: Control<TFieldValues>;
  name: TName;
  label?: string;
}

export function RHFInput<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({ control, name, label, ...inputProps }: RHFInputProps<TFieldValues, TName>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Input
          {...inputProps}
          {...field}
          id={inputProps.id ?? name}
          label={label}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}
