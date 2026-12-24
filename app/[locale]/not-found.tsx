import { useTranslations } from "next-intl";
import PageHeader from "@/components/PageHeader";
import TransitionLink from "@/components/TransitionLink";

export default function NotFound() {
  const t = useTranslations("NotFound");

  return (
    <main className="min-h-screen">
      <PageHeader title={t("title")} subtitle={t("text")} />
      <TransitionLink href="/work" className="text-size-medium underline underline-offset-8 hover:text-zinc-400 transition-colors">
        {t("link")}
      </TransitionLink>
    </main>
  );
}
