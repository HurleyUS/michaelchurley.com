import { cn } from "@/lib/utils";

export function ContainerBoxed({
  children,
  props,
  propsInner,
}: {
  children: React.ReactNode;
  props?: React.HTMLAttributes<HTMLDivElement>;
  propsInner?: {
    className?: string;
  } & Partial<React.HTMLAttributes<HTMLDivElement>>;
}) {
  const { className: outerClassName, ...outerRest } = props ?? {};
  const { className: innerClassName, ...innerRest } = propsInner ?? {};

  return (
    <div
      className={cn(
        "flex flex-col items-stretch justify-start gap-md p-md w-full max-w-[1170px] mx-auto",
        outerClassName,
      )}
      {...outerRest}
    >
      <div
        className={cn(
          "flex flex-col items-stretch justify-start",
          !innerClassName && "gap-md",
          innerClassName,
        )}
        {...innerRest}
      >
        {children}
      </div>
    </div>
  );
}

export function ContainerBoxedCenter({
  children,
  props,
  propsInner,
}: {
  children: React.ReactNode;
  props?: React.HTMLAttributes<HTMLDivElement>;
  propsInner?: {
    className?: string;
  } & Partial<React.HTMLAttributes<HTMLDivElement>>;
}) {
  const { className: outerClassName, ...outerRest } = props ?? {};
  const { className: innerClassName, ...innerRest } = propsInner ?? {};

  return (
    <div
      className={cn(
        "flex flex-col items-stretch lg:items-center justify-center gap-md p-md w-full max-w-[1170px] mx-auto",
        outerClassName,
      )}
      {...outerRest}
    >
      <div
        className={cn(
          "flex flex-col items-stretch justify-center",
          !innerClassName && "lg:items-center gap-md",
          innerClassName,
        )}
        {...innerRest}
      >
        {children}
      </div>
    </div>
  );
}
