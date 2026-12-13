import type { ReactNode } from "react";
import Breadcrumbs from "./Breadcrumbs";
import Footer from "./Footer";
import Header from "./Header";

export default function SimplePage({
  title,
  badge,
  description,
  children,
}: {
  title: string;
  badge: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <>
      <Header variant="light" />
      <main className="wrap py-10">
        <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: title }]} />
        <header className="mb-8 rounded-3xl bg-[#07190f] p-7 text-white sm:p-10">
          <span className="inline-block rounded-full bg-[#a3e635] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#07190f]">
            {badge}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-emerald-100/85">{description}</p>
        </header>
        <div className="prose-ctc mx-auto max-w-4xl">{children}</div>
      </main>
      <Footer />
    </>
  );
}
