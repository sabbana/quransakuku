import type { ReactNode } from "react";

export type ContentAvailabilityProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export function ContentAvailability({ title, description, action }: ContentAvailabilityProps) {
  return (
    <section className="qs-availability" role="status" aria-live="polite">
      <h3>{title}</h3>
      <p>{description}</p>
      {action ? <div>{action}</div> : null}
    </section>
  );
}
