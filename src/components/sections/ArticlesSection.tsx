import { ArrowUpRight, Calendar } from "lucide-react";
import rawArticlesSnapshot from "@/data/medium-articles.json";
import type { ArticleFeedSnapshot } from "@/types/portfolio";

const articlesSnapshot: ArticleFeedSnapshot = rawArticlesSnapshot;

// Formatea fechas ISO de forma determinista en tiempo de compilación (UTC español)
function formatArticleDate(dateInput: string): string {
  const parsedTime = Date.parse(dateInput);
  if (Number.isNaN(parsedTime)) {
    return "";
  }

  return new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(parsedTime));
}

// Sección de artículos recientes de Medium pre-renderizada desde el snapshot JSON
export default function ArticlesSection() {
  return (
    <section
      id="articles"
      className="border-t border-border-subtle/80 py-16 sm:py-20"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold tracking-wider text-accent-primary uppercase">
            Publicaciones en Medium
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            Artículos Recientes
          </h2>
        </div>

        <a
          href={articlesSnapshot.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-border-subtle bg-bg-surface px-5 py-2.5 text-sm font-semibold text-text-primary transition hover:border-accent-primary/60 hover:bg-bg-elevated"
        >
          <span>Ver todos mis artículos</span>
          <ArrowUpRight className="h-4 w-4 text-text-muted" aria-hidden="true" />
        </a>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {articlesSnapshot.articles.map((article) => {
          const formattedDate = formatArticleDate(article.publishedAt);

          return (
            <a
              key={article.guid}
              href={article.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-bg-surface p-5 transition hover:border-accent-primary/50 hover:bg-bg-elevated/40"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base font-bold leading-snug text-text-primary transition group-hover:text-accent-primary">
                    {article.title}
                  </h3>
                  <ArrowUpRight
                    className="mt-0.5 h-4 w-4 shrink-0 text-text-muted transition group-hover:text-accent-primary"
                    aria-hidden="true"
                  />
                </div>

                {formattedDate && (
                  <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-text-muted">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <time dateTime={article.publishedAt}>{formattedDate}</time>
                  </p>
                )}
              </div>

              {article.categories.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {article.categories.map((category) => (
                    <li
                      key={`${article.guid}-${category}`}
                      className="rounded-md bg-bg-elevated px-2.5 py-0.5 font-mono text-[11px] font-medium text-text-muted"
                    >
                      {category}
                    </li>
                  ))}
                </ul>
              )}
            </a>
          );
        })}
      </div>
    </section>
  );
}
