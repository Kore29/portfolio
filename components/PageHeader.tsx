import FitTitle from "./FitTitle";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
}

export default function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <div className="pt-28 pb-12 w-full">
      <FitTitle>{title}</FitTitle>

      {subtitle && (
        <p className="mt-6 text-size-medium text-zinc-600 dark:text-zinc-400 font-sans tracking-wide text-left md:text-right max-w-full md:max-w-[50%] ml-auto">
          {subtitle}
        </p>
      )}
    </div>
  );
}
