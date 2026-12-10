import React from "react";
import {
  SlidersHorizontal,
  Check,
  GraduationCap,
  Briefcase,
  RefreshCcw,
} from "lucide-react";

import type { Dataset, Key, Weights } from "../engine";

// The left panel displays preferences. App owns the values; these callbacks
// send user changes back to App, which recalculates the ranking.
interface Props {
  profile: string;
  weights: Weights;
  total: number;
  target: number;
  budget: string;
  activeKeys: Key[];
  data: Dataset;
  isCity: boolean;
  chooseProfile: (profile: string) => void;
  setTarget: React.Dispatch<React.SetStateAction<number>>;
  setBudget: React.Dispatch<React.SetStateAction<string>>;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  setOnlySaved: React.Dispatch<React.SetStateAction<boolean>>;
  setWeights: React.Dispatch<React.SetStateAction<Weights>>;
}
export function PreferencesPanel({
  profile,
  weights,
  total,
  target,
  budget,
  activeKeys,
  data,
  isCity,
  chooseProfile,
  setTarget,
  setBudget,
  setSearch,
  setOnlySaved,
  setWeights,
}: Props) {
  return (
    <aside className="preferences">
      <div className="sectionHead">
        <h2>
          <SlidersHorizontal size={18} /> Make it yours
        </h2>
        <button
          aria-label="Reset preferences"
          className="iconButton"
          onClick={() => {
            chooseProfile("student");
            setTarget(15);
            setBudget("1000");
            setSearch("");
            setOnlySaved(false);
          }}
        >
          <RefreshCcw size={16} />
        </button>
      </div>
      <label className="fieldLabel">I’m planning to</label>
      <div className="profiles">
        {(
          [
            ["student", "Study", GraduationCap],
            ["relocation", "Relocation", Briefcase],
          ] as [string, string, typeof GraduationCap][]
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            className={profile === id ? "selected" : ""}
            aria-pressed={profile === id}
            onClick={() => chooseProfile(id)}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </div>
      <p className="modeNote">
        {isCity
          ? "Find a city to live in. Rankings use city employment and local weather."
          : "Find a country to study in, including an Erasmus exchange."}
      </p>
      <div className="divider" />
      <h3>What matters most?</h3>
      <p className="muted">Your priorities shape every match.</p>
      {activeKeys.map((criterion) => (
        <div className="slider" key={criterion}>
          <label htmlFor={criterion}>
            {data.criteria[criterion].label}
            <b>{total ? Math.round((weights[criterion] / total) * 100) : 0}%</b>
          </label>
          <input
            id={criterion}
            type="range"
            min="0"
            max="100"
            value={weights[criterion]}
            onChange={(event) =>
              setWeights({ ...weights, [criterion]: +event.target.value })
            }
          />
        </div>
      ))}
      <div className="divider" />
      <label className="fieldLabel" htmlFor="temperature">
        Preferred annual temperature <b>{target}°C</b>
      </label>
      <input
        id="temperature"
        type="range"
        min="0"
        max="25"
        value={target}
        onChange={(event) => setTarget(+event.target.value)}
      />
      <div className="rangeLabels">
        <span>Cool & crisp</span>
        <span>Warm & sunny</span>
      </div>
      <label className="fieldLabel budget" htmlFor="budget">
        Monthly budget note (€)
      </label>
      <input
        id="budget"
        type="number"
        min="0"
        max="100000"
        value={budget}
        onChange={(event) => setBudget(event.target.value)}
      />
      <p className="fine">
        For your planning only. Price indices cannot determine whether your budget
        covers actual living costs.
      </p>
      <div className="privacy">
        <Check size={16} /> Preferences stay in this browser.
      </div>
    </aside>
  );
}
