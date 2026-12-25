import { forwardRef } from "react";

export const ScreenContainer = forwardRef(
  (
    {
      children,
      className = "",
      backgroundVariant = "default",
      showBackground = true,
      ...props
    },
    ref,
  ) => {
    const backgrounds = {
      default: "bg-gradient-to-b from-slate-900 via-slate-950 to-black",
      morning: "bg-gradient-to-b from-sky-400 via-cyan-300 to-sky-500",
      midnight: "bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-950",
      evening: "bg-gradient-to-b from-orange-400 via-red-400 to-purple-600",
      menu: "bg-gradient-to-b from-slate-900 via-purple-950/50 to-slate-950",
      home: "",
    };

    return (
      <div
        ref={ref}
        className={`
        min-h-dvh w-full flex flex-col
        ${showBackground ? backgrounds[backgroundVariant] : ""}
        ${className}
      `}
        {...props}
      >
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-4 safe-area-inset">
          {children}
        </div>
      </div>
    );
  },
);

ScreenContainer.displayName = "ScreenContainer";
