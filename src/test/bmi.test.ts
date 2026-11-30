import { describe, expect, it } from "vitest";
import { calculateBmi } from "@/lib/bmi";

describe("adult BMI", () => {
  it("calculates 70 kg and 1,70 m as 24,2 kg/m²", () => {
    const result = calculateBmi("70", "1,70");
    expect(result?.value.toFixed(1)).toBe("24.2");
    expect(result?.category.label).toBe("Peso normal / adequado");
  });
  it.each([
    [18.4, "Abaixo do peso"], [18.5, "Peso normal / adequado"],
    [24.9, "Peso normal / adequado"], [25, "Sobrepeso / pré-obesidade"],
    [29.9, "Sobrepeso / pré-obesidade"], [30, "Obesidade grau I"],
    [34.9, "Obesidade grau I"], [35, "Obesidade grau II"],
    [39.9, "Obesidade grau II"], [40, "Obesidade grau III (grave)"],
  ])("classifies BMI %s as %s", (value, label) => {
    expect(calculateBmi(String(value), "1")?.category.label).toBe(label);
  });
  it("does not calculate missing or invalid measurements", () => {
    expect(calculateBmi("70", "")).toBeNull();
    expect(calculateBmi("70", "0")).toBeNull();
    expect(calculateBmi("abc", "1,70")).toBeNull();
  });
});