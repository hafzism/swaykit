"use client";
import * as React from "react";
import {
  KitPanel,
  useEntry,
  type KitProps,
  bound,
  sequence,
} from "../lib/kit-panel";

export type AngleSquareProps = KitProps<number> & { radians?: boolean };
export default function AngleSquare(props: AngleSquareProps) {
  const {
    label = "Protractor",
    finish = "porcelain",
    defaultValue = 60,
    radians = false,
  } = props;
  const [entry, update, field] = useEntry(props, defaultValue);

  const a = bound(Math.round(entry), 0, 180);
  function angle(e: React.PointerEvent<SVGSVGElement>) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      e.currentTarget.getScreenCTM()?.inverse(),
    );
    update(
      Math.round(
        (Math.atan2(Math.max(0, 128 - p.y), p.x - 130) * 180) / Math.PI,
      ),
    );
  }

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="angle-square"
      accent="#8fefce"
    >
      {field}

      <svg
        aria-hidden="true"
        viewBox="0 0 260 140"
        style={{
          width: "100%",
          display: "block",
          touchAction: "none",
          cursor: "crosshair",
        }}
        onPointerDown={(e) => {
          if (props.disabled || e.button || !e.isPrimary) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          angle(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) angle(e);
        }}
      >
        <path
          d="M8 128a122 122 0 0 1 244 0Z"
          fill="#fff2c3"
          stroke="#131313"
          strokeWidth="2"
        />
        {sequence(37).map((i) => (
          <g key={i} transform={"rotate(" + -5 * i + " 130 128)"}>
            <path d={"M250 128h-" + (i % 3 === 0 ? 15 : 8)} stroke="#221905" />
          </g>
        ))}
        <path
          d="M130 128h115"
          stroke="#dc3523"
          strokeWidth="5"
          transform={"rotate(" + -a + " 130 128)"}
        />
        <circle cx={130} cy={128} r="7" fill="#bb442a" stroke="#292929" />
      </svg>
      <div className="kt-row">
        <input
          aria-label="Angle"
          type="range"
          max={180}
          value={a}
          onChange={(e) => update(Number(e.target.value))}
          style={{ accentColor: "#cc392b" }}
        />
        <output className="kt-screen" style={{ flex: "0 0 auto" }}>
          {radians ? ((a * Math.PI) / 180).toFixed(3) + " rad" : a + "°"}
        </output>
      </div>
    </KitPanel>
  );
}
