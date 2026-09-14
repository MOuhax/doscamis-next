interface TimeDisplayProps {
  value: number;
  label: string;
}

const TimeDisplay = ({ value, label }: TimeDisplayProps) => (
  <div className="text-center">
    <span className="flex items-center justify-center w-16 h-16 mb-2 text-2xl font-bold rounded-xl bg-white/10 backdrop-blur-sm text-white font-display lg:w-20 lg:h-20 lg:text-3xl">
      {value < 10 ? `0${value}` : value}
    </span>
    <span className="text-xs font-medium tracking-wider uppercase text-white/60">
      {label}
    </span>
  </div>
);

export default TimeDisplay;
