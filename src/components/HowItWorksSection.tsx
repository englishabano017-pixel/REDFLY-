import { FileEdit, LayoutGrid, MessageCircle, Sparkles } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    title: 'Choose Your Design',
    description:
      'Browse 30 unique Hindu and Muslim wedding invitation designs and explore each full-screen interactive demo.',
    Icon: LayoutGrid,
  },
  {
    number: '02',
    title: 'Fill In Your Wedding Details',
    description:
      'Share couple names, family details, wedding dates, venue address, Google Maps link, and celebration schedule.',
    Icon: FileEdit,
  },
  {
    number: '03',
    title: 'Send Your Order On WhatsApp',
    description:
      'Our form formats your entire wedding brief cleanly so you can send your order directly on WhatsApp in one tap.',
    Icon: MessageCircle,
  },
  {
    number: '04',
    title: 'Receive Your Digital Invitation',
    description:
      'Receive your personalized luxury digital wedding invitation ready to share lovingly with every guest.',
    Icon: Sparkles,
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="py-16 sm:py-24 border-b"
      style={{ borderColor: 'var(--rf-border)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <p
            className="text-xs tracking-[0.18em] uppercase font-medium mb-3"
            style={{ color: 'var(--rf-accent)' }}
          >
            Simple Ordering Process
          </p>
          <h2
            className="font-display font-semibold text-balance leading-[1.1]"
            style={{
              color: 'var(--rf-primary)',
              fontSize: 'clamp(2rem, 3.6vw, 3rem)',
            }}
          >
            How It Works
          </h2>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Desktop hairline connector */}
          <div
            className="hidden lg:block absolute top-6 left-10 right-10 h-px pointer-events-none"
            style={{ backgroundColor: 'var(--rf-border)' }}
            aria-hidden="true"
          />

          {STEPS.map((step) => {
            const Icon = step.Icon;
            return (
              <div key={step.number} className="relative flex flex-col">
                <div
                  className="relative z-10 w-12 h-12 flex items-center justify-center border mb-6"
                  style={{
                    backgroundColor: 'var(--rf-bg)',
                    borderColor: 'var(--rf-accent)',
                    color: 'var(--rf-primary)',
                  }}
                >
                  <Icon className="w-5 h-5" strokeWidth={1.6} />
                </div>

                <span
                  className="text-xs font-medium tracking-[0.16em] uppercase tabular-nums mb-2"
                  style={{ color: 'var(--rf-accent)' }}
                >
                  Step {step.number}
                </span>

                <h3
                  className="font-display text-2xl font-semibold leading-snug"
                  style={{ color: 'var(--rf-primary)' }}
                >
                  {step.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed" style={{ color: 'var(--rf-muted)' }}>
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
