import type { MeasurementUnit } from "@/shared/types/user";

const CM_PER_METER = 100;
const CM_PER_FOOT = 30.48;
const SQ_CM_PER_SQ_M = 10000;
const SQ_M_PER_SQ_FT = 0.09290304;

export function cmToUnit(cm: number, unit: MeasurementUnit): number {
  switch (unit) {
    case "cm":
      return cm;
    case "m":
      return cm / CM_PER_METER;
    case "ft":
      return cm / CM_PER_FOOT;
  }
}

export function unitToCm(value: number, unit: MeasurementUnit): number {
  switch (unit) {
    case "cm":
      return value;
    case "m":
      return value * CM_PER_METER;
    case "ft":
      return value * CM_PER_FOOT;
  }
}

export function formatLength(cm: number, unit: MeasurementUnit): string {
  const abs = Math.abs(cm);
  switch (unit) {
    case "cm":
      return `${Math.round(abs)} cm`;
    case "m":
      return `${(abs / CM_PER_METER).toFixed(2)} m`;
    case "ft": {
      const totalInches = abs / 2.54;
      const feet = Math.floor(totalInches / 12);
      const inches = Math.round(totalInches % 12);
      if (inches === 12) {
        return `${feet + 1}' 0"`;
      }
      return `${feet}' ${inches}"`;
    }
  }
}

export function formatAreaFromSqCm(
  sqCm: number,
  unit: MeasurementUnit
): string {
  const sqM = sqCm / SQ_CM_PER_SQ_M;
  if (unit === "ft") {
    const sqFt = sqM / SQ_M_PER_SQ_FT;
    return `${sqFt.toFixed(1)} sq ft`;
  }
  return `${sqM.toFixed(2)} m²`;
}

export function sqCmToSqM(sqCm: number): number {
  return Number((sqCm / SQ_CM_PER_SQ_M).toFixed(2));
}
