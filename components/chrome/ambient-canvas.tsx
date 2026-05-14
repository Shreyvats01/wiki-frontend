export function AmbientCanvas() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="noise absolute inset-0" />
      <div
        className="absolute left-1/2 top-[-18rem] h-[42rem] w-[58rem] -translate-x-1/2 rounded-full bg-[rgba(94,106,210,0.22)] blur-[160px]"
        style={{ animation: "float 12s ease-in-out infinite" }}
      />
      <div
        className="absolute left-[-12rem] top-28 h-[28rem] w-[28rem] rounded-full bg-[rgba(72,153,255,0.14)] blur-[140px]"
        style={{ animation: "float 10s ease-in-out infinite" }}
      />
      <div
        className="absolute right-[-12rem] top-16 h-[28rem] w-[30rem] rounded-full bg-[rgba(160,104,255,0.14)] blur-[150px]"
        style={{ animation: "float 13s ease-in-out infinite" }}
      />
      <div className="absolute inset-x-0 bottom-[-16rem] mx-auto h-[24rem] w-[42rem] rounded-full bg-[rgba(94,106,210,0.12)] blur-[140px]" />
    </div>
  );
}
