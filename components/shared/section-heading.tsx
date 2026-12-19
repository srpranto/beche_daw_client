import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({ title, description, align = "center", className }: SectionHeadingProps) {
  return (
    <div className={cn("max-w-2xl space-y-3", align === "center" ? "mx-auto text-center" : "text-left", className)}>
      <h2 className="font-display text-4xl leading-[1.08] font-bold tracking-tight text-ink sm:text-[2.75rem]">{title}</h2>
      {description ? <p className="text-muted-foreground text-base leading-relaxed sm:text-lg">{description}</p> : null}
    </div>
  );
}
