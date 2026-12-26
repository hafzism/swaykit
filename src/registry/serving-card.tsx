"use client";
import * as React from "react";
import {
  Folio,
  type FolioProps,
  useFolio,
  clampTo,
  ticks,
  FolioStep,
} from "../lib/folio";

export type ServingCardProps = FolioProps<number> & {
  foods?: string;
  amounts?: string;
};
export default function ServingCard(props: ServingCardProps) {
  const {
    label = "Pancakes",
    finish = "pine",
    disabled,
    foods = "Flour,Milk,Butter",
    amounts = "60,80,8",
  } = props;
  const [entry, update, field] = useFolio(props, 4);
  const n = clampTo(entry, 16, 1);

  return (
    <Folio
      kind="serving-card"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .recipe {
          margin-inline: 6px;
          transform: rotate(-2deg);
          background:
            repeating-linear-gradient(
              0deg,
              transparent 0 24px,
              #606a7621 24px 25px
            ),
            #fffbed;
          border-radius: 3px;
          box-shadow:
            0 1px 2px #0003,
            3px 5px #fefaec,
            6px 8px 8px #0003;
          padding: 16px;
        }
        & h3 {
          font: italic 26px Georgia;
          margin: 0 0 10px;
          color: var(--fd);
        }
        & .line {
          height: 25px;
          font: 15px Georgia;
        }
        & .step {
          margin: 14px 0 4px;
        }
      `}
    >
      {field}
      <div className="recipe">
        <h3 className="f-cut">{label}</h3>
        {ticks(3).map((i) => (
          <div key={i} className="line f-row">
            <span className="f-cut">
              {foods.split(",")[i] || "Item " + (i + 1)}
            </span>
            <b>{n * (Number(amounts.split(",")[i]) || 0)}g</b>
          </div>
        ))}
        <div className="step">
          <FolioStep
            label="servings"
            min={1}
            value={n}
            max={16}
            change={update}
          >
            <b>{n} servings</b>
          </FolioStep>
        </div>
      </div>
    </Folio>
  );
}
