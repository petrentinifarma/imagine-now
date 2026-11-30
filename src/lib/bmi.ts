export const bmiCategories = [
  { below: 18.5, range: "Menor que 18,5", label: "Abaixo do peso" },
  { below: 25, range: "18,5 a 24,9", label: "Peso normal / adequado" },
  { below: 30, range: "25,0 a 29,9", label: "Sobrepeso / pré-obesidade" },
  { below: 35, range: "30,0 a 34,9", label: "Obesidade grau I" },
  { below: 40, range: "35,0 a 39,9", label: "Obesidade grau II" },
  { below: Infinity, range: "40,0 ou mais", label: "Obesidade grau III (grave)" },
] as const;

export function calculateBmi(weight: string, height: string) {
  const kg = Number(weight.replace(",", "."));
  const meters = Number(height.replace(",", "."));
  if (!/^\d{1,3}(?:[.,]\d{1,2})?$/.test(weight.trim()) ||
      !/^\d(?:[.,]\d{1,2})?$/.test(height.trim()) ||
      kg <= 0 || kg > 400 || meters < 0.5 || meters > 2.5) return null;
  const value = kg / (meters * meters);
  const category = bmiCategories.find((item) => value < item.below);
  if (!category) return null;
  return { value, category, kg, meters };
}