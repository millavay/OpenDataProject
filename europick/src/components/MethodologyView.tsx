import { ArrowUpRight, BookOpen } from "lucide-react";

import type { Dataset, Key } from "../engine";

// This page explains the current model and shows source metadata from JSON.
// Changing its text does not change the algorithm in engine.ts.
interface Props {
  data: Dataset;
  activeKeys: Key[];
  isCity: boolean;
}
export function MethodologyView({ data, activeKeys, isCity }: Props) {
  return (
    <section className="method">
      <div className="methodIntro">
        <BookOpen size={28} />
        <h2>A simple model. An explainable match.</h2>
        <p>
          Europick uses the Weighted Sum Model (WSM). Every criterion becomes a score
          from 0 to 1, then we multiply by your normalized priorities and add the
          contributions.
        </p>
        <div className="formula">Score = 100 × Σ (weight × normalized value)</div>
        <p>
          Prices, unemployment, and housing overburden are cost criteria: (maximum −
          value) / (maximum − minimum). Study uses the full 16-country dataset;
          Relocation uses the 38-city dataset with city unemployment and local
          weather only. National prices and housing scores are never copied into city
          scores. Bounds use the complete dataset for the current mode, so searching
          or saving does not change your score. Constant criteria receive 1 for every
          destination.
        </p>
        <p>
          Climate fit = max(0, 1 − |temperature − your preference| / 20). The 20°C
          distance is an explicit design choice. Weights are divided by their sum;
          all-zero weights require correction. Missing active criteria exclude a
          country from ranking rather than inventing values. Ties sort
          alphabetically.
        </p>
        <h3>Profiles are starting points, not scientific truths</h3>
        <p>
          Study: 40 / 10 / 30 / 20 (affordability / employment / housing / climate).
          Relocation: 70 / 30 (city employment / climate). Erasmus study exchanges
          are included within Study, not a separate scoring category. Change any
          priority to test how sensitive your result is.
        </p>
      </div>
      <div className="sources">
        {activeKeys.map((criterion) => (
          <article key={criterion}>
            <span className="eyebrow">
              {data.criteria[criterion].source} · {data.criteria[criterion].year}
            </span>
            <h3>{data.criteria[criterion].stat}</h3>
            <p>{data.criteria[criterion].description}</p>
            <a href={data.criteria[criterion].url} target="_blank" rel="noreferrer">
              View source dataset <ArrowUpRight size={15} />
            </a>
          </article>
        ))}
      </div>
      <article className="limitations">
        <h2>What these numbers can’t tell you</h2>
        <p>
          National averages hide regional differences. Study ranks countries.
          Relocation ranks cities using available local indicators. City and
          greater-city boundaries differ; the exact Eurostat geography appears in the
          detail view. Scores from the two modes are not comparable. Your
          nationality, visa, language, course, salary and local housing market may
          change what is possible. Study includes Erasmus exchanges but does not
          measure exchange places, partner agreements or grant eligibility. Study
          statistics describe national conditions, not a student-specific cost
          survey.
        </p>
        <p>
          Comparable student expenses, tuition fees, Erasmus flows, city rents, air
          quality and public transport are not yet integrated. Recent city
          air-quality observations were absent in the inspected extract; rental units
          and coverage need validation. Missing city unemployment is not imputed;
          cities are unranked while Employment has positive weight. They are not
          silently replaced by invented scores. Budget is a private planning note and
          does not filter destinations.
        </p>
        <p>
          Eurostat flags are retained; “d” means definition differs. Spain and France
          unemployment values carry this flag. Check the source metadata before
          treating fine ranking differences as meaningful.
        </p>
        <p>
          Retrieved {new Date(data.retrievedAt).toLocaleDateString("en-GB")}.
          Eurostat reuse is subject to the European Commission reuse policy. Weather
          data: Open-Meteo, ERA5 / Copernicus, CC BY 4.0. Map: Natural Earth
          public-domain boundaries via datasets/geo-countries; simplified for
          display.
        </p>
        <div className="sourceLinks">
          <a href="https://ec.europa.eu/eurostat/about-us/policies/copyright">
            Eurostat reuse policy ↗
          </a>
          <a href="https://open-meteo.com/en/terms">Weather terms ↗</a>
          <a href="https://database.eurostudent.eu/">EUROSTUDENT ↗</a>
          <a href="https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students/studying-abroad">
            Erasmus guidance ↗
          </a>
          <a href="https://eurydice.eacea.ec.europa.eu/">Eurydice ↗</a>
          <a href={isCity ? "/data/cities.json" : "/data/countries.json"} download>
            Download clean dataset ↓
          </a>
        </div>
      </article>
    </section>
  );
}
