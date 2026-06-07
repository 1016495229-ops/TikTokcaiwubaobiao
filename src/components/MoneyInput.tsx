import { NumberInput } from "./NumberInput";

export function MoneyInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return <NumberInput label={label} value={value} onChange={onChange} />;
}
