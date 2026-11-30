import { describe, expect, it } from "vitest";

import {
  PRIVACY_NOTICE_VERSION,
  draftSchema,
  healthIntakeSubmissionSchema,
  healthIntakeFormSchema,
  parseWeight,
  type HealthIntakeFormData,
} from "@/lib/health-intake-schema";

const validIntake: HealthIntakeFormData = {
  name: "Maria de Fátima",
  age: "58",
  weight: "72,5",
  height: "1,73",
  profession: "Professora",
  phone: "(11) 99999-9999",
  complaint: "Fadiga há dois meses.",
  complaintDetails: "",
  complaintScore: 4,
  expectations: "Ter mais disposição.",
  improvements: {
    skin: { detail: "", score: 6, skipped: false },
    memory: { detail: "", score: null, skipped: true },
    energy: { detail: "", score: 4, skipped: false },
    menopause: { detail: "", score: null, skipped: true },
    mobility: { detail: "", score: null, skipped: true },
    weight: { detail: "", score: null, skipped: true },
    exercise: { detail: "", score: null, skipped: true },
  },
  additionalOne: "",
  additionalTwo: "",
};

describe("health intake validation", () => {
  it("accepts height in meters with a decimal comma and stores 1.73", () => {
    const result = healthIntakeFormSchema.parse(validIntake);
    expect(parseWeight(result.height)).toBe(1.73);
    expect(healthIntakeFormSchema.safeParse({ ...validIntake, height: "173" }).success).toBe(false);
  });
  it("accepts a decimal point for height in meters", () => {
    const result = healthIntakeFormSchema.parse({ ...validIntake, height: "1.73" });
    expect(parseWeight(result.height)).toBe(1.73);
  });
  it("keeps original draft positions after combining weight and height", () => {
    const result = draftSchema.parse({
      version: 3,
      savedAt: 1,
      expiresAt: 2,
      step: 3,
      data: validIntake,
    });
    expect(result.step).toBe(3);
    expect(result.data.name).toBe("Maria de Fátima");
  });
  it("moves the former height screen to the combined measurements screen", () => {
    const result = draftSchema.parse({ version: 4, savedAt: 1, expiresAt: 2, step: 3, data: validIntake });
    expect(result.step).toBe(2);
    expect(result.data.height).toBe("1,73");
    expect(result.data.weight).toBe("72,5");
  });
  it("keeps review accessible for existing drafts", () => {
    expect(draftSchema.parse({ version: 4, savedAt: 1, expiresAt: 2, step: 20, data: validIntake }).step).toBe(19);
  });
  it("accepts a complete, bounded submission", () => {
    const result = healthIntakeSubmissionSchema.safeParse({
      intake: validIntake,
      privacyAcknowledged: true,
      privacyNoticeVersion: PRIVACY_NOTICE_VERSION,
      requestId: "9f0a78d2-38b1-44c4-88c5-da8eed595d19",
      turnstileToken: "",
      website: "",
    });

    expect(result.success).toBe(true);
  });

  it("rejects oversized health text", () => {
    const result = healthIntakeSubmissionSchema.safeParse({
      intake: { ...validIntake, complaint: "x".repeat(3001) },
      privacyAcknowledged: true,
      privacyNoticeVersion: PRIVACY_NOTICE_VERSION,
      requestId: "9f0a78d2-38b1-44c4-88c5-da8eed595d19",
      turnstileToken: "",
      website: "",
    });

    expect(result.success).toBe(false);
  });

  it("requires acknowledgement of the current privacy notice", () => {
    const result = healthIntakeSubmissionSchema.safeParse({
      intake: validIntake,
      privacyAcknowledged: false,
      privacyNoticeVersion: PRIVACY_NOTICE_VERSION,
      requestId: "9f0a78d2-38b1-44c4-88c5-da8eed595d19",
      turnstileToken: "",
      website: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an improvement without a score or explicit skip", () => {
    const result = healthIntakeSubmissionSchema.safeParse({
      intake: {
        ...validIntake,
        improvements: {
          ...validIntake.improvements,
          skin: { detail: "", score: null, skipped: false },
        },
      },
      privacyAcknowledged: true,
      privacyNoticeVersion: PRIVACY_NOTICE_VERSION,
      requestId: "9f0a78d2-38b1-44c4-88c5-da8eed595d19",
      turnstileToken: "",
      website: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an expired or malformed browser draft", () => {
    const result = draftSchema.safeParse({
      version: 2,
      savedAt: Date.now(),
      expiresAt: Date.now() - 1,
      step: 40,
      data: validIntake,
    });

    expect(result.success).toBe(false);
  });
});
