import { useId } from "react";

import { CopyButton } from "@/components/copy-button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}

/** An AI result the user can edit and copy. */
export function EditableOutput({ label, value, onChange, rows = 6 }: Props) {
  const id = useId();
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <Label htmlFor={id} className="truncate text-sm font-semibold">
          {label}
        </Label>
        <CopyButton text={value} />
      </div>
      <Textarea
        id={id}
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        className="resize-y bg-card text-sm leading-relaxed"
      />
    </div>
  );
}
