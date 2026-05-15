import * as React from "react";
import { cn } from "@/lib/utils";

const labelVariants = {
  variant: {
    default: "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
  },
};

export interface LabelProps
  extends React.LabelHTMLAttributes<HTMLLabelElement> {
  variant?: keyof typeof labelVariants.variant;
}

const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, variant = "default", ...props }, ref) => {
    return (
      <label
        ref={ref}
        className={cn(labelVariants.variant[variant], className)}
        {...props}
      />
    );
  }
);
Label.displayName = "Label";

export { Label };
