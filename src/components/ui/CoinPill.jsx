export function CoinPill({
  coins,
  bg = "bg-gradient-to-b from-slate-800 to-slate-950", // pill ke andar ka background
  className = "", // position badalni ho to
}) {
  return (
    <div
      className={`absolute right-3 top-3 z-10 rounded-full bg-linear-to-b from-yellow-200 via-amber-400 to-amber-700 p-[1.5px] shadow-[0_4px_14px_rgba(0,0,0,0.5)] ${className}`}
    >
      <div
        className={`flex items-center gap-2 rounded-full py-1 pl-2.5 pr-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] ${bg}`}
      >
        <span className="text-lg leading-none drop-shadow-[0_0_6px_rgba(251,191,36,0.7)]">
          <img
            src="/assets/images/coins/coin.png"
            alt="Coins"
            className="h-4.5 w-4.5 object-contain"
          />
        </span>
        <span className="bg-linear-to-b from-yellow-100 to-amber-400 bg-clip-text text-base font-extrabold tabular-nums tracking-wide text-transparent">
          {coins}
        </span>
      </div>
    </div>
  );
}
