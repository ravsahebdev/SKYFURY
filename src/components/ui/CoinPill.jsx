export function CoinPill({
  coins,
  bg = "bg-dark-surface-container-lowest/90", // pill ka background (page ke hisaab se badal sakte ho)
  className = "", // position badalni ho to
}) {
  return (
    <div
      role="status"
      aria-label={`Coin balance ${coins}`}
      className={`specular-card absolute right-3 top-3 z-10 inline-flex h-10 items-center gap-2 rounded-full border border-gold-core/60 pl-2.5 pr-3.5 backdrop-blur-md ${bg} ${className}`}
    >
      <img
        src="/assets/images/coins/coin.png"
        alt="Coins"
        draggable="false"
        className="h-5 w-5 object-contain drop-shadow-[0_0_6px_rgba(255,184,0,0.6)]"
      />
      <span className="font-spacemono text-mono-md tabular-nums text-dark-on-surface">
        {coins}
      </span>
    </div>
  );
}
