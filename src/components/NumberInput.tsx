import { TextInput } from "./TextInput";

export function NumberInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <TextInput
      label={label}
      type="number"
      value={value}
      onChange={(nextValue) => onChange(Number(nextValue) || 0)}
    />
  );
}
