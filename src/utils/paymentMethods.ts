export interface PaymentMethodOption {
  label: string;
  value: string;
}

export const PAYMENT_METHOD_OPTIONS: PaymentMethodOption[] = [
  { label: "Cash App", value: "cash app" },
  { label: "Venmo", value: "venmo" },
  { label: "Zelle", value: "zelle" },
  { label: "Escrow", value: "escrow" },
];

const METHOD_DELIMITER_REGEX = /[,/•|&\n]+/;

const normalize = (method: string) => method.trim();

const toTitleCase = (method: string) =>
  method
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");

const optionMap = new Map(
  PAYMENT_METHOD_OPTIONS.map((option) => [option.value, option.label])
);

export const formatPaymentMethodLabel = (rawMethod: string) => {
  const normalized = normalize(rawMethod).toLowerCase();
  if (!normalized) {
    return "";
  }

  if (optionMap.has(normalized)) {
    return optionMap.get(normalized)!;
  }

  return toTitleCase(rawMethod);
};

export const parsePaymentMethods = (
  input?: string | string[] | null
): string[] => {
  if (!input) {
    return [];
  }

  if (Array.isArray(input)) {
    return input
      .map(formatPaymentMethodLabel)
      .map(normalize)
      .filter(Boolean)
      .map(formatPaymentMethodLabel);
  }

  const trimmed = input.trim();
  if (!trimmed) {
    return [];
  }

  try {
    if (
      (trimmed.startsWith("[") && trimmed.endsWith("]")) ||
      (trimmed.startsWith("\"") && trimmed.endsWith("\""))
    ) {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .map((method) =>
            typeof method === "string" ? formatPaymentMethodLabel(method) : ""
          )
          .filter(Boolean);
      }
    }
  } catch (error) {
    // Fallback to delimiter parsing
  }

  return trimmed
    .split(METHOD_DELIMITER_REGEX)
    .map(formatPaymentMethodLabel)
    .map(normalize)
    .filter(Boolean)
    .map(formatPaymentMethodLabel);
};

export const serializePaymentMethods = (methods: string[]): string => {
  const seen = new Set<string>();
  const serialized: string[] = [];

  methods
    .map(formatPaymentMethodLabel)
    .map(normalize)
    .filter(Boolean)
    .forEach((method) => {
      const label = formatPaymentMethodLabel(method);
      const key = label.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        serialized.push(label);
      }
    });

  return serialized.join(" • ");
};

export const splitPaymentMethods = (methods: string[]) => {
  const standard: string[] = [];
  const custom: string[] = [];
  const optionValues = new Set(
    PAYMENT_METHOD_OPTIONS.map((option) => option.value)
  );

  methods.forEach((method) => {
    const normalized = normalize(method).toLowerCase();
    if (optionValues.has(normalized)) {
      standard.push(formatPaymentMethodLabel(method));
    } else {
      custom.push(formatPaymentMethodLabel(method));
    }
  });

  return { standard, custom };
};

export const parseCustomMethodsInput = (input: string): string[] => {
  if (!input) {
    return [];
  }

  return input
    .split(METHOD_DELIMITER_REGEX)
    .map(formatPaymentMethodLabel)
    .map(normalize)
    .filter(Boolean)
    .map(formatPaymentMethodLabel);
};

export const buildSerializedPaymentMethods = (
  selected: string[],
  customInput: string
) => {
  const customMethods = parseCustomMethodsInput(customInput);
  const combined = [...selected, ...customMethods];
  return serializePaymentMethods(combined);
};

