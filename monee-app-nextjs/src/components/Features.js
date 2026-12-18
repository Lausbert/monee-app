import {
  PenLine, ChartColumn, Target, House, Wallet, ArrowLeftRight, Repeat,
  Shapes, Search, Globe, ArrowDownUp, MonitorSmartphone, LockKeyhole,
  CalendarDays, Forward, DoorOpen, ShieldCheck, Gift,
} from 'lucide-react';

const icons = {
  '✍️': PenLine, '📊': ChartColumn, '🎯': Target, '🏠': House, '➕': Wallet,
  '💸': ArrowLeftRight, '🔁': Repeat, '🗂️': Shapes, '🔍': Search, '🌍': Globe,
  '📤': ArrowDownUp, '🧩': MonitorSmartphone, '🔐': LockKeyhole, '🔒': LockKeyhole,
  '📅': CalendarDays, '🗓️': CalendarDays, '🔄': Forward, '🚪': DoorOpen,
  '🛡️': ShieldCheck, '🎉': Gift,
};

export default function Features({ translations }) {
  const features = translations.global.features ?? translations.features;
  return (
    <section className="container" id="features">
      <h2>{translations.global.features_label}</h2>
      <div className="features">
        {features.map(({ emoji, title, description }) => {
          const Icon = icons[emoji];
          return (
            <div className="feature" key={title}>
              <span aria-hidden="true">{Icon ? <Icon size={22} strokeWidth={1.8} /> : emoji}</span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
