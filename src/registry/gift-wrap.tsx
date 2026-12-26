"use client";
import * as React from "react";
import { Housing, useSetting } from "../lib/pocket-controls";

export type GiftWrapProps = {
  label?: string;
  message?: string;
  defaultOpen?: boolean;
  finish?:
    | "cherry"
    | "tangerine"
    | "lagoon"
    | "olive"
    | "ink"
    | "cobalt"
    | "plum"
    | "brass";
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
};
export default function GiftWrap({
  label = "A little something",
  message = "For you",
  defaultOpen = false,
  finish = "cherry",
  onOpenChange,
  open,
}: GiftWrapProps) {
  const [isOpen, set] = useSetting(open, defaultOpen, onOpenChange);
  return (
    <Housing
      finish={finish}
      name="gift-wrap"
      css={`
        [data-gift-wrap] {
          width: 245px;
          padding: 60px 10px 6px;
          perspective: 500px;
        }
        [data-gift-wrap] .gift {
          position: relative;
          width: 100%;
          height: 130px;
          transform-style: preserve-3d;
        }
        [data-gift-wrap] .base,
        [data-gift-wrap] .lid {
          position: absolute;
          inset: auto 6px 0;
          height: 100px;
          border-radius: 4px;
          background:
            linear-gradient(
              90deg,
              transparent 40%,
              #863f11 40%,
              #ffd86b 44%,
              #ffeb99 50%,
              #e69922 57%,
              #ad6015 60%,
              transparent 60%
            ),
            repeating-linear-gradient(45deg, #fff1 0 1px, transparent 1px 7px),
            var(--shell);
          box-shadow: var(--edge);
        }
        [data-gift-wrap] .base {
          display: grid;
          align-items: center;
          box-shadow:
            0 14px 13px #2b121270 inset,
            var(--edge);
        }
        [data-gift-wrap] b {
          display: block;
          justify-self: center;
          margin-top: 14px;
          transform: rotate(-5deg);
          padding: 8px 14px;
          max-width: 87%;
          font: italic 16px Georgia;
          background: #fff9e8;
          box-shadow: 0 2px 5px #0004;
        }
        [data-gift-wrap] .note {
          position: absolute;
          inset: 26px 16px auto;
          display: grid;
          place-items: center;
          height: 84px;
          background: linear-gradient(#fffef9, #faf1da);
          border: 1px solid #a49473;
          box-shadow: 0 4px 8px #24161552;
          border-radius: 3px;
          transition: transform 0.46s cubic-bezier(0.2, 1.35, 0.3, 1);
          padding: 0 12px 12px;
          font: italic 18px Georgia;
          line-height: 1.12;
          overflow: hidden;
        }
        [data-gift-wrap] .lid {
          inset: 7px 0 auto;
          height: 36px;
          transition:
            transform 0.44s,
            opacity 0.25s;
        }
        [data-gift-wrap] .lid i {
          position: absolute;
          bottom: 100%;
          right: 49%;
          height: 34px;
          width: 55px;
          border-radius: 70% 50% 0 70%;
          border: 8px solid #fabe43;
          background: #883e12;
          box-shadow:
            0 2px 4px #39180980,
            0 4px 2px #fae68c inset;
          transform-origin: center;
          transform: rotate(23deg);
        }
        [data-gift-wrap] i + i {
          translate: 86% 0;
          scale: -1 1;
          transform-origin: 50% 50%;
        }
        [data-gift-wrap] [aria-expanded="true"] .note {
          transform: translateY(-74px);
        }
        [data-gift-wrap] [aria-expanded="true"] .lid {
          transform: translate(5%, 55px) rotate(15deg) scale(0.85);
          opacity: 0;
        }
      `}
    >
      <button
        type="button"
        className="gift"
        aria-label={isOpen ? "Wrap gift" : "Unwrap gift"}
        aria-expanded={isOpen}
        onClick={() => set(!isOpen)}
      >
        <span className="note" aria-hidden={!isOpen}>
          {message}
        </span>
        <span className="base">
          <b className="pt-clip">{label}</b>
        </span>
        <span className="lid">
          <i />
          <i />
        </span>
      </button>
    </Housing>
  );
}
